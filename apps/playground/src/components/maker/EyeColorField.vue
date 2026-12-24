<script setup lang="ts">
import { UiButton } from '@bot-avatar/ui';
import ColorRow from './ColorRow.vue';
import ColorSwatch from '../ui/ColorSwatch.vue';
import { toHex, useMaker } from '../../composables/maker';
import { t } from '../../i18n';

/**
 * The eye color: the character's own (detected) or one picked by hand. Eyes of two colors
 * (or split by hand) get one picker per eye, left and right as on the picture.
 */
const m = useMaker();
const hex = (e: 0 | 1) => toHex(m.eyeShown.value[e]);
</script>

<template>
  <ColorRow
    :label="t('maker.step3.eyeColor')"
    :status="m.eyePicked.value ? t('maker.step3.eyeManual') : m.twoEyes.value ? t('maker.step3.eyeAutoTwo') : t('maker.step3.eyeAuto')"
  >
    <UiButton v-if="m.eyeCanReset.value" id="autoEye" size="sm" variant="ghost" @click="m.eyeTint.value = null">{{ t('maker.step3.reset') }}</UiButton>
    <template v-if="m.eyeSplit.value">
      <ColorSwatch
        v-for="e in [0, 1] as const" :id="e ? 'eyeColorR' : 'eyeColorL'" :key="e" :title="t(e ? 'maker.step3.eyeRightTip' : 'maker.step3.eyeLeftTip')"
        :label="t(e ? 'maker.step3.eyeRight' : 'maker.step3.eyeLeft')" :value="hex(e)" @change="m.setEyeHex($event, e)"
      />
    </template>
    <ColorSwatch v-else id="eyeColor" :label="t('maker.step3.eyeColor')" :value="hex(0)" @change="m.setEyeHex($event)" />
  </ColorRow>
</template>
