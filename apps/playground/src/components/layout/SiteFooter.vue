<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { motion } from 'motion-v';
import type { BotAvatarElement } from '@bot-avatar/core';
import { BotAvatar } from '@bot-avatar/vue';
import Reveal from '../ui/Reveal.vue';
import { docMeta } from '../../lib/docs';
import { GALLERY_ORIGIN } from '../../lib/gallery';
import { rinProps } from '../../lib/rin';
import { lang, t } from '../../i18n';

const route = useRoute();
const docs = (pages: string[]) => pages.map((p) => ({ label: docMeta(lang.value, p)?.title ?? p, to: `/docs/${p}`, href: '' }));
const columns = computed(() => [
  {
    title: t('footer.project'),
    links: [
      { label: t('nav.maker'), to: '/maker', href: '' },
      { label: t('nav.gallery'), to: '', href: GALLERY_ORIGIN },
      { label: 'GitHub', to: '', href: 'https://github.com/Jaciezyt/bot-avatar' },
    ],
  },
  { title: t('docs.groups.guide'), links: docs(['getting-started', 'api', 'expressions']) },
  { title: t('docs.groups.deep'), links: docs(['how-it-works', 'rig', 'development', 'pitfalls']) },
]);

// The wordmark: Rin stands in for the first "o".
const letters = [...'bot-avatar'];
const cheer = (e: PointerEvent) => (e.currentTarget as BotAvatarElement).play('happy');
const rise = {
  hidden: { opacity: 0, y: '35%' },
  show: (i: number) => ({ opacity: 1, y: '0%', transition: { type: 'spring' as const, duration: 0.9, bounce: 0.3, delay: i * 0.04 } }),
};
</script>

<template>
  <footer class="footer">
    <div class="container" :class="{ 'inset-col': ['/', '/maker'].includes(route.path) }">
      <Reveal class="top">
        <div class="say">
          <p class="tagline">{{ t('footer.tagline') }}</p>
          <p class="small">{{ t('maker.privacy') }}</p>
        </div>
        <nav v-for="c in columns" :key="c.title" :aria-label="c.title">
          <h3>{{ c.title }}</h3>
          <template v-for="l in c.links" :key="l.label">
            <RouterLink v-if="l.to" :to="l.to">{{ l.label }}</RouterLink>
            <a v-else :href="l.href" target="_blank" rel="noopener noreferrer">{{ l.label }}</a>
          </template>
        </nav>
      </Reveal>

      <div class="mark" aria-hidden="true">
        <motion.div class="word" initial="hidden" while-in-view="show" :in-view-options="{ once: true, amount: 0.3 }">
          <motion.span v-for="(l, i) in letters" :key="i" :class="{ bot: i === 1 }" :custom="i" :variants="rise">
            <BotAvatar v-if="i === 1" v-bind="rinProps" track="page" @pointerenter="cheer" />
            <template v-else>{{ l }}</template>
          </motion.span>
        </motion.div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer { padding-top: 64px; overflow: hidden; }
.top { display: grid; grid-template-columns: minmax(0, 1.9fr) repeat(3, minmax(0, 1fr)); gap: 40px 32px; }
.say { display: grid; gap: 14px; align-content: start; }
.tagline { max-width: 11em; font-size: clamp(26px, 2.7vw, 34px); font-weight: 460; letter-spacing: -0.03em; line-height: 1.15; text-wrap: balance; }
:lang(zh-CN) .tagline { letter-spacing: -0.01em; line-height: 1.3; }
.small { color: var(--text-3); font-size: 13.5px; }
nav { display: grid; gap: 10px; align-content: start; justify-items: start; }
h3 { margin-bottom: 4px; font-size: 14px; font-weight: 450; letter-spacing: 0; color: var(--text-3); }
nav a { font-size: 15px; color: var(--text); transition: color 0.15s; }
nav a:hover { color: var(--brand-text); }

/* As wide as the page column; its foot runs off the bottom edge. */
.mark { container-type: inline-size; margin-top: 72px; user-select: none; }
.word {
  display: flex; align-items: baseline; justify-content: center; height: 0.86em; font-size: 23.2cqw; font-weight: 600; letter-spacing: -0.055em; line-height: 1;
  color: var(--surface-3); white-space: nowrap;
}
.bot { align-self: flex-start; width: 0.68em; margin: 0.2em -0.02em 0 0; letter-spacing: 0; }
.bot :deep(bot-avatar) { display: block; width: 100%; }
@media (max-width: 860px) {
  .top { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .say { grid-column: 1 / -1; }
  .mark { margin-top: 48px; }
}
@media (max-width: 560px) { .top { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
