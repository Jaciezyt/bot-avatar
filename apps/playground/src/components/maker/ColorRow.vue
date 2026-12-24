<script setup lang="ts">
/**
 * One color of the Maker: a label, what the color is (detected or picked by hand), then the
 * controls (default slot) and, for a color that has no picker, a plain swatch. Optional hint below.
 * Two colors (eyes of two colors: left, right) split the swatch down the middle.
 */
import { computed } from 'vue';

const props = defineProps<{ label: string; color?: string | [string, string]; status: string; swatchId?: string; statusId?: string }>();
const bg = computed(() => (!Array.isArray(props.color) ? props.color : `linear-gradient(90deg, ${props.color[0]} 50%, ${props.color[1]} 50%)`));
const named = computed(() => (!Array.isArray(props.color) ? props.color : props.color.join(' / ')));
</script>

<template>
  <div class="row" :class="{ 'has-hint': $slots.hint }">
    <span class="label">{{ label }}</span>
    <span v-if="color" :id="swatchId" class="swatch" :style="{ background: bg }" role="img" :aria-label="`${label}: ${named}`" />
    <span :id="statusId" class="status">{{ status }}</span>
    <span class="actions"><slot /></span>
    <p v-if="$slots.hint" class="hint"><slot name="hint" /></p>
  </div>
</template>

<style scoped>
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; min-height: 36px; padding: 5px 8px 5px 12px; border-radius: 10px; background: var(--panel); font-size: 13px; }
.label { color: var(--text); }
.swatch { order: 2; flex: none; width: 34px; height: 22px; border-radius: 7px; box-shadow: inset 0 0 0 1px rgba(127, 127, 140, 0.35); }
.status { flex: 1; min-width: 9em; color: var(--text-3); font-size: 12.5px; }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.actions :deep(.btn) { height: 26px; padding: 0 9px; border-radius: 7px; font-size: 12.5px; }
.actions :deep(.btn:not(.ghost)) { background: var(--fill); }
.hint { order: 3; flex-basis: 100%; margin: 0 0 3px; }
</style>
