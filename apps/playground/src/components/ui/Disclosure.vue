<script setup lang="ts">
import { AnimatePresence, motion } from 'motion-v';

/** Content that slides open and shut. */
defineProps<{ open: boolean }>();
</script>

<template>
  <AnimatePresence :initial="false">
    <motion.div
      v-if="open" class="disclosure" :initial="{ height: 0, opacity: 0 }" :animate="{ height: 'auto', opacity: 1 }" :exit="{ height: 0, opacity: 0 }"
      :transition="{ type: 'spring', duration: 0.42, bounce: 0 }"
    ><slot /></motion.div>
  </AnimatePresence>
</template>

<style scoped>
.disclosure { overflow: hidden; min-width: 0; }
</style>
