<script setup lang="ts">
import { computed, ref } from 'vue';
import type { SvgLayerRole } from '@bot-avatar/maker';
import MakerStep from './MakerStep.vue';
import { motion } from 'motion-v';
import { Icon } from '@bot-avatar/ui';
import SegmentTabs from '../ui/SegmentTabs.vue';
import { useMaker } from '../../composables/maker';
import { t } from '../../i18n';

const m = useMaker();
const over = ref(false);
const input = ref<HTMLInputElement | null>(null);

const ROLES = ['back', 'face', 'eyes', 'hair', 'ignore'] as const satisfies readonly SvgLayerRole[];
const roleOptions = computed(() => ROLES.map((r) => ({ value: r as SvgLayerRole, label: t(`newMaker.role.${r}`) })));

// Display top-to-bottom (designer layer panel order: top layer first, bottom layer last)
const displayLayers = computed(() => [...m.svgLayers.value].reverse());

function onChange() {
  const f = input.value?.files?.[0];
  if (f) m.setSvg(f);
  if (input.value) input.value.value = '';
}
function onDrop(e: DragEvent) {
  over.value = false;
  const f = [...(e.dataTransfer?.files ?? [])].find((x) => x.type === 'image/svg+xml' || x.name.toLowerCase().endsWith('.svg'));
  if (f) m.setSvg(f);
}
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  input.value?.click();
}
</script>

<template>
  <MakerStep :title="t('newMaker.step2.title')">
    <label
      class="svg-drop" :class="{ over, filled: !!m.svgFile.value }" tabindex="0"
      @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="onDrop" @keydown="onKey"
    >
      <input ref="input" id="svgInput" type="file" accept=".svg,image/svg+xml" hidden @change="onChange" />
      <span class="ic"><Icon :name="m.svgFile.value ? 'layers' : 'upload'" :size="20" /></span>
      <span class="copy">
        <b v-if="m.svgFile.value">{{ m.svgFileName.value }}</b>
        <b v-else>{{ t('newMaker.step2.dropTitle') }}</b>
        <small v-if="m.svgFile.value">{{ t('newMaker.step2.loaded', { n: m.svgLayers.value.length }) }}</small>
        <small v-else>{{ t('newMaker.step2.dropSub') }}</small>
      </span>
      <span v-if="m.svgFile.value" class="replace">{{ t('newMaker.step2.replace') }}</span>
    </label>

    <div v-if="displayLayers.length" class="layer-list">
      <div class="list-head">
        <span>{{ t('newMaker.step2.layersTitle') }}</span>
        <small>{{ t('newMaker.step2.layersHint') }}</small>
      </div>
      <motion.div
        v-for="(l, i) in displayLayers" :key="l.id" class="layer-row" :class="{ ignored: l.role === 'ignore' }" :data-layer-id="l.id"
        :initial="{ opacity: 0, y: 12 }" :animate="{ opacity: 1, y: 0 }" :transition="{ type: 'spring', duration: 0.5, bounce: 0.15, delay: Math.min(i, 10) * 0.04 }"
      >
        <div class="thumb"><img :src="l.src" :alt="l.name" /></div>
        <div class="info">
          <span class="name">{{ l.name }}</span>
          <span class="lid">{{ l.id }}</span>
        </div>
        <SegmentTabs class="roles" size="sm" :options="roleOptions" :label="l.name" :model-value="l.role" @update:model-value="m.setSvgRole(l.id, $event)" />
      </motion.div>
    </div>

    <p v-if="m.statusText.value" id="status" :class="{ error: m.status.value.error, busy: m.building.value || m.svgParsing.value }" role="status">
      {{ m.statusText.value }}
    </p>

    <ul v-if="m.notesText.value.length" id="notes" class="notes">
      <li v-for="n in m.notesText.value" :key="n">{{ n }}</li>
    </ul>
  </MakerStep>
</template>

<style scoped>
.svg-drop {
  display: flex; align-items: center; gap: 14px; padding: 18px; border: 1.5px dashed var(--border-strong); border-radius: 14px; cursor: pointer;
  background: var(--panel); transition: border-color 0.15s, background-color 0.15s;
}
.svg-drop:is(:hover, .over) { border-color: var(--brand); background: var(--brand-soft); }
.svg-drop.filled:not(:hover, .over) { border-color: transparent; }
.ic { width: 42px; height: 42px; flex: none; display: grid; place-items: center; border-radius: 12px; background: var(--surface); color: var(--text-2); }
.copy { display: grid; gap: 2px; min-width: 0; flex: 1; }
.copy b { font-size: 14.5px; font-weight: 500; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.copy small { font-size: 13px; color: var(--text-3); }
.replace { flex: none; font-size: 12.5px; color: var(--text); padding: 5px 10px; border-radius: 8px; background: var(--fill); }

.layer-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
.list-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 12px; padding-bottom: 4px; }
.list-head span { font-size: 14px; font-weight: 500; color: var(--text); }
.list-head small { font-size: 12.5px; color: var(--text-3); }
.layer-row { display: flex; align-items: center; gap: 12px; min-width: 0; }
.layer-row.ignored :is(.thumb, .info) { opacity: 0.45; }
.thumb {
  width: 46px; height: 46px; flex: none; border-radius: 10px; overflow: hidden; transition: opacity 0.15s;
  background: repeating-conic-gradient(var(--panel) 0 25%, var(--surface) 0 50%) 0 0 / 12px 12px;
}
.thumb img { width: 100%; height: 100%; object-fit: contain; display: block; }
.info { display: grid; gap: 1px; min-width: 0; flex: 1; transition: opacity 0.15s; }
.name { font-size: 14px; font-weight: 500; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lid { font: 11.5px var(--font-mono); color: var(--text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.roles { flex: none; }

#status { margin: 0; color: var(--text-3); font-size: 13.5px; }
#status.busy { color: var(--brand-text); }
#status.error { color: var(--danger); }
.notes {
  margin: 0; padding: 12px 16px 12px 32px; display: grid; gap: 4px; font-size: 13px; border-radius: 12px;
  color: color-mix(in srgb, var(--accent) 55%, var(--text)); background: color-mix(in srgb, var(--accent) 12%, transparent);
}
@media (max-width: 640px) {
  .layer-row { flex-wrap: wrap; padding-bottom: 8px; }
  .roles { width: 100%; }
}
</style>
