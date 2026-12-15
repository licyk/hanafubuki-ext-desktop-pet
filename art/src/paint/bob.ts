import type { Art } from "../rigging/mesh";
import { sway, hanging } from "../rigging/body";
import { fill, flip, group, ink, light, line, path } from "./ink";

const parent = "Turn";
const section = { group: "HairBack", parent };
const cap =
  "M237 529 C186 349 299 186 450 163 C543 130 657 154 741 253 C849 375 785 485 794 545 Q884 653 801 730 L798 682 Q793 718 742 741 L754 718 Q716 761 654 748 Q674 740 673 723 Q637 759 580 748 L594 733 C520 758 455 727 409 747 L424 729 Q389 749 336 737 L352 726 Q313 749 249 709 L269 727 C168 700 176 620 237 529Z";
const base =
  path(cap, fill("hairshade"), ink) +
  path(
    "M235 483 Q122 746 395 718 Q357 720 326 652 Q331 689 346 713 Q279 671 337 560 L410 673 L438 733 L501 738 L621 720 Q682 720 710 627 L737 656 Q734 705 691 732 Q801 693 791 526Z",
    fill("shadow"),
  ) +
  line(
    "M345 730 Q315 715 316 678 M382 724 Q366 706 367 677 M659 709 Q669 669 668 654 M589 738 Q624 738 624 692 M421 741 Q400 726 401 704",
    ink,
    3.3,
    0.8,
  ) +
  line(cap, ink, 3.7);
const tress =
  "M151 732 Q101 682 179 586 Q190 490 244 448 L337 588 Q331 706 394 749 Q301 750 270 671 Q280 711 309 724 Q262 722 238 690 L247 712 Q226 701 218 675 Q183 697 206 724 Q160 703 175 647 Q133 690 151 732Z";
const lock =
  path(tress, fill("snow"), ink) +
  path(
    "M163 655 Q237 627 227 497 L316 451 L334 585 Q331 707 374 741 Q302 706 294 629 Q270 686 289 707 Q253 683 244 625 Q224 659 235 691 Q188 671 223 591 Q169 681 196 714 Q169 691 181 630Z",
    "#c6bddf",
  ) +
  path("M174 616 Q123 681 144 706 Q150 655 174 616Z", light) +
  path("M249 570 Q230 677 283 701 Q258 663 263 589Z", "#eee9fd") +
  line(tress, ink, 3.7) +
  line(
    "M209 704 Q191 669 228 602 M238 684 Q229 668 231 638 M271 671 Q255 641 267 591",
    "#806898",
    2.6,
  );
export const bob: Art[] = [
  {
    ...section,
    id: "BobBack",
    svg: base,
    binding: sway("ParamHairSide", 427, 318, 18),
  },
  {
    ...section,
    id: "TressL",
    svg: lock,
    binding: hanging(sway("ParamHairSide", 423, 328, 44), 231, 495, 127),
  },
  {
    ...section,
    id: "TressR",
    svg: group("translate(-8 13)", flip(lock, 503)),
    binding: hanging(sway("ParamHairSide", 423, 328, 49), 781, 504, -127),
  },
];
