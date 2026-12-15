import type { Art } from "../rigging/mesh";
import { ellipse, fill, flip, line, path, rose, skin } from "./ink";

const cuff =
  path(
    "M218 790 Q208 723 248 698 Q292 672 353 706 Q380 727 378 798Z",
    fill("coat"),
    rose,
    4,
  ) +
  path(
    "M237 739 Q228 713 259 699 Q324 674 361 722 L340 765Z",
    fill("coatRib"),
    rose,
  ) +
  line(
    "M255 703 L260 721 M278 694 L283 718 M306 693 L312 712 M330 699 L332 717 M355 718 L343 729",
    "#d985a4",
    3.5,
  ) +
  line("M226 766 Q225 734 235 725", "#fff4f6", 5);
const fingers =
  path(
    "M252 768 C248 759 248 733 261 728 Q272 717 282 722 Q296 704 312 714 Q334 704 343 720 C363 715 370 740 366 755 Q363 772 345 766 Q333 782 313 773 Q295 782 282 770 Q262 781 252 768Z",
    fill("skin"),
    skin,
    4.3,
  ) +
  path(
    "M254 756 Q261 767 282 759 Q294 769 313 763 Q330 769 345 756 Q356 762 365 749 L364 757 Q358 770 344 763 Q333 779 314 770 Q295 779 283 768 Q255 781 254 756Z",
    "#ffc2b7",
  ) +
  line(
    "M282 770 Q278 763 280 745 M313 773 Q310 763 312 741 M345 766 Q347 755 344 743",
    skin,
    3.3,
  ) +
  line(
    "M259 740 Q263 731 270 731 M287 725 Q292 718 302 719 M320 720 Q331 717 335 724 M351 730 L356 733",
    "#fffcf5",
    4.5,
  ) +
  ellipse(266, 752, 7, 4, "#ffbeb9", -19, 0.48) +
  ellipse(330, 751, 9, 4, "#ffbaba", 11, 0.44);

function grip(part: string, svg: string, right: boolean): Art {
  return {
    group: "Hold",
    id: part + (right ? "R" : "L"),
    parent: "Hold",
    visible: false,
    svg: right ? flip(svg, 512) : svg,
    grid: [9, 6],
    binding: {
      axes: ["ParamBrace", "ParamCurl"],
      alpha: (brace) => brace,
      at: (x, y, _, amount) => [
        x + (x - (right ? 715 : 309)) * 0.055 * amount,
        y + Math.min(1, (768 - y) / 60) * amount * (part === "Paw" ? 9 : 3),
      ],
    },
  };
}
export const paws = [
  grip("Mitten", cuff, false),
  grip("Mitten", cuff, true),
  grip("Paw", fingers, false),
  grip("Paw", fingers, true),
];

export function whenStanding(layer: Art): Art {
  const binding = layer.binding;
  return {
    ...layer,
    binding: {
      axes: ["ParamBrace", ...(binding?.axes ?? [])],
      alpha: (brace) => 1 - brace,
      at: (x, y, _, ...keys) => binding?.at?.(x, y, ...keys) ?? [x, y],
    },
  };
}
