<script setup lang="ts">
import { motion } from 'motion-v';
import { Icon } from '@bot-avatar/ui';
import { t } from '../../i18n';

/** The Maker's steps, on a bar: the thumb springs to the open one, and the steps before it get a tick.
 *  Steps past `last` can't be opened yet. */
const props = defineProps<{ steps: string[]; last: number }>();
const step = defineModel<number>({ required: true });
const done = (n: number) => n < step.value && n <= props.last;
</script>

<template>
  <nav class="bar" :aria-label="t('maker.steps.label')" :style="{ '--n': steps.length }">
    <motion.span
      class="thumb" aria-hidden="true" :initial="false" :animate="{ x: `${(step - 1) * 100}%` }"
      :transition="{ type: 'spring', duration: 0.45, bounce: 0.15 }"
    />
    <ol>
      <li v-for="(label, i) in steps" :key="i">
        <button type="button" :class="{ on: step === i + 1 }" :aria-current="step === i + 1 ? 'step' : undefined" :disabled="i + 1 > last" @click="step = i + 1">
          <span class="num" aria-hidden="true"><Icon v-if="done(i + 1)" name="check" :size="13" /><template v-else>{{ i + 1 }}</template></span>
          {{ label }}
        </button>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.bar { position: relative; padding: 4px; border-radius: 16px; background: var(--surface-2); }
.thumb { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 8px) / var(--n)); border-radius: 12px; background: var(--surface); }
ol { position: relative; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); margin: 0; padding: 0; list-style: none; }
button {
  width: 100%; height: 42px; display: flex; align-items: center; justify-content: center; gap: 9px; padding: 0 6px; border: 0; border-radius: 12px; background: none;
  color: var(--text-2); font: inherit; font-size: 14.5px; font-weight: 500; white-space: nowrap; cursor: pointer; transition: color 0.15s;
}
button:is(:hover, .on):enabled { color: var(--text); }
button:disabled { color: var(--text-3); opacity: 0.6; cursor: not-allowed; }
button:focus-visible { outline-offset: -2px; border-radius: 12px; }
.num {
  width: 22px; height: 22px; flex: none; display: grid; place-items: center; border-radius: 50%; background: var(--fill);
  font-size: 12px; font-variant-numeric: tabular-nums; transition: background-color 0.2s, color 0.2s;
}
.on .num { background: var(--brand); color: #fff; }
@media (max-width: 560px) { .num { display: none; } button { font-size: 14px; } }
</style>
