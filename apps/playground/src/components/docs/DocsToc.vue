<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { motion } from 'motion-v';
import { glideSpring, useGlide } from '../../composables/glide';
import type { DocHeading } from '../../lib/docs';
import { t } from '../../i18n';

/** "On this page": the page's sections, with the one being read highlighted. */
const props = defineProps<{ page: string; headings: DocHeading[] }>();
const active = ref('');
const nav = ref<HTMLElement | null>(null);
const at = useGlide(nav, 'a.on', [active, () => props.headings]);

// the last heading above the top quarter of the window is the one being read
function update() {
  const line = innerHeight * 0.25;
  let cur = props.headings[0]?.id ?? '';
  for (const h of props.headings) {
    const el = document.getElementById(h.id);
    if (el && el.getBoundingClientRect().top < line) cur = h.id;
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && props.headings.length) cur = props.headings[props.headings.length - 1].id;
  active.value = cur;
}
let raf = 0;
const onScroll = () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(update);
};
onMounted(() => {
  addEventListener('scroll', onScroll, { passive: true });
  update();
});
onBeforeUnmount(() => removeEventListener('scroll', onScroll));
watch(() => props.headings, () => requestAnimationFrame(update));
</script>

<template>
  <nav v-if="headings.length" ref="nav" class="toc" :aria-label="t('docs.onThisPage')">
    <motion.span v-if="at" class="marker" aria-hidden="true" :initial="false" :animate="at" :transition="glideSpring" />
    <h4>{{ t('docs.onThisPage') }}</h4>
    <RouterLink
      v-for="h in headings" :key="h.id" :to="{ path: `/docs/${page}`, hash: `#${h.id}` }"
      :class="['d' + h.depth, { on: h.id === active }]"
    >{{ h.text }}</RouterLink>
  </nav>
</template>

<style scoped>
.toc { position: relative; display: grid; gap: 1px; }
.marker { position: absolute; left: 0; top: 0; width: 2px; border-radius: 2px; background: var(--brand); }
h4 { margin: 0 0 6px 14px; font-size: 13px; font-weight: 450; letter-spacing: 0; color: var(--text-3); }
a { padding: 4px 0 4px 14px; font-size: 13.5px; line-height: 1.45; color: var(--text-3); transition: color 0.15s; }
a.d3 { padding-left: 26px; font-size: 13px; }
a:is(:hover, .on) { color: var(--text); }
</style>
