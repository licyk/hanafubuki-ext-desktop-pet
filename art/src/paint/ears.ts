import type { Art } from "../rigging/mesh";
import { hinge } from "../rigging/body";
import { ellipse, fill, flip, group, ink, light, line, path } from "./ink";

const rim =
  "M253 418 Q196 415 153 367 L178 369 Q149 350 142 320 L162 330 C129 274 135 188 153 123 L154 96 L161 100 L164 84 C209 100 290 108 354 150 L343 131 Q384 148 403 171 L428 199Z";
const ear =
  path(rim, fill("snow"), ink, 4.2) +
  path("M175 105 Q248 152 330 267 L218 370 Q120 293 175 105Z", fill("ear")) +
  path(
    "M161 246 Q167 311 216 364 L318 268 Q243 176 223 163 L240 199 Q179 213 185 246 L212 222 Q180 252 190 285Z",
    "#f38fa9",
    "none",
    1,
    0.42,
  ) +
  line("M175 105 Q264 164 320 257", "#a95d7b", 3.4) +
  path(
    "M270 168 Q318 212 374 183 L383 187 L371 160 L405 179 L405 213 L327 270Z",
    "#dfd7eb",
  ) +
  line("M171 92 Q200 103 269 118 M153 143 Q142 182 145 225", light, 6) +
  path("M213 377 L164 343 L185 367 L163 371 L253 411Z", "#b2a9d5") +
  line(rim, ink, 3.8);
const fluffOutline =
  "M320 289 C317 215 268 161 210 181 Q214 194 230 198 Q210 197 192 209 Q196 220 215 225 Q191 231 173 271 Q189 278 207 270 Q191 286 194 319 L207 307 Q197 339 221 358Z";
const fluff =
  path(fluffOutline, fill("hairlight"), "#936c90", 3.2) +
  path(
    "M245 183 Q272 204 262 210 L243 209 L271 228 L252 232 L277 243 L257 259 Q247 287 225 297 L221 285 L203 309 L212 285 L197 300 L211 267 L234 257 Q229 269 226 272 Q243 261 252 249 L260 273 L284 247 L283 279 L314 267 Q313 223 245 183Z",
    "#e5d9f1",
  ) +
  path(
    "M248 341 Q215 332 210 307 Q234 311 247 282 L247 297 L288 261 L300 315Z",
    "#cdc2e6",
  ) +
  ellipse(219, 237, 12, 4, light, -32) +
  line(fluffOutline, "#775372", 2.6);

function side(name: "L" | "R"): Art[] {
  const left = name === "L";
  const earArt = (svg: string) =>
    left ? svg : group("translate(0 -2)", flip(svg, 510));
  const joint = left ? 283 : 737;
  const pop = left ? 11 : -11;
  const axis = "ParamEar" + name;
  const base = { group: "Ears", parent: "Turn" };
  return [
    {
      ...base,
      id: "Ear" + name,
      svg: earArt(ear),
      grid: [10, 12],
      binding: hinge(axis, joint, 314, pop),
    },
    {
      ...base,
      id: "EarTuft" + name,
      svg: earArt(fluff),
      binding: hinge(axis, joint, 314, pop * 0.88),
    },
  ];
}
export const ears = [...side("L"), ...side("R")];
