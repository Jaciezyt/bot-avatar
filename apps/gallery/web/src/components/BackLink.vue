<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';

/** "‹ Where you came from", at the top of a page. */
defineProps<{ to: RouteLocationRaw }>();
</script>

<template>
  <RouterLink :to="to" class="back">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M15 18c-2.171-1.568-4.127-3.413-5.817-5.49c-.245-.296-.245-.724 0-1.02c1.69-2.077 3.646-3.922 5.817-5.49"
      />
    </svg>
    <span><slot /></span>
  </RouterLink>
</template>

<style scoped>
.back { display: inline-flex; align-items: center; gap: 4px; width: fit-content; margin-left: -6px; font-size: 16px; font-weight: 500; color: var(--text-2); transition: color 0.15s; }
.back span { transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1); }
.back:is(:hover, :focus-visible) { color: var(--text); }
.back:is(:hover, :focus-visible) span { transform: translateX(2px); }
@media (prefers-reduced-motion: reduce) { .back span { transition: none; } }
</style>
