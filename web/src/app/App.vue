<script setup lang="ts">
import { currentPage } from "./pages";
import { session } from "./session";
import Pet from "../features/pet/Pet.vue";
import Settings from "../features/settings/Settings.vue";
const model = session(),
  page = currentPage();
const { initialized, layout } = model;
</script>
<template>
  <template v-if="layout && initialized">
    <Settings v-if="page === 'settings'" :model="model" />
    <Pet v-else :model="model" />
  </template>
</template>
