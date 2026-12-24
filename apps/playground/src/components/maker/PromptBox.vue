<script setup lang="ts">
import { ref } from 'vue';
import { motion } from 'motion-v';
import { Icon } from '@bot-avatar/ui';
import CopyText from '../ui/CopyText.vue';
import Disclosure from '../ui/Disclosure.vue';
import { t } from '../../i18n';

/** A prompt to copy, with a drawer to read it first. */
withDefaults(
  defineProps<{ text: string; label: string; size?: 'sm' | 'md'; variant?: 'primary' | 'secondary' | 'soft'; spread?: boolean }>(),
  { size: 'md', variant: 'primary', spread: false },
);
const open = ref(false);
</script>

<template>
  <div class="prompt">
    <div class="bar" :class="{ spread }">
      <CopyText :text="text" :label="label" :variant="variant" :size="size" />
      <button type="button" class="toggle" :aria-expanded="open" @click="open = !open">
        <span>{{ t('maker.step1.view') }}</span>
        <motion.span class="chev" :initial="false" :animate="{ rotate: open ? 90 : 0 }" :transition="{ type: 'spring', duration: 0.35, bounce: 0.2 }">
          <Icon name="chevron-right" :size="14" />
        </motion.span>
      </button>
    </div>
    <Disclosure :open="open"><pre>{{ text }}</pre></Disclosure>
  </div>
</template>

<style scoped>
.prompt { display: grid; grid-template-columns: minmax(0, 1fr); }
.bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.bar.spread { justify-content: space-between; }
.toggle {
  display: inline-flex; align-items: center; gap: 4px; height: 30px; padding: 0 6px 0 10px; border: 0; border-radius: 8px; background: none;
  color: var(--text-3); font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; transition: color 0.15s;
}
.toggle:is(:hover, [aria-expanded='true']) { color: var(--text); }
pre {
  margin: 10px 0 0; padding: 14px 16px; max-height: 280px; overflow: auto; white-space: pre-wrap; border-radius: 12px;
  background: var(--panel); font-size: 12.5px; line-height: 1.6; color: var(--code-text);
}
</style>
