<script setup lang="ts">
import { ref } from 'vue';
import { motion } from 'motion-v';
import { CodeBlock, Icon, UiButton } from '@bot-avatar/ui';
import MakerStep from './MakerStep.vue';
import Disclosure from '../ui/Disclosure.vue';
import Tooltip from '../ui/Tooltip.vue';
import { useMaker } from '../../composables/maker';
import { galleryHost } from '../../lib/gallery';
import { t } from '../../i18n';

const m = useMaker();
const embed = ref(false);
</script>

<template>
  <MakerStep id="saveCard" :title="t('maker.step4.title')">
    <div class="actions">
      <input id="name" v-model="m.name.value" type="text" :placeholder="t('maker.step4.name')" maxlength="40" />
      <UiButton id="save" variant="primary" @click="m.save">{{ t('maker.step4.save') }}</UiButton>
      <UiButton id="download" @click="m.download">{{ t('maker.step4.download') }}</UiButton>
      <Tooltip :label="t('gallery.publishHint', { host: galleryHost() })">
        <UiButton id="publish" variant="ghost" @click="m.publish()">{{ t('gallery.publish') }}</UiButton>
      </Tooltip>
    </div>
    <p v-if="m.saveStatusText.value" id="saveStatus" class="status" :class="{ error: m.saveStatus.value.error }" role="status">{{ m.saveStatusText.value }}</p>
    <p
      v-if="m.publishState.value?.from === 'current' && m.publishText.value" id="publishStatus" class="status"
      :class="{ error: !['sent', 'busy'].includes(m.publishState.value.result), busy: m.publishState.value.result === 'busy' }" role="status"
    >{{ m.publishText.value }}</p>
    <div>
      <button type="button" class="more" :aria-expanded="embed" @click="embed = !embed">
        {{ t('maker.step4.embed') }}
        <motion.span :initial="false" :animate="{ rotate: embed ? 90 : 0 }" :transition="{ type: 'spring', duration: 0.35, bounce: 0.2 }"><Icon name="chevron-right" :size="14" /></motion.span>
      </button>
      <Disclosure :open="embed">
        <div class="embed">
          <p class="hint" v-html="t('maker.step4.embedHint')" />
          <CodeBlock id="embedCode" :code="m.embedCode.value" lang="html" :copy-label="t('common.copy')" />
        </div>
      </Disclosure>
    </div>
  </MakerStep>
</template>

<style scoped>
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
#name { flex: 1 1 200px; }
.status { font-size: 13.5px; color: var(--success) !important; }
.status.error { color: var(--danger) !important; }
.status.busy { color: var(--text-2) !important; }
.more { display: inline-flex; align-items: center; gap: 4px; padding: 0; border: 0; background: none; color: var(--text-2); font: inherit; font-size: 13.5px; cursor: pointer; }
.more:hover { color: var(--text); }
.embed { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding-top: 10px; }
</style>
