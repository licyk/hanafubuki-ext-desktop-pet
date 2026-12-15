import type { Art, Binding } from "../rigging/mesh";
import {
  ellipse,
  fill,
  flip,
  group,
  iris,
  light,
  line,
  path,
  star,
} from "./ink";

const white =
  path(
    "M314 555 C333 501 410 477 448 523 C480 563 461 611 425 615 C373 628 333 610 314 555Z",
    fill("eyeWhite"),
  ) +
  path(
    "M314 555 Q369 502 450 534 Q402 468 314 555",
    "#9b7eb0",
    "none",
    1,
    0.21,
  );
const lens =
  ellipse(409, 558, 48.5, 59, fill("iris"), -8, 1, iris, 4.3) +
  path(
    "M361 561 C361 519 410 472 447 529 Q455 541 456 558 Q437 526 395 542 Q368 551 361 577Z",
    "#342555",
    "none",
    1,
    0.52,
  ) +
  ellipse(410, 553, 16, 27, fill("pupil"), -4, 0.93) +
  ellipse(409, 546, 9, 14, "#211934", 1, 0.52) +
  ellipse(413, 560, 4, 8, "#b6acff", 0, 0.65) +
  path(
    "M368 576 C389 593 417 574 425 565 Q441 554 455 566 Q441 625 407 619 Q374 615 368 576Z",
    "#b8cdff",
    "none",
    1,
    0.45,
  ) +
  ellipse(412, 601, 30, 22, "#d7f7ff", -10, 0.58) +
  ellipse(412, 607, 18, 15, "#fff9f1", -16, 0.76) +
  path(
    "M366 568 Q373 597 397 611 Q385 596 385 588 L376 590Z",
    "#e8d2ff",
    "none",
    1,
    0.45,
  ) +
  line(
    "M369 575 Q365 535 395 522 M443 544 Q449 549 450 564",
    "#ad85ff",
    3,
    0.61,
  ) +
  ellipse(392, 549, 5, 2.7, "#ddbbff", 35, 0.7) +
  ellipse(433, 555, 4, 3, "#dcabf4", -37, 0.55) +
  path("M368 590 Q382 612 397 615 Q380 614 368 590", "#8679ac");
const glitter =
  ellipse(407, 522, 14.5, 13, light, -24, 0.99, "#867aaa", 1.6) +
  ellipse(415, 540, 3.3, 3.9, light, 0, 0.93) +
  ellipse(382, 529, 6, 9, "#eee5ff", 41, 0.72) +
  ellipse(378, 589, 7, 6, "#fffefd", 23) +
  ellipse(447, 582, 5.5, 4.7, light) +
  star(432, 576, 4.5) +
  star(397, 582, 3.5);
const linework =
  path(
    "M328 587 Q315 574 306 560 L298 551 L310 550 Q315 531 340 510 L329 498 Q339 502 350 502 C389 476 443 489 457 533 C428 490 359 510 326 567Z",
    fill("lash"),
  ) +
  path("M315 546 Q290 532 291 515 Q305 531 331 527Z", "#673147") +
  path("M337 519 L317 491 Q341 507 365 500Z", "#662b43") +
  path("M332 536 Q374 487 415 494 Q360 493 332 536Z", "#cd7284") +
  line("M354 611 Q337 606 330 591", "#a64e5a", 2.7) +
  line("M365 615 L359 617 M349 609 L343 611", "#b95960", 2.3) +
  ellipse(354, 511, 9, 3.2, "#995461", -28, 0.77);
const lid =
  line("M352 481 Q393 461 438 486", "#cd716d", 2.4) +
  line("M386 472 Q410 466 433 480", "#ef9e99", 1.8);

const eyes = { parent: "Expression" };
const gaze = (amount: number): Binding => ({
  axes: ["ParamEyeBallX", "ParamEyeBallY"],
  at: (x, y, dx, dy) => [x + dx * 17 * amount, y - dy * 13 * amount],
});
function eye(name: "L" | "R"): Art[] {
  const left = name === "L",
    mirror = (svg: string) => (left ? svg : flip(svg, 518));
  const cx = left ? 390 : 646,
    open = "ParamEye" + name + "Open";
  const body = { ...eyes, group: "Eye" + name };
  const mask = ["Sclera" + name];
  const blink: Binding = {
    axes: [open],
    at: (x, y, o) => [
      x,
      556 + (y - 556) * o + 16 * (1 - o) * ((x - cx) / 77) ** 2,
    ],
  };
  const upper: Binding = {
    axes: [open],
    at: (x, y, o) => [
      x,
      553 +
        (y - 523) * 0.54 +
        25 * ((x - cx) / 88) ** 2 +
        o * (y - 553 - (y - 523) * 0.54 - 25 * ((x - cx) / 88) ** 2),
    ],
    alpha: (o) => o,
  };
  const eyelids =
    "M320 572 C335 535 420 528 451 569 Q398 532 324 585 L304 571Z";
  return [
    { ...body, id: mask[0], svg: mirror(white), grid: [10, 7], binding: blink },
    {
      ...body,
      id: "Iris" + name,
      mask,
      svg: mirror(group("translate(-5 0)", lens)),
      grid: [7, 8],
      binding: gaze(1),
    },
    {
      ...body,
      id: "Glint" + name,
      mask,
      svg: mirror(group("translate(-5 0)", glitter)),
      binding: gaze(0.61),
    },
    {
      ...body,
      id: "Stars" + name,
      mask,
      svg: mirror(
        star(391, 562, 21, "#ffffce") + star(384, 576, 9) + star(429, 554, 14),
      ),
      visible: false,
      binding: {
        ...gaze(0.8),
        axes: ["ParamEyeBallX", "ParamEyeBallY", "ParamSpark"],
        alpha: (_x, _y, v) => v,
      },
    },
    {
      ...body,
      id: "Lashes" + name,
      svg: mirror(linework),
      grid: [13, 8],
      binding: upper,
    },
    {
      ...body,
      id: "Lid" + name,
      svg: mirror(lid),
      binding: {
        axes: [open],
        at: (x, y, o) => [x, y + 38 * (1 - o)],
        alpha: (o) => 0.25 + 0.75 * o,
      },
    },
    {
      ...body,
      id: "Closed" + name,
      svg: mirror(
        path(eyelids, fill("lash")) +
          path("M331 569 Q311 568 304 557 Q317 562 337 555Z", "#6a3147"),
      ),
      visible: false,
      grid: [12, 5],
      binding: {
        axes: [open, "ParamMouthForm"],
        at: (x, y, o, f) => [
          x,
          y - 32 * o + f * 17 * (((x - cx) / 71) ** 2 - 1),
        ],
        alpha: (o) => 1 - o,
      },
    },
  ];
}
export const eyeLayers = [...eye("L"), ...eye("R")];

const arch =
  path(
    "M322 435 C343 406 389 385 419 398 Q371 394 322 435Z",
    "#69465f",
    "#725270",
    1.4,
  ) + line("M351 413 Q383 393 404 397", "#b49cc3", 1.5);
export const brows: Art[] = (["L", "R"] as const).map((side) => ({
  ...eyes,
  group: "Brows",
  id: "Brow" + side,
  svg: side === "L" ? arch : flip(arch, 517),
  binding: {
    axes: ["ParamBrow" + side + "Y"],
    at: (x, y, p) => [x, y - p * 16 + (Math.abs(x - 517) - 143) * p * 0.18],
  },
}));
