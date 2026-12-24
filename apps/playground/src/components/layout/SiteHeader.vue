<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { AnimatePresence, motion, useReducedMotion } from 'motion-v';
import { onClickOutside, onKeyStroke, useEventListener, useMediaQuery } from '@vueuse/core';
import SiteLogo from './SiteLogo.vue';
import HeaderExtras from './HeaderExtras.vue';
import LogoFriends from './LogoFriends.vue';
import { t } from '../../i18n';
import { GALLERY_ORIGIN } from '../../lib/gallery';

/** A floating, centered bar. Its menu button turns into a cross and the bar widens for the
 *  language, the theme and GitHub. It widens equally both ways: the icons take the right half and
 *  a few more avatars before the logo take the left, so it stays centered while the button stays
 *  under the pointer. On a small screen it opens downward, with the links in there. */
const route = useRoute();
const bar = ref<HTMLElement | null>(null);
const open = ref(false);
const narrow = useMediaQuery('(max-width: 920px)');
/** The icons' width: three 40px buttons, their gaps and the space before them; the avatars take the same. */
const MORE = 126;
const still = useReducedMotion();
const move = computed(() => (still.value ? { duration: 0 } : { type: 'spring' as const, duration: 0.4, bounce: 0.12 }));

watch(() => route.fullPath, () => (open.value = away.value = false));
onClickOutside(bar, () => (open.value = false));
onKeyStroke('Escape', () => (open.value = false));
// Scrolling on closes it too; a few pixels are only a nudge.
let openedAt = 0;
watch(open, () => (openedAt = window.scrollY));
// In the Maker the bar makes way while scrolling down and is back on scrolling up.
const away = ref(false);
let turn = 0; // where the page was last scrolled the other way
useEventListener(window, 'scroll', () => {
  const y = window.scrollY;
  if (open.value && Math.abs(y - openedAt) > 8) open.value = false;
  if (route.path !== '/maker' || y < 80) {
    away.value = false;
    turn = y;
    return;
  }
  turn = away.value ? Math.max(turn, y) : Math.min(turn, y);
  if (Math.abs(y - turn) > 8) {
    away.value = !away.value;
    turn = y;
  }
}, { passive: true });
</script>

<template>
  <header class="header" :class="{ away }" @focusin="away = false">
    <div ref="bar" class="bar">
      <div class="row">
        <div class="home">
          <AnimatePresence>
            <motion.div
              v-if="open && !narrow" class="more before" :initial="{ width: 0, opacity: 0 }"
              :animate="{ width: MORE, opacity: 1 }" :exit="{ width: 0, opacity: 0 }" :transition="move"
            >
              <LogoFriends />
            </motion.div>
          </AnimatePresence>
          <SiteLogo />
        </div>
        <nav v-if="!narrow" class="nav" aria-label="Main">
          <RouterLink to="/docs" :class="{ on: route.path.startsWith('/docs') }">{{ t('nav.docs') }}</RouterLink>
          <RouterLink to="/maker" :class="{ on: route.path === '/maker' }">{{ t('nav.maker') }}</RouterLink>
          <a :href="GALLERY_ORIGIN" target="_blank" rel="noopener noreferrer">{{ t('nav.gallery') }}</a>
        </nav>
        <div class="end">
          <RouterLink to="/docs/getting-started" class="start">{{ t('nav.start') }}</RouterLink>
          <button
            type="button" class="menu" :class="{ open }" :aria-expanded="open" aria-controls="header-more"
            :aria-label="t(open ? 'nav.less' : 'nav.more')" :title="t(open ? 'nav.less' : 'nav.more')" @click="open = !open"
          >
            <!-- css.gg by Astrit (MIT) -->
            <svg class="lines" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 6a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5a1 1 0 0 1-1-1m0 12a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H5a1 1 0 0 1-1-1m7-7a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2z" /></svg>
            <svg class="cross" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <AnimatePresence>
            <motion.div
              v-if="open && !narrow" id="header-more" class="more" :initial="{ width: 0, opacity: 0 }"
              :animate="{ width: MORE, opacity: 1 }" :exit="{ width: 0, opacity: 0 }" :transition="move"
            >
              <HeaderExtras @done="open = false" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence>
        <motion.div
          v-if="open && narrow" id="header-more" class="more" :initial="{ height: 0, opacity: 0 }"
          :animate="{ height: 'auto', opacity: 1 }" :exit="{ height: 0, opacity: 0 }" :transition="move"
        >
          <div class="drop">
            <nav class="nav" aria-label="Main">
              <RouterLink to="/docs" :class="{ on: route.path.startsWith('/docs') }">{{ t('nav.docs') }}</RouterLink>
              <RouterLink to="/maker" :class="{ on: route.path === '/maker' }">{{ t('nav.maker') }}</RouterLink>
              <a :href="GALLERY_ORIGIN" target="_blank" rel="noopener noreferrer">{{ t('nav.gallery') }}</a>
            </nav>
            <HeaderExtras @done="open = false" />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  </header>
