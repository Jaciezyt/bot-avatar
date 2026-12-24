<script setup lang="ts">
import { motion } from 'motion-v';

/** An on/off switch in a row; a click anywhere on the row flips it. */
defineProps<{ label: string }>();
const model = defineModel<boolean>({ required: true });
</script>

<template>
  <label class="row">
    <span>{{ label }}</span>
    <input v-model="model" type="checkbox" role="switch" />
    <span class="track" :class="{ on: model }" aria-hidden="true">
      <motion.span class="thumb" :initial="false" :animate="{ x: model ? 14 : 0 }" :transition="{ type: 'spring', stiffness: 520, damping: 36 }" />
    </span>
  </label>
</template>

<style scoped>
.row {
  position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 36px; padding: 0 10px 0 12px;
  border-radius: 10px; background: var(--panel); font-size: 13px; color: var(--text); cursor: pointer; user-select: none;
}
input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.track { width: 32px; height: 18px; padding: 3px; border-radius: 99px; background: var(--track); transition: background-color 0.18s; }
.track.on { background: var(--brand); }
.thumb { display: block; width: 12px; height: 12px; border-radius: 50%; background: #fff; }
.row:has(input:focus-visible) { outline: 2px solid var(--brand); outline-offset: 2px; }
</style>
