import io.github.psd2live.format.model.*
import io.github.psd2live.targets.cubism.Can3
import io.github.psd2live.targets.cubism.cmo3.format.caff.CaffCodec
import java.io.File
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.float
import org.umamo.format.moc3.json.*
import org.umamo.runtime.model.PuppetModel

private inline fun <reified T> File.readSidecar(path: String): T =
    Json.decodeFromString<T>(resolve(path).readText())

private fun track(curve: MotionCurve): Curve {
    check(curve.target == "Parameter")
    val v = curve.segments.map { it.float }
    val keys =
        v.drop(2).chunked(7).map { point ->
            check(point.first() == 1f)
            CurveSegment.Bezier(point[1], point[2], point[3], point[4], point[5], point[6])
        }
    return Curve(curve.id, v[0], v[1], keys)
}

fun animator(puppet: PuppetModel, dir: File): ByteArray {
    val manifest = dir.readSidecar<Model3Json>("Hana.model3.json").fileReferences
    val controls =
        puppet.parameters.map { Parameter(it.id.raw, it.name, it.min, it.max, it.default) }
    val known = controls.map { it.id }.toSet()
    val info = dir.readSidecar<Cdi3Json>(manifest.displayInfo!!)
    check(info.parameters.map { it.id }.toSet() == known)
    val physics = dir.readSidecar<Physics3Json>(manifest.physics!!)
    physics.physicsSettings.forEach { setting ->
        check(
            setting.input.all { it.source.id in known } &&
                setting.output.all { it.destination.id in known }
        )
    }
    manifest.expressions!!.forEach {
        val exp = dir.readSidecar<Exp3Json>(it.file)
        check(exp.parameters.all { p -> p.id in known })
    }
    val clips =
        manifest.motions!!.map { (name, files) ->
            val file = files.single()
            val motion = dir.readSidecar<Motion3Json>(file.file)
            val meta = motion.meta
            val curves = motion.curves.map(::track)
            check(curves.sumOf { it.segments.size } == meta.totalSegmentCount)
            Clip(
                name,
                name,
                name,
                name,
                meta.duration.float,
                meta.fps.float,
                meta.loop,
                file.fadeInTime?.float,
                file.fadeOutTime?.float,
                curves,
            )
        }
    val rig = RigIR(Canvas(puppet.canvasWidth, puppet.canvasHeight), controls, clips = clips)
    check(Can3.losses(rig).isEmpty())
    val project = checkNotNull(Can3.write(rig, "Hana", emptyMap()))
    val xml =
        CaffCodec.read(project).entries.single { it.path == "main.xml" }.content.decodeToString()
    check("Hana.cmo3" in xml && clips.all { "Hana." + it.name in xml })
    println(
        "Read CAN3 and all Cubism sidecars. " +
            clips.size +
            " scenes, " +
            clips.sumOf { it.curves.size } +
            " tracks."
    )
    return project
}
