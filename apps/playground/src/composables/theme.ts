// Light / dark theme on <html data-theme>. index.html sets it before the first paint (no flash);
// this keeps it in sync, remembers an explicit choice and follows the system otherwise.
import { ref, watch } from 'vue';

export type Theme = 'light' | 'dark';
const KEY = 'bot-avatar:theme';
const media = matchMedia('(prefers-color-scheme: dark)');

function stored(): Theme | null {
  try {
    const s = localStorage.getItem(KEY);
    return s === 'light' || s === 'dark' ? s : null;
  } catch {
    return null;
  }
}

export const theme = ref<Theme>(stored() ?? (media.matches ? 'dark' : 'light'));

media.addEventListener('change', (e) => {
  if (!stored()) theme.value = e.matches ? 'dark' : 'light';
});

watch(
  theme,
  (v) => {
    document.documentElement.dataset.theme = v;
  },
  { immediate: true },
);

export function setTheme(v: Theme) {
  theme.value = v;
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* not remembered, fine */
  }
}

export function toggleTheme() {
  setTheme(theme.value === 'dark' ? 'light' : 'dark');
}
