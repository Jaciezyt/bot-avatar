<script setup lang="ts">
import { ref } from 'vue';
import { animate } from 'motion-v';
import type { RouteLocationRaw } from 'vue-router';

/** "‹ Where you came from", at the top of a page. Its text springs aside a little on hover. */
defineProps<{ to: RouteLocationRaw }>();

const text = ref<HTMLElement>();
function nudge(x: number) {
  if (!text.value || (x && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  animate(text.value, { x }, { type: 'spring', stiffness: 420, damping: 22 });
}
const onFocus = (e: FocusEvent) => (e.currentTarget as HTMLElement).matches(':focus-visible') && nudge(3);
</script>

<template>
  <RouterLink
    :to="to" class="back"
    @pointerenter="nudge(3)" @pointerleave="nudge(0)" @focus="onFocus" @blur="nudge(0)"
  >
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M15 18c-2.171-1.568-4.127-3.413-5.817-5.49c-.245-.296-.245-.724 0-1.02c1.69-2.077 3.646-3.922 5.817-5.49"
      />
    </svg>
    <span ref="text" class="text"><slot /></span>
  </RouterLink>
</template>

<style scoped>
.back { display: inline-flex; align-items: center; gap: 4px; width: fit-content; margin-left: -6px; font-size: 16px; font-weight: 500; color: var(--text-2); transition: color 0.15s; }
.back:is(:hover, :focus-visible) { color: var(--text); }
.text { display: inline-block; }
</style>
