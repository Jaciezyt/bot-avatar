<script setup lang="ts">
import { ref } from 'vue';
import { motion } from 'motion-v';
import { Icon } from '@bot-avatar/ui';
import { glideSpring, useGlide } from '../../composables/glide';
import { searchOpen } from '../../composables/search';
import { DOC_GROUPS, docMeta } from '../../lib/docs';
import { lang, t } from '../../i18n';

const props = defineProps<{ page: string }>();
const emit = defineEmits<{ navigate: [] }>();
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
function search() {
  emit('navigate');
  searchOpen.value = true;
}
const nav = ref<HTMLElement | null>(null);
const at = useGlide(nav, 'a.on', [() => props.page, lang]);
const title = (p: string) => docMeta(lang.value, p)?.title ?? p;
</script>

<template>
  <nav ref="nav" class="side on-page" :aria-label="t('docs.menu')">
    <motion.span v-if="at" class="marker" aria-hidden="true" :initial="false" :animate="at" :transition="glideSpring" />
    <button type="button" class="search" @click="search">
      <Icon name="search" :size="15" />
      <span>{{ t('nav.search') }}</span>
      <kbd>{{ isMac ? '⌘' : 'Ctrl' }} K</kbd>
    </button>
    <div v-for="g in DOC_GROUPS" :key="g.title" class="group">
      <h4>{{ t(g.title) }}</h4>
      <RouterLink
        v-for="p in g.pages" :key="p" :to="`/docs/${p}`" :class="{ on: p === page }" :aria-current="p === page ? 'page' : undefined"
        @click="$emit('navigate')"
      >{{ title(p) }}</RouterLink>
    </div>
  </nav>
</template>

<style scoped>
.side { position: relative; display: grid; gap: 24px; }
.marker { position: absolute; left: 0; right: 0; top: 0; border-radius: 10px; background: var(--fill); }
.search {
  display: flex; align-items: center; gap: 8px; height: 36px; padding: 0 8px 0 12px; border: 0; border-radius: 10px; background: var(--panel); color: var(--text-3);
  font: inherit; font-size: 13.5px; cursor: pointer; transition: color 0.15s;
}
.search:hover { color: var(--text); }
.search kbd { margin-left: auto; border: 0; background: var(--fill); }
.group { display: grid; gap: 1px; }
h4 { margin: 0 0 6px 12px; font-size: 13px; font-weight: 450; letter-spacing: 0; color: var(--text-3); }
a { position: relative; padding: 6px 12px; border-radius: 10px; font-size: 14.5px; color: var(--text-2); transition: color 0.15s; }
a:is(:hover, .on) { color: var(--text); }
</style>
