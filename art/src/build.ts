import { upperArms, forearms } from "./paint/sleeves";
import { parameters, zones } from "./rigging/body";
import { build } from "./rigging/artwork";
import { tail, legs, skirt } from "./paint/base";
import { blouse, cardigan, bow, collar } from "./paint/cardigan";
import { defs } from "./paint/ink";
import { arm, shoulder, wave } from "./paint/arms";
import { bob } from "./paint/bob";
import { ears } from "./paint/ears";
import { eyeLayers, brows } from "./paint/eyes";
import { skinLayers, smile } from "./paint/face";
import { fringe } from "./paint/fringe";
import { paws, whenStanding } from "./paint/paws";
import { flowers } from "./paint/flowers";
build(
  {
    parameters,
    zones,
    layers: [
      whenStanding(tail),
      ...legs,
      ...skirt,
      ...arm.map(whenStanding),
      ...bob,
      ...blouse,
      ...upperArms,
      ...cardigan,
      whenStanding(shoulder),
      ...collar,
      ...bow,
      ...ears,
      ...skinLayers,
      ...eyeLayers,
      ...smile,
      ...fringe,
      ...brows,
      ...flowers,
      ...wave.map(whenStanding),
      ...forearms,
      ...paws,
    ],
  },
  defs,
);
