import java.io.File
import kotlinx.serialization.json.*
import org.umamo.format.cmo3.Cmo3
import org.umamo.format.cmo3.model.custom.CModelSource
import org.umamo.format.moc3.Moc3
import org.umamo.format.moc3.moc.MocVersion
import org.umamo.format.png.PngCodec
import org.umamo.interop.cmo3.export.Cmo3Conversion
import org.umamo.interop.cmo3.export.Cmo3PageImage
import org.umamo.interop.cmo3.`import`.Cmo3Import
import org.umamo.interop.moc3.export.Moc3Export
import org.umamo.runtime.model.*

private fun JsonObject.str(name: String) = getValue(name).jsonPrimitive.content

private fun JsonObject.i(name: String) = getValue(name).jsonPrimitive.int

private fun JsonObject.f(name: String) = getValue(name).jsonPrimitive.float

private fun JsonObject.objects(name: String) = getValue(name).jsonArray.map { it.jsonObject }

private fun JsonObject.floats(name: String) =
    getValue(name).jsonArray.map { it.jsonPrimitive.float }.toFloatArray()

private fun JsonObject.ints(name: String) =
    getValue(name).jsonArray.map { it.jsonPrimitive.int }.toIntArray()

private fun JsonObject.parent() = this["parent"]?.jsonPrimitive?.contentOrNull?.let(::DeformerId)

private fun JsonObject.axes() =
    objects("axes").map { KeyformAxis(ParameterId(it.str("id")), it.floats("keys")) }

private fun warp(item: JsonObject): Deformer {
    val cells =
        item.objects("forms").map {
            KeyformCell(it.ints("at"), WarpLatticeForm(it.floats("points")))
        }
    return Deformer.Warp(
        DeformerId(item.str("id")),
        item.str("id"),
        item.parent(),
        null,
        item.i("rows"),
        item.i("cols"),
        true,
        KeyformGrid(item.axes(), cells),
    )
}

private fun drawable(layer: JsonObject, index: Int): Drawable {
    val id = layer.str("id")
    val mesh =
        DrawableMesh(
            layer.floats("positions"),
            layer.floats("local"),
            layer.floats("uv"),
            layer.ints("indices"),
        )
    val forms = layer.objects("forms")
    val axes = layer.axes()
    val geometry =
        if (forms.isEmpty()) null
        else
            KeyformGrid(
                axes,
                forms.map {
                    KeyformCell(it.ints("at"), MeshDeltaForm(it.floats("delta")))
                },
            )
    val opacity =
        if (forms.any { it.f("alpha") != 1f }) {
            val grid =
                KeyformGrid<ChannelValue>(
                    axes,
                    forms.map {
                        KeyformCell(it.ints("at"), ChannelValue.Scalar(it.f("alpha")))
                    },
                )
            ChannelGrids(mapOf(FormChannel.OPACITY to grid))
        } else ChannelGrids.Empty
    return Drawable(
        DrawableId(id),
        id,
        layer.parent(),
        BlendMode.Normal,
        layer.getValue("mask").jsonArray.map { DrawableId(it.jsonPrimitive.content) },
        mesh,
        geometry,
        opacity,
        drawOrder = 300f + index,
        texturePage = layer.i("page"),
        atlasTileId = AtlasTileId(id),
    )
}

private fun model(rig: JsonObject): PuppetModel {
    val artwork = ArtSourceId("HanaSource")
    val layers = rig.objects("layers")
    val rows = layers.map {
        ArtSourceLayer(
            it.str("id"),
            it.str("id"),
            it.str("group"),
            it.i("left"),
            it.i("top"),
            it.i("width"),
            it.i("height"),
            true,
        )
    }
    val tiles = layers.map {
        val key = it.str("id")
        AtlasTile(
            AtlasTileId(key),
            key,
            it.i("width"),
            it.i("height"),
            AtlasPlacement(it.i("page"), it.f("x"), it.f("y"), 1f, 1f, 0f),
            SourceLayerRef(artwork, key, true),
        )
    }
    val parts =
        layers
            .groupBy { it.str("group") }
            .map { (name, members) ->
                Part(
                    PartId("Part" + name),
                    name,
                    members.map { OrgChild.Drawable(DrawableId(it.str("id"))) },
                )
            }
    val width = rig.f("width")
    val height = rig.f("height")
    return PuppetModel(
            parameters =
                rig.objects("parameters").map {
                    Parameter(
                        ParameterId(it.str("id")),
                        it.str("name"),
                        it.f("min"),
                        it.f("max"),
                        it.f("default"),
                    )
                },
            parts = parts,
            deformers = rig.objects("warps").map(::warp),
            drawables = layers.mapIndexed { index, layer -> drawable(layer, index) },
            rootChildren = parts.map { OrgChild.Part(it.id) },
            rootPartId = null,
            canvasWidth = width,
            canvasHeight = height,
            worldOriginX = width / 2,
            worldOriginZ = -height / 2,
            pixelsPerUnit = width,
            runtimeTarget = RuntimeTarget.Cubism40,
            atlas =
                PuppetAtlas(
                    rig.objects("pages").map { AtlasPage(it.i("width"), it.i("height")) },
                    tiles,
                ),
            sources = listOf(ArtSource(artwork, "Hana.psd", "Hana.psd", "psd", rows)),
        )
        .withDerivedRenderRoot()
}

fun main(args: Array<String>) {
    val input = File(args[0])
    val destination = File(args[1])
    val rig = Json.parseToJsonElement(input.resolve("rig.json").readText()).jsonObject
    val puppet = model(rig)
    val pages =
        rig.objects("pages").map {
            val bytes = input.resolve(it.str("name")).readBytes()
            Cmo3PageImage(bytes, it.i("width"), it.i("height"))
        }
    val (bytes, report) = Moc3Export.write(puppet, MocVersion.V40)
    require(report.isEmpty) { report.notices.take(3) }
    val decoded = Moc3.read(bytes)
    check(decoded.parameters.size == puppet.parameters.size)
    check(decoded.deformers.size == puppet.deformers.size)
    check(decoded.artMeshes.map { it.id }.toSet() == puppet.drawables.map { it.id.raw }.toSet())
    val authored =
        Cmo3Conversion.freshCmo3(
            puppet,
            pages,
            puppet.drawables.associate { it.id.raw to it.texturePage },
            "Hana",
            1797292800000L,
            0x48414e41,
            tileRasters = { key ->
                PngCodec.read(input.resolve("layers/" + key.raw + ".png").readBytes())
            },
            modelThumbnail = PngCodec.read(input.resolve("portrait.png").readBytes()),
        )
    require(authored.report.notices.isEmpty()) { authored.report.notices.take(3) }
    val source = Cmo3.write(authored.model)
    val check = Cmo3Import.fromModelSource(Cmo3.read(source).root as CModelSource)
    check(check.drawables.size == puppet.drawables.size)
    check(check.parameters.size == puppet.parameters.size)
    check(check.deformers.size == puppet.deformers.size)
    destination.mkdirs()
    for (page in rig.objects("pages")) {
        val file = page.str("name")
        input.resolve(file).copyTo(destination.resolve(file), overwrite = true)
    }
    input.resolve("Hana.cmo3").writeBytes(source)
    input.resolve("Hana.can3").writeBytes(animator(puppet, destination))
    destination.resolve("Hana.moc3").writeBytes(bytes)
    println(
        "Hana: " +
            puppet.drawables.size +
            " meshes, " +
            puppet.deformers.size +
            " warps, " +
            puppet.parameters.size +
            " parameters, " +
            pages.size +
            " texture pages. CMO3 and MOC3 read back."
    )
}
