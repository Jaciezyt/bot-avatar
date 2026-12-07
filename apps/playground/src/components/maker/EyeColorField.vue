<script setup lang="ts">
import UiButton from '../ui/UiButton.vue';
import { toHex, useMaker } from '../../composables/maker';
import { t } from '../../i18n';

/** The eye color: the character's own (detected) or one picked by hand. */
const m = useMaker();
</script>

<template>
  <div class="field">
    <label for="eyeColor">{{ t('maker.step3.eyeColor') }}</label>
    <input id="eyeColor" type="color" :value="toHex(m.eyeShown.value)" @input="m.setEyeHex(($event.target as HTMLInputElement).value)" />
    <span class="grow">{{ m.eyeTint.value ? t('maker.step3.eyeManual') : t('maker.step3.eyeAuto') }}</span>
    <UiButton v-if="m.eyeTint.value" id="autoEye" size="sm" variant="ghost" @click="m.eyeTint.value = null">{{ t('maker.step3.reset') }}</UiButton>
  </div>
</template>

<style scoped>
.field { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 12px; }
label { font-size: 13.5px; color: var(--text-2); min-width: 6.5em; }
.grow { flex: 1; color: var(--text-3); font-size: 13px; min-width: 160px; }
</style>
