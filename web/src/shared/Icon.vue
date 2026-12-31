<script setup lang="ts">
import { computed, type Component } from "vue";
const props = defineProps<{ name: string; size?: 12 | 16 | 20 | 24 }>();
// Lucide is part of the shared host runtime. Use its existing icon set rather
// than the removed v1 SDK's dynamic ExtensionIcon frame resolver.
const icon = computed(() => {
  const name = props.name.replace(/(^|-)([a-z0-9])/g, (_, _dash, c: string) => c.toUpperCase());
  return (globalThis as typeof globalThis & { __hanafubukiRuntime?: { lucide?: Record<string, Component> } }).__hanafubukiRuntime?.lucide?.[name];
});
</script>
<template>
  <component v-if="icon" :is="icon" :size="size ?? 16" aria-hidden="true" />
  <span v-else aria-hidden="true">·</span>
</template>
