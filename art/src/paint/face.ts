import { clamp } from "../rigging/body";
import type { Art, Binding } from "../rigging/mesh";
import { ellipse, fill, line, path, skin } from "./ink";

const outline =
  "M300 392 C325 226 703 223 738 390 Q780 547 705 649 C670 704 583 720 520 720 C444 719 363 698 331 650 Q268 560 300 392Z";
const cheeks =
  ellipse(372, 627, 80, 44, fill("rouge"), 9, 0.7) +
  ellipse(660, 626, 80, 44, fill("rouge"), -9, 0.7);
const face = { group: "Face", parent: "Expression" };
export const skinLayers: Art[] = [
  {
    ...face,
    id: "Face",
    parent: "Turn",
    grid: [16, 16],
    svg:
      path(outline, fill("face"), skin, 4.1) +
      path(
        "M307 395 Q456 259 718 372 L738 449 L731 519 L680 459 L644 480 L616 403 C608 466 584 501 568 533 L549 506 L572 553 Q522 566 495 545 Q485 550 453 555 Q470 542 471 527 Q445 509 424 468 L427 503 Q364 478 384 381 Q345 462 342 514 L310 480Z",
        "#f4a6ae",
        "none",
        1,
        0.42,
      ) +
      path(
        "M302 487 Q305 580 366 671 Q342 658 338 655 Q281 574 302 487 M733 507 Q731 605 678 668 Q719 642 733 507",
        "#f8b2af",
        "none",
        1,
        0.48,
      ) +
      line(outline, skin, 3.6) +
      line("M497 719 Q514 721 544 719", "#ffc4b3", 4.2),
  },
  {
    ...face,
    id: "Blush",
    svg:
      cheeks +
      line(
        "M378 632 L371 648 M397 630 L391 650 M417 630 L412 648 M621 630 L615 646 M641 630 L635 649 M661 632 L655 647",
        "#ff8d94",
        2.3,
        0.74,
      ) +
      ellipse(367, 625, 5, 2.4, "#fffbf2", 0, 0.86) +
      ellipse(669, 624, 5, 2.4, "#fffaf2", 0, 0.86),
  },
  {
    ...face,
    id: "Flush",
    svg: cheeks + ellipse(521, 602, 102, 39, fill("rouge"), 0, 0.45),
    binding: { axes: ["ParamCheek"], alpha: (c) => c },
    visible: false,
  },
  {
    ...face,
    id: "Nose",
    svg:
      ellipse(520, 589, 9.4, 7.8, "#fffcf8", 0, 0.9) +
      ellipse(521, 597, 4, 1.4, "#f8bcb7", 0, 0.64),
  },
];

const mouth = { group: "Mouth", parent: "Expression" };
function mouthBinding(inner = false): Binding {
  return {
    axes: ["ParamMouthOpenY", "ParamMouthForm"],
    at: (x, y, o, f) => {
      const position = (x - 522) / 38;
      const opening = o === 0 ? 0 : o < 1 ? 1 : 1.22;
      const corner = clamp(position * position);
      const smile = (0.3 + f * 0.93) * corner;
      return [
        522 + (x - 522) * (1 + f * 0.21 - (o === 0 ? 0.32 : 0)),
        633 +
          (y - 633) * opening -
          9 * smile +
          3 * f +
          corner * (o === 0 ? -1 : 2),
      ];
    },
    alpha: (o) => (o === 0 ? 0 : inner ? 0.99 : 1),
  };
}
const closed: Binding = {
  axes: ["ParamMouthForm", "ParamMouthOpenY"],
  at: (x, y, f) => [
    522 + (x - 522) * (1 + f * 0.23),
    y - 7 * f * ((x - 522) / 27) ** 2,
  ],
  alpha: (_f, o) => (o === 0 ? 1 : 0),
};
export const smile: Art[] = [
  {
    ...mouth,
    id: "Mouth",
    grid: [9, 7],
    binding: mouthBinding(),
    svg:
      path(
        "M485 637 Q485 630 492 630 Q520 625 555 627 Q561 627 560 638 C557 697 494 696 485 637Z",
        fill("lips"),
        "#842c43",
        3.6,
      ) +
      path(
        "M490 642 C499 626 550 622 557 641 C554 691 499 699 490 642Z",
        "#ea6675",
      ),
  },
  {
    ...mouth,
    id: "Tongue",
    mask: ["Mouth"],
    grid: [8, 5],
    binding: mouthBinding(true),
    svg:
      path(
        "M491 650 Q519 626 556 647 C550 693 501 696 491 650Z",
        fill("tongue"),
      ) + ellipse(508, 649, 7, 3, "#ffe0cb", -24, 0.78),
  },
  {
    ...mouth,
    id: "Fang",
    mask: ["Mouth"],
    grid: [4, 3],
    binding: mouthBinding(true),
    svg: path(
      "M538 628 Q549 627 555 629 L550 641 Q548 645 546 641Z",
      "#fffbfa",
      "#823349",
      2.5,
    ),
  },
  {
    ...mouth,
    id: "Lips",
    grid: [10, 2],
    visible: false,
    binding: closed,
    svg: line("M496 631 Q510 637 522 630 Q534 638 548 631", "#9b4556", 4.1),
  },
];
