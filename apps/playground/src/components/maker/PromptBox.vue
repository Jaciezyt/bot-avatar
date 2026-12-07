<script setup lang="ts">
import CopyButton from '../ui/CopyButton.vue';
import { t } from '../../i18n';

/** A prompt to copy, with a peek at its text. */
defineProps<{ text: string; label: string }>();
</script>

<template>
  <div class="prompt">
    <CopyButton :text="text" :label="label" variant="primary" />
    <details>
      <summary>{{ t('maker.step1.view') }}</summary>
      <pre>{{ text }}</pre>
    </details>
  </div>
</template>

<style scoped>
.prompt { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; }
details { flex: 1 1 auto; }
details[open] { flex-basis: 100%; }
summary { color: var(--text-3); font-size: 13px; cursor: pointer; width: max-content; padding: 4px 0; }
summary:hover { color: var(--text-2); }
pre {
  margin: 8px 0 0; padding: 14px 16px; max-height: 280px; overflow: auto; white-space: pre-wrap;
  background: var(--code-bg); border: 1px solid var(--border); border-radius: var(--radius);
  font-size: 12.5px; line-height: 1.6; color: var(--code-text);
}
</style>
