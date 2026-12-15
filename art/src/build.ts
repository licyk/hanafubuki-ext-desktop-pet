import { parameters, zones } from "./rigging/body";
import { build } from "./rigging/artwork";
import { tail, legs, skirt } from "./paint/base";
import { blouse, cardigan, bow, collar } from "./paint/cardigan";
import { defs } from "./paint/ink";
import { arm, shoulder, wave } from "./paint/arms";
build(
  {
    parameters,
    zones,
    layers: [
      tail,
      ...legs,
      ...skirt,
      ...arm,
      ...blouse,
      ...cardigan,
      shoulder,
      ...collar,
      ...bow,
      ...wave,
    ],
  },
  defs,
);
