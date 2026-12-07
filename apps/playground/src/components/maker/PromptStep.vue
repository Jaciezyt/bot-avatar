<script setup lang="ts">
import { prompts } from 'bot-avatar-maker';
import MakerStep from './MakerStep.vue';
import PromptBox from './PromptBox.vue';
import { t } from '../../i18n';
</script>

<template>
  <MakerStep :n="1" :title="t('maker.step1.title')">
    <p v-html="t('maker.step1.intro')" />
    <PromptBox :text="prompts.front" :label="t('maker.step1.copy1')" />
    <p v-html="t('maker.step1.then')" />
    <PromptBox :text="prompts.noFrontHair" :label="t('maker.step1.copy2')" />
    <p v-html="t('maker.step1.optional')" />
    <PromptBox :text="prompts.recolor" :label="t('maker.step1.copy3')" />
    <ul class="tips">
      <li v-html="t('maker.step1.tip1')" />
      <li v-html="t('maker.step1.tip2')" />
      <li v-html="t('maker.step1.tip3')" />
    </ul>
  </MakerStep>
</template>

<style scoped>
.tips {
  margin: 4px 0 0; padding: 14px 16px 14px 34px; display: grid; gap: 6px; font-size: 13.5px; color: var(--text-2);
  background: var(--bg-soft); border: 1px solid var(--border); border-radius: var(--radius);
}
.tips li::marker { color: var(--brand-text); }
</style>
