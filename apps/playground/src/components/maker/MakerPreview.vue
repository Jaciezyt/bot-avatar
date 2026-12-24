<script setup lang="ts">
import { ref } from 'vue';
import { BotAvatar } from '@bot-avatar/vue';
import { ActionBar, UiBadge } from '@bot-avatar/ui';
import Frame from '../ui/Frame.vue';
import Stage from '../ui/Stage.vue';
import ChatRow from '../avatar/ChatRow.vue';
import GuideCursor from '../avatar/GuideCursor.vue';
import LayerGrid from './LayerGrid.vue';
import { actionItems } from '../../lib/avatars';
import { rinProps } from '../../lib/rin';
import { useMaker } from '../../composables/maker';
import { t } from '../../i18n';

/** The live preview: big (following the page), in a list row, and the split layers. */
const m = useMaker();
const demo = ref(true); // a cursor shows the visitor what the avatar does
const big = ref<InstanceType<typeof BotAvatar> | null>(null);
</script>

<template>
  <aside class="preview" :aria-label="t('maker.preview.label')">
    <Frame :name="m.displayName.value">
    <Stage>
      <BotAvatar v-if="m.draft.value" id="big" ref="big" :pack="m.draft.value" :track="demo ? 'hover' : 'page'" />
      <BotAvatar v-else id="big" ref="big" v-bind="rinProps" :track="demo ? 'hover' : 'page'" />
      <template #footer>
        <ActionBar :target="big" :actions="actionItems" :label="t('common.actions')" center />
        <p id="stageText" class="caption">
          <template v-if="!m.current.value">{{ t('maker.preview.sample') }}</template>
          <template v-else>
            {{ m.current.value.name || t('maker.preview.yourAvatar') }}
            <UiBadge v-if="!m.isSaved.value" tone="warn">{{ t('maker.preview.unsaved') }}</UiBadge>
          </template>
        </p>
      </template>
    </Stage>
    <GuideCursor v-model:demo="demo" />
    </Frame>

    <Frame class="row-card">
      <ChatRow :name="m.displayName.value" :text="t('maker.preview.rowSub')">
        <template #avatar>
          <BotAvatar v-if="m.draft.value" id="small" :pack="m.draft.value" />
          <BotAvatar v-else id="small" v-bind="rinProps" />
        </template>
      </ChatRow>
    </Frame>

    <Frame v-if="m.layers.value.length" class="layers-card" :name="t('maker.preview.layers')">
      <LayerGrid :layers="m.layers.value" />
    </Frame>
  </aside>
</template>

<style scoped>
.preview { position: sticky; top: calc(var(--header-h) + 8px); display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; min-width: 0; }
.preview :deep(.inner) { position: relative; }
.preview :deep(#big) { width: min(220px, 56vw); }
.caption { display: flex; align-items: center; justify-content: center; gap: 8px; color: var(--text-3); font-size: 13px; text-align: center; }
.row-card :deep(.inner), .layers-card :deep(.inner) { padding: 5px; }
.layers-card :deep(.inner) { padding: 12px; }
@media (max-width: 960px) { .preview { position: static; } }
</style>
