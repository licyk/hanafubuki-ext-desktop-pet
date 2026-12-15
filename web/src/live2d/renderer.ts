import type { Model } from "./core";
import type { Projection } from "./projection";

const vertex = `
attribute vec2 pos;
attribute vec2 uv;
varying vec2 atlas;
uniform vec4 projection;
void main(){
  gl_Position=vec4(pos*projection.xy+projection.zw,0.0,1.0);
  atlas=vec2(uv.x,1.0-uv.y);
}`;
const fragment = `
precision mediump float;
varying vec2 atlas;
uniform sampler2D texturePage;
uniform float opacity;
void main(){
 gl_FragColor=texture2D(texturePage,atlas)*opacity;
 if(gl_FragColor.a<0.012)discard;
}`;

function shader(gl: WebGLRenderingContext, type: number, code: string) {
  const result = gl.createShader(type)!;
  gl.shaderSource(result, code);
  gl.compileShader(result);
  if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) {
    const reason = gl.getShaderInfoLog(result);
    gl.deleteShader(result);
    throw new Error(reason || "Shader");
  }
  return result;
}
function program(gl: WebGLRenderingContext) {
  const pipeline = gl.createProgram()!;
  try {
    for (const [type, code] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const part = shader(gl, type, code);
      gl.attachShader(pipeline, part);
      gl.deleteShader(part);
    }
    gl.linkProgram(pipeline);
    if (!gl.getProgramParameter(pipeline, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(pipeline) || "Shader link");
    return pipeline;
  } catch (error) {
    gl.deleteProgram(pipeline);
    throw error;
  }
}

export function webgl(canvas: HTMLCanvasElement) {
  const options: WebGLContextAttributes = {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    depth: false,
    stencil: true,
  };
  return (
    canvas.getContext("webgl2", options) ?? canvas.getContext("webgl", options)
  );
}

/**
 * Hana has normal blending and immutable draw order. A clip base always draws
 * before its children, and every clipped mesh has exactly one base. The base
 * writes its stencil id during its own color pass.
 */
export function renderer(
  gl: WebGLRenderingContext,
  model: Model,
  images: HTMLImageElement[],
) {
  const programId = program(gl);
  const textures: WebGLTexture[] = [],
    buffers: WebGLBuffer[] = [];
  function dispose() {
    gl.useProgram(null);
    for (const texture of textures) gl.deleteTexture(texture);
    for (const buffer of buffers) gl.deleteBuffer(buffer);
    gl.deleteProgram(programId);
  }
  function bind(
    target: number,
    data: Float32Array<ArrayBuffer> | Uint16Array<ArrayBuffer>,
    attribute?: string,
    dynamic = false,
  ) {
    const buffer = gl.createBuffer()!;
    buffers.push(buffer);
    gl.bindBuffer(target, buffer);
    gl.bufferData(target, data, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    if (attribute) {
      const location = gl.getAttribLocation(programId, attribute);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
    }
    return buffer;
  }
  try {
    if (!gl.getParameter(gl.STENCIL_BITS))
      throw new Error("WebGL stencil unavailable");
    const mesh = model.drawables;
    const order = model.getRenderOrders();
    const sequence = Array.from({ length: mesh.count }, (_, i) => i).sort(
      (a, b) => order[a] - order[b],
    );
    const bases = new Set(mesh.masks.flatMap((ids) => Array.from(ids)));
    const positions = new Float32Array(
      mesh.vertexPositions.reduce((sum, p) => sum + p.length, 0),
    );
    const uv = new Float32Array(positions.length);
    const indices = new Uint16Array(
      mesh.indices.reduce((sum, p) => sum + p.length, 0),
    );
    let v = 0,
      offset = 0;
    const batches = sequence.map((i) => {
      uv.set(mesh.vertexUvs[i], v);
      const tri = mesh.indices[i];
      for (let j = 0; j < tri.length; j++) indices[offset + j] = tri[j] + v / 2;
      const batch = {
        i,
        v,
        offset: 2 * offset,
        count: tri.length,
        texture: mesh.textureIndices[i],
        mask: mesh.masks[i][0],
        base: bases.has(i),
      };
      v += mesh.vertexPositions[i].length;
      offset += tri.length;
      return batch;
    });
    gl.useProgram(programId);
    const matrix = gl.getUniformLocation(programId, "projection"),
      alpha = gl.getUniformLocation(programId, "opacity");
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(gl.getUniformLocation(programId, "texturePage"), 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const image of images) {
      const texture = gl.createTexture()!;
      textures.push(texture);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image,
      );
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    bind(gl.ELEMENT_ARRAY_BUFFER, indices);
    bind(gl.ARRAY_BUFFER, uv, "uv");
    bind(gl.ARRAY_BUFFER, positions, "pos", true);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.clearStencil(0);
    function render(view: Projection) {
      for (const { i, v } of batches) positions.set(mesh.vertexPositions[i], v);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.uniform4fv(matrix, view.matrix);
      let current = -1,
        stencil = false;
      for (const batch of batches) {
        const opacity = mesh.opacities[batch.i];
        if (opacity <= 0) continue;
        if (current !== batch.texture) {
          current = batch.texture;
          gl.bindTexture(gl.TEXTURE_2D, textures[current]);
        }
        if (batch.base || batch.mask !== undefined) {
          if (!stencil) {
            gl.enable(gl.STENCIL_TEST);
            stencil = true;
          }
          gl.stencilFunc(
            batch.base ? gl.ALWAYS : gl.EQUAL,
            1 + (batch.base ? batch.i : batch.mask),
            255,
          );
          gl.stencilOp(gl.KEEP, gl.KEEP, batch.base ? gl.REPLACE : gl.KEEP);
        } else if (stencil) {
          gl.disable(gl.STENCIL_TEST);
          stencil = false;
        }
        gl.uniform1f(alpha, opacity);
        gl.drawElements(
          gl.TRIANGLES,
          batch.count,
          gl.UNSIGNED_SHORT,
          batch.offset,
        );
      }
      if (stencil) gl.disable(gl.STENCIL_TEST);
    }
    if (gl.getError() !== gl.NO_ERROR) throw new Error("WebGL texture upload");
    return { dispose, render };
  } catch (error) {
    dispose();
    throw error;
  }
}
