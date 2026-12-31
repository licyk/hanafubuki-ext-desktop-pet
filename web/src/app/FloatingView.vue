<script setup lang="ts">
import type { ExtensionApi } from "@hanafubuki/extension-sdk";
import { session } from "./session";
import Pet from "../features/pet/Pet.vue";
const { api } = defineProps<{ api: ExtensionApi }>();
const model = session(api, "floating");
</script>
<template>
  <div v-if="model.initialized.value" class="hana-desktop-pet hana-floating"><Pet :model="model" /></div>
</template>
