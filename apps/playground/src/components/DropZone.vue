<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue';

const props = defineProps<{ file: Blob | null; tag: string; title: string; picking?: boolean }>();
const emit = defineEmits<{ file: [Blob]; color: [[number, number, number]] }>();

const over = ref(false);
const url = ref('');
const img = ref<HTMLImageElement | null>(null);
const input = ref<HTMLInputElement | null>(null);

watch(
  () => props.file,
  (f) => {
    if (url.value) URL.revokeObjectURL(url.value);
    url.value = f ? URL.createObjectURL(f) : '';
  },
  { immediate: true },
);
onBeforeUnmount(() => url.value && URL.revokeObjectURL(url.value));

function onChange() {
  const f = input.value?.files?.[0];
  if (f) emit('file', f);
  if (input.value) input.value.value = '';
}
function onDrop(e: DragEvent) {
  over.value = false;
  const f = [...(e.dataTransfer?.files ?? [])].find((f) => f.type.startsWith('image/'));
  if (f) emit('file', f);
}
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  input.value?.click();
}

// Skin-color picking: average of a 5×5 patch under the click, in the picture's own pixels.
function onClick(e: MouseEvent) {
  if (!props.picking) return;
  e.preventDefault();
  const im = img.value;
  if (!im || !im.naturalWidth) return;
  const box = im.getBoundingClientRect();
  const s = Math.min(box.width / im.naturalWidth, box.height / im.naturalHeight);
  const x = (e.clientX - box.left - (box.width - im.naturalWidth * s) / 2) / s;
  const y = (e.clientY - box.top - (box.height - im.naturalHeight * s) / 2) / s;
  if (x < 0 || y < 0 || x >= im.naturalWidth || y >= im.naturalHeight) return;
  const c = document.createElement('canvas');
  c.width = c.height = 5;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(im, x - 2, y - 2, 5, 5, 0, 0, 5, 5);
  const d = ctx.getImageData(0, 0, 5, 5).data;
  const avg = [0, 1, 2].map((k) => Math.round([...Array(25)].reduce((a, _, i) => a + d[i * 4 + k], 0) / 25));
  emit('color', avg as [number, number, number]);
}
</script>

<template>
  <label
    class="drop" :class="{ over, filled: !!file, picking }" tabindex="0"
    @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="onDrop" @keydown="onKey" @click="onClick"
  >
    <input ref="input" type="file" accept="image/*" hidden @change="onChange" />
    <img v-show="file" ref="img" :src="url || undefined" alt="" />
    <span class="tag">{{ tag }}</span>
    <span class="label"><b>{{ title }}</b><small>点击选择 · 拖进来 · 粘贴</small></span>
  </label>
</template>

<style scoped>
.drop {
  position: relative; aspect-ratio: 1; border: 1.5px dashed var(--line-strong); border-radius: 16px;
  display: grid; place-items: center; text-align: center; cursor: pointer; overflow: hidden; color: var(--muted);
  font-size: 14px; background: #070707; transition: border-color 120ms ease, background-color 120ms ease;
}
.drop:hover, .drop.over { border-color: var(--muted); background: #0e0e0e; }
.drop.filled { border-style: solid; }
.drop img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.drop.filled .label { display: none; }
.drop .label b { display: block; color: var(--text); font-weight: 600; margin-bottom: 4px; }
.drop .label small { font-size: 12px; }
.drop .tag {
  position: absolute; left: 8px; top: 8px; font-size: 12px; background: rgba(0, 0, 0, 0.7); color: var(--text);
  padding: 2px 8px; border-radius: 999px; display: none;
}
.drop.filled .tag { display: block; }
.drop.picking { cursor: crosshair; border-color: var(--accent); }
</style>
