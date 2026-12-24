<script setup lang="ts">
import { computed } from 'vue';
import { Icon } from '@bot-avatar/ui';
import { DOC_PAGES, docMeta } from '../../lib/docs';
import { lang, t } from '../../i18n';

/** Previous / next page, in sidebar order. */
const props = defineProps<{ page: string }>();
const i = computed(() => DOC_PAGES.indexOf(props.page));
const link = (p: string | undefined) => (p ? { page: p, title: docMeta(lang.value, p)?.title ?? p } : null);
const prev = computed(() => link(DOC_PAGES[i.value - 1]));
const next = computed(() => link(DOC_PAGES[i.value + 1]));
</script>

<template>
  <nav class="pager">
    <RouterLink v-if="prev" :to="`/docs/${prev.page}`" class="prev">
      <small><Icon name="chevron-left" :size="13" />{{ t('docs.prev') }}</small>
      <span>{{ prev.title }}</span>
    </RouterLink>
    <span v-else />
    <RouterLink v-if="next" :to="`/docs/${next.page}`" class="next">
      <small>{{ t('docs.next') }}<Icon name="chevron-right" :size="13" /></small>
      <span>{{ next.title }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.pager { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 64px; }
a { display: grid; gap: 3px; padding: 14px 18px; border-radius: 16px; background: var(--surface-2); transition: background-color 0.15s; }
a:hover { background: var(--surface-3); }
.next { text-align: right; justify-items: end; }
small { display: inline-flex; align-items: center; gap: 3px; font-size: 13px; color: var(--text-3); }
span { font-size: 16px; font-weight: 500; color: var(--text); }
@media (max-width: 520px) { .pager { grid-template-columns: 1fr; } }
</style>
