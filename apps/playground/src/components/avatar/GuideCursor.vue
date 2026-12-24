<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useDocumentVisibility, useEventListener, useIntersectionObserver, usePreferredReducedMotion, useRafFn, useTimeoutFn } from '@vueuse/core';

/**
 * A cursor that wanders around the avatars of the element it is put in, like a visitor's would, and
 * they watch it: it shows what they do before the visitor has tried. It makes way while the visitor's
 * own pointer is over that element (or they click or tab into it), and comes back after they leave.
 *
 * `demo` is true while it runs. Meanwhile an avatar with track="page" should be "hover", or it
 * would look at the visitor's pointer too. The parent element must be positioned.
 */
const props = withDefaults(defineProps<{ /** What to move around, an avatar or something beside it; with several, one after the other. */ target?: string; paused?: boolean }>(), {
  target: 'bot-avatar',
  paused: false,
});
const demo = defineModel<boolean>('demo', { default: true });

/** The engine's own methods for looking at a point and turning back (not in its types). */
type Watcher = HTMLElement & { lookAt?(x: number, y: number): void; rest?(): void };

const BACK = 500; // ms after the visitor's pointer has left
const MOVES = 3; // at each target, when there are several

const root = ref<HTMLElement | null>(null);
const cursor = ref<HTMLElement | null>(null);
const shown = ref(false);
const onScreen = ref(false);
const page = useDocumentVisibility();
const motionPref = usePreferredReducedMotion();

type Point = { x: number; y: number };
const between = (a: number, b: number) => a + Math.random() * (b - a);
/** Speeds up and slows down as a hand does (minimum jerk). */
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

// One move: from a point to a spot beside the target, along a slight curve, then a short rest there.
let from: Point | null = null;
let spot: Point = { x: 0, y: 0 }; // from the target's center, in its half widths
let angle = -2.2; // of the spot, as seen from the target
let bend = 0;
let time = 0;
let length = 0;
let rest = 0;
let moves = 0;
let here: Point = { x: 0, y: 0 };
let entry: Point | null = null; // where the visitor's pointer went out: it comes in from there
let first: Point | null = null; // where the visitor's pointer was first seen, on the screen

function nextMove(start: Point, half: number) {
  angle += between(1.1, 2.7) * (Math.random() < 0.7 ? 1 : -1);
  const far = between(0.95, 1.3);
  spot = { x: Math.cos(angle) * far, y: Math.sin(angle) * far * 0.9 };
  from = start;
  bend = between(-0.22, 0.22);
  time = 0;
  length = between(0.55, 0.8) + Math.min(half, 160) / 500;
  rest = between(0.2, 0.9);
}
let watcher: Watcher | null = null;

const { pause, resume } = useRafFn(({ delta }) => {
  const box = root.value?.getBoundingClientRect();
  const targets = root.value?.parentElement?.querySelectorAll<HTMLElement>(props.target);
  if (!box || !cursor.value || !targets?.length) return;
  const el = targets[Math.floor(moves / MOVES) % targets.length];
  const b = el.getBoundingClientRect();
  if (!b.width) return;
  const half = b.width / 2 + 10;
  const center = { x: b.left - box.left + b.width / 2, y: b.top - box.top + b.height / 2 };
  if (!from) nextMove(entry ?? { x: center.x - half * 1.3, y: center.y + half }, half);
  time += Math.min(delta, 50) / 1000;
  const start = from!;
  const to = { x: center.x + spot.x * half, y: center.y + spot.y * half };
  const k = ease(Math.min(1, time / length));
  const bow = Math.sin(Math.PI * k) * bend;
  here = {
    x: start.x + (to.x - start.x) * k - (to.y - start.y) * bow,
    y: start.y + (to.y - start.y) * k + (to.x - start.x) * bow,
  };
  cursor.value.style.transform = `translate(${here.x}px, ${here.y}px)`;
  if (time > length + rest) {
    moves++;
    nextMove(here, half);
  }
  shown.value = true;

  const now = (el.matches('bot-avatar') ? el : el.parentElement?.querySelector('bot-avatar')) as Watcher | null;
  if (now !== watcher) watcher?.rest?.();
  watcher = now;
  watcher?.lookAt?.(box.left + here.x, box.top + here.y);
}, { immediate: false });

useIntersectionObserver(() => root.value?.parentElement, ([e]) => {
  onScreen.value = e.isIntersecting;
  if (!e.isIntersecting) comeBack(null);
}, { threshold: 0.15 });
watch([demo, onScreen, page, () => props.paused], () => {
  if (demo.value && onScreen.value && page.value === 'visible' && !props.paused) resume();
  else pause();
});

function leave() {
  back.stop();
  if (!demo.value) return;
  pause();
  watcher?.rest?.();
  watcher = null;
  demo.value = false;
}
function comeBack(at: Point | null) {
  const zone = root.value?.parentElement;
  if (demo.value || props.paused || motionPref.value === 'reduce' || zone?.querySelector(':focus-visible')) return;
  entry = at;
  from = first = null;
  shown.value = false;
  demo.value = true;
}
let out: Point | null = null;
const back = useTimeoutFn(() => comeBack(out), BACK, { immediate: false });
watch(motionPref, (m) => m === 'reduce' && leave(), { immediate: true });
onBeforeUnmount(pause);

onMounted(() => {
  const zone = root.value!.parentElement!;
  // The page scrolling under a pointer that stays put isn't the visitor starting.
  useEventListener(zone, 'pointermove', (e: PointerEvent) => {
    if (e.pointerType === 'touch') return; // a finger that scrolls past; a tap is a click
    first ??= { x: e.screenX, y: e.screenY };
    if (Math.hypot(e.screenX - first.x, e.screenY - first.y) > 6) leave();
  }, { passive: true });
  useEventListener(zone, ['click', 'focusin'], leave);
  useEventListener(zone, 'pointerenter', () => back.stop());
  useEventListener(zone, 'pointerleave', (e: PointerEvent) => {
    first = null;
    if (e.pointerType === 'touch') return;
    const box = root.value!.getBoundingClientRect();
    out = { x: e.clientX - box.left, y: e.clientY - box.top };
    back.start();
  });
});
</script>

<template>
  <div ref="root" class="guide" aria-hidden="true">
    <Transition name="guide">
      <span v-if="demo" v-show="shown" ref="cursor" class="cursor">
        <!-- ProIcons by ProCode (MIT) -->
        <svg viewBox="0 0 24 24"><path d="M8.084 20.276c-1.06 1.38-3.264.66-3.306-1.079L4.443 5.392C4.407 3.932 6 3.012 7.247 3.773l11.788 7.192c1.485.906 1.006 3.176-.719 3.403l-5.581.738a1.84 1.84 0 0 0-1.221.705z" /></svg>
      </span>
    </Transition>
  </div>
</template>

<style scoped>
.guide { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
/* Its tip is at the point it is moved to. */
.cursor { position: absolute; left: -6px; top: -4px; width: 28px; height: 28px; will-change: transform; }
svg { display: block; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 1px 2px rgba(20, 20, 40, 0.35)); }
path { fill: #1d7afc; stroke: #fff; stroke-width: 1.2; stroke-linejoin: round; }
.guide-enter-active, .guide-leave-active { transition: opacity 0.25s; }
.guide-enter-from, .guide-leave-to { opacity: 0; }
</style>
