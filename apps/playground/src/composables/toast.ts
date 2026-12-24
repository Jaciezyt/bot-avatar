import { ref } from 'vue';

/** One short message at the bottom of the page. A new one replaces the last. */
export const toast = ref<{ id: number; text: string } | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;
let id = 0;

export function showToast(text: string, ms = 3200) {
  clearTimeout(timer);
  toast.value = { id: ++id, text };
  timer = setTimeout(hideToast, ms);
}
export function hideToast() {
  clearTimeout(timer);
  toast.value = null;
}
