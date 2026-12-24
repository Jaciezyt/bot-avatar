<script setup lang="ts">
/** A white panel in a soft gray frame, like the hero's cards. `name` and the `head` slot sit on the frame. */
withDefaults(defineProps<{ name?: string; tag?: string; pad?: boolean }>(), { tag: 'div', pad: false });
</script>

<template>
  <component :is="tag" class="frame">
    <header v-if="name || $slots.head">
      <span v-if="name" class="name">{{ name }}</span>
      <slot name="head" />
    </header>
    <div class="inner" :class="{ pad }"><slot /></div>
  </component>
</template>

<style scoped>
.frame { display: flex; flex-direction: column; min-width: 0; padding: 5px; border-radius: 22px; background: var(--surface-2); }
header { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; min-height: 36px; padding: 0 5px 5px 11px; font-size: 13px; color: var(--text-2); }
.name { flex: 1; font-weight: 550; color: var(--text); }
.inner { flex: 1; min-width: 0; border-radius: 17px; background: var(--surface); overflow: hidden; }
.pad { padding: 20px; }
@media (max-width: 520px) { .pad { padding: 14px; } }
</style>
