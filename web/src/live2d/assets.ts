import definition from "../../../model/Hana.model3.json";
import rawPhysics from "../../../model/Hana.physics3.json";
import moc from "../../../model/Hana.moc3?inline";
import type { Motion, Expression } from "./motion";

const textures = import.meta.glob<string>("../../../model/*.png", {
  eager: true,
  query: "?inline",
  import: "default",
});
const motions = import.meta.glob<Motion>(
  "../../../model/motions/*.motion3.json",
  { eager: true, import: "default" },
);
const expressions = import.meta.glob<Expression>(
  "../../../model/expressions/*.exp3.json",
  { eager: true, import: "default" },
);
const root = "../../../model/";
const refs = definition.FileReferences;
export const scene = {
  motions: Object.fromEntries(
    Object.entries(refs.Motions).map(([name, [file]]) => [
      name,
      { ...motions[root + file.File], ...file },
    ]),
  ),
  expressions: Object.fromEntries(
    refs.Expressions.map(({ Name, File }) => [Name, expressions[root + File]]),
  ),
  physics: rawPhysics,
  hitAreas: definition.HitAreas,
};

export function bytes() {
  const decoded = atob(moc.slice(moc.indexOf(",") + 1));
  const bytes = new Uint8Array(decoded.length);
  for (let i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i);
  return bytes.buffer;
}
export async function textureImages() {
  return Promise.all(
    refs.Textures.map(async (path) => {
      const image = new Image();
      image.src = textures[root + path];
      await image.decode();
      return image;
    }),
  );
}
