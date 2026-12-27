<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { onOverlayDrag } from "@hanafubuki/extension-sdk/frame";
import type { Session } from "../../app/session";
import Icon from "../../shared/Icon.vue";
import type { Word, Place } from "../../shared/words";
import type { Target } from "./reactions";
import Actor from "./Actor.vue";
import { useDesktop } from "../placement/useDesktop";
import { useEdge } from "../placement/useEdge";
import PetMenu from "../placement/PetMenu.vue";
const { model } = defineProps<{ model: Session }>();
const { placement, t, prefs, busy, problem, style } = model;
const root = ref<HTMLElement>();
const { tracking, warnings, outline } = useDesktop(model, root);
const { edge, warning, release } = useEdge(model);
const menu = ref(false),
  line = ref<Word>();
const toggle = ref<HTMLButtonElement>();
const actor = ref<InstanceType<typeof Actor>>();
let timer = 0;
function say(word: Word) {
  window.clearTimeout(timer);
  line.value = word;
  timer = window.setTimeout(() => {
    line.value = undefined;
    problem.value = undefined;
  }, 2300);
}
watch(problem, (p) => {
  if (p) say(p);
});
function dismiss() {
  menu.value = false;
  toggle.value?.focus({ preventScroll: true });
}
function react(target: Target) {
  dismiss();
  actor.value?.react(target);
}
function settings() {
  dismiss();
  void model.settings();
}
async function move(place: Place) {
  dismiss();
  if (!(await model.place(place, () => actor.value!.leave())))
    actor.value?.land();
}
async function pause() {
  dismiss();
  if (await model.toggle()) say(prefs.value.paused ? "rest" : "back");
}
// The host reports the final edge before releasing this grip. A local
// pointerup can arrive before the window manager has even moved the frame.
let dragging = false;
const stopOverlayDrag = onOverlayDrag((held) => {
  if (held) dragging = true;
  else if (dragging) {
    dragging = false;
    if (!edge.value) actor.value?.land();
  }
});
async function letGo() {
  dismiss();
  await release();
}
// A native move consumes mouseup on WebKitGTK. The next press can arrive
// as mousedown alone. A non-mouse press suppresses the compatibility mouse event.
async function drag(event: MouseEvent) {
  if (event.button !== 0) return;
  if (event instanceof PointerEvent) {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    event.preventDefault();
  }
  await model.drag();
}
function key(event: KeyboardEvent) {
  if (event.key === "Escape" && menu.value) {
    event.preventDefault();
    event.stopPropagation();
    dismiss();
  }
}
onMounted(() => {
  window.addEventListener("keydown", key, true);
});
onBeforeUnmount(() => {
  stopOverlayDrag();
  window.clearTimeout(timer);
  window.removeEventListener("keydown", key, true);
});
</script>
<template>
  <main
    ref="root"
    class="home stack"
    :class="{ floating: placement === 'floating', hanging: edge === 'top' }"
    :aria-label="t('title')"
  >
    <header
      class="row controls"
      :class="{ reduced: style.reduced, compact: prefs.compactControls }"
      @contextmenu.prevent="menu = true"
    >
      <span
        v-if="placement === 'floating'"
        class="handle row panel"
        :title="t('drag')"
        @pointerdown="drag"
        @mousedown="drag"
      >
        <Icon name="grip-vertical" />{{ t("title") }}
      </span>
      <span class="spacer" />
      <button
        ref="toggle"
        class="btn btn-icon btn-sm panel"
        :aria-label="t(menu ? 'closeMenu' : 'menu')"
        :title="t(menu ? 'closeMenu' : 'menu')"
        :aria-expanded="menu"
        :aria-controls="menu ? 'pet-menu' : undefined"
        @click="menu = !menu"
      >
        <Icon
          :name="menu ? 'chevron-up' : prefs.paused ? 'pause' : 'ellipsis'"
        />
      </button>
      <button
        v-if="placement === 'floating'"
        class="btn btn-icon btn-sm panel"
        :aria-label="t('close')"
        :title="t('close')"
        @click="model.close"
      >
        <Icon name="x" />
      </button>
    </header>
    <div class="well stack" @contextmenu.prevent="menu = !menu">
      <div class="stack well" :inert="menu || busy">
        <Actor
          ref="actor"
          :model="model"
          :tracking="tracking"
          :edge="edge"
          :menu="menu"
          @outline="outline"
          @say="say"
        />
      </div>
      <div v-if="menu" class="outside" @pointerdown="dismiss" />
      <Transition name="popover-pop">
        <PetMenu
          v-if="menu"
          :model="model"
          :warnings="warning ? [...warnings, warning] : warnings"
          :held="!!edge"
          @release="letGo"
          @settings="settings"
          @toggle="pause"
          @react="react"
          @move="move"
        />
      </Transition>
      <Transition name="fade">
        <span
          v-if="!menu && (problem || (line && prefs.bubbles))"
          class="bubble panel"
          role="status"
        >
          <Icon v-if="!problem" name="paw-print" :size="12" />{{
            t((problem ?? line)!)
          }}
        </span>
      </Transition>
    </div>
  </main>
</template>
<style scoped>
.home {
  height: 100%;
  gap: 0;
  user-select: none;
}
.controls {
  padding: var(--space-1) var(--space-2) 0;
}
@media (hover: hover) {
  /* Keep the same hit targets while hidden, including in click-through mode. */
  .controls.compact:not(:hover):not(:has(:focus-visible)) {
    opacity: 0;
  }
  .controls.compact:not(.reduced) {
    transition: opacity var(--motion-state);
  }
}
.floating .controls {
  padding-top: var(--space-2);
}
.hanging {
  flex-direction: column-reverse;
}
.hanging .controls {
  padding-block: 0 var(--space-2);
}
.hanging .bubble {
  inset-block: auto 0;
}
.handle {
  gap: var(--space-1);
  cursor: grab;
  touch-action: none;
  padding-inline: var(--space-2) var(--space-3);
  height: var(--control-height-sm);
  color: var(--text-secondary);
  font: var(--type-caption);
}
.handle:active {
  cursor: grabbing;
}
.home :deep(.panel) {
  border-radius: var(--radius-overlay);
  border: 1px solid var(--stroke-divider);
  background: var(--fill-layer-solid);
  box-shadow: var(--shadow-tooltip);
}
.home .controls .btn:hover {
  color: var(--accent-text);
}
.well {
  display: flex;
  min-height: 0;
  flex: 1;
  position: relative;
  gap: 0;
}
.outside {
  position: absolute;
  inset: 0;
}
.bubble {
  display: flex;
  position: absolute;
  align-self: center;
  align-items: center;
  gap: var(--space-1);
  max-width: calc(100% - var(--space-3));
  padding: var(--space-1) var(--space-2);
  inset-block-start: 0;
  font: var(--type-caption);
  overflow-wrap: anywhere;
  text-align: center;
  pointer-events: none;
}
.bubble :deep(svg) {
  color: var(--accent-text);
}
</style>
