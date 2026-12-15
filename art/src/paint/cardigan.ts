import type { Art } from "../rigging/mesh";
import {
  ellipse,
  fill,
  flip,
  group,
  ink,
  light,
  line,
  path,
  rose,
  rosette,
  skin,
} from "./ink";

const seam = "#c77894";
const section = { group: "Cardigan", parent: "Posture" };
function button(x: number, y: number) {
  return (
    ellipse(x, y + 4, 11, 13, "#d47a9a", 0, 0.56) +
    ellipse(x, y, 10.5, 12, "#eee4f1", -12, 1, "#9c5872", 2.6) +
    ellipse(x - 3, y - 4, 6, 5, light) +
    ellipse(x + 2, y + 1, 2, 2, "#d09bb1")
  );
}

function pocket(x: number, y: number, angle: number) {
  return group(
    `translate(${x} ${y}) rotate(${angle})`,
    path("M-38 -6 H38 Q37 104 0 109 Q-50 105 -38 -6", fill("coat"), seam, 2.7) +
      path("M-39 12 Q-41 7 -37 -8 L37 -8 L40 12Z", fill("coatRib"), seam, 2.7) +
      line("M-23 -6 V11 M-4 -7 V10 M17 -7 V10", "#e599b5", 2.4) +
      line("M-32 19 Q-40 103 0 103", "#fff7ee", 2, 0.76) +
      rosette(2, 49, 0.42, -18),
  );
}

export const blouse: Art[] = [
  {
    group: "Body",
    id: "Blouse",
    parent: "Posture",
    svg:
      path(
        "M376 789 Q415 749 479 747 L565 745 Q617 749 658 794 L629 855 L608 1031 C568 1048 534 1004 476 1026 Q428 1044 384 1025 L397 889Z",
        fill("shirt"),
        ink,
      ) +
      path(
        "M443 830 Q466 890 455 1001 L477 988 L492 997 Q539 906 528 874 Q532 982 549 1004 L594 976 L615 863Z",
        "#c8b7d8",
        "none",
        1,
        0.56,
      ) +
      path(
        "M388 816 Q489 868 529 880 Q580 862 654 809 L629 774 L541 811Z",
        "#b59ccc",
        "none",
        1,
        0.5,
      ),
  },
  {
    group: "Body",
    id: "Neck",
    parent: "Posture",
    svg:
      path(
        "M482 670 L571 674 L566 732 L589 748 L558 811 H487 L455 748 L485 731Z",
        fill("neck"),
        skin,
        3.4,
      ) +
      path(
        "M488 733 L485 702 L568 707 L564 740 Q543 727 533 743 Q495 735 488 733",
        "#edacb4",
      ) +
      path("M488 765 Q525 748 562 767 L536 846 H513Z", fill("shirt"), ink) +
      line("M493 779 Q527 760 558 781", "#9aa4dc", 9),
  },
];

const leftEdge =
  "M388 782 C440 759 450 815 457 865 C465 962 430 1085 391 1169 L379 1209 Q339 1211 261 1179 Q250 1174 264 1137 C226 1081 285 1050 321 973 L337 864Z";
const rightEdge =
  "M621 768 C679 773 688 856 680 902 L680 1020 C700 1062 747 1112 713 1144 L720 1171 Q708 1198 641 1210 L622 1169 C596 1088 571 978 580 882Z";
