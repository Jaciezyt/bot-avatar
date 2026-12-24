<script setup lang="ts">
import { motion } from 'motion-v';
import { UiButton } from '@bot-avatar/ui';
import Reveal from '../ui/Reveal.vue';
import GuideCursor from '../avatar/GuideCursor.vue';
import SectionTitle from '../ui/SectionTitle.vue';
import { nadeshiko } from '../../lib/avatars';
import back from '../../assets/nadeshiko_back.webp';
import face from '../../assets/nadeshiko_face.webp';
import eyes from '../../assets/nadeshiko_eyes.webp';
import hair from '../../assets/nadeshiko_hair.webp';
import { t } from '../../i18n';

const LAYERS = [
  { key: 'back', src: back },
  { key: 'face', src: face },
  { key: 'eyes', src: eyes },
  { key: 'hair', src: hair },
] as const;
const once = { once: true, amount: 0.5 };
</script>

<template>
  <section class="section">
    <div class="container inset-col">
      <Reveal class="band" data-bot-zone>
        <div class="text">
          <SectionTitle :title="t('home.cta.title')" :lead="t('home.cta.lead')" />
          <ol>
            <li v-for="(k, i) in (['s1', 's2', 's3'] as const)" :key="k"><span>{{ i + 1 }}</span>{{ t(`home.cta.${k}`) }}</li>
          </ol>
          <UiButton to="/maker" variant="primary" size="lg">{{ t('home.cta.button') }}</UiButton>
        </div>
        <!-- The four layers arrive one by one, then the finished avatar pops up from them. -->
        <div class="flow" aria-hidden="true">
          <div class="layers">
            <motion.figure
              v-for="(l, i) in LAYERS" :key="l.key" :initial="{ opacity: 0, y: 28, scale: 0.85 }" :while-in-view="{ opacity: 1, y: 0, scale: 1 }"
              :in-view-options="once" :transition="{ type: 'spring', duration: 0.7, bounce: 0.3, delay: 0.15 + i * 0.09 }"
            >
              <img :src="l.src" alt="" />
              <figcaption>{{ t(`maker.layer.${l.key}`) }}</figcaption>
            </motion.figure>
          </div>
          <motion.div
            class="out" :initial="{ opacity: 0, scale: 0.6 }" :while-in-view="{ opacity: 1, scale: 1 }" :in-view-options="once"
            :transition="{ type: 'spring', duration: 0.8, bounce: 0.4, delay: 0.6 }"
          ><BotAvatar v-bind="nadeshiko" /></motion.div>
        </div>
        <GuideCursor />
      </Reveal>
    </div>
  </section>
</template>

<style scoped>
.section { padding: 88px 0 96px; }
.band { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 5px; padding: 5px; border-radius: 28px; background: var(--surface-2); }
.text { display: grid; gap: 24px; justify-items: start; align-content: center; padding: 44px 40px; }
ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
li { display: flex; gap: 12px; color: var(--text-2); font-size: 15px; }
li span { flex: none; width: 1ch; color: var(--text-3); font-variant-numeric: tabular-nums; }
.flow {
  display: grid; justify-items: center; align-content: center; gap: 22px; padding: 36px 24px; border-radius: 23px;
  background: radial-gradient(var(--dots) 1px, transparent 1.2px) 50% 50% / 22px 22px, var(--surface);
}
.layers { display: grid; grid-template-columns: repeat(4, minmax(0, 104px)); gap: 8px; }
figure { margin: 0; padding: 4px; border-radius: 14px; background: var(--surface-2); }
img { width: 100%; aspect-ratio: 1; object-fit: contain; border-radius: 10px; background: var(--surface); }
figcaption { padding: 5px 0 2px; text-align: center; font-size: 12px; color: var(--text-2); }
.out :deep(bot-avatar) { width: 190px; }
@media (max-width: 900px) {
  .section { padding: 56px 0 72px; }
  .band { grid-template-columns: minmax(0, 1fr); }
  .text { padding: 28px 20px; }
  .flow { padding: 24px 14px; }
}
</style>
