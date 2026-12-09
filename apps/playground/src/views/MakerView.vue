<script setup lang="ts">
import PromptStep from '../components/maker/PromptStep.vue';
import UploadStep from '../components/maker/UploadStep.vue';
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

const maker = createMaker();
provideMaker(maker);
</script>

<template>
  <div class="container page">
    <SectionHeading tag="h1" :eyebrow="t('maker.eyebrow')" :title="t('maker.title')" :lead="t('maker.lead')">
      <div class="meta">
        <UiBadge><Icon name="lock" :size="12" />{{ t('maker.privacy') }}</UiBadge>
        <UiButton to="/new-maker" size="sm" variant="soft" icon="sparkles" icon-right="arrow-right">{{ t('maker.toNew') }}</UiButton>
        <UiButton to="/docs/maker" size="sm" variant="ghost" icon="book" icon-right="arrow-right">{{ t('maker.docs') }}</UiButton>
      </div>
    </SectionHeading>

    <div class="layout">
      <div class="steps">
        <PromptStep />
        <UploadStep />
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