export const cardigan: Art[] = [
  {
    ...section,
    id: "CardiganL",
    svg:
      path(leftEdge, fill("coat"), rose) +
      path(
        "M376 812 C423 887 394 1011 296 1041 Q316 1000 326 972Z",
        fill("coatShade"),
        "none",
        1,
        0.7,
      ) +
      path(
        "M257 1105 Q292 1164 394 1154 L371 1194 L268 1146Z",
        "#db80a2",
        "none",
        1,
        0.76,
      ) +
      path("M367 1039 Q430 920 409 835 Q420 936 367 1039", "#fff5ef") +
      pocket(338, 1045, 16) +
      path(
        "M266 1135 Q313 1157 391 1167 L381 1206 Q349 1218 261 1179 Q254 1171 266 1135Z",
        fill("coatRib"),
        rose,
        3,
      ) +
      line(
        "M279 1142 L270 1183 M299 1150 L290 1191 M321 1156 L313 1197 M342 1161 L334 1203 M365 1165 L357 1205",
        seam,
        2.6,
        0.7,
      ) +
      path(
        "M419 811 Q449 991 359 1162 Q372 1172 393 1168 C427 1107 479 929 450 810Z",
        fill("coatRib"),
        "#b76080",
        2.9,
      ) +
      line(
        "M427 898 L455 901 M426 922 L453 926 M424 949 L451 954 M421 972 L447 978 M416 997 L442 1004 M411 1022 L438 1029 M405 1045 L431 1052 M397 1068 L423 1076 M391 1092 L415 1099 M381 1116 L408 1124 M373 1139 L398 1148",
        "#ef9ab5",
        2.7,
      ) +
      line("M369 1182 L383 1185", "#dd93a6", 3) +
      line(leftEdge, rose, 3.6),
  },
  {
    ...section,
    id: "CardiganR",
    svg:
      path(rightEdge, fill("coat"), rose) +
      path(
        "M648 819 Q686 858 666 951 L693 1052 L666 1063 Q622 931 648 819Z",
        fill("coatShade"),
      ) +
      path(
        "M635 1148 Q697 1141 722 1101 Q727 1132 704 1150 L640 1193Z",
        "#e498b1",
      ) +
      path("M608 829 Q603 957 639 1053 Q619 976 623 846Z", "#ffedf3") +
      group("translate(195 326) scale(.71)", pocket(687, 1022, -18)) +
      path(
        "M627 1165 Q692 1151 710 1136 L720 1171 Q703 1199 642 1211Z",
        fill("coatRib"),
        rose,
        3.1,
      ) +
      line(
        "M665 1160 L675 1200 M682 1154 L694 1190 M699 1146 L710 1178",
        seam,
        2.6,
        0.7,
      ) +
      path(
        "M580 832 Q568 997 626 1170 Q643 1173 662 1161 Q612 990 620 821Z",
        fill("coatRib"),
        "#b76080",
        2.9,
      ) +
      line(
        "M580 903 L619 897 M581 925 L620 920 M583 951 L621 944 M586 974 L622 966 M594 1044 L633 1037 M610 1117 L645 1108",
        "#e991b1",
        2.8,
      ) +
      line(rightEdge, rose, 3.5),
  },
  {
    ...section,
    id: "Buttons",
    svg: button(607, 1005) + button(624, 1078) + button(642, 1145),
  },
];

const sailor =
  path(
    "M483 730 C472 717 400 749 382 779 L379 806 L391 784 Q433 825 524 854 L529 849 Q492 774 483 730Z",
    fill("shirt"),
    ink,
    3.4,
  ) +
  path(
    "M386 780 Q414 754 478 734 L496 788 C444 764 446 752 386 780",
    "#e5d7ed",
  ) +
  line("M407 761 Q456 804 513 826", "#9baae8", 9) +
  line("M415 755 Q466 800 509 815", "#c5ceef", 3.5) +
  line("M453 744 L480 741", light, 4);
export const collar: Art[] = [
  {
    group: "Sailor",
    id: "Collar",
    parent: "Posture",
    svg: sailor + flip(sailor, 528),
  },
];
const redInk = "#7e223e";
const bowSection = { group: "Bow", parent: "Garnet" };
const ribbonEnd =
  path(
    "M497 857 Q473 887 441 957 L470 964 L499 987 Q523 916 530 852Z",
    fill("red"),
    redInk,
    3.5,
  ) +
  path("M515 884 Q476 944 476 911 L490 864 L525 868Z", fill("redShade")) +
  line("M455 947 L478 905", "#fa7a83", 3.4);
const loop =
  path(
    "M523 849 Q469 817 439 842 C429 856 446 910 451 912 C475 914 516 891 530 868Z",
    fill("red"),
    redInk,
    3.6,
  ) +
  path("M519 865 Q491 847 483 864 Q482 875 519 865Z", fill("redShade")) +
  path("M450 908 Q496 894 518 866 Q497 878 451 892Z", "#b91f47") +
  line("M447 851 Q454 835 485 844", "#ff9c9f", 5) +
  ellipse(445, 864, 3, 5, "#ffc9be");
export const bow: Art[] = [
  { ...bowSection, id: "SailorTieL", svg: ribbonEnd },
  { ...bowSection, id: "SailorTieR", svg: flip(ribbonEnd, 528) },
  { ...bowSection, id: "SailorBowL", svg: loop },
  { ...bowSection, id: "SailorBowR", svg: flip(loop, 528) },
  {
    ...bowSection,
    id: "SailorKnot",
    svg:
      path(
        "M513 847 Q528 843 543 847 Q548 865 540 879 L517 879 Q511 871 513 847Z",
        fill("red"),
        redInk,
        3.5,
      ) +
      line("M519 852 Q526 850 536 852", "#ff9e9e", 3.5) +
      ellipse(528, 863, 7, 7, fill("pearl"), 0, 1, "#b0395e", 1.5),
  },
];
