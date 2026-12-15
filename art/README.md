# Hana artwork and animation

[The reference study](concept/README.md) guides the design. The character is drawn in separate layers in `src/`. The study image is never loaded by the renderer. The artwork, rig and motion data are authored here and compiled to the files below.

| Path | Purpose |
| --- | --- |
| `Hana.psd` | Transparent layered character art |
| `Hana.cmo3` | Editable model with drawable meshes and parameter keys |
| `Hana.can3` | Animation project with thirteen scenes linked to the adjacent model |
| `../model/` | Runtime MOC3, textures, model index, parameter names, motions, expressions and physics |
| `tools/` | PSD and project export, rig and compiler integration |

Keep the three source files together. Changes made in an editor are independent of the generator. Back up those changes before rebuilding because the exporter replaces the project files. GUIDs may change across compilations.

The four Peek scenes turn the rig about the center of the drawing at (512, 768). This pivot rests on the desktop edge. The Hold deformer keeps the paws there while the Pull deformer lifts the torso. The top pose also turns the loose locks and ribbon ends about their roots. Scrub PeekCloser over a held pose to adjust the second reach. The renderer uses the same parameter curves in both directions.

## Rebuild from source

Use Linux x86-64, Bun, Node.js, npm, JDK 25 and Kotlin 2.5.0 (`kotlinc` on PATH). `tools/compile.sh` downloads [Umamo 0.6.0](https://github.com/umamoorg/umamo) and [PSD2Live 3.14.0](https://github.com/tsunehimatoi/psd2live) and verifies their SHA-256 before compilation. To reuse the two JARs offline, set `UMAMO_JAR` and `PSD2LIVE_JAR` to their absolute paths. These build tools stay outside the extension package.

```sh
cd art
npm ci
bun run check
bun run model
cd ../web
npm ci
bun run test
bun run build
```

The player instantiates the exported MOC3 with the unmodified [PurismCore](../runtime/LICENSE) runtime. The SHA-256 of `runtime/purismcore.js` is `48ce3fcad8e420c4870d4c7895bafa490527dec21901f965b3ac158554f5de79`. The browser uses the deformed mesh vertices for drawing and hit tests. Rebuild the UI after changing runtime assets.
