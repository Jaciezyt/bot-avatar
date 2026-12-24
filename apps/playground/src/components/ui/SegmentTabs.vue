<script setup lang="ts" generic="T extends string | number">
import { computed } from 'vue';
import { motion } from 'motion-v';

/** Segmented tabs: equal columns on a panel, and one thumb that springs to the chosen one. */
const props = defineProps<{ options: { value: T; label: string }[]; label?: string; size?: 'sm' | 'md' }>();
const model = defineModel<T>({ required: true });
const index = computed(() => props.options.findIndex((o) => o.value === model.value));

function onKey(e: KeyboardEvent) {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  const n = props.options.length;
  const i = (index.value + d + n) % n;
  model.value = props.options[i].value;
  (e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('button')[i]?.focus();
}
</script>

<template>
  <div class="tabs" :class="size ?? 'md'" role="radiogroup" :aria-label="label" @keydown="onKey">
    <motion.span
      v-if="index >= 0" class="thumb" aria-hidden="true" :style="{ width: `calc((100% - 4px) / ${options.length})` }"
      :initial="false" :animate="{ x: `${index * 100}%` }" :transition="{ type: 'spring', stiffness: 520, damping: 42 }"
    />
    <button
      v-for="(o, i) in options" :key="o.value" type="button" role="radio" :aria-checked="i === index"
      :tabindex="i === index || (index < 0 && !i) ? 0 : -1" :class="{ on: i === index }" @click="model = o.value"
    >{{ o.label }}</button>
  </div>
</template>

<style scoped>
.tabs {
  position: relative; display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; height: 36px; padding: 2px;
  border-radius: 10px; background: var(--panel); user-select: none; max-width: 100%;
}
.thumb { position: absolute; left: 2px; top: 2px; bottom: 2px; border-radius: 8px; background: var(--fill); }
button {
  position: relative; min-width: 0; padding: 0 14px; border: 0; border-radius: 8px; background: none; cursor: pointer;
  font: inherit; font-size: 13px; color: var(--text-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  transition: color 0.15s;
}
button:is(:hover, .on) { color: var(--text); }
button:focus-visible { outline-offset: -2px; border-radius: 8px; }
.sm, .sm :is(.thumb, button, button:focus-visible) { border-radius: 99px; }
.sm { height: 30px; }
.sm button { padding: 0 10px; font-size: 12.5px; }
</style>
