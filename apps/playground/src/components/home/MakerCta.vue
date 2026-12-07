<script setup lang="ts">
import UiButton from '../ui/UiButton.vue';
import Icon from '../ui/Icon.vue';
import { nadeshiko } from '../../lib/avatars';
import front from '../../assets/nadeshiko_front.webp';
import nofront from '../../assets/nadeshiko_nofront.webp';
import { t } from '../../i18n';
</script>

<template>
  <section class="section">
    <div class="container">
      <div class="band" data-bot-zone>
        <div class="text">
          <h2>{{ t('home.cta.title') }}</h2>
          <p class="lead">{{ t('home.cta.lead') }}</p>
          <ol class="steps">
            <li><span>1</span>{{ t('home.cta.s1') }}</li>
            <li><span>2</span>{{ t('home.cta.s2') }}</li>
            <li><span>3</span>{{ t('home.cta.s3') }}</li>
          </ol>
          <UiButton to="/maker" variant="primary" size="lg" icon="wand" icon-right="arrow-right">{{ t('home.cta.button') }}</UiButton>
        </div>
        <div class="flow" aria-hidden="true">
          <figure><img :src="front" alt="" width="120" height="120" /><figcaption>①</figcaption></figure>
          <span class="plus">+</span>
          <figure><img :src="nofront" alt="" width="120" height="120" /><figcaption>②</figcaption></figure>
          <Icon name="arrow-right" :size="22" class="arrow" />
          <div class="out"><BotAvatar v-bind="nadeshiko" /></div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.section { padding: 48px 0 72px; }
.band {
  position: relative; overflow: hidden; isolation: isolate; display: grid; grid-template-columns: minmax(0, 1fr) auto;
  gap: 40px; align-items: center; padding: 44px; border-radius: 28px; border: 1px solid var(--brand-line);
  background: linear-gradient(135deg, var(--brand-soft), transparent 60%), var(--surface);
}
.band::after {
  content: ""; position: absolute; right: -10%; top: -40%; width: 60%; aspect-ratio: 1; z-index: -1;
  background: radial-gradient(circle, var(--glow), transparent 65%);
}
.text { display: grid; gap: 16px; justify-items: start; }
h2 { font-size: clamp(24px, 3vw, 32px); font-weight: 740; letter-spacing: -0.025em; }
.lead { color: var(--text-2); font-size: 16px; }
.steps { list-style: none; margin: 4px 0 10px; padding: 0; display: grid; gap: 10px; }
.steps li { display: flex; align-items: center; gap: 12px; color: var(--text-2); font-size: 14.5px; }
.steps span {
  flex: none; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; font-weight: 700;
  background: var(--surface); color: var(--brand-text); border: 1px solid var(--brand-line);
}
.flow { display: flex; align-items: center; gap: 12px; }
figure { margin: 0; position: relative; }
figure img { width: 104px; height: 104px; border-radius: var(--radius); border: 1px solid var(--border); object-fit: cover; box-shadow: var(--shadow); }
figcaption {
  position: absolute; left: 6px; top: 6px; font-size: 12px; line-height: 1; padding: 3px 6px; border-radius: 999px;
  background: rgba(0, 0, 0, 0.6); color: #fff;
}
.plus { color: var(--text-3); font-size: 20px; }
.arrow { color: var(--brand-text); }
.out { width: 128px; display: grid; }
.out :deep(bot-avatar) { width: 128px; }
@media (max-width: 1020px) {
  .band { grid-template-columns: minmax(0, 1fr); }
  .flow { justify-content: center; }
}
@media (max-width: 560px) {
  .band { padding: 28px 20px; }
  figure img { width: 72px; height: 72px; }
  .out, .out :deep(bot-avatar) { width: 92px; }
  .flow { gap: 8px; }
}
</style>
