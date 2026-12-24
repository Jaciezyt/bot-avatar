<script setup lang="ts">
import { ref } from 'vue';
import { AnimatePresence, motion } from 'motion-v';
import { CodeBlock, UiButton } from '@bot-avatar/ui';
import Frame from '../ui/Frame.vue';
import Reveal from '../ui/Reveal.vue';
import SectionTitle from '../ui/SectionTitle.vue';
import SegmentTabs from '../ui/SegmentTabs.vue';
import vue from '../../content/usage-vue.md';
import react from '../../content/usage-react.md';
import html from '../../content/usage-html.md';
import { t } from '../../i18n';

const SNIPPETS = { vue: vue.html, react: react.html, html: html.html };
const fw = ref<keyof typeof SNIPPETS>('vue');
const options = [
  { value: 'vue' as const, label: 'Vue 3' },
  { value: 'react' as const, label: 'React' },
  { value: 'html' as const, label: 'HTML' },
];
</script>

<template>
  <section class="section">
    <div class="container inset-col grid">
      <Reveal class="code" :delay="0.08">
        <Frame name="avatar">
          <template #head><SegmentTabs v-model="fw" :options="options" size="sm" label="Framework" /></template>
          <AnimatePresence mode="wait" :initial="false">
            <motion.div :key="fw" :initial="{ opacity: 0, y: 6 }" :animate="{ opacity: 1, y: 0 }" :exit="{ opacity: 0, y: -6 }" :transition="{ duration: 0.14 }">
              <CodeBlock :html="SNIPPETS[fw]" />
            </motion.div>
          </AnimatePresence>
        </Frame>
      </Reveal>
      <Reveal class="text">
        <SectionTitle :title="t('home.usage.title')" :lead="t('home.usage.lead')" />
        <UiButton to="/docs/getting-started" size="lg">{{ t('home.usage.more') }}</UiButton>
      </Reveal>
    </div>
  </section>
</template>

<style scoped>
.section { padding: 88px 0; }
.grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: 72px; align-items: center; }
.text { display: grid; gap: 22px; justify-items: start; }
.code { min-width: 0; }
.code :deep(.inner) { --panel: var(--surface); }
.code :deep(.code-block) { border: 0; border-radius: 0; }
.code :deep(.code-lang) { display: none; }
.code :deep(pre) { min-height: 260px; padding: 20px 22px; font-size: 13.5px; }
.code :deep(header) { --panel: transparent; --fill: var(--surface); }
@media (max-width: 900px) {
  .section { padding: 56px 0; }
  .grid { grid-template-columns: minmax(0, 1fr); gap: 28px; }
  .text { order: -1; }
  .code :deep(pre) { min-height: 0; }
}
</style>
