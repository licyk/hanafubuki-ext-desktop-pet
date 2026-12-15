/** Borrowed views into Purism Core's WASM heap. One Model is alive per frame. */
export interface Parameters {
  ids: string[];
  values: Float32Array;
  defaultValues: Float32Array;
  minimumValues: Float32Array;
  maximumValues: Float32Array;
}
export interface Meshes {
  count: number;
  ids: string[];
  textureIndices: Int32Array;
  opacities: Float32Array;
  masks: Int32Array[];
  vertexPositions: Float32Array[];
  vertexUvs: Float32Array[];
  indices: Uint16Array[];
}
export interface Model {
  parameters: Parameters;
  drawables: Meshes;
  canvasinfo: {
    CanvasWidth: number;
    CanvasHeight: number;
    PixelsPerUnit: number;
  };
  getRenderOrders(): Int32Array;
  update(): void;
  getLastError(): number;
  release(): void;
}
interface Moc {
  _release(): void;
}
export interface Core {
  Moc: { fromArrayBuffer(bytes: ArrayBuffer): Moc | null };
  Model: { fromMoc(moc: Moc): Model | null };
}
declare global {
  interface Window {
    PurismCore?: Core;
  }
}
export function openModel(core: Core, bytes: ArrayBuffer) {
  const moc = core.Moc.fromArrayBuffer(bytes);
  if (!moc) throw new Error("Hana.moc3");
  try {
    const model = core.Model.fromMoc(moc);
    if (!model) throw new Error("Model");
    return {
      model,
      release() {
        model.release();
        moc._release();
      },
    };
  } catch (error) {
    moc._release();
    throw error;
  }
}
