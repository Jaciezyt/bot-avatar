import { nextTick, onMounted, ref, watch, type Ref, type WatchSource } from 'vue';
import { useResizeObserver } from '@vueuse/core';

/**
 * Where the highlighted item of a list is, for a marker that glides to it: the offset and height
 * of the first `selector` match in `host` (which must be positioned). Null while there is none.
 */
export function useGlide(host: Ref<HTMLElement | null>, selector: string, sources: WatchSource[]) {
  const at = ref<{ y: number; height: number } | null>(null);
  async function measure() {
    await nextTick();
    const el = host.value?.querySelector<HTMLElement>(selector);
    at.value = el ? { y: el.offsetTop, height: el.offsetHeight } : null;
  }
  onMounted(measure);
  watch(sources, measure, { flush: 'post' });
  useResizeObserver(host, measure);
  return at;
}
export const glideSpring = { type: 'spring', stiffness: 520, damping: 42 } as const;
