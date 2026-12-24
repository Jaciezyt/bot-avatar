<script setup lang="ts">
import { computed } from 'vue';
import { Icon } from '@bot-avatar/ui';
import { useTheme } from '@bot-avatar/ui/theme';
import { lang, setLang, t } from '../../i18n';

/** What the header's menu button reveals: the language, the theme and GitHub.
 *  Icons: Material Design Icons (Apache 2.0) and Huge Icons (MIT). */
/** Something was chosen that the menu can close after (switching the theme leaves it open). */
const emit = defineEmits<{ done: [] }>();
const { theme, toggleTheme } = useTheme();
const themeLabel = computed(() => t(theme.value === 'dark' ? 'nav.toLight' : 'nav.toDark'));
</script>

<template>
  <div class="extras">
    <button type="button" :aria-label="t('nav.lang')" :title="t('nav.lang')" @click="setLang(lang === 'zh' ? 'en' : 'zh'), emit('done')">
      <Icon name="languages" :size="20" />
    </button>
    <button type="button" :aria-label="themeLabel" :title="themeLabel" @click="toggleTheme">
      <svg class="theme" :class="{ flip: theme === 'dark' }" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><circle cx="12" cy="12" r="10" stroke-linejoin="round" /><path stroke-linejoin="round" d="M12 22V2" /><path d="M12 7h8.5M12 17h8.5M12 12h10" /></g></svg>
    </button>
    <a href="https://github.com/Jaciezyt/bot-avatar" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" @click="emit('done')">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33s1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2" /></svg>
    </a>
  </div>
</template>

<style scoped>
.extras { display: flex; align-items: center; gap: 2px; }
a, button {
  width: 40px; height: 40px; flex: none; display: grid; place-items: center; border: 0; border-radius: 12px; padding: 0;
  background: none; color: var(--nav-text-2); cursor: pointer; transition: color 0.15s, background-color 0.15s;
}
:is(a, button):is(:hover, :focus-visible) { color: var(--nav-text); background: var(--nav-hover); }
:is(a, button):focus-visible { outline-offset: -2px; border-radius: 12px; }
svg:not(.icon) { width: 21px; height: 21px; }
.theme { transition: transform 0.3s var(--ease); }
.theme.flip { transform: rotate(180deg); }
@media (prefers-reduced-motion: reduce) { .theme { transition: none; } }
</style>
