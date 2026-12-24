<script setup lang="ts">
/** One step of the Maker: a framed panel with its title on the frame. */
defineProps<{ title: string }>();
</script>

<template>
  <section class="step">
    <h2>{{ title }}</h2>
    <div class="body"><slot /></div>
  </section>
</template>

<style scoped>
.step { min-width: 0; padding: 5px; border-radius: 22px; background: var(--surface-2); }
h2 { padding: 8px 12px 12px; font-size: 16px; font-weight: 500; letter-spacing: -0.01em; }
.body { min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-content: start; padding: 18px; border-radius: 17px; background: var(--surface); }
.body :deep(p) { color: var(--text-2); }
.body :deep(.hint) { color: var(--text-3); font-size: 13px; }
@media (max-width: 520px) { .body { padding: 14px; } }
</style>
