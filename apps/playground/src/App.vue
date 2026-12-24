<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { MotionConfig, motion } from 'motion-v';
import ToastHost from './components/ui/ToastHost.vue';
import { useTheme } from '@bot-avatar/ui';
import SiteHeader from './components/layout/SiteHeader.vue';
import SiteFooter from './components/layout/SiteFooter.vue';
import SearchDialog from './components/layout/SearchDialog.vue';
import MoveNotice from './components/layout/MoveNotice.vue';
import { refreshSaved } from './lib/saved';
import { t } from './i18n';

useTheme();
const route = useRoute();
onMounted(refreshSaved);
const skip = () => document.getElementById('main')?.focus();
</script>

<template>
  <MotionConfig reduced-motion="user">
  <a class="skip-link" href="#main" @click.prevent="skip">{{ t('site.skip') }}</a>
  <SiteHeader />
  <MoveNotice />
  <main id="main" tabindex="-1">
    <RouterView v-slot="{ Component }">
      <!-- Opacity only: a transform here would break the docs' fixed sidebar. -->
      <motion.div :key="String(route.name)" :initial="{ opacity: 0 }" :animate="{ opacity: 1 }" :transition="{ duration: 0.3 }">
        <component :is="Component" />
      </motion.div>
    </RouterView>
  </main>
  <SiteFooter v-if="route.name !== 'docs'" />
  <SearchDialog />
  <ToastHost />
  </MotionConfig>
</template>

<style scoped>
main { outline: none; min-height: calc(100vh - var(--header-h)); }
</style>
