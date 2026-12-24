<script setup lang="ts">
import { ref, useId } from 'vue';
import { AnimatePresence, motion } from 'motion-v';

/** A short note over its trigger, on hover or keyboard focus. */
defineProps<{ label: string }>();
const open = ref(false);
const id = useId();
</script>

<template>
  <span class="tip" :aria-describedby="open ? id : undefined" @mouseenter="open = true" @mouseleave="open = false" @focusin="open = true" @focusout="open = false">
    <slot />
    <AnimatePresence>
      <motion.span
        v-if="open" :id="id" role="tooltip" class="bubble" :initial="{ opacity: 0, y: 4 }" :animate="{ opacity: 1, y: 0 }" :exit="{ opacity: 0, y: 4 }"
        :transition="{ duration: 0.15 }"
      >{{ label }}</motion.span>
    </AnimatePresence>
  </span>
</template>

<style scoped>
.tip { position: relative; display: inline-flex; }
.bubble {
  position: absolute; right: 0; bottom: calc(100% + 8px); z-index: 30; width: max-content; max-width: min(260px, 70vw); padding: 7px 11px; border-radius: 10px;
  background: var(--surface); color: var(--text-2); box-shadow: var(--shadow-pop); font-size: 12px; line-height: 1.45; pointer-events: none;
}
</style>
