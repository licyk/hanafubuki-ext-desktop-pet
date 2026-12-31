<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { WindowEdge } from "../../live2d/edge";
import type { Rectangle } from "../../live2d/silhouette";
import type { Session } from "../../app/session";
import { loadCore } from "../../app/resources";
import { textureImages } from "../../live2d/assets";
import { createStage, type Stage } from "../../live2d/stage";
import { actorPointer, reactions, type Target } from "./reactions";
import type { Word } from "../../shared/words";
import Icon from "../../shared/Icon.vue";

const {
  model,
  preview = false,
  tracking = false,
  edge = null,
  menu = false,
} = defineProps<{
  model: Session;
  preview?: boolean;
  tracking?: boolean;
  edge?: WindowEdge | null;
  menu?: boolean;
}>();
const { layout, t, style } = model;
const emit = defineEmits<{
  say: [text: Word];
  outline: [rectangles: Rectangle[]];
}>();
const canvas = ref<HTMLCanvasElement>();
const status = ref<"loading" | "lost" | "failed">("loading");
const ready = ref(false);
let stage: Stage | undefined;
let dead = false;
let delay = 0,
  clearFace = 0;
let resume: (() => void) | undefined;
function dispose() {
  window.clearTimeout(clearFace);
  window.clearTimeout(delay);
  resume?.();
  stage?.dispose();
  stage = undefined;
  if (tracking) emit("outline", []);
}
function fail() {
  ready.value = false;
  status.value = "failed";
  dispose();
}
function track() {
  stage?.track(
    tracking ? (rectangles) => emit("outline", rectangles) : undefined,
  );
}
watch(() => tracking, track);
async function start() {
  try {
    await loadCore(model.api);
    const images = await textureImages();
    if (dead || !canvas.value || !layout.value) return;
    stage = createStage(
      canvas.value,
      images,
      style.value,
      {
        lost() {
          status.value = "lost";
          ready.value = false;
        },
        restored() {
          ready.value = true;
        },
        failure: fail,
      },
      preview,
    );
    stage.resize(layout.value.dpr);
    track();
    stage.place(edge);
    stage.menu(menu);
    if (!preview && !edge) stage.play("Land");
    ready.value = true;
  } catch {
    fail();
  }
}
onMounted(start);
onBeforeUnmount(() => {
  dead = true;
  dispose();
});
watch(
  () => layout.value?.dpr,
  (v) => {
    if (v) stage?.resize(v);
  },
);
watch(style, (value) => stage?.change(value));
const pointer = actorPointer(model);
watch(
  () => edge,
  (next) => {
    pointer.cancel();
    stage?.place(next);
  },
);
watch(
  () => menu,
  (open) => stage?.menu(open),
);
function move(e: PointerEvent) {
  pointer.move(e);
  stage?.look(e.clientX, e.clientY);
}
function touch(e: PointerEvent) {
  if (!pointer.end(e)) return;
  const part = stage?.point(e.clientX, e.clientY);
  if (part && Object.hasOwn(reactions, part)) react(part as Target);
}
function react(target: Target) {
  if (preview || !stage) return;
  const { clip, line, face } = reactions[target];
  emit("say", stage.sleeping ? "wake" : line);
  const duration = stage.play(
    clip,
    target === "EarR",
    style.value.paused ? undefined : face,
  );
  window.clearTimeout(clearFace);
  if (!duration && !style.value.paused)
    clearFace = window.setTimeout(() => stage?.play("Idle"), 1000);
}
async function leave() {
  if (!stage || !ready.value) return;
  const span = stage.play("Transfer");
  if (!span) return;
  await new Promise<void>((resolve) => {
    resume = resolve;
    delay = window.setTimeout(resolve, span * 1000);
  });
  resume = undefined;
}
function land() {
  if (!edge) stage?.play("Land");
}
const epoch = ref(0);
async function retry() {
  dispose();
  status.value = "loading";
  epoch.value++;

  await nextTick();
  if (!dead) await start();
}
defineExpose({ react, leave, land });
</script>
<template>
  <div class="stage" :class="{ preview }">
    <canvas
      ref="canvas"
      :key="epoch"
      :role="preview ? 'img' : 'button'"
      :aria-label="t(preview ? 'preview' : 'pet')"
      :tabindex="preview || !ready ? -1 : 0"
      @pointerdown="pointer.start"
      @mousedown="pointer.mouse"
      @auxclick.middle.prevent
      @pointermove="move"
      @pointerleave="stage?.center()"
      @pointercancel="pointer.cancel"
      @pointerup="touch"
      @keydown.enter.prevent="!$event.repeat && react('Head')"
      @keydown.space.prevent="!$event.repeat && react('Head')"
    />
    <div v-if="!ready" role="status" class="stage-status surface-card">
      <span>{{ t(status) }}</span>
      <button v-if="status !== 'loading'" class="btn btn-sm" @click="retry">
        <Icon name="refresh-cw" />{{ t("retry") }}
      </button>
      <button
        v-if="!preview && status !== 'loading'"
        class="btn btn-sm"
        @click="model.settings"
      >
        {{ t("settings") }}
      </button>
    </div>
  </div>
</template>
<style scoped>
.stage {
  position: relative;
  min-width: 0;
  min-height: 0;
  flex: 1;
  display: grid;
  place-items: center;
}
canvas {
  display: block;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
  touch-action: none;
  outline-offset: -3px;
}
.preview canvas {
  pointer-events: none;
}
.stage-status {
  position: absolute;
  max-width: 95%;
  padding: var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  text-align: center;
  font: var(--type-caption);
  background: var(--fill-layer-solid);
}
</style>
