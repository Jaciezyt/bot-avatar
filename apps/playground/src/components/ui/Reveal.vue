<script setup lang="ts">
import { motion } from 'motion-v';

/** Rises into place the first time it scrolls into view. */
withDefaults(defineProps<{ delay?: number }>(), { delay: 0 });
</script>

<template>
  <motion.div
    :initial="{ opacity: 0, y: 24 }" :while-in-view="{ opacity: 1, y: 0 }" :in-view-options="{ once: true, amount: 0.15 }"
    :transition="{ type: 'spring', duration: 0.8, bounce: 0.1, delay }"
  ><slot /></motion.div>
</template>
