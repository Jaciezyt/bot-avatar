<script setup lang="ts">
import Icon, { type IconName } from '../ui/Icon.vue';

defineProps<{ icon: IconName; title: string; body: string }>();
</script>

<template>
  <article class="feature">
    <span class="ic"><Icon :name="icon" :size="20" /></span>
    <h3>{{ title }}</h3>
    <p>{{ body }}</p>
  </article>
</template>

<style scoped>
.feature {
  position: relative; display: grid; gap: 10px; align-content: start; padding: 24px; border-radius: var(--radius-lg);
  border: 1px solid var(--border); background: var(--surface); transition: border-color 0.2s, transform 0.2s var(--ease), box-shadow 0.2s;
}
.feature:hover { border-color: var(--brand-line); transform: translateY(-2px); box-shadow: var(--shadow); }
.ic {
  width: 40px; height: 40px; display: grid; place-items: center; border-radius: var(--radius); margin-bottom: 6px;
  color: var(--brand-text); background: var(--brand-soft); border: 1px solid var(--brand-line);
}
h3 { font-size: 16.5px; font-weight: 680; color: var(--text); }
p { font-size: 14.5px; line-height: 1.7; color: var(--text-2); }
</style>
