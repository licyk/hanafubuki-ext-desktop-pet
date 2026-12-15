import { sway, hanging, hinge } from "../rigging/body";
import type { Art } from "../rigging/mesh";
import { ellipse, fill, line, path, rosette } from "./ink";

const wine = "#81233f";
const silk =
  "M790 402 C861 438 930 574 939 672 L915 667 L885 700 C898 571 820 481 790 402Z";
const far =
  path(silk, fill("ribbon"), wine) +
  path(
    "M813 432 Q872 469 892 544 L863 526 Q892 591 889 646 Q887 558 813 432Z",
    fill("redShade"),
  ) +
  line("M909 569 Q923 594 930 636", "#ff8f9c", 3.2) +
  line(silk, wine, 3.6);
const knotBack =
  path(
    "M794 396 Q855 380 912 393 Q946 401 918 452 Q912 473 901 474 Q871 473 804 420Z",
    fill("red"),
    wine,
    4.1,
  ) +
  path(
    "M800 409 Q846 395 903 429 Q919 442 920 435 Q907 471 898 469 Q855 455 801 417Z",
    fill("redShade"),
  ) +
  path("M820 411 Q898 398 907 430 Q903 462 881 451Z", "#91223c", wine, 3) +
  line("M838 396 Q880 387 909 401", "#ffa0a1", 4.6) +
  ellipse(920, 408, 5, 3, "#ffcdc4", 24);
const ends =
  "M781 401 C828 455 851 507 863 627 L841 624 L811 645 Q829 549 781 401Z";
const near =
  path(ends, fill("red"), wine, 3.7) +
  path("M783 406 Q822 449 846 527 Q821 492 803 480Z", fill("redShade")) +
  path("M825 544 Q850 589 858 621 L843 567Z", "#ff9b91") +
  line("M833 499 Q852 550 855 579", "#ff8395", 4);
const bow =
  path(
    "M793 406 C813 387 880 462 895 482 Q897 495 875 519 Q861 529 802 439Z",
    fill("red"),
    wine,
  ) +
  path("M858 504 Q880 482 891 485 L878 513 L869 515Z", "#b32b4d") +
  line("M826 421 L884 479", "#ff8592", 5) +
  ellipse(799, 412, 21, 18, fill("red"), 27, 1, wine, 4);
const section = { group: "Sakura", parent: "Flower" };
export const flowers: Art[] = [
  {
    ...section,
    id: "RibbonFar",
    svg: far,
    binding: hanging(sway("ParamRibbon", 402, 296, 57), 790, 402, -139),
  },
  {
    ...section,
    id: "RibbonLoop",
    svg: knotBack,
    binding: hinge("ParamRibbon", 804, 416, -6),
  },
  {
    ...section,
    id: "RibbonNear",
    svg: near,
    binding: hanging(sway("ParamRibbon", 405, 235, 51), 781, 401, -152),
  },
  { ...section, id: "RibbonFold", svg: bow },
  {
    ...section,
    id: "SakuraPin",
    svg:
      ellipse(780, 364, 72, 80, "#61417c", -25, 0.19) +
      rosette(760, 351, 1.65, 10),
  },
  {
    ...section,
    id: "SakuraClip",
    svg:
      ellipse(776, 477, 44, 40, "#61417c", -5, 0.25) +
      rosette(778, 462, 1, -17),
    binding: hinge("ParamRibbon", 763, 409, 9),
  },
];
