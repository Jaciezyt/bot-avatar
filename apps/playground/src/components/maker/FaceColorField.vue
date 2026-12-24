<script setup lang="ts">
import { UiButton } from '@bot-avatar/ui';
import ColorRow from './ColorRow.vue';
import ColorSwatch from '../ui/ColorSwatch.vue';
import { toHex, useMaker } from '../../composables/maker';
import { t } from '../../i18n';

/** Face skin color: original detected skin, or hand-picked to recolor the face live. */
const m = useMaker();
</script>

<template>
  <ColorRow :label="t('maker.step3.faceColor')" status-id="faceText" :status="m.facePicked.value ? t('maker.step3.faceManual') : t('maker.step3.faceAuto')">
    <UiButton v-if="m.facePicked.value" id="autoFace" size="sm" variant="ghost" @click="m.faceTint.value = null">{{ t('maker.step3.reset') }}</UiButton>
    <ColorSwatch id="faceColor" :label="t('maker.step3.faceColor')" :value="toHex(m.faceShown.value)" @change="m.setFaceHex" />
  </ColorRow>
</template>
