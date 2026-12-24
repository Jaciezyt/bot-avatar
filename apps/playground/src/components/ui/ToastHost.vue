<script setup lang="ts">
import { AnimatePresence, motion } from 'motion-v';
import { toast } from '../../composables/toast';
</script>

<template>
  <div class="host" role="status" aria-live="polite">
    <AnimatePresence mode="popLayout">
      <motion.div
        v-if="toast" :key="toast.id" class="toast" :initial="{ opacity: 0, y: 24, scale: 0.94 }" :animate="{ opacity: 1, y: 0, scale: 1 }"
        :exit="{ opacity: 0, y: 12, scale: 0.96 }" :transition="{ type: 'spring', duration: 0.45, bounce: 0.25 }"
      >{{ toast.text }}</motion.div>
    </AnimatePresence>
  </div>
</template>

<style scoped>
.host { position: fixed; left: 16px; right: 16px; bottom: 24px; z-index: 70; display: grid; justify-items: center; pointer-events: none; }
/* Same dark pill as the header, in both themes. */
.toast {
  padding: 11px 18px; border-radius: 16px; background: rgba(28, 28, 30, 0.92); color: #fff; font-size: 14px; line-height: 1.4; text-align: center;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08), 0 12px 32px -12px rgba(0, 0, 0, 0.45); backdrop-filter: blur(12px);
}
</style>
