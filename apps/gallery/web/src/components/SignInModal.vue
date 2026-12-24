<script setup lang="ts">
import { UiButton } from '@bot-avatar/ui';
import { useRoute } from 'vue-router';
import { t } from '@/i18n';
import { getLoginUrl } from '@/stores/auth';

/** Asks a signed-out visitor to sign in, and brings them back to the page they are on. */
defineProps<{ description: string }>();
const emit = defineEmits<{ close: [] }>();
const route = useRoute();
</script>

<template>
  <div
    class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sign-in-title" data-testid="sign-in-modal"
    @click.self="emit('close')"
    @keydown.esc.stop="emit('close')"
  >
    <div class="modal-panel">
      <div class="head">
        <h2 id="sign-in-title">{{ t('site.signInShort') }}</h2>
        <UiButton variant="ghost" size="sm" icon="x" class="close-btn" :aria-label="t('common.close')" @click="emit('close')" />
      </div>
      <p class="desc">{{ description }}</p>
      <UiButton :href="getLoginUrl(route.fullPath)" variant="primary" icon="github" block>
        {{ t('site.signIn') }}
      </UiButton>
    </div>
  </div>
</template>

<style scoped>
.modal-panel { max-width: 380px; }
.head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.close-btn { width: 30px; padding: 0; }
.desc { font-size: 15px; line-height: 1.55; color: var(--text-2); }
</style>
