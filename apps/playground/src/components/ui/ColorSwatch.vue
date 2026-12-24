<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { AnimatePresence, motion } from 'motion-v';
import { onKeyStroke, useEventListener } from '@vueuse/core';
import { Icon } from '@bot-avatar/ui';
import { clamp, hexToHsv, hsvToHex, normalizeHex, type HSV } from '../../lib/color';
import { t } from '../../i18n';

/** A color swatch that opens a picker: shade area, hue, hex, screen eyedropper and quick colors. */
defineOptions({ inheritAttrs: false });
const props = defineProps<{ value: string; label: string }>();
const emit = defineEmits<{ change: [hex: string] }>();

const PRESETS = [
  '#0057fc', '#18181b', '#ffffff', '#71717a', '#ef4444', '#f97316', '#f59e0b', '#eab308',
  '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e', '#0ea5e9', '#a3e635',
];
const button = ref<HTMLButtonElement | null>(null);
const area = ref<HTMLElement | null>(null);
const open = ref(false);
const pos = ref({ left: 0, top: 0 });
const hsv = ref<HSV>({ h: 0, s: 0, v: 0 });
const text = ref('');
const current = computed(() => hsvToHex(hsv.value));
const W = 240;
const H = 268;

async function toggle() {
  if (open.value) return close();
  const r = button.value!.getBoundingClientRect();
  const top = r.bottom + 8 + H > innerHeight - 8 ? r.top - 8 - H : r.bottom + 8;
  pos.value = { left: clamp(r.right - W, 8, innerWidth - W - 8), top: clamp(top, 8, Math.max(8, innerHeight - H - 8)) };
  hsv.value = hexToHsv(props.value);
  text.value = current.value;
  open.value = true;
  await nextTick();
  document.getElementById('color-hex')?.focus({ preventScroll: true });
}
function close() {
  if (!open.value) return;
  open.value = false;
  button.value?.focus({ preventScroll: true });
}
function set(next: HSV) {
  hsv.value = next;
  text.value = current.value;
  emit('change', current.value);
}
function typed(v: string) {
  text.value = v;
  const hex = normalizeHex(v);
  if (!hex) return;
  hsv.value = hexToHsv(hex);
  emit('change', hex);
}
function drag(e: PointerEvent) {
  if (e.type === 'pointerdown') area.value!.setPointerCapture(e.pointerId);
  else if (!area.value!.hasPointerCapture(e.pointerId)) return;
  const r = area.value!.getBoundingClientRect();
  set({ ...hsv.value, s: clamp((e.clientX - r.left) / r.width, 0, 1), v: 1 - clamp((e.clientY - r.top) / r.height, 0, 1) });
}

type Dropper = new () => { open(): Promise<{ sRGBHex: string }> };
const EyeDropper = (window as unknown as { EyeDropper?: Dropper }).EyeDropper;
async function drop() {
  try {
    typed((await new EyeDropper!().open()).sRGBHex);
  } catch {
    /* cancelled */
  }
}
onKeyStroke('Escape', close);
useEventListener(window, 'scroll', close, { capture: true, passive: true });
useEventListener(window, 'resize', close);
</script>

<template>
  <button v-bind="$attrs" ref="button" type="button" class="swatch" :aria-label="`${label}: ${value}`" aria-haspopup="dialog" :aria-expanded="open" @click="toggle">
    <span :style="{ background: value }" />
  </button>
  <Teleport to="body">
    <div v-if="open" class="catch" @pointerdown="close" />
    <AnimatePresence>
      <motion.div
        v-if="open" class="picker" role="dialog" :aria-label="label" :style="{ left: `${pos.left}px`, top: `${pos.top}px`, width: `${W}px` }"
        :initial="{ opacity: 0, scale: 0.95 }" :animate="{ opacity: 1, scale: 1 }" :exit="{ opacity: 0, scale: 0.97 }"
        :transition="{ type: 'spring', duration: 0.28, bounce: 0.15 }"
      >
        <div
          ref="area" class="area" :style="{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hsvToHex({ h: hsv.h, s: 1, v: 1 })})` }"
          @pointerdown="drag" @pointermove="drag"
        ><span class="dot" :style="{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: current }" /></div>
        <div class="hue">
          <span class="dot" :style="{ left: `${(hsv.h / 360) * 100}%`, background: hsvToHex({ h: hsv.h, s: 1, v: 1 }) }" />
          <input type="range" min="0" max="359" :value="hsv.h" :aria-label="t('common.hue')" @input="set({ ...hsv, h: +($event.target as HTMLInputElement).value })" />
        </div>
        <div class="hex">
          <span class="now" :style="{ background: current }" />
          <input id="color-hex" type="text" :value="text" aria-label="Hex" spellcheck="false" autocomplete="off" @input="typed(($event.target as HTMLInputElement).value)" @keydown.enter="close" />
          <button v-if="EyeDropper" type="button" :aria-label="t('common.eyedropper')" :title="t('common.eyedropper')" @click="drop"><Icon name="pipette" :size="14" /></button>
        </div>
        <div class="presets">
          <button v-for="c in PRESETS" :key="c" type="button" :aria-label="c" :title="c" :class="{ on: c === current }" :style="{ background: c }" @click="typed(c)" />
        </div>
      </motion.div>
    </AnimatePresence>
  </Teleport>
</template>

<style scoped>
button { padding: 0; border: 0; cursor: pointer; }
.swatch { flex: none; width: 34px; height: 22px; border-radius: 7px; overflow: hidden; background: none; box-shadow: inset 0 0 0 1px var(--border-strong); transition: scale 0.15s; }
.swatch:hover { scale: 1.06; }
.swatch span { display: block; width: 100%; height: 100%; border-radius: 7px; box-shadow: inset 0 0 0 1px rgba(127, 127, 140, 0.35); }
.catch { position: fixed; inset: 0; z-index: 90; }
.picker { position: fixed; z-index: 91; display: grid; gap: 12px; padding: 12px; border-radius: 16px; background: var(--surface); box-shadow: var(--shadow-pop); }
.area { position: relative; height: 128px; border-radius: 10px; cursor: crosshair; touch-action: none; }
.dot { position: absolute; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35); pointer-events: none; }
.hue { position: relative; height: 12px; border-radius: 99px; background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }
.hue .dot { top: 50%; }
.hue input { position: absolute; inset: -4px 0; width: 100%; height: 20px; margin: 0; opacity: 0; cursor: pointer; }
.hue:has(input:focus-visible) { outline: 2px solid var(--brand); outline-offset: 3px; }
.hex { display: flex; align-items: center; gap: 8px; }
.now { flex: none; width: 30px; height: 30px; border-radius: 8px; box-shadow: inset 0 0 0 1px rgba(127, 127, 140, 0.25); }
.hex input { flex: 1; width: 0; height: 30px; padding: 0 10px; border: 0; border-radius: 8px; background: var(--panel); font: 12.5px var(--font-mono); text-transform: uppercase; }
.hex button { flex: none; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 8px; background: var(--panel); color: var(--text-2); }
.hex button:hover { color: var(--text); }
.presets { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; }
.presets button { height: 20px; border-radius: 6px; box-shadow: inset 0 0 0 1px rgba(127, 127, 140, 0.25); transition: scale 0.15s; }
.presets button:hover { scale: 1.12; }
.presets .on { outline: 2px solid var(--text); outline-offset: 1px; }
</style>
