import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { parameters } from "../rigging/body";
import { scenes } from "./timeline";

function save(name: string, data: object) {
  const file = "../model/" + name;
  mkdirSync(file.slice(0, file.lastIndexOf("/")), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
  return name;
}
const motions = Object.fromEntries(
  Object.entries(scenes).map(([name, scene]) => [
    name,
    [
      {
        File: save("motions/" + name + ".motion3.json", scene),
        FadeInTime: name === "Land" || name.startsWith("Peek") ? 0 : 0.14,
        FadeOutTime: name === "Transfer" || name.startsWith("Peek") ? 0 : 0.19,
      },
    ],
  ]),
);
const controls = [
  "EyeLOpen",
  "EyeROpen",
  "MouthOpenY",
  "MouthForm",
  "BrowLY",
  "BrowRY",
  "Cheek",
  "Spark",
];
function expression(Name: string, values: number[]) {
  const Parameters = controls.map((id, i) => ({
    Id: "Param" + id,
    Value: values[i],
    Blend: "Overwrite",
  }));
  return {
    Name,
    File: save("expressions/" + Name + ".exp3.json", {
      Type: "Live2D Expression",
      FadeInTime: 0.17,
      FadeOutTime: 0.23,
      Parameters,
    }),
  };
}
const expressions = [
  expression("Normal", [1, 1, 0.68, 0, 0, 0, 0, 0]),
  expression("Smile", [0, 0, 0.83, 0.92, 0.4, 0.4, 0.9, 0]),
  expression("Surprise", [1, 1, 0.68, -1, 1, 1, 0.52, 1]),
  expression("Sleep", [0, 0, 0, -0.86, -0.49, -0.49, 0.24, 0]),
];

const target = (id: string) => ({ Target: "Parameter", Id: "Param" + id });
const outputShape = (id: string, scale: number, index = 1) => ({
  Destination: target(id),
  VertexIndex: index,
  Scale: scale,
  Weight: 100,
  Type: "Angle",
  Reflect: false,
});
const normalization = {
  Position: { Minimum: -8, Default: 0, Maximum: 8 },
  Angle: { Minimum: -30, Default: 0, Maximum: 30 },
};
function pendulum(
  Id: string,
  controls: [string, string, number][],
  Output: ReturnType<typeof outputShape>[],
  mobile: number,
  delay: number,
) {
  const Input = controls.map(([id, Type, Weight]) => ({
    Source: target(id),
    Weight,
    Type,
    Reflect: false,
  }));
  const Vertices = [
    {
      Position: { X: 0, Y: 0 },
      Mobility: 1,
      Delay: 1,
      Acceleration: 1,
      Radius: 0,
    },
    {
      Position: { X: 0, Y: 9 },
      Mobility: mobile,
      Delay: delay,
      Acceleration: 1,
      Radius: 9,
    },
    {
      Position: { X: 0, Y: 22 },
      Mobility: mobile * 0.9,
      Delay: delay * 1.3,
      Acceleration: 1.4,
      Radius: 13,
    },
  ];
  return { Id, Input, Output, Vertices, Normalization: normalization };
}
const PhysicsSettings = [
  pendulum(
    "PhysicsHair",
    [
      ["AngleZ", "Angle", 55],
      ["AngleX", "X", 30],
      ["Jump", "Y", 15],
    ],
    [outputShape("HairFront", 1.5), outputShape("HairSide", 2.5, 2)],
    0.83,
    0.24,
  ),
  pendulum(
    "PhysicsRibbon",
    [
      ["AngleZ", "Angle", 55],
      ["AngleY", "Y", 25],
      ["AngleX", "X", 20],
    ],
    [outputShape("Ribbon", 3, 2)],
    0.89,
    0.32,
  ),
  pendulum(
    "PhysicsUniform",
    [
      ["BodyAngleZ", "Angle", 40],
      ["Jump", "Y", 45],
      ["Wave", "X", 15],
    ],
    [outputShape("Bow", 1.7), outputShape("Skirt", 2.1, 2)],
    0.72,
    0.22,
  ),
];
const sum = (items: "Input" | "Output" | "Vertices") =>
  PhysicsSettings.reduce((n, group) => n + group[items].length, 0);
const physics = save("Hana.physics3.json", {
  Version: 3,
  Meta: {
    PhysicsSettingCount: PhysicsSettings.length,
    TotalInputCount: sum("Input"),
    TotalOutputCount: sum("Output"),
    VertexCount: sum("Vertices"),
    Fps: 30,
    EffectiveForces: { Gravity: { X: 0, Y: -1 }, Wind: { X: 0, Y: 0 } },
    PhysicsDictionary: PhysicsSettings.map(({ Id }) => ({
      Id,
      Name: Id.slice(7),
    })),
  },
  PhysicsSettings,
});

const rig = JSON.parse(readFileSync("build/rig.json", "utf-8")) as {
  pages: { name: string }[];
  layers: { id: string; group: string }[];
};
const displayInfo = save("Hana.cdi3.json", {
  Version: 3,
  Parameters: parameters.map((p) => ({ Id: p.id, GroupId: "", Name: p.name })),
  ParameterGroups: [],
  Parts: [...new Set(rig.layers.map((layer) => layer.group))].map((Name) => ({
    Id: "Part" + Name,
    Name,
  })),
});
const hit = {
  EarL: "EarL",
  EarR: "EarR",
  EarTuftL: "EarL",
  EarTuftR: "EarR",
  SakuraPin: "Head",
  SakuraClip: "Head",
  Face: "Head",
  Bangs: "Head",
  BangsL: "Head",
  BangsR: "Head",
  Sweep: "Head",
  Crown: "Head",
  SideL: "Head",
  SideR: "Head",
  BobBack: "Head",
  TressL: "Head",
  TressR: "Head",
  Cowlick: "Head",
  GripUpperArmL: "Hand",
  GripForearmL: "Hand",
  GripUpperArmR: "Hand",
  GripForearmR: "Hand",
  PawL: "Hand",
  PawR: "Hand",
  MittenL: "Hand",
  MittenR: "Hand",
  HandL: "Hand",
  CuffL: "Hand",
  Tail: "Tail",
  SailorBowL: "Body",
  SailorBowR: "Body",
  CardiganL: "Body",
  CardiganR: "Body",
  Blouse: "Body",
  SleeveR: "Body",
  SleeveL: "Body",
  Underskirt: "Body",
  StockingR: "Body",
  StockingL: "Body",
  MaryJaneR: "Body",
  MaryJaneL: "Body",
};
const HitAreas = Object.entries(hit).map(([Id, Name]) => {
  if (!rig.layers.some((layer) => layer.id === Id))
    throw Error("Missing hit mesh " + Id);
  return { Id, Name };
});
save("Hana.model3.json", {
  Version: 3,
  FileReferences: {
    Moc: "Hana.moc3",
    Textures: rig.pages.map((p) => p.name),
    Physics: physics,
    DisplayInfo: displayInfo,
    Expressions: expressions,
    Motions: motions,
  },
  Groups: [
    {
      Target: "Parameter",
      Name: "EyeBlink",
      Ids: ["ParamEyeLOpen", "ParamEyeROpen"],
    },
    { Target: "Parameter", Name: "LipSync", Ids: ["ParamMouthOpenY"] },
  ],
  HitAreas,
});
