<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue';
import { motion } from 'motion-v';
import { useDocumentVisibility, useIntersectionObserver, useIntervalFn, useMediaQuery, usePreferredReducedMotion } from '@vueuse/core';
import type { AvatarAction, AvatarPack } from '@bot-avatar/core';
import { BotAvatar } from '@bot-avatar/vue';
import { rinProps } from '../../lib/rin';
import { t } from '../../i18n';
import GuideCursor from '../avatar/GuideCursor.vue';
import { CAST, RIN_ID, loadPack } from './hero-cast';

/** A wall of avatars. Every 10 s the view glides to the next card, which zooms in and comes alive. */
const HOLD = 10_000;
const COLS = 3;
const ROWS = 2;
/** A closed walk over the wall, so the next card is always a neighbor: [column, row]. */
const PATH = [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1]];
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** The wall repeats past its edges, so there are neighbors on every side. Each repeat up or down
 *  shifts by one column, or the cards above and below would be the same. */
const cells = Array.from({ length: (COLS + 4) * (ROWS + 2) }, (_, i) => {
  const col = (i % (COLS + 4)) - 2;
  const row = Math.floor(i / (COLS + 4)) - 1;
  const index = PATH.findIndex(([c, r]) => c === mod(col + Math.floor(row / ROWS), COLS) && r === mod(row, ROWS));
  return { key: i, col, row, index, member: CAST[index], real: col >= 0 && col < COLS && row >= 0 && row < ROWS };
});

const wall = ref<HTMLElement | null>(null);
const active = ref(0);
const pack = shallowRef<AvatarPack | null>(null);
const live = ref(false);
const demo = ref(true); // a cursor shows the visitor what the avatars do
const avatar = ref<InstanceType<typeof BotAvatar>[] | null>(null);

const motionPref = usePreferredReducedMotion();
const reduced = computed(() => motionPref.value === 'reduce');
const playing = ref(motionPref.value !== 'reduce');
const onScreen = ref(false);
const page = useDocumentVisibility();
const running = computed(() => playing.value && onScreen.value && page.value === 'visible');
useIntersectionObserver(wall, ([e]) => (onScreen.value = e.isIntersecting), { threshold: 0.2 });

const narrow = useMediaQuery('(max-width: 920px)');
const step = computed(() => (narrow.value ? 270 : 348));
const view = computed(() => ({ x: -(PATH[active.value][0] + 0.5) * step.value, y: -(PATH[active.value][1] + 0.5) * step.value }));

const advance = useIntervalFn(() => (active.value = (active.value + 1) % CAST.length), HOLD, { immediate: false });
const ACTIONS: AvatarAction[] = ['happy', 'nod', 'blink'];
let turn = 0;
const act = () => void avatar.value?.[0]?.play(ACTIONS[turn++ % ACTIONS.length]);
const perform = useIntervalFn(act, 3200, { immediate: false });
watch(running, (on) => {
  for (const timer of [advance, perform]) on ? timer.resume() : timer.pause();
});

watch(active, async (i) => {
  live.value = false;
  pack.value = null;
  turn = 0;
  if (running.value) for (const timer of [advance, perform]) timer.resume(); // a full turn for every card
  const id = CAST[i].id;
  const p = id === RIN_ID ? null : await loadPack(id);
  if (active.value !== i) return;
  pack.value = p;
  const next = CAST[(i + 1) % CAST.length].id;
  if (next !== RIN_ID) void loadPack(next);
}, { immediate: true });

const pick = (cell: (typeof cells)[number]) => (cell.index === active.value ? act() : (active.value = cell.index));
</script>

<template>
  <div ref="wall" class="wall">
    <motion.div
      class="plane" :style="{ '--step': `${step}px` }" :initial="false" :animate="view"
      :transition="reduced ? { duration: 0 } : { type: 'spring', duration: 1.5, bounce: 0.08 }"
    >
      <article
        v-for="c in cells" :key="c.key" class="card" :class="{ active: c.real && c.index === active }"
        :aria-hidden="c.real && c.index === active ? undefined : true"
        :style="{ left: `${c.col * step}px`, top: `${c.row * step}px` }"
      >
        <header>
          <span class="name">{{ c.member.name }}</span>
          <template v-if="c.real && c.index === active">
            <a v-if="c.member.page" :href="c.member.page" target="_blank" rel="noopener">@{{ c.member.author }}</a>
            <button type="button" class="toggle" :aria-label="t(playing ? 'home.hero.pause' : 'home.hero.play')" @click="playing = !playing">
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path v-if="playing" d="M7 5h3v14H7zM14 5h3v14h-3z" />
                <path v-else d="M8 5l11 7-11 7z" />
              </svg>
            </button>
          </template>
        </header>
        <button type="button" class="stage" :disabled="!c.real" :tabindex="c.real && c.index === active ? 0 : -1" :aria-label="c.member.name" @click="pick(c)">
          <img :src="c.member.thumb" alt="" draggable="false" :class="{ gone: live && c.real && c.index === active }" />
          <template v-if="c.real && c.index === active">
            <BotAvatar v-if="c.member.id === RIN_ID" ref="avatar" v-bind="rinProps" :track="demo ? 'hover' : 'page'" @load="live = true" />
            <BotAvatar v-else-if="pack" :key="c.member.id" ref="avatar" :pack="pack" :track="demo ? 'hover' : 'page'" @load="live = true" />
          </template>
        </button>
      </article>
    </motion.div>
    <GuideCursor v-model:demo="demo" target=".card.active .stage img" :paused="!playing" />
  </div>
</template>

<style scoped>
.wall { position: relative; overflow: hidden; }
.plane { position: absolute; left: var(--focus-x, 50%); top: 50%; width: 0; height: 0; }
.card {
  position: absolute; width: calc(var(--step) - 36px); height: calc(var(--step) - 36px); margin: 18px;
  display: flex; flex-direction: column; padding: 5px; border-radius: 20px; background: var(--surface-2);
  opacity: 0.62; scale: 0.94; transition: scale 1s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.8s ease;
}
:root[data-theme="dark"] .card:not(.active) { opacity: 0.4; }
.card.active { opacity: 1; scale: 1.08; z-index: 1; }
header { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 5px 3px 10px; font-size: 13px; color: var(--text-2); }
.name { flex: 1; font-weight: 550; }
.active .name { color: var(--text); }
header a { color: var(--text-2); text-decoration: none; }
header a:hover { color: var(--text); text-decoration: underline; }
.toggle { width: 26px; height: 26px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 8px; background: none; color: var(--text-2); cursor: pointer; }
.toggle:hover { background: var(--surface-3); color: var(--text); }
.toggle svg { width: 15px; height: 15px; }
.stage {
  position: relative; flex: 1; min-height: 0; display: grid; place-items: center; padding: 0; border: 0;
  border-radius: 15px; background: var(--surface); cursor: pointer; overflow: hidden;
}
.stage:disabled { cursor: default; }
.stage > * { grid-area: 1 / 1; width: 78%; height: auto; aspect-ratio: 1; object-fit: contain; }
.stage img { transition: opacity 0.2s; }
.stage img.gone { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .card { transition: none; } }
</style>
