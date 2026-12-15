import { sway, hanging, hinge } from "../rigging/body";
import type { Art } from "../rigging/mesh";
import { ellipse, fill, flip, group, ink, light, line, path } from "./ink";

const shade = "#a195bc";
const rear =
  "M534 160 C471 103 312 205 242 298 C169 399 107 420 88 521 Q88 579 151 584 C65 539 129 469 187 410 Q111 549 189 606 Q186 573 210 523 Q216 664 370 664 Q312 643 300 563 Q266 523 322 385 Q422 229 534 192Z";
const wind =
  path(rear, fill("hair"), ink, 4.1) +
  path("M92 516 Q82 560 139 581 Q101 563 117 499Z", "#c6bddf") +
  path(
    "M189 408 Q267 333 312 264 Q219 440 155 562 Q135 490 189 408Z",
    "#dfd6f2",
  ) +
  path("M207 441 Q154 550 161 576 Q188 556 234 429Z", "#aea4ce") +
  path("M154 497 Q193 387 271 328 L216 394 Q157 471 154 497", light) +
  path("M172 472 Q229 335 330 249 L292 251 Q236 305 172 472Z", light) +
  line("M98 507 Q135 409 189 374", light, 4, 0.8) +
  line("M183 414 L204 391 M131 564 Q102 508 187 410", shade, 2.4) +
  line(rear, ink, 3.6);
const outward = "M268 426 C251 557 129 659 77 601 C100 670 235 620 269 530Z";
const wisp =
  path(outward, fill("hairlight"), ink, 3.6) +
  path("M248 476 Q226 583 145 623 Q241 593 259 509Z", "#d6cde8");
const sideShape =
  "M524 159 C434 105 274 259 230 392 Q177 534 252 609 L239 571 Q259 652 371 663 Q322 642 316 599 L349 614 C267 545 317 404 358 329 Q395 264 469 230Z";
const side =
  path(sideShape, fill("snow"), ink, 3.6) +
  path("M267 428 Q227 551 249 592 Q211 565 218 459 L240 499Z", "#d1c6e6") +
  path(
    "M316 363 Q249 520 332 601 Q260 567 267 488 Q267 556 287 558 Q276 456 316 363Z",
    "#ded4ed",
  ) +
  path("M244 530 Q251 614 326 643 Q262 627 244 530Z", "#fffefe") +
  path("M286 541 Q322 603 310 606 Q278 566 286 541Z", "#fff9fc") +
  line(
    "M242 584 Q234 515 266 435 M301 590 Q277 563 272 526",
    shade,
    2.6,
    0.87,
  ) +
  ellipse(277, 325, 12, 31, light, 31, 0.83) +
  ellipse(254, 367, 5, 10, light, 29) +
  line(sideShape, "#705779", 3.2);
const fringeL =
  "M537 153 C451 96 264 309 308 467 Q316 509 350 522 C334 472 375 391 387 351 Q383 451 426 497 Q408 421 434 386 Q473 296 542 225Z";
const left =
  path(fringeL, fill("hairlight"), "#6c5476", 3.5) +
  path(
    "M355 375 Q343 457 347 493 L310 466 Q296 374 348 299 Q310 395 325 453Z",
    "#f0e2f7",
  ) +
  path(
    "M363 248 Q435 135 508 166 Q462 164 406 215 Q407 195 363 248Z",
    "#e6dcf4",
  ) +
  line("M310 438 C316 308 399 210 474 178", shade, 2.7) +
  line("M395 337 Q385 398 406 446", "#ebdbee", 5) +
  ellipse(359, 318, 10, 21, light, 23, 0.98) +
  ellipse(374, 294, 4, 8, light, 32) +
  ellipse(319, 370, 5, 8, light, 21, 0.78);
const root =
  "M516 157 C573 107 679 175 739 242 C795 305 832 386 768 490 Q740 507 716 525 Q749 409 642 304 Q546 255 514 240Z";
const crown =
  path(root, fill("snow"), ink, 3.7) +
  path("M586 144 Q727 212 751 302 Q710 251 649 231 L651 210Z", "#f0eaf9") +
  line("M557 141 Q605 143 648 174", light, 4);
const fringeR =
  "M540 173 C633 119 755 339 712 473 Q699 500 683 511 Q693 453 649 387 Q644 481 577 530 Q618 439 574 326Z";
const right =
  path(fringeR, fill("hairlight"), ink, 3.7) +
  path("M585 181 Q649 228 682 323 Q649 232 585 181Z", "#b2a5cd") +
  path("M647 353 Q627 436 602 498 Q652 447 647 353Z", "#e7d8ee") +
  line("M648 389 Q646 333 616 279", shade, 2.4) +
  ellipse(666, 308, 12, 26, light, -22, 0.88) +
  ellipse(644, 321, 7, 15, light, -30) +
  ellipse(677, 339, 5, 9, light, -24);
