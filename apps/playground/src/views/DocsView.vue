<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue';
import { useRoute } from 'vue-router';
import DocsSidebar from '../components/docs/DocsSidebar.vue';
import DocsToc from '../components/docs/DocsToc.vue';
import { vEdgeFade } from '../composables/edgeFade';
import DocsPager from '../components/docs/DocsPager.vue';
import MarkdownContent from '../components/docs/MarkdownContent.vue';
import { motion } from 'motion-v';
import { Icon, UiButton } from '@bot-avatar/ui';
import { DOC_GROUPS, loadDoc, type DocPage } from '../lib/docs';
import { lang, t } from '../i18n';

const route = useRoute();
const page = computed(() => String(route.params.page));
const doc = shallowRef<DocPage | null>(null);
const missing = ref(false);
const menuOpen = ref(false);
const group = computed(() => DOC_GROUPS.find((g) => g.pages.includes(page.value)));

let token = 0;
watch(
  [page, lang],
  async ([p, l]) => {
    const mine = ++token;
    menuOpen.value = false;
    const load = loadDoc(l, p);
    if (!load) {
      doc.value = null;
      missing.value = true;
      return;
    }
    const d = await load;
    if (mine !== token) return; // a newer page was asked for meanwhile
    doc.value = d;
    missing.value = false;
    document.title = `${d.title} · bot-avatar`;
  },
  { immediate: true },
);
</script>

<template>
  <div class="docs">
    <div class="mobilebar">
      <button type="button" class="menu" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
        <Icon :name="menuOpen ? 'x' : 'menu'" :size="16" /> {{ t('docs.menu') }}
      </button>
      <span v-if="doc" class="crumb">{{ doc.title }}</span>
    </div>

    <aside v-edge-fade class="sidebar edge-fade" :class="{ open: menuOpen }">
      <DocsSidebar :page="page" @navigate="menuOpen = false" />
    </aside>
    <div v-if="menuOpen" class="scrim" @click="menuOpen = false" />

    <article class="content">
      <motion.div v-if="doc" :key="`${lang}/${doc.title}`" :initial="{ opacity: 0, y: 10 }" :animate="{ opacity: 1, y: 0 }" :transition="{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }">
        <p v-if="group" class="eyebrow">{{ t(group.title) }}</p>
        <h1>{{ doc.title }}</h1>
        <MarkdownContent :html="doc.html" />
        <DocsPager :page="page" />
      </motion.div>
      <div v-else-if="missing" class="missing">
        <p>{{ t('docs.notFound') }}</p>
        <UiButton to="/docs">{{ t('docs.backHome') }}</UiButton>
      </div>
    </article>

    <aside v-edge-fade class="toc-col edge-fade">
      <DocsToc v-if="doc" :page="page" :headings="doc.headings" />
    </aside>
  </div>
</template>

<style scoped>
.docs {
  max-width: var(--page-w); margin: 0 auto; padding: 0 var(--gutter);
  display: grid; grid-template-columns: 220px minmax(0, 1fr) 200px; gap: 40px;
}
.sidebar, .toc-col {
  position: sticky; top: var(--header-h); align-self: start; max-height: calc(100vh - var(--header-h));
  overflow-y: auto; padding: 32px 0 40px;
}
.sidebar { padding-right: 8px; margin-left: -12px; }
.toc-col { margin-right: -8px; }
.content { min-width: 0; max-width: 760px; width: 100%; justify-self: center; padding: 40px 0 80px; }
.eyebrow { font-size: 15px; color: var(--text-3); margin-bottom: 6px; }
h1 { font-size: clamp(34px, 4vw, 46px); font-weight: 460; letter-spacing: -0.03em; line-height: 1.12; margin-bottom: 26px; color: var(--text); }
.missing { display: grid; gap: 18px; justify-items: start; padding: 60px 0; color: var(--text-2); }
.mobilebar, .scrim { display: none; }

@media (max-width: 1180px) {
  .docs { grid-template-columns: 220px minmax(0, 1fr); gap: 40px; }
  .toc-col { display: none; }
}
@media (max-width: 860px) {
  .docs { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .mobilebar {
    display: flex; align-items: center; gap: 12px; position: sticky; top: 0; z-index: 30;
    /* Reaches up behind the floating header. */
    margin: calc(-1 * var(--header-h)) calc(-1 * var(--gutter)) 0; padding: var(--header-h) var(--gutter) 0; height: calc(var(--header-h) + 46px);
    background: color-mix(in srgb, var(--bg) 80%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  }
  .menu {
    display: inline-flex; align-items: center; gap: 7px; border: 0; background: none; padding: 6px 0;
    font: inherit; font-size: 13.5px; font-weight: 500; color: var(--text); cursor: pointer;
  }
  .crumb { color: var(--text-3); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sidebar {
    position: fixed; z-index: 45; top: calc(var(--header-h) + 46px); left: 0; bottom: 0; width: min(300px, 84vw);
    max-height: none; align-self: stretch; margin: 0; padding: 24px 16px 40px 24px; background: var(--bg);
    transform: translateX(-102%); transition: transform 0.22s var(--ease); box-shadow: var(--shadow-lg);
  }
  .sidebar.open { transform: none; }
  .scrim { display: block; position: fixed; inset: 0; z-index: 44; background: rgba(0, 0, 0, 0.3); }
  .content { padding-top: 28px; }
}
</style>
