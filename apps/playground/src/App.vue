<script setup lang="ts">
import { onMounted } from 'vue';
import { refreshSaved } from './lib/saved';

onMounted(refreshSaved);
</script>

<template>
  <nav class="top">
    <RouterLink to="/" class="brand">bot-avatar</RouterLink>
    <RouterLink to="/">演示</RouterLink>
    <RouterLink to="/maker">做一个</RouterLink>
  </nav>
  <RouterView />
</template>

<style scoped>
.top {
  max-width: 1120px; margin: 0 auto; padding: 18px 24px 0; display: flex; align-items: baseline; gap: 18px;
}
.top a { color: var(--muted); font-size: 14px; text-decoration: none; }
.top a:hover, .top a.router-link-exact-active { color: var(--text); }
.top .brand { color: var(--text); font-weight: 650; font-size: 15px; margin-right: 6px; }
@media (max-width: 860px) { .top { padding: 14px 16px 0; } }
</style>
