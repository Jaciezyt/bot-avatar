<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import type { AvatarExpression, AvatarTrack } from '@bot-avatar/core';
import { BotAvatar } from '@bot-avatar/vue';
import { AnimatePresence, motion } from 'motion-v';
import clouds from '../../assets/clouds.webp';
import { ActionBar, CodeBlock } from '@bot-avatar/ui';
import RangeSlider from '../ui/RangeSlider.vue';
import Reveal from '../ui/Reveal.vue';
import SectionTitle from '../ui/SectionTitle.vue';
import SegmentTabs from '../ui/SegmentTabs.vue';
import Stage from '../ui/Stage.vue';
import SwitchRow from '../ui/SwitchRow.vue';
import GuideCursor from '../avatar/GuideCursor.vue';
import AvatarPicker from './AvatarPicker.vue';
import { actionItems, demoAvatars, EXPRESSIONS } from '../../lib/avatars';
import { savedReady } from '../../lib/saved';
import { avatarSnippet, type Framework } from '../../lib/snippet';
import { hideToast, showToast } from '../../composables/toast';
import { t } from '../../i18n';

// #/?avatar=<id> (e.g. after importing one from the gallery) starts with that avatar
const route = useRoute();
const asked = typeof route.query.avatar === 'string' ? route.query.avatar : '';
const avatarId = ref(asked || 'rin');
const expression = ref<AvatarExpression>('neutral');
const track = ref<AvatarTrack>('page');
const blink = ref(true);
const demo = ref(true); // a cursor shows the visitor what the avatar does
watch(track, (v) => (v === 'hover' ? showToast(t('home.play.hoverHint')) : hideToast()));
const size = ref(180);
const pane = ref<'preview' | 'code'>('preview');
const paneOptions = computed(() => [
  { value: 'preview' as const, label: t('home.play.preview') },
  { value: 'code' as const, label: t('home.play.code') },
]);
const fw = ref<Framework>('vue');

const avatar = computed(() => demoAvatars.value.find((a) => a.id === avatarId.value) ?? demoAvatars.value[0]);
// a saved avatar that was deleted in another tab → back to Rin
// (the saved list loads after the page: wait for it before giving up on an asked-for avatar)
watch([demoAvatars, savedReady], ([list, ready]) => {
  if (!list.some((a) => a.id === avatarId.value) && (ready || avatarId.value !== asked)) avatarId.value = 'rin';
});

const el = ref<InstanceType<typeof BotAvatar> | null>(null);
const expressionOptions = computed(() => EXPRESSIONS.map((e) => ({ value: e, label: t(`common.expression.${e}`) })));
const trackOptions = computed(() => [
  { value: 'page' as const, label: t('home.play.trackPage') },
  { value: 'hover' as const, label: t('home.play.trackHover') },
]);
const fwOptions: { value: Framework; label: string }[] = [
  { value: 'vue', label: 'Vue' },
  { value: 'react', label: 'React' },
  { value: 'html', label: 'HTML' },
];
const code = computed(() => avatarSnippet(fw.value, { track: track.value, expression: expression.value, blink: blink.value, size: size.value }));
</script>

