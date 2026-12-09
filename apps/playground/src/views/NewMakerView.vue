<script setup lang="ts">
import NewPromptStep from '../components/maker/NewPromptStep.vue';
import NewUploadStep from '../components/maker/NewUploadStep.vue';
import TuneStep from '../components/maker/TuneStep.vue';
import SaveStep from '../components/maker/SaveStep.vue';
import SavedAvatars from '../components/maker/SavedAvatars.vue';
import MakerPreview from '../components/maker/MakerPreview.vue';
import SectionHeading from '../components/ui/SectionHeading.vue';
import UiBadge from '../components/ui/UiBadge.vue';
import UiButton from '../components/ui/UiButton.vue';
import Icon from '../components/ui/Icon.vue';
import { createMaker, provideMaker } from '../composables/maker';
import { t } from '../i18n';

const maker = createMaker('svg');
provideMaker(maker);
</script>

<template>
  <div class="container page">
    <SectionHeading tag="h1" :eyebrow="t('newMaker.eyebrow')" :title="t('newMaker.title')" :lead="t('newMaker.lead')">
      <div class="meta">
        <UiBadge><Icon name="lock" :size="12" />{{ t('maker.privacy') }}</UiBadge>
        <UiButton to="/maker" size="sm" variant="ghost" icon="chevron-left">{{ t('newMaker.toClassic') }}</UiButton>
        <UiButton to="/docs/maker" size="sm" variant="ghost" icon="book" icon-right="arrow-right">{{ t('maker.docs') }}</UiButton>
      </div>
    </SectionHeading>

    <div class="layout">
      <div class="steps">
        <NewPromptStep />
        <NewUploadStep />
        <template v-if="maker.current.value">
          <TuneStep />
          <SaveStep />
        </template>
        <SavedAvatars />
      </div>
      <MakerPreview />
    </div>
  </div>
</template>

<style scoped>
.page { padding-top: 48px; padding-bottom: 64px; }
.meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-top: 4px; }
.layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 380px); gap: 48px; align-items: start; margin-top: 44px; }
.steps { min-width: 0; display: grid; }
.steps > :deep(.card) { margin-top: 4px; }
@media (max-width: 960px) {
  .page { padding-top: 32px; }
  .layout { grid-template-columns: minmax(0, 1fr); gap: 32px; margin-top: 28px; }
  .layout > :deep(.preview) { order: -1; }
}
</style>
