import type { Art } from "../rigging/mesh";
import { hinge } from "../rigging/body";
import { ellipse, fill, line, path, rose, skin } from "./ink";

const wrist = { group: "Wave", parent: "Wrist" };
const right = { group: "Arm", parent: "Reach" };
const rib = "#dd89a5";

export const arm: Art[] = [
  {
    ...right,
    id: "HandR",
    binding: hinge("ParamArm", 756, 1059, -12),
    svg:
      path(
        "M731 1076 C747 1087 750 1095 770 1099 Q792 1110 786 1096 L775 1082 Q831 1096 821 1077 L811 1071 Q835 1065 819 1057 L808 1054 Q817 1043 778 1042 L762 1034Z",
        fill("skin"),
        skin,
        3.7,
      ) +
      path(
        "M756 1082 Q768 1063 783 1053 L775 1043 L735 1077 L756 1091Z",
        "#f4b1b0",
      ) +
      line("M808 1054 L795 1052 M811 1071 L790 1066", "#d78e95", 2.3) +
      ellipse(765, 1087, 5, 3, "#ffb9b3", 34),
  },
  {
    ...right,
    id: "CuffR",
    svg:
      path(
        "M694 1052 C711 1009 750 992 760 1011 L784 1039 C774 1045 740 1094 733 1097 Q718 1099 694 1052Z",
        fill("coatRib"),
        rose,
        3.6,
      ) +
      path(
        "M735 1089 L703 1056 Q710 1021 738 1013 L766 1024 Q745 1031 723 1062Z",
        "#df87a5",
      ) +
      line(
        "M714 1043 L743 1076 M724 1027 L752 1062 M739 1017 L767 1046 M750 1013 L775 1036",
        rib,
        3,
      ),
  },
  {
    ...right,
    id: "SleeveR",
    grid: [9, 12],
    svg:
      path(
        "M620 805 Q638 770 655 792 C689 844 698 918 737 940 Q794 973 762 1018 C734 1016 712 1050 702 1068 Q655 1014 641 947 Q619 875 620 805Z",
        fill("coat"),
        rose,
        4,
      ) +
      path(
        "M642 846 Q644 980 697 1037 Q719 970 771 991 L760 1016 Q727 1012 701 1064 Q645 997 635 901Z",
        fill("coatShade"),
        "none",
        1,
        0.8,
      ) +
      path("M679 899 Q722 935 728 938 Q658 933 679 899", "#ee99bc") +
      line(
        "M667 829 Q685 862 693 900 M744 957 Q758 967 760 975",
        "#fff2f2",
        5,
      ) +
      line("M661 818 C680 854 648 892 657 937", "#b4557e", 2.6),
  },
];

export const shoulder: Art = {
  group: "Shoulder",
  id: "UpperArmL",
  parent: "Posture",
  svg:
    path(
      "M399 777 Q361 786 332 841 L273 905 C247 953 317 1000 357 966 C415 918 455 799 399 777Z",
      fill("coat"),
      rose,
      4,
    ) +
    path("M393 832 Q426 858 384 944 L361 958 L315 911Z", "#f3a3bd") +
    line("M354 823 Q391 814 404 872", rose, 3.2) +
    line("M387 792 Q402 798 403 809", "#fff3f4", 5),
};

const hand =
  "M262 806 L247 775 Q240 768 223 762 C207 757 211 741 227 745 L248 752 L224 732 C208 718 222 706 236 718 L262 737 L239 707 C228 692 242 684 254 694 L279 724 L267 697 C260 680 275 676 283 689 Q300 717 305 733 Q318 701 327 717 C333 725 320 736 321 754 Q325 772 308 785 L310 810Z";
export const wave: Art[] = [
  {
    group: "Wave",
    id: "SleeveL",
    parent: "Greet",
    grid: [10, 10],
    svg:
      path(
        "M226 899 Q203 849 255 799 L339 779 C361 772 370 798 383 853 Q419 929 366 962 C304 1001 248 948 226 899Z",
        fill("coat"),
        rose,
        4,
      ) +
      path(
        "M232 906 C254 928 288 919 326 957 Q363 940 392 917 C388 981 281 1007 232 906Z",
        fill("coatShade"),
        "none",
        1,
        0.74,
      ) +
      path(
        "M251 815 Q223 894 302 850 Q343 826 351 799 L335 782Z",
        "#d8759a",
        "none",
        1,
        0.5,
      ) +
      path(
        "M357 822 Q315 900 357 908 Q379 888 357 822Z",
        "#e682a6",
        "none",
        1,
        0.37,
      ) +
      line("M243 835 Q224 858 234 884 M357 807 L363 828", "#ffefee", 5) +
      ellipse(246, 905, 9, 4, "#fff0ed", 39, 0.8),
  },
  {
    ...wrist,
    id: "CuffL",
    svg:
      path(
        "M247 795 Q241 770 282 763 Q329 749 334 771 L344 807 Q336 846 259 842 Q247 836 247 795Z",
        fill("coatRib"),
        rose,
        3.6,
      ) +
      path(
        "M249 789 Q266 810 336 781 Q319 744 271 765 Q250 768 249 789",
        "#b5577b",
      ) +
      line(
        "M260 805 L267 838 M277 804 L288 841 M296 799 L307 835 M314 793 L325 826 M330 784 L339 813",
        rib,
        2.6,
      ) +
      line("M254 794 Q278 815 329 788", "#ffecf2", 4),
  },
  {
    ...wrist,
    id: "HandL",
    grid: [10, 9],
    binding: {
      axes: ["ParamWave"],
      at: (x, y, w) => [
        x + w * (x - 272) * 0.1 * Math.max(0, (759 - y) / 54),
        y - w * 4 * Math.max(0, (738 - y) / 48),
      ],
    },
    svg:
      path(hand, fill("skin"), skin, 3.7) +
      path(
        "M302 727 Q301 767 287 773 Q273 757 302 727",
        "#ffb7b8",
        "none",
        1,
        0.66,
      ) +
      ellipse(269, 765, 6, 9, "#ff9da6", 26, 0.28) +
      line("M305 733 Q302 739 301 747", "#cb757c", 2) +
      path("M246 775 Q274 815 313 776 L311 812 L259 812Z", fill("coatRib")) +
      line("M247 775 Q271 813 314 778", skin, 3.2) +
      line("M261 792 L267 808 M278 797 L284 812 M297 792 L302 808", rib, 2.8),
  },
];
