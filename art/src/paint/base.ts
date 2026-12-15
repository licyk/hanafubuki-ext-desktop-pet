import { clamp } from "../rigging/body";
import type { Art } from "../rigging/mesh";
import {
  blue,
  ellipse,
  fill,
  flip,
  ink,
  light,
  line,
  path,
  silk,
  star,
} from "./ink";

const tailShape =
  "M359 1068 C283 1146 169 1115 174 1047 Q179 1071 193 1072 Q169 1035 199 1019 Q219 1008 224 1021 C267 1008 257 938 202 921 C153 904 98 936 76 989 L97 972 Q53 1027 91 1084 L91 1057 Q98 1129 158 1150 L135 1147 Q157 1176 211 1173 L184 1180 Q294 1212 384 1112Z";
export const tail: Art = {
  group: "Tail",
  id: "Tail",
  parent: "Posture",
  grid: [14, 13],
  binding: {
    axes: ["ParamTail"],
    at: (x, y, f) => {
      const w = clamp((362 - x) / 218),
        tip = clamp((1082 - y) / 150);
      return [
        x + f * (tip * 62 - 17) * w,
        y + f * w * (23 + 28 * tip) - f * f * tip * 13,
      ];
    },
  },
  svg:
    path(tailShape, fill("hair"), ink, 4.3) +
    path(
      "M104 1095 Q112 1110 130 1112 Q104 1021 162 975 L157 1009 Q188 944 234 952 Q270 992 226 1018 Q213 993 187 1022 Q156 1058 199 1091 Q175 1081 166 1068 Q188 1149 300 1103 L374 1104 Q295 1208 195 1179 L229 1170 Q164 1175 143 1151 L174 1155 Q135 1144 104 1095Z",
      fill("hairshade"),
    ) +
    path("M116 970 Q155 916 205 939 Q163 937 125 976Z", light) +
    ellipse(107, 988, 5, 11, light, 24) +
    path(
      "M178 1125 Q204 1130 238 1118 L220 1131 Q274 1126 296 1115 Q244 1162 178 1125",
      "#eee7fc",
    ) +
    line(tailShape, ink, 3.8),
};
function maryJane(left: boolean): Art[] {
  const id = left ? "L" : "R";
  const leg =
    path(
      "M374 1227 C392 1286 362 1306 398 1396 Q405 1412 403 1458 Q427 1497 474 1464 Q469 1404 468 1398 Q469 1343 481 1253Z",
      fill("sock"),
      ink,
    ) +
    path(
      "M381 1263 L477 1258 L473 1314 L413 1293 L385 1301Z",
      "#c3b4d6",
      "none",
      1,
      0.64,
    ) +
    path(
      "M386 1311 Q391 1375 413 1405 Q416 1431 412 1441 L406 1432 Q408 1416 396 1383 Q379 1325 386 1311",
      "#e5d7ec",
    ) +
    line("M397 1331 Q398 1349 406 1365", light, 5);
  const shoe =
    path(
      "M402 1463 Q395 1518 466 1512 Q501 1512 487 1470Z",
      "#464562",
      "#242139",
      4,
    ) +
    path(
      "M402 1436 Q427 1412 472 1429 Q477 1447 485 1462 Q506 1506 450 1502 Q391 1503 402 1436Z",
      fill("shoe"),
      "#32223f",
      4.2,
    ) +
    path(
      "M418 1445 Q440 1434 472 1441 Q494 1474 445 1470 Q419 1468 418 1445Z",
      fill("sock"),
      "#28213e",
      3,
    ) +
    line("M410 1472 Q419 1493 443 1493", "#7379ab", 3) +
    ellipse(439, 1480, 9, 5, "#a8b8ed", 13) +
    ellipse(456, 1483, 3.5, 2.7, "#9395d0") +
    line("M424 1435 Q448 1424 464 1433", "#9293c8", 3);
  const bow =
    path(
      "M407 1431 Q380 1404 390 1447 Q393 1462 407 1441 Q431 1460 428 1442 Q435 1402 407 1431Z",
      fill("red"),
      "#6e2948",
      3.4,
    ) +
    ellipse(408, 1436, 6, 8, fill("red"), 12, 1, "#6e2948", 2.5) +
    line("M393 1428 L396 1432 M421 1427 L417 1431", "#ffbdbd", 3) +
    star(409, 1435, 3.8);
  const asSide = (svg: string) => (left ? svg : flip(svg, 500));
  const foot = { group: "Legs", parent: "Spring" };
  return [
    { ...foot, id: "Stocking" + id, svg: asSide(leg) },
    { ...foot, id: "MaryJane" + id, svg: asSide(shoe) },
    { ...foot, id: "ShoeBow" + id, svg: asSide(bow) },
  ];
}
export const legs = [...maryJane(true), ...maryJane(false)];
const pleats = [
  [
    "M363 1006 L425 1013 L339 1247 Q301 1245 282 1230Z",
    "M365 1073 Q339 1206 299 1234 Q307 1212 321 1164Z",
  ],
  [
    "M388 999 L453 1013 L367 1269 Q329 1264 306 1249Z",
    "M376 1123 L339 1259 L357 1261 L396 1119Z",
  ],
  [
    "M431 1001 L473 999 L414 1279 Q371 1275 352 1267Z",
    "M429 1072 L393 1274 L411 1276Z",
  ],
  [
    "M467 1009 L499 998 L495 1285 Q447 1285 424 1278Z",
    "M484 1012 L488 1200 L494 1198 L497 1012Z",
  ],
];
function skirtPanels(side: "L" | "R"): Art[] {
  return pleats.map(([d, shade], i) => {
    const fabric =
      path(d, fill("skirt"), blue, 3.3) +
      path(shade, "#8192cc", "none", 1, 0.48) +
      line("M292 1216 Q344 1250 497 1260", "#eeeefa", 5, 0.6).replace(
        "<path",
        `<path clip-path="url(#Pleat${side}${i})"`,
      );
    return {
      group: "Uniform",
      id: "Pleat" + side + i,
      parent: "Uniform",
      svg:
        `<defs><clipPath id="Pleat${side}${i}">${path(d, "#fff")}</clipPath></defs>` +
        (side === "L" ? fabric : flip(fabric, 498)),
    };
  });
}
export const skirt: Art[] = [
  {
    group: "Uniform",
    id: "Underskirt",
    parent: "Uniform",
    svg:
      path(
        "M361 976 L636 976 L701 1234 Q505 1333 294 1234Z",
        fill("pleat"),
        silk,
        3.7,
      ) + line("M346 1245 Q531 1300 645 1247", "#7375b4", 5),
  },
  ...skirtPanels("L"),
  ...skirtPanels("R"),
  {
    group: "Uniform",
    id: "Waist",
    parent: "Uniform",
    svg:
      path(
        "M369 992 L621 985 L654 1124 Q613 1060 537 1041 L485 1038 L420 1061 L398 1141 L360 1112Z",
        "#495899",
        "none",
        1,
        0.32,
      ) +
      path(
        "M394 959 H613 V1034 Q571 1049 533 1033 Q453 1024 395 1052Z",
        fill("pleat"),
        blue,
        3,
      ),
  },
];
