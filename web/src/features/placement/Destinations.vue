<script setup lang="ts">
import type { Session } from "../../app/session";
import { icons, moves, type Place } from "../../shared/words";
import Icon from "../../shared/Icon.vue";
const { model, current } = defineProps<{ model: Session; current?: Place }>();
const { busy, t } = model;
defineEmits<{ move: [place: Place] }>();
</script>
<template>
  <button
    v-for="place in moves.filter((p) => p !== current)"
    :key="place"
    class="btn"
    :class="
      current ? 'btn-sm btn-subtle' : place === 'main' ? 'btn-primary' : ''
    "
    :disabled="busy"
    @click="$emit('move', place)"
  >
    <Icon :name="icons[place]" />{{ t(place) }}
  </button>
</template>
