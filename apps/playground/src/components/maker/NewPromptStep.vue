<script setup lang="ts">
import { prompts } from '@bot-avatar/maker';
import MakerStep from './MakerStep.vue';
import PromptBox from './PromptBox.vue';
import { t } from '../../i18n';
</script>

<template>
  <MakerStep :title="t('newMaker.step1.title')">
    <div class="substeps">
      <div class="substep">
        <h3>{{ t('newMaker.step1.sub1Title') }}</h3>
        <p v-html="t('newMaker.step1.sub1Desc')" />
        <PromptBox :text="prompts.svg.front" :label="t('newMaker.step1.copy1')" size="sm" variant="secondary" spread />
      </div>

      <div class="substep">
        <h3>{{ t('newMaker.step1.sub2Title') }}</h3>
        <p v-html="t('newMaker.step1.sub2Desc')" />
        <PromptBox :text="prompts.svg.split" :label="t('newMaker.step1.copy2')" size="sm" variant="secondary" spread />
      </div>
    </div>
  </MakerStep>
</template>

<style scoped>
.substeps { display: grid; gap: 22px; }
.substep { display: grid; gap: 9px; min-width: 0; }
h3 { font-size: 15px; font-weight: 550; color: var(--text); letter-spacing: -0.01em; }
.substep p { font-size: 14px; line-height: 1.55; color: var(--text-2); margin: 0; }
</style>
