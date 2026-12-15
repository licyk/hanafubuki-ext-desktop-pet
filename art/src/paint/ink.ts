export const ink = "#5d425f",
  rose = "#9e526b",
  skin = "#944953",
  silk = "#443956",
  iris = "#433351",
  blue = "#44476e";
export const fill = (id: string) => `url(#${id})`;
function stops(tones: string[]) {
  return tones
    .map((tone, i) => {
      const [color, opacity = "1"] = tone.split("/");
      return `<stop offset="${i / (tones.length - 1)}" stop-color="${color}" stop-opacity="${opacity}"/>`;
    })
    .join("");
}
function vertical(id: string, ...tones: string[]) {
  return `<linearGradient id="${id}" x1="0%" x2="0%" y1="0%" y2="100%">${stops(tones)}</linearGradient>`;
}
function spot(id: string, x: number, y: number, r: number, ...tones: string[]) {
  return `<radialGradient id="${id}" cx="${x}%" cy="${y}%" r="${r}%">${stops(tones)}</radialGradient>`;
}
export const defs = [
  spot("snow", 45, 21, 78, "#fffefa", "#f6f4ff", "#e5dff4", "#b6aed8"),
  vertical("hair", "#fffefc", "#f8f6ff", "#f8edf6", "#e4def8"),
  vertical("hairlight", "#fffffb", "#f2eefb", "#fff5f8"),
  vertical("hairshade", "#d2c3e5", "#a49dcb"),
  vertical("shadow", "#b698d2", "#816fac"),
  vertical("ear", "#ffb7c5", "#ffd7d8", "#f59eb9"),
  vertical("face", "#ffcfce", "#ffecde", "#fff6eb", "#ffe6df"),
  vertical("skin", "#fff6ec", "#ffdfd8"),
  vertical("neck", "#dd8a93", "#ffd6cf", "#fff4e6"),
  spot("rouge", 50, 50, 50, "#ff819e/.91", "#ff9dab/.64", "#ff93b3/0"),
  vertical("coat", "#ffdfec", "#ffc8dd", "#ffbed7", "#f6a9c6"),
  vertical("coatRib", "#ffedf1", "#ffdae6", "#ffccdc"),
  vertical("coatShade", "#ec9fbe", "#c9759f"),
  vertical("shirt", "#fffefe", "#fffdf7", "#eee7f7"),
  vertical("skirt", "#7689cc", "#afc4f6", "#c5d6ff"),
  vertical("pleat", "#545f9d", "#839ce0", "#8298d3"),
  vertical("sock", "#d1c8e8", "#fff7fb", "#fcf1f5", "#f5e8f4"),
  vertical("shoe", "#333256", "#565d8c", "#383958"),
  vertical("red", "#fd6775", "#e53b55", "#bd234a"),
  vertical("redShade", "#bd224b", "#8d1742"),
  vertical("ribbon", "#f55774", "#c9264f", "#ff5863"),
  vertical("sakura", "#fff6ef", "#ffdae3", "#ffadc8"),
  vertical("eyeWhite", "#b5a6c8", "#fff7fb", "#fffefe"),
  vertical("iris", "#3c3067", "#715cba", "#abacff", "#91e6ff", "#f6fffe"),
  vertical("pupil", "#29204d", "#47397c", "#8f8edc"),
  vertical("lash", "#3f243a", "#652e43", "#a54355"),
  vertical("lips", "#842e45", "#af3d4c"),
  vertical("tongue", "#fc818d", "#ffc1ae"),
  spot("pearl", 30, 23, 76, "#fff", "#fffdeb", "#ffd7b6", "#d68970"),
].join("");

export function path(
  d: string,
  color: string,
  stroke = "none",
  width = 3.8,
  opacity = 1,
) {
  return `<path d="${d}" fill="${color}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`;
}
export function line(d: string, stroke: string, width = 3, opacity = 1) {
  return path(d, "none", stroke, width, opacity);
}
export function ellipse(
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  angle = 0,
  opacity = 1,
  stroke = "none",
  width = 3,
) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" stroke="${stroke}" stroke-width="${width}" transform="rotate(${angle} ${x} ${y})" opacity="${opacity}"/>`;
}
export const group = (transform: string, content: string) =>
  `<g transform="${transform}">${content}</g>`;
export const flip = (content: string, mid = 515) =>
  group(`translate(${2 * mid} 0) scale(-1 1)`, content);
export const star = (x: number, y: number, size: number, color = "#fff") =>
  group(
    `translate(${x} ${y}) scale(${size / 10})`,
    path("M0 -12 Q1 -1 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1 -1 0 -12Z", color),
  );
export const light = "#fffefa";
export function rosette(x: number, y: number, scale: number, rotation: number) {
  const petals = Array.from({ length: 5 }, (_, i) =>
    group(
      `rotate(${i * 72})`,
      path(
        "M-4 4 C-31 -15 -23 -41 -7 -44 L0 -37 L7 -44 C24 -44 28 -11 3 4Z",
        fill("sakura"),
        "#a84968",
        2.5,
      ) +
        path(
          "M0 -2 Q-20 -19 -11 -27 Q-4 -24 0 -13 Q4 -27 15 -27 Q16 -13 0 -2Z",
          "#ff9eb1",
          "none",
          1,
          0.66,
        ) +
        ellipse(-11, -34, 5, 2.6, "#fff8f8", -30),
    ),
  ).join("");
  const stamens = Array.from({ length: 10 }, (_, i) =>
    group(
      `rotate(${i * 36 + 8})`,
      line("M0 0L0 -17", "#f46e86", 1.7) +
        ellipse(0, -17, 2.8, 3.4, i % 2 ? "#ff6b83" : "#ff9c7e"),
    ),
  ).join("");
  return group(
    `translate(${x} ${y}) rotate(${rotation}) scale(${scale})`,
    petals +
      ellipse(0, 0, 7, 7, "#ffc88e") +
      stamens +
      ellipse(0, 0, 4, 4, fill("pearl")),
  );
}
