<script setup lang="ts">
import ColorRow from './ColorRow.vue';
import UiButton from '../ui/UiButton.vue';
import { toHex, useMaker } from '../../composables/maker';
import { t } from '../../i18n';

/** The eye color: the character's own (detected) or one picked by hand. */
const m = useMaker();
</script>

<template>
  <ColorRow
    :label="t('maker.step3.eyeColor')" :color="toHex(m.eyeShown.value)"
    :status="m.eyeTint.value ? t('maker.step3.eyeManual') : t('maker.step3.eyeAuto')"
  >
    <!-- the browser's own color picker, opened by the button around it -->
    <UiButton label size="sm" icon="palette" class="pickEye">
      {{ t('maker.step3.eyePick') }}<input id="eyeColor" type="color" :value="toHex(m.eyeShown.value)" @input="m.setEyeHex(($event.target as HTMLInputElement).value)" />
    </UiButton>
    <UiButton v-if="m.eyeTint.value" id="autoEye" size="sm" variant="ghost" @click="m.eyeTint.value = null">{{ t('maker.step3.reset') }}</UiButton>
  </ColorRow>
</template>

<style scoped>
.pickEye { position: relative; }
.pickEye:has(input:focus-visible) { outline: 2px solid var(--brand); outline-offset: 2px; }
/* Invisible but laid out over the button, so the picker opens right there. */
.pickEye input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; pointer-events: none; }
</style>
