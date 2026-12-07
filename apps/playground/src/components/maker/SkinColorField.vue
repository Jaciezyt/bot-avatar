<script setup lang="ts">
import UiButton from '../ui/UiButton.vue';
import { useMaker } from '../../composables/maker';
import { t } from '../../i18n';

/** The skin color the maker split hair and face by; can be picked on picture ①. */
const m = useMaker();
</script>

<template>
  <div class="field">
    <span id="skinSwatch" class="swatch" :title="t('maker.step3.skinDetected')" :style="{ background: m.skinCss.value }" />
    <span id="skinText" class="grow">{{ m.current.value?.skin ? t('maker.step3.skinManual') : t('maker.step3.skinAuto') }}</span>
    <UiButton id="pickSkin" size="sm" :variant="m.picking.value ? 'soft' : 'secondary'" icon="pipette" :pressed="m.picking.value" @click="m.picking.value = !m.picking.value">
      {{ m.picking.value ? t('maker.step3.picking') : t('maker.step3.pick') }}
    </UiButton>
    <UiButton v-if="m.current.value?.skin" id="autoSkin" size="sm" variant="ghost" @click="m.autoSkin">{{ t('maker.step3.reset') }}</UiButton>
  </div>
  <p class="hint">{{ t('maker.step3.skinHint') }}</p>
</template>

<style scoped>
.field { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 12px; }
.swatch { width: 26px; height: 26px; border-radius: 50%; border: 1px solid var(--border-strong); flex: none; box-shadow: var(--shadow-sm); }
.grow { flex: 1; color: var(--text-2); font-size: 13.5px; min-width: 150px; }
</style>