</template>

<style scoped>
/* Dark in both themes, so it has colors of its own. */
.header {
  --nav-text: #fff;
  --nav-text-2: rgba(255, 255, 255, 0.66);
  --nav-hover: rgba(255, 255, 255, 0.1);
  position: sticky; top: 0; z-index: 50; height: var(--header-h); padding: 14px var(--gutter) 0;
  display: flex; justify-content: center; align-items: flex-start; pointer-events: none;
}
.bar {
  transition: transform 0.3s var(--ease);
  pointer-events: auto; max-width: 100%; padding: 8px; border-radius: 22px; color: var(--nav-text);
  background: rgba(0, 0, 0, 0.8); border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: saturate(1.5) blur(14px); -webkit-backdrop-filter: saturate(1.5) blur(14px);
}
:root[data-theme="dark"] .bar { background: #1c1c22; }
.away .bar { transform: translateY(calc(-100% - 20px)); }
.row { display: flex; align-items: center; column-gap: 28px; }
.home { display: flex; align-items: center; }
.row :deep(.logo) { color: var(--nav-text); padding: 0 6px 0 8px; font-size: 17px; }
.row :deep(.ver) { display: none; }
.nav { display: flex; align-items: center; gap: 4px; }
.nav a {
  white-space: nowrap; padding: 8px 13px; border-radius: 12px; font-size: 15px; font-weight: 500; color: var(--nav-text-2);
  transition: color 0.15s;
}
.nav a:is(:hover, .on) { color: var(--nav-text); }
.end { display: flex; align-items: center; }
.start {
  white-space: nowrap; height: 40px; padding: 0 17px; display: inline-flex; align-items: center; border-radius: 14px;
  background: #fff; color: #0b0b0d; font-size: 15px; font-weight: 550; transition: background-color 0.15s;
}
.start:hover { background: #e4e4ea; }
.menu {
  width: 40px; height: 40px; flex: none; margin-left: 4px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 12px;
  background: none; color: var(--nav-text-2); cursor: pointer; transition: color 0.15s, background-color 0.15s;
}
.menu:is(:hover, :focus-visible, .open) { color: var(--nav-text); }
.menu:is(:hover, .open) { background: var(--nav-hover); }
/* Both icons share the button's middle and turn into one another. */
.menu svg { grid-area: 1 / 1; width: 23px; height: 23px; transition: opacity 0.18s, transform 0.25s var(--ease); }
.menu:not(.open) .cross { opacity: 0; transform: rotate(-90deg) scale(0.6); }
.menu.open .lines { opacity: 0; transform: rotate(90deg) scale(0.6); }
.more { overflow: hidden; }
/* They come out from behind the logo. */
.before { display: flex; justify-content: flex-end; }
.end .more :deep(.extras) { padding-left: 2px; }
.drop { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 8px; }
:is(.nav a, .start, .menu):focus-visible { outline-color: #9583ff; border-radius: 12px; }

@media (prefers-reduced-motion: reduce) { .bar, .menu svg { transition: none; } }
@media (max-width: 920px) {
  .bar { width: min(100%, 440px); }
  .row { justify-content: space-between; column-gap: 8px; }
  .nav { gap: 0; }
  .nav a { padding: 8px 10px; }
}
@media (max-width: 640px) { .header { padding-top: 10px; } }
</style>