const middle =
  "M535 173 C602 115 703 373 554 528 Q591 452 578 378 Q574 458 543 506 Q548 538 569 548 Q549 550 530 541 L550 555 Q509 552 490 531 L458 546 Q475 533 478 518 Q396 426 424 308 Q457 215 535 173Z";
const core =
  path(middle, fill("hair"), "#785e82", 3.4) +
  path(
    "M584 240 Q617 297 600 400 Q605 462 568 498 Q620 440 617 316Z",
    "#e9def1",
  ) +
  path(
    "M424 346 L473 391 Q509 360 552 264 Q546 363 474 421 Q485 471 478 514 Q429 464 424 346Z",
    "#e8daee",
  ) +
  path("M502 488 L490 531 L473 539 Q491 526 502 488Z", "#c1a7c7") +
  path("M539 445 Q540 519 566 545 Q549 543 542 532Z", "#e2cfe6") +
  path(
    "M491 377 Q487 435 505 480 L516 447 Q518 494 536 506 L525 389Z",
    "#fff7f4",
    "none",
    1,
    0.62,
  ) +
  line(
    "M480 517 Q488 470 475 384 M543 507 Q538 486 538 453 M580 384 L581 365 M490 531 Q500 524 506 510",
    shade,
    2.4,
  ) +
  ellipse(564, 317, 7, 16, light, 1, 0.97) +
  ellipse(589, 312, 3.6, 8, light, -4, 0.9);
const curl =
  "M543 179 C593 248 488 402 428 414 Q415 336 430 279 Q441 200 520 177 Q489 170 448 199 Q480 163 517 161 L520 153 Q533 141 562 145 L591 166 Q579 154 543 179Z";
const sweep =
  path(curl, fill("hairlight")) +
  path("M554 202 C557 322 481 377 438 411 Q548 370 554 202Z", "#c8b8dc") +
  path("M457 360 Q537 302 536 223 Q528 322 457 360Z", "#fffefe") +
  line(
    "M542 188 C585 292 493 388 431 413 Q543 335 537 208 M423 404 Q398 227 510 185",
    shade,
    2.65,
  ) +
  ellipse(445, 311, 18, 37, light, 17, 0.98) +
  ellipse(477, 310, 9, 19, light, 16, 0.95) +
  ellipse(499, 308, 4, 9, light, 10);
const cowlick =
  path(
    "M525 169 C573 86 433 8 385 107 C403 36 496 18 543 78 Q580 127 525 169Z",
    fill("hairlight"),
    ink,
    3.7,
  ) +
  path(
    "M527 165 C559 124 519 82 498 72 Q541 86 546 126 L546 108 Q552 134 527 165Z",
    "#cac0df",
  ) +
  path("M406 72 Q439 38 490 48 Q436 47 406 72Z", light) +
  line("M439 60 Q470 48 503 69", "#ad9ebc", 2.7);

const hair = { group: "Fringe", parent: "Turn" };
export const fringe: Art[] = [
  {
    ...hair,
    id: "WindL",
    svg: wind,
    binding: sway("ParamHairSide", 260, 368, 41),
  },
  {
    ...hair,
    id: "WindR",
    svg: group("translate(36 -5)", flip(wind, 500)),
    binding: sway("ParamHairSide", 260, 368, 36),
  },
  {
    ...hair,
    id: "WispL",
    svg: wisp,
    binding: hanging(sway("ParamHairSide", 360, 263, 54), 250, 427, 91),
  },
  {
    ...hair,
    id: "WispR",
    svg: group("translate(2 -55)", flip(wisp, 519)),
    binding: hanging(sway("ParamHairSide", 350, 238, 53), 788, 393, -91),
  },
  {
    ...hair,
    id: "SideL",
    svg: side,
    binding: hanging(sway("ParamHairSide", 275, 384, 33), 274, 333, 15),
  },
  {
    ...hair,
    id: "SideR",
    svg: flip(side, 522),
    binding: hanging(sway("ParamHairSide", 275, 384, 37), 780, 333, -15),
  },
  { ...hair, id: "Crown", svg: crown },
  {
    ...hair,
    id: "BangsL",
    svg: left,
    binding: hanging(sway("ParamHairFront", 237, 277, 22), 340, 237, 10),
  },
  {
    ...hair,
    id: "BangsR",
    svg: right,
    binding: hanging(sway("ParamHairFront", 227, 293, 19), 657, 242, -10),
  },
  {
    ...hair,
    id: "Bangs",
    svg: core,
    binding: hanging(sway("ParamHairFront", 240, 307, 27), 509, 284, 9),
  },
  {
    ...hair,
    id: "Sweep",
    svg: sweep,
    binding: sway("ParamHairFront", 178, 231, 18),
  },
  {
    ...hair,
    id: "Cowlick",
    svg: cowlick,
    binding: hanging(hinge("ParamHairFront", 528, 160, 12), 528, 166, 18),
  },
];
