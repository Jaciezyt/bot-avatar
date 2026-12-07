<script setup lang="ts">
import SectionHeading from '../ui/SectionHeading.vue';
import FeatureCard from './FeatureCard.vue';
import type { IconName } from '../ui/Icon.vue';
import { t } from '../../i18n';

const FEATURES: { key: 'drawing' | 'gaze' | 'expressions' | 'maker' | 'perf' | 'anywhere'; icon: IconName }[] = [
  { key: 'drawing', icon: 'layers' },
  { key: 'gaze', icon: 'eye' },
  { key: 'expressions', icon: 'smile' },
  { key: 'maker', icon: 'wand' },
  { key: 'perf', icon: 'zap' },
  { key: 'anywhere', icon: 'boxes' },
];
</script>

<template>
  <section class="section">
    <div class="container">
      <SectionHeading :eyebrow="t('home.features.eyebrow')" :title="t('home.features.title')" center />
      <div class="grid">
        <FeatureCard
          v-for="f in FEATURES" :key="f.key" :icon="f.icon"
          :title="t(`home.features.${f.key}.title`)" :body="t(`home.features.${f.key}.body`)"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.section { padding: 64px 0; }
.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 40px; }
@media (max-width: 900px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .grid { grid-template-columns: minmax(0, 1fr); } }
</style>
