<script setup lang="ts">
import { version } from '@bot-avatar/core/package.json';
import { rinProps } from '../../lib/rin';

const release = version.split('.').slice(0, 2).join('.');
</script>

<template>
  <RouterLink to="/" class="logo" aria-label="bot-avatar">
    <span class="mark">
      <BotAvatar v-bind="rinProps" track="page" blink="off" />
    </span>
    <span class="word">bot-avatar</span>
    <span class="ver">v{{ release }}</span>
  </RouterLink>
</template>

<style scoped>
.logo { display: inline-flex; align-items: center; gap: 9px; color: var(--text); font-weight: 720; font-size: 16px; letter-spacing: -0.02em; }
.mark {
  width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; overflow: visible;
  background: radial-gradient(circle at 50% 40%, var(--brand-soft), transparent 70%);
}
.mark :deep(bot-avatar) { width: 30px; }
.ver {
  font-size: 11px; font-weight: 600; color: var(--text-3); border: 1px solid var(--border); border-radius: 999px;
  padding: 1px 7px; letter-spacing: 0;
}
@media (max-width: 520px) { .ver { display: none; } }
@media (max-width: 360px) { .word { display: none; } }
.word { white-space: nowrap; }
</style>
