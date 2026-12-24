<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import NewPromptStep from '../components/maker/NewPromptStep.vue';
import NewUploadStep from '../components/maker/NewUploadStep.vue';
import PromptStep from '../components/maker/PromptStep.vue';
import UploadStep from '../components/maker/UploadStep.vue';
import TuneStep from '../components/maker/TuneStep.vue';
import SaveStep from '../components/maker/SaveStep.vue';
import SavedAvatars from '../components/maker/SavedAvatars.vue';
import MakerPreview from '../components/maker/MakerPreview.vue';
import StepNav from '../components/maker/StepNav.vue';
import { AnimatePresence, motion } from 'motion-v';
import { UiButton } from '@bot-avatar/ui';
import SectionTitle from '../components/ui/SectionTitle.vue';
import SegmentTabs from '../components/ui/SegmentTabs.vue';
import { createMaker, provideMaker, type MakerMode } from '../composables/maker';
import { t } from '../i18n';

const maker = createMaker('svg');
provideMaker(maker);

const modeOptions = computed<{ value: MakerMode; label: string }[]>(() => [
  { value: 'svg', label: t('maker.modeSvg') },
  { value: 'classic', label: t('maker.modeClassic') },
]);

// ---------- one step at a time: draw, upload, fine-tune, save ----------
const step = ref(1);
const forward = ref(true);
const labels = computed(() => [t('maker.steps.draw'), t('maker.steps.upload'), t('maker.steps.tune'), t('maker.steps.save')]);
/** Fine-tuning and saving need an avatar. */
const last = computed(() => (maker.current.value ? 4 : 2));
const screen = computed(() => {
  const svg = maker.mode.value === 'svg';
  return [svg ? NewPromptStep : PromptStep, svg ? NewUploadStep : UploadStep, TuneStep, SaveStep][step.value - 1];
});
const top = ref<HTMLElement | null>(null);
watch(step, (n, old) => {
  forward.value = n > old;
  maker.picking.value = false;
  // a long step may have been scrolled past the bar
  void nextTick(() => {
    if (top.value && top.value.getBoundingClientRect().top < 0) top.value.scrollIntoView({ block: 'start' });
  });
}, { flush: 'sync' });
/** The pictures differ per mode, so switching it goes back to them. */
function setMode(m: MakerMode) {
  maker.mode.value = m;
  if (step.value > 2) step.value = 1;
}
// A file can be pasted at any time: show where it went.
watch(() => [maker.svgFile.value, maker.files.front, maker.files.nofront], (f) => {
  if (step.value === 1 && f.some(Boolean)) step.value = 2;
});
// An avatar that wasn't just built was opened (a saved one, or an imported .json): on to editing it.
watch(maker.current, (c) => {
  if (c && !maker.building.value) step.value = 3;
}, { flush: 'sync' });
</script>

<template>
  <div class="container inset-col page">
    <SectionTitle
      tag="h1" :title="t('maker.title')"
      :lead="t(maker.mode.value === 'svg' ? 'newMaker.lead' : 'maker.lead')"
    >
      <div class="meta">
        <SegmentTabs :model-value="maker.mode.value" :options="modeOptions" :label="t('maker.modeLabel')" @update:model-value="setMode" />
        <UiButton to="/docs/maker" variant="ghost">{{ t('maker.docs') }}</UiButton>
      </div>
    </SectionTitle>

    <div ref="top" class="layout" :class="{ tuning: step > 2 }">
      <div class="steps">
        <StepNav v-model="step" :steps="labels" :last="last" />
        <AnimatePresence mode="wait" :initial="false">
          <motion.div
            :key="`${step}-${maker.mode.value}`" class="screen" :initial="{ opacity: 0, x: forward ? 24 : -24 }" :animate="{ opacity: 1, x: 0 }"
            :exit="{ opacity: 0, x: forward ? -16 : 16 }" :transition="{ duration: 0.18 }"
          >
            <component :is="screen" />
          </motion.div>
        </AnimatePresence>
        <div class="move">
          <UiButton v-if="step > 1" size="lg" @click="step--">{{ t('maker.steps.back') }}</UiButton>
          <p v-if="step === 2 && last < 3" class="need">{{ t(maker.mode.value === 'svg' ? 'maker.steps.needSvg' : 'maker.steps.needPictures') }}</p>
          <UiButton v-if="step < 4" class="next" variant="primary" size="lg" :disabled="step >= last || maker.building.value" @click="step++">{{ t('maker.steps.next') }}</UiButton>
        </div>
        <SavedAvatars />
      </div>
      <MakerPreview />
    </div>
  </div>
</template>

<style scoped>
.page { padding-top: 44px; padding-bottom: 72px; }
.page > :deep(.title), .page > :deep(.title p) { max-width: none; }
.meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 6px; }
.layout {
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 390px); gap: 20px; align-items: start; margin-top: 36px;
  scroll-margin-top: calc(var(--header-h) + 8px);
}
.steps { min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
.screen { min-width: 0; }
.move { display: flex; align-items: center; gap: 14px; margin-bottom: 26px; }
.next { margin-left: auto; }
.need { margin: 0 0 0 auto; font-size: 13.5px; color: var(--text-3); text-align: right; }
.need + .next { margin-left: 0; }
@media (max-width: 960px) {
  .page { padding-top: 28px; }
  .layout { grid-template-columns: minmax(0, 1fr); margin-top: 28px; }
  /* While tuning, the avatar goes above the sliders that change it. */
  .tuning > :deep(.preview) { order: -1; }
}
</style>
