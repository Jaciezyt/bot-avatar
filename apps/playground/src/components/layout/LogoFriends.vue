<script lang="ts">
import { CAST } from '../home/hero-cast';

const friends = CAST.filter((m) => ['Luna', 'Kitsune', 'Sprout'].includes(m.name));
// Fetched ahead, so they are there as soon as the menu opens.
for (const f of friends) new Image().src = f.thumb;
</script>

<script setup lang="ts">
/** Three more avatars beside the logo's Rin while the header's menu is open: still, gray pictures. */
</script>

<template>
  <div class="friends" aria-hidden="true">
    <img v-for="f in friends" :key="f.id" :src="f.thumb" alt="" width="32" height="32" draggable="false">
  </div>
</template>

<style scoped>
.friends { display: flex; align-items: center; gap: 10px; height: 40px; padding: 0 5px 0 9px; }
.friends img { flex: none; width: 32px; height: 32px; object-fit: contain; filter: grayscale(1); }
</style>
