<script setup lang="ts">
import type { ExtensionApi } from "@hanafubuki/extension-sdk";
import { session } from "./session";
import Settings from "../features/settings/Settings.vue";
const { api } = defineProps<{ api: ExtensionApi }>();
const model = session(api, "preferences");
</script>
<template>
  <div class="hana-desktop-pet" v-if="model.initialized.value"><Settings :model="model" /></div>
</template>
