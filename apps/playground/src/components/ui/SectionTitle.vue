<script setup lang="ts">
/** A section's title and one short line under it, set like the hero. */
withDefaults(defineProps<{ title: string; lead?: string; tag?: 'h1' | 'h2' }>(), { tag: 'h2' });
</script>

<template>
  <header class="title on-page">
    <component :is="tag">{{ title }}</component>
    <p v-if="lead" v-html="lead" />
    <slot />
  </header>
</template>

<style scoped>
.title { display: grid; gap: 14px; max-width: 620px; justify-items: start; }
:is(h1, h2) { font-size: clamp(28px, 3.2vw, 40px); font-weight: 460; letter-spacing: -0.03em; line-height: 1.12; text-wrap: balance; }
h1 { font-size: clamp(32px, 4.2vw, 50px); }
:lang(zh-CN) :is(h1, h2) { letter-spacing: -0.01em; line-height: 1.25; }
p { font-size: 17px; line-height: 1.55; color: var(--text-2); max-width: 34em; }
</style>
