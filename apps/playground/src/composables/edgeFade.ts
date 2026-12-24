import type { Directive } from 'vue';

/** `v-edge-fade` (with class `edge-fade`): fades each end of a scrolling column only while there is more that way. */
type Host = HTMLElement & { _fade?: { run: () => void; ro: ResizeObserver } };
function update(el: HTMLElement) {
  const max = el.scrollHeight - el.clientHeight;
  el.style.setProperty('--fade-top', `${Math.min(28, Math.max(0, el.scrollTop))}px`);
  el.style.setProperty('--fade-bottom', `${Math.min(28, Math.max(0, max - el.scrollTop))}px`);
}
export const vEdgeFade: Directive<Host> = {
  mounted(el) {
    const run = () => update(el);
    const ro = new ResizeObserver(run);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    el.addEventListener('scroll', run, { passive: true });
    el._fade = { run, ro };
  },
  updated: update,
  unmounted(el) {
    if (!el._fade) return;
    el._fade.ro.disconnect();
    el.removeEventListener('scroll', el._fade.run);
  },
};