<template>
  <section id="playground" class="section">
    <img class="clouds" :src="clouds" alt="" loading="lazy" decoding="async" />
    <div class="container inner">
      <Reveal><SectionTitle class="title" :title="t('home.play.title')" :lead="t('home.play.lead')" /></Reveal>
      <Reveal :delay="0.08" class="board">
        <div class="main">
          <header class="on-page">
            <SegmentTabs v-model="pane" :options="paneOptions" size="sm" :label="t('home.play.title')" />
            <SegmentTabs v-if="pane === 'code'" v-model="fw" :options="fwOptions" size="sm" label="Framework" />
          </header>
          <div class="pane" :data-bot-zone="track === 'hover' ? '' : undefined">
            <!-- The stage stays mounted under the code, so the avatar keeps its pose. -->
            <Stage :inert="pane === 'code'">
              <!-- a fresh element per avatar starts with the right textures -->
              <motion.div :key="avatar.id" :initial="{ opacity: 0, scale: 0.88 }" :animate="{ opacity: 1, scale: 1 }" :transition="{ type: 'spring', duration: 0.6, bounce: 0.3 }">
                <BotAvatar
                  ref="el" v-bind="avatar.bind" :track="demo ? 'hover' : track" :expression="expression" :blink="blink ? undefined : 'off'" :style="{ width: size + 'px' }"
                />
              </motion.div>
              <template #footer>
                <ActionBar :target="el" :actions="actionItems" :label="t('common.actions')" center />
              </template>
            </Stage>
            <AnimatePresence>
              <motion.div v-if="pane === 'code'" class="code" :initial="{ opacity: 0 }" :animate="{ opacity: 1 }" :exit="{ opacity: 0 }" :transition="{ duration: 0.16 }">
                <CodeBlock :code="code" :copy-label="t('common.copy')" />
                <p class="note" v-html="t('home.play.note')" />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div class="controls">
          <div class="field">
            <span class="label">{{ t('home.play.avatar') }}</span>
            <AvatarPicker v-model="avatarId" :avatars="demoAvatars" :label="t('home.play.avatar')" />
          </div>
          <div class="field">
            <span class="label">{{ t('home.play.expression') }}</span>
            <SegmentTabs v-model="expression" :options="expressionOptions" :label="t('home.play.expression')" />
          </div>
          <div class="field">
            <span class="label">{{ t('home.play.track') }}</span>
            <SegmentTabs v-model="track" :options="trackOptions" :label="t('home.play.track')" />
          </div>
          <div class="field">
            <RangeSlider id="pg-size" v-model="size" :label="t('home.play.size')" :min="48" :max="240" :step="4" :display="size + 'px'" />
            <SwitchRow v-model="blink" :label="t('home.play.blink')" />
          </div>
        </div>
        <GuideCursor v-model:demo="demo" :paused="pane === 'code'" />
      </Reveal>
    </div>
  </section>
</template>

<style scoped>
.section { position: relative; isolation: isolate; padding: 88px 0 150px; overflow: hidden; }
/* Full-width clouds that rise beside the board and melt into the page below it. */
.clouds {
  position: absolute; left: 0; bottom: 0; z-index: -1; width: 100%; height: clamp(340px, 47vw, 700px); max-width: none; pointer-events: none; user-select: none;
  mask-image: linear-gradient(#000 58%, transparent);
}
:root[data-theme="dark"] .clouds { opacity: 0.4; }
.inner { max-width: 900px; }
#playground .title { justify-items: center; margin-inline: auto; text-align: center; }
.board {
  position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 286px; gap: 5px; margin-top: 32px; padding: 5px; border-radius: 22px; background: var(--surface-2);
  box-shadow: 0 24px 60px -28px rgba(60, 30, 120, 0.35);
}
.main { display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 5px; min-width: 0; }
.main > header { display: flex; justify-content: space-between; gap: 8px; }
.pane { position: relative; min-width: 0; }
.pane :deep(bot-avatar) { max-width: 60vw; }
.code { position: absolute; inset: 0; z-index: 1; display: grid; align-content: start; gap: 10px; padding: 12px; overflow: auto; border-radius: 17px; background: var(--surface); --panel: var(--surface); }
.note { padding: 0 18px; color: var(--text-3); font-size: 12.5px; }
.controls { display: grid; gap: 16px; align-content: start; min-width: 0; padding: 14px 13px; border-radius: 17px; background: var(--surface); }
.field { display: grid; gap: 6px; min-width: 0; }
.label { font-size: 13px; color: var(--text-2); }
@media (max-width: 760px) {
  .section { padding: 56px 0 110px; }
  .clouds { object-fit: cover; object-position: 80% 100%; }
  .board { grid-template-columns: minmax(0, 1fr); }
}
</style>
