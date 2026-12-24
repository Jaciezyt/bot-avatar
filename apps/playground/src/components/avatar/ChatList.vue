<script setup lang="ts">
/** A chat-list panel (search pill + rows), like the conversation list of a chat app. */
import GuideCursor from './GuideCursor.vue';

defineProps<{ search: string }>();
</script>

<template>
  <div class="list">
    <div class="search" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
      {{ search }}
    </div>
    <div class="rows"><slot /></div>
    <div v-if="$slots.footer" class="footer"><slot name="footer" /></div>
    <GuideCursor />
  </div>
</template>

<style scoped>
.list { position: relative; padding: 5px; border-radius: 22px; background: var(--surface-2); min-width: 0; }
.search { height: 36px; margin-bottom: 5px; display: flex; align-items: center; gap: 8px; padding: 0 12px; color: var(--text-3); font-size: 13.5px; }
.search svg { width: 15px; height: 15px; }
.rows { display: grid; gap: 2px; padding: 5px; border-radius: 17px; background: var(--surface); }
.footer { padding: 10px 14px 6px; }
</style>
