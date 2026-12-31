<script setup lang="ts">
import { computed, onMounted, onScopeDispose, ref } from "vue";
import type { ExtensionApi } from "@hanafubuki/extension-sdk";
import { listen } from "@tauri-apps/api/event";
import { session } from "./session";
import { currentWindowLabel } from "./native";
import Pet from "../features/pet/Pet.vue";
const { api } = defineProps<{ api: ExtensionApi }>();
const surface = currentWindowLabel().includes("instanceManagement") ? "instanceManagement" : "main";
const model = session(api, surface);
const detached = ref(false);
let stop: (() => void) | undefined, disposed = false;
let checks = 0, missing = 0;
const update = (state: { detached?: string[] }) => detached.value = !!state.detached?.includes("instanceManagement");
onMounted(() => {
  void api.tauri.invoke<{ detached?: string[] }>("shell_surface_state").then(update).catch(() => {});
  void listen<{ detached?: string[] }>("shell-surface://state", event => update(event.payload))
    .then(fn => { if (disposed) fn(); else stop = fn; }).catch(() => {});
  if (surface === "main") checks = window.setInterval(async () => {
    if (!model.initialized.value || model.busy.value || model.location.value !== "floating") { missing = 0; return; }
    try { if (await api.windows.getState("desktop")) { missing = 0; return; } } catch {}
    if (++missing >= 2 && model.location.value === "floating") { missing = 0; void model.close(); }
  }, 2000);
});
onScopeDispose(() => { disposed = true; stop?.(); window.clearInterval(checks); });
const visible = computed(() => model.initialized.value && model.location.value !== "floating" &&
  (surface === "main" ? model.location.value === "main" || !detached.value : model.location.value === "instanceManagement"));
const box = ref<HTMLElement>();
const moving = ref<{ x: number; y: number }>();
const offset = computed(() => {
  const point = moving.value ?? model.position.value;
  return point ? {
    left: Math.max(0, Math.min(point.x, model.layout.value.width - 204)) + "px",
    top: Math.max(0, Math.min(point.y, model.layout.value.height - 292)) + "px",
    right: "auto", bottom: "auto",
  } : {};
});
let grip: { id: number; dx: number; dy: number } | undefined;
function start(event: PointerEvent) {
  if (event.button !== 0 || !box.value) return;
  event.preventDefault();
  const bounds = box.value.getBoundingClientRect();
  grip = { id: event.pointerId, dx: event.clientX - bounds.left, dy: event.clientY - bounds.top };
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
}
function move(event: PointerEvent) {
  if (!grip || grip.id !== event.pointerId) return;
  moving.value = {
    x: Math.max(0, Math.min(event.clientX - grip.dx, innerWidth - 204)),
    y: Math.max(0, Math.min(event.clientY - grip.dy, innerHeight - 292)),
  };
}
async function end(event: PointerEvent) {
  if (!grip || grip.id !== event.pointerId) return;
  grip = undefined;
  if (moving.value) await model.positionAt(moving.value);
  moving.value = undefined;
}
</script>
<template>
  <div v-if="visible" ref="box" class="hana-desktop-pet hana-embedded" :style="offset">
    <button class="hana-move-grip btn btn-sm btn-subtle" :class="{ compact: model.prefs.value.compactControls }" :title="model.t('drag')" :aria-label="model.t('drag')"
      @pointerdown="start" @pointermove="move" @pointerup="end" @pointercancel="end">⋮⋮</button>
    <Pet :model="model" />
  </div>
</template>
<style scoped>
.hana-embedded { position: fixed; bottom: 24px; right: 24px; width: 204px; height: 292px; z-index: 210; }
.hana-move-grip { position: absolute; top: 4px; left: 8px; z-index: 2; cursor: grab; touch-action: none; }
@media (hover: hover) { .hana-move-grip.compact:not(:hover):not(:focus-visible) { opacity: 0; } }
</style>
