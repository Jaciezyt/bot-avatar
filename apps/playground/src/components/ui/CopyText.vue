<script setup lang="ts">
import { motion } from 'motion-v';
import { Icon, UiButton, useCopy } from '@bot-avatar/ui';
import { t } from '../../i18n';

/** A button that copies `text`: the icon turns into a check and the label into "Copied". */
defineProps<{ text: string; label: string; variant?: 'primary' | 'secondary' | 'soft'; size?: 'sm' | 'md' }>();
const { copied, copy } = useCopy();
const swap = { type: 'spring', duration: 0.35, bounce: 0.3 } as const;
</script>

<template>
  <UiButton :variant="variant ?? 'secondary'" :size="size ?? 'md'" @click="copy(text)">
    <span class="cell" aria-hidden="true">
      <motion.span :initial="false" :animate="copied ? { opacity: 0, scale: 0.6, rotate: -20 } : { opacity: 1, scale: 1, rotate: 0 }" :transition="swap"><Icon name="copy" :size="14" /></motion.span>
      <motion.span :initial="false" :animate="{ opacity: copied ? 1 : 0, scale: copied ? 1 : 0.6 }" :transition="swap"><Icon name="check" :size="14" /></motion.span>
    </span>
    <span class="cell">
      <motion.span :initial="false" :animate="{ opacity: copied ? 0 : 1, y: copied ? -8 : 0 }" :transition="swap" :aria-hidden="copied">{{ label }}</motion.span>
      <motion.span :initial="false" :animate="{ opacity: copied ? 1 : 0, y: copied ? 0 : 8 }" :transition="swap" :aria-hidden="!copied">{{ t('common.copied') }}</motion.span>
    </span>
    <span class="sr-only" aria-live="polite">{{ copied ? t('common.copied') : '' }}</span>
  </UiButton>
</template>

<style scoped>
.cell { display: grid; justify-items: start; }
.cell > * { grid-area: 1 / 1; }
</style>
