<script setup lang="ts">
import { computed } from 'vue';

/** A slider the size of a row: the whole row is the track, a thin tick marks the value. */
const props = defineProps<{ id: string; label: string; min: number; max: number; step: number; display: string }>();
const model = defineModel<number>({ required: true });
const pct = computed(() => `${((model.value - props.min) / (props.max - props.min)) * 100}%`);
</script>

<template>
  <div class="range">
    <span class="fill" :style="{ width: pct }" />
    <span class="tick" :style="{ left: pct }" />
    <label :for="id">{{ label }}</label>
    <output :for="id">{{ display }}</output>
    <input :id="id" v-model.number="model" type="range" :min="min" :max="max" :step="step" :aria-valuetext="display" />
  </div>
</template>

<style scoped>
.range {
  position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 36px; padding: 0 12px;
  border-radius: 10px; background: var(--panel); overflow: hidden; font-size: 13px; user-select: none; min-width: 0;
}
.fill { position: absolute; inset: 0 auto 0 0; background: var(--fill); }
.tick { position: absolute; top: 50%; width: 1px; height: 16px; margin-top: -8px; background: var(--text-3); transition: height 0.15s, margin 0.15s; }
.range:hover .tick { height: 22px; margin-top: -11px; }
label { position: relative; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
output { position: relative; font-family: var(--font-mono); font-size: 12.5px; color: var(--text-2); font-variant-numeric: tabular-nums; }
input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; touch-action: pan-y; }
.range:has(input:focus-visible) { outline: 2px solid var(--brand); outline-offset: 2px; }
</style>
