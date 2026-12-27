import type { Art } from "../rigging/mesh";
import { fill, flip, line, path, rose } from "./ink";

const upper =
  path(
    "M250 875 Q250 822 314 822 Q369 824 372 870 L365 988 C360 1060 250 1057 248 992Z",
    fill("coat"),
    rose,
    4,
  ) +
  path(
    "M251 871 Q276 918 350 911 Q302 940 289 1000 L258 1018 Q245 992 251 871Z",
    fill("coatShade"),
  ) +
  line("M294 951 Q314 917 351 921 M349 965 L361 938", "#ce7397", 3) +
  line("M348 949 L345 992", "#fff1f4", 5);

const forearm =
  path(
    "M266 721 C275 693 343 693 352 721 C363 757 400 813 378 873 C354 936 254 931 236 873 C216 813 251 758 266 721Z",
    fill("coat"),
    rose,
    4,
  ) +
  path("M256 757 Q311 804 358 741 L345 718 L270 718Z", fill("coatShade")) +
  path(
    "M234 823 Q259 900 321 886 Q361 881 376 863 Q348 935 267 900 Q230 881 234 823Z",
    "#ed9fbc",
  ) +
  line("M242 798 Q275 814 279 845 M365 778 Q340 804 342 824", "#dc86a5", 3) +
  line("M358 758 Q378 796 375 824 M257 865 Q264 882 287 890", "#fff4f7", 5);

function segment(name: string, svg: string, right: boolean): Art {
  const id = name + (right ? "R" : "L");
  return {
    id,
    group: id,
    parent: id,
    visible: false,
    svg: right ? flip(svg, 512) : svg,
    grid: [9, 12],
    binding: { axes: ["ParamGripTurn"], alpha: Math.abs },
  };
}

export const upperArms = [
  segment("GripUpperArm", upper, false),
  segment("GripUpperArm", upper, true),
];
export const forearms = [
  segment("GripForearm", forearm, false),
  segment("GripForearm", forearm, true),
];
