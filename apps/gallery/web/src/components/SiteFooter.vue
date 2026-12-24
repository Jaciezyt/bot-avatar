<script setup lang="ts">
import SiteLogo from '@/components/SiteLogo.vue';
import { PLAYGROUND_ORIGIN } from '@/config';
import { t } from '@/i18n';
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-inner">
        <p class="tagline">{{ t('site.footerTagline') }}</p>
        <div class="footer-links">
          <RouterLink to="/publish" class="footer-link">{{ t('site.navPublish') }}</RouterLink>
          <a :href="PLAYGROUND_ORIGIN" target="_blank" rel="noopener noreferrer" class="footer-link">{{ t('site.footerPlayground') }}</a>
          <RouterLink to="/terms" class="footer-link">{{ t('site.footerTerms') }}</RouterLink>
          <RouterLink to="/privacy" class="footer-link">{{ t('site.footerPrivacy') }}</RouterLink>
        </div>
      </div>
      <!-- The wordmark, with the live logo as the first "o" (a plain letter when motion is reduced). -->
      <div class="mark-wrap">
        <div class="wordmark">
          <span aria-hidden="true">b</span><SiteLogo class="rin-o" /><span class="letter-o" aria-hidden="true">o</span><span aria-hidden="true">t-avatar</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer { margin-top: 40px; padding-top: 40px; overflow: hidden; }
.footer-inner { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 24px 40px; }
.tagline { max-width: 12em; font-size: clamp(26px, 2.7vw, 34px); font-weight: 460; letter-spacing: -0.03em; line-height: 1.15; text-wrap: balance; }
.tagline:lang(zh-CN) { letter-spacing: -0.01em; line-height: 1.3; }
.footer-links { display: flex; flex-wrap: wrap; gap: 10px 26px; font-size: 15px; }
.footer-link { color: var(--text); transition: color 0.15s; }
.footer-link:is(:hover, :focus-visible) { color: var(--brand-text); }

/* As wide as the page column; its foot runs off the bottom edge. */
.mark-wrap { container-type: inline-size; margin-top: 64px; user-select: none; }
.wordmark {
  display: flex; align-items: baseline; justify-content: center; height: 0.86em; font-size: 23.2cqw; font-weight: 600; letter-spacing: -0.055em; line-height: 1;
  color: var(--surface-3); white-space: nowrap;
}
.wordmark .rin-o { align-self: flex-start; display: block; width: 0.68em; margin: 0.2em -0.02em 0 0; font-size: 1em; letter-spacing: 0; }
.wordmark .rin-o :deep(:is(.word, .ver)) { display: none; }
.wordmark .rin-o :deep(:is(.mark, .mark img, .mark bot-avatar)) { width: 100%; height: auto; aspect-ratio: 1; background: none; }
.letter-o { display: none; }
@media (prefers-reduced-motion: reduce) {
  .wordmark .rin-o { display: none; }
  .letter-o { display: inline; }
}
@media (max-width: 640px) { .mark-wrap { margin-top: 44px; } }
</style>
