<script setup lang="ts">
import { prompts } from '@bot-avatar/maker';
import MakerStep from './MakerStep.vue';
import PromptBox from './PromptBox.vue';
import { t } from '../../i18n';
</script>

<template>
  <MakerStep :title="t('maker.step1.title')">
    <div class="substeps">
      <div class="substep">
        <h3>{{ t('maker.step1.sub1Title') }}</h3>
        <p v-html="t('maker.step1.intro')" />
        <PromptBox :text="prompts.front" :label="t('maker.step1.copy1')" size="sm" variant="secondary" spread />
      </div>

      <div class="substep">
        <h3>{{ t('maker.step1.sub2Title') }}</h3>
        <p v-html="t('maker.step1.then')" />
        <PromptBox :text="prompts.noFrontHair" :label="t('maker.step1.copy2')" size="sm" variant="secondary" spread />
      </div>

      <div class="substep optional">
        <h3>{{ t('maker.step1.sub3Title') }}</h3>
        <p v-html="t('maker.step1.optional')" />
        <PromptBox :text="prompts.recolor" :label="t('maker.step1.copy3')" size="sm" variant="secondary" spread />
      </div>
    </div>

    <ul class="tips">
      <li v-html="t('maker.step1.tip1')" />
      <li v-html="t('maker.step1.tip2')" />
      <li v-html="t('maker.step1.tip3')" />
    </ul>
  </MakerStep>
</template>

<style scoped>
.substeps { display: grid; gap: 22px; }
.substep { display: grid; gap: 9px; min-width: 0; }
h3 { font-size: 15px; font-weight: 550; color: var(--text); letter-spacing: -0.01em; }
.substep p { font-size: 14px; line-height: 1.55; color: var(--text-2); margin: 0; }
.tips { margin: 0; padding: 14px 16px 14px 32px; display: grid; gap: 6px; border-radius: 12px; background: var(--panel); color: var(--text-3); font-size: 13px; line-height: 1.55; }
</style>
