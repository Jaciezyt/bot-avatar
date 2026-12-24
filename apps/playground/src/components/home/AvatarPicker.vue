<script setup lang="ts">
import type { DemoAvatar } from '../../lib/avatars';
import { GALLERY_ORIGIN } from '../../lib/gallery';
import { t } from '../../i18n';

/** Pick one of the demo avatars; each choice shows the avatar itself, small. "More" opens the gallery. */
defineProps<{ avatars: DemoAvatar[]; label: string }>();
const model = defineModel<string>({ required: true });
</script>

<template>
  <div class="picker">
  <div class="choices" role="radiogroup" :aria-label="label">
    <button
      v-for="a in avatars" :key="a.id" type="button" role="radio" :aria-checked="model === a.id"
      :class="{ on: model === a.id }" data-bot-zone @click="model = a.id"
    >
      <BotAvatar v-bind="a.bind" />
      <span>{{ a.name }}</span>
    </button>
  </div>
  <a :href="GALLERY_ORIGIN" target="_blank" rel="noopener noreferrer" :title="t('home.play.moreTip')" :aria-label="t('home.play.moreTip')">{{ t('home.play.more') }}</a>
  </div>
</template>

<style scoped>
.picker { display: flex; flex-wrap: wrap; gap: 6px; }
.choices { display: contents; }
button, a {
  display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 11px 0 7px; max-width: 180px;
  border: 0; border-radius: 12px; background: var(--panel); color: var(--text-2); font: inherit; font-size: 13px; cursor: pointer;
  transition: background-color 0.15s, color 0.15s;
}
a { padding: 0 11px; }
:is(button, a):hover { color: var(--text); }
button.on { background: var(--fill); color: var(--text); }
button :deep(bot-avatar) { width: 28px; flex: none; }
span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
