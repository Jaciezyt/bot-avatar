<script setup lang="ts">
/** A dotted panel to show an avatar on, with room for controls at the bottom. */
</script>

<template>
  <div class="stage">
    <div class="show"><slot /></div>
    <div v-if="$slots.footer" class="foot"><slot name="footer" /></div>
  </div>
</template>

<style scoped>
.stage {
  position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 320px; height: 100%; border-radius: 17px; background: var(--surface);
  isolation: isolate; overflow: hidden;
}
.stage::before {
  content: ""; position: absolute; inset: 0; z-index: -1; background: radial-gradient(var(--dots) 1px, transparent 1.2px) 50% 50% / 22px 22px;
  mask-image: radial-gradient(ellipse 70% 65% at 50% 45%, #000 35%, transparent);
}
.show { flex: 1; display: grid; place-items: center; padding: 36px 20px 16px; min-width: 0; }
.foot { display: grid; justify-items: center; gap: 10px; padding: 0 16px 18px; }
</style>
