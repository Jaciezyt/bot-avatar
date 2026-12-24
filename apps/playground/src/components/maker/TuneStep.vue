<script setup lang="ts">
import MakerStep from './MakerStep.vue';
import DropZone from './DropZone.vue';
import FaceColorField from './FaceColorField.vue';
import EyeColorField from './EyeColorField.vue';
import SkinColorField from './SkinColorField.vue';
import RangeSlider from '../ui/RangeSlider.vue';
import { useMaker } from '../../composables/maker';
import { t } from '../../i18n';

const m = useMaker();
</script>

<template>
  <MakerStep id="tune" :title="t('maker.step3.title')">
    <div v-if="m.canFaceTint.value || m.canTint.value || m.mode.value === 'classic'" class="colors">
      <FaceColorField v-if="m.canFaceTint.value" />
      <EyeColorField v-if="m.canTint.value" />
      <SkinColorField v-if="m.mode.value === 'classic'" />
    </div>
    <!-- The skin color is picked on picture 1, which belongs to the step before. -->
    <DropZone
      v-if="m.picking.value" class="pick" data-slot="front" :file="m.files.front" :tag="t('maker.step2.frontTag')" :title="t('maker.step2.front')" picking
      @file="m.setFile('front', $event)" @color="m.pickedSkin"
    />
    <p v-if="m.building.value || m.status.value.error" id="status" :class="{ error: m.status.value.error }" role="status">{{ m.statusText.value }}</p>
    <div class="sliders">
      <RangeSlider
        v-for="tw in m.visibleTweaks.value" :id="'tw-' + tw.key" :key="tw.key" v-model="m.tweaks[tw.key]"
        :label="t(`tweak.${tw.key}`)" :min="tw.min" :max="tw.max" :step="tw.step" :display="tw.fmt(m.tweaks[tw.key])"
      />
    </div>
  </MakerStep>
</template>

<style scoped>
.colors { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
.pick { width: min(100%, 320px); justify-self: center; }
#status { margin: 0; font-size: 13.5px; color: var(--brand-text); }
#status.error { color: var(--danger); }
.sliders { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
@media (max-width: 620px) { .sliders { grid-template-columns: minmax(0, 1fr); } }
</style>
