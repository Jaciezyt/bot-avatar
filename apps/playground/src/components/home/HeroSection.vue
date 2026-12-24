<script setup lang="ts">
import { UiButton } from '@bot-avatar/ui';
import HeroScene from './HeroScene.vue';
import { t } from '../../i18n';
</script>

<template>
  <section class="hero">
    <HeroScene class="scene" />
    <div class="container">
      <div class="copy">
        <h1>
          {{ t('home.hero.title1') }}<br />
          <span>{{ t('home.hero.title2') }}</span>
        </h1>
        <p class="lead">{{ t('home.hero.lead') }}</p>
        <div class="ctas">
          <UiButton to="/docs/getting-started" variant="primary" size="lg">{{ t('home.hero.start') }}</UiButton>
          <UiButton to="/maker" size="lg">{{ t('home.hero.make') }}</UiButton>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* It starts behind the floating header. */
.hero {
  margin-top: calc(-1 * var(--header-h)); min-height: min(100svh, 860px); padding: var(--header-h) 0 40px;
  position: relative; isolation: isolate; overflow: hidden; display: grid; align-items: center;
}
/* The text's row reaches over the wall: let the pointer through to the cards. */
.container { pointer-events: none; }
.copy { pointer-events: auto; display: grid; gap: 18px; max-width: 440px; margin-left: var(--inset); }
h1 { font-size: clamp(34px, 4.2vw, 54px); font-weight: 460; letter-spacing: -0.03em; line-height: 1.1; }
h1 span { color: var(--text-2); }
:lang(zh-CN) h1 { letter-spacing: -0.01em; line-height: 1.2; }
.lead { font-size: 17px; line-height: 1.55; color: var(--text-2); }
.ctas { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 8px; }

/* The wall fills the right side and fades out toward the text and the page's edges. */
.scene {
  --focus-x: min(370px, 46%); /* the active card's center, measured from the end of the text */
  position: absolute; z-index: -1; inset: 0 0 0 calc(max(0px, (100% - var(--page-w)) / 2) + var(--gutter) + 440px);
  background: radial-gradient(var(--dots) 1px, transparent 1.2px) 0 0 / 22px 22px;
  mask-image: linear-gradient(to right, transparent var(--inset), #000 calc(var(--focus-x) - 170px), #000 78%, transparent), linear-gradient(transparent 4%, #000 26%, #000 74%, transparent);
  mask-composite: intersect;
}

@media (max-width: 920px) {
  .hero { min-height: 0; padding: calc(var(--header-h) + 30px) 0 24px; }
  .container { order: -1; }
  .copy { max-width: 560px; }
  .scene {
    --focus-x: 50%;
    position: relative; inset: auto; z-index: 0; height: 400px; margin-top: 16px;
    mask-image: linear-gradient(to right, transparent, #000 18%, #000 82%, transparent), linear-gradient(transparent, #000 14%, #000 84%, transparent);
  }
}
</style>
