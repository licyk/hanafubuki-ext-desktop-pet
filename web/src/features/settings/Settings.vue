<script setup lang="ts">
import { ref, onScopeDispose } from "vue";
import {
  BaseDropdown,
  InfoBar,
  SettingsGroup,
  SettingsRow,
  SettingsSwitch,
  StatusBadge,
} from "@hanafubuki/extension-sdk/ui";
import type { Session } from "../../app/session";
import { fieldLabel, windowOptions, type Word } from "../../shared/words";
import { useEdgeSettings } from "../placement/useEdge";
import Destinations from "../placement/Destinations.vue";
import Actor from "../pet/Actor.vue";
import Icon from "../../shared/Icon.vue";
const { model } = defineProps<{ model: Session }>();
const { layout, t, lang, prefs, busy, system, style, problem } = model;
const { held, warning, release } = useEdgeSettings(model.native);
const descriptions = {
  alwaysOnTop: "topHint",
  clickThrough: "passHint",
  peek: "peekHint",
} as const;
const fields = ["size", "expression"] as const;
const switches = [
  { key: "follow", hint: "followInfo" },
  { key: "bubbles" },
  { key: "compactControls", hint: "controlsInfo" },
  { key: "doze", hint: "napInfo" },
  { key: "reduced", hint: "gentleInfo" },
  { key: "paused" },
] as const satisfies readonly { key: string; hint?: Word }[];
const notice = ref(false);
let timer = 0;
async function reset() {
  if (!(await model.reset())) return;
  notice.value = true;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => (notice.value = false), 2200);
}
onScopeDispose(() => window.clearTimeout(timer));
</script>
<template>
  <main class="stack preferences">
    <header class="row wrap">
      <h2>{{ t("settings") }}</h2>
      <StatusBadge
        :tone="prefs.paused || style.reduced ? 'neutral' : 'success'"
        dot
      >
        {{ t(prefs.paused ? "paused" : style.reduced ? "gentle" : "live") }}
      </StatusBadge>
      <span class="spacer" />
      <button class="btn" :disabled="busy" @click="reset">
        <Icon :name="notice ? 'check' : 'rotate-ccw'" />{{
          t(notice ? "resetDone" : "reset")
        }}
      </button>
    </header>
    <InfoBar v-if="problem" severity="error" :message="t(problem)" />
    <div class="layout">
      <section class="companion surface-card stack">
        <div class="row between">
          <h3>{{ t("title") }}</h3>
          <span class="caption">{{ t("preview") }}</span>
        </div>
        <div class="illustration stack"><Actor :model="model" preview /></div>
        <div class="stack tips">
          <h3>{{ t("play") }}</h3>
          <span class="caption">{{ t("how") }}</span>
        </div>
      </section>
      <div class="stack options">
        <section class="stack">
          <h3>{{ t("choose") }}</h3>
          <div class="row wrap">
            <Destinations :model="model" @move="model.place($event)" />
          </div>
          <p class="caption">{{ t("placeHint") }}</p>
        </section>
        <SettingsGroup :title="t('window')">
          <SettingsRow
            v-for="key in windowOptions"
            :key="key"
            :title="fieldLabel(key, lang).title"
            :description="
              t(key === 'peek' && warning ? warning : descriptions[key])
            "
          >
            <SettingsSwitch
              :aria-label="fieldLabel(key, lang).title"
              :model-value="prefs[key]"
              :disabled="busy"
              @update:model-value="model.change({ [key]: $event })"
            />
          </SettingsRow>
          <SettingsRow :title="t('release')" :description="t('releaseInfo')">
            <button class="btn" :disabled="busy || !held" @click="release">
              <Icon name="move" />{{ t("release") }}
            </button>
          </SettingsRow>
        </SettingsGroup>
        <SettingsGroup :title="t('appearance')">
          <SettingsRow
            v-for="k in fields"
            :key="k"
            :control-id="k"
            :title="fieldLabel(k, lang).title"
            :stacked="(layout?.width ?? 0) < 410"
          >
            <BaseDropdown
              :id="k"
              :label="fieldLabel(k, lang).title"
              :options="fieldLabel(k, lang).items"
              :model-value="prefs[k]"
              :disabled="busy"
              @update:model-value="model.change({ [k]: $event })"
            />
          </SettingsRow>
        </SettingsGroup>
        <SettingsGroup :title="t('behavior')">
          <SettingsRow
            v-for="row in switches"
            :key="row.key"
            :title="fieldLabel(row.key, lang).title"
            :description="
              row.key === 'reduced' && system
                ? t('osInfo')
                : 'hint' in row
                  ? t(row.hint)
                  : undefined
            "
          >
            <SettingsSwitch
              :aria-label="fieldLabel(row.key, lang).title"
              :model-value="
                row.key === 'reduced' ? style.reduced : prefs[row.key]
              "
              :disabled="busy || (row.key === 'reduced' && system)"
              @update:model-value="model.change({ [row.key]: $event })"
            />
          </SettingsRow>
        </SettingsGroup>
      </div>
    </div>
  </main>
</template>
<style scoped>
.preferences {
  container: settings / inline-size;
  gap: var(--space-4);
  padding: var(--space-1);
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: var(--space-4);
}
.options {
  gap: var(--space-4);
}
.companion {
  padding: var(--space-4);
}
.illustration {
  block-size: 270px;
  background: var(--fill-layer-solid);
  border-radius: var(--radius-control);
}
.caption {
  font: var(--type-caption);
  color: var(--text-secondary);
}
.tips {
  gap: var(--space-1);
}
@container settings (min-width:700px) {
  .layout {
    grid-template-columns: minmax(208px, 28%) minmax(0, 1fr);
  }
}
@container settings (max-width:699px) {
  .companion {
    display: grid;
    grid-template-columns: minmax(90px, 34%) 1fr;
    align-items: center;
    column-gap: var(--space-3);
  }
  .illustration {
    grid-column: 1;
    grid-row: 1 / span 2;
    block-size: 182px;
  }
  .companion > .row {
    align-self: end;
  }
  .tips {
    align-self: start;
  }
}
@container settings (max-width:370px) {
  .companion {
    padding: var(--space-2);
  }
  .illustration {
    block-size: 144px;
  }
}
</style>
