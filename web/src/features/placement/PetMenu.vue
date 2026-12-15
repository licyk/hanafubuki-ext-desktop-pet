<script setup lang="ts">
import type { Session } from "../../app/session";
import { BaseSwitch } from "@hanafubuki/extension-sdk/ui";
import {
  fieldLabel,
  windowOptions,
  type Word,
  type Place,
} from "../../shared/words";
import { actions, type Target } from "../pet/reactions";
import Icon from "../../shared/Icon.vue";
import Destinations from "./Destinations.vue";
const { model, warnings } = defineProps<{ model: Session; warnings: Word[] }>();
const { t, lang, busy, prefs, placement } = model;
defineEmits<{
  move: [place: Place];
  react: [part: Target];
  toggle: [];
  settings: [];
}>();
</script>
<template>
  <section id="pet-menu" class="menu panel" :aria-label="t('menu')">
    <div class="row between" role="group" :aria-label="t('play')">
      <button
        v-for="action in actions"
        :key="action.target"
        class="btn btn-subtle btn-sm btn-icon"
        :title="t(action.title)"
        :aria-label="t(action.title)"
        @click="$emit('react', action.target)"
      >
        <Icon :name="action.icon" />
      </button>
    </div>
    <div class="separator" />
    <Destinations
      :model="model"
      :current="placement"
      @move="$emit('move', $event)"
    />
    <div class="separator" />
    <template v-if="placement === 'floating'">
      <div v-for="key in windowOptions" :key="key" class="row between option">
        <span>{{ fieldLabel(key, lang).title }}</span>
        <BaseSwitch
          :aria-label="fieldLabel(key, lang).title"
          :model-value="prefs[key]"
          :disabled="busy"
          @update:model-value="model.change({ [key]: $event })"
        />
      </div>
      <div
        v-for="warning in warnings"
        :key="warning"
        class="warning"
        role="status"
      >
        {{ t(warning) }}
      </div>
      <div class="separator" />
    </template>
    <button
      class="btn btn-sm btn-subtle"
      :disabled="busy"
      @click="$emit('toggle')"
    >
      <Icon :name="prefs.paused ? 'play' : 'pause'" />{{
        t(prefs.paused ? "resume" : "pause")
      }}
    </button>
    <button
      class="btn btn-sm btn-subtle"
      :disabled="busy"
      @click="$emit('settings')"
    >
      <Icon name="settings" />{{ t("settings") }}
    </button>
  </section>
</template>
<style scoped>
.menu {
  padding: var(--space-2);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  position: absolute;
  inset-block-start: var(--space-1);
  inset-inline-end: var(--space-2);
  max-height: calc(100% - var(--space-3));
  width: min(190px, calc(100% - var(--space-4)));
  overflow: auto;
}
.floating .menu {
  width: calc(100% - var(--space-4));
}
.option {
  padding-inline: var(--space-2);
  min-height: 27px;
  font: var(--type-caption);
}
.menu :deep(.btn:not(.btn-icon)) {
  justify-content: flex-start;
  gap: var(--space-2);
  padding-inline: var(--space-2);
  font: var(--type-caption);
  min-height: 27px;
}
.warning {
  font: var(--type-caption);
  color: var(--text-secondary);
  padding-inline: var(--space-2);
}
.separator {
  height: 1px;
  flex: none;
  background: var(--stroke-divider);
  margin-block: var(--space-1);
}
</style>
