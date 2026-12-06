// Sliders of the maker's "微调" step. Each one rewrites a copy of the rig as fitted by the
// maker (`base`), so moving a slider is cheap and always starts from the original values.
/* eslint-disable @typescript-eslint/no-explicit-any */
export type Rig = any;
export type Tweaks = Record<string, number>;

export interface Tweak {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  def: (base: Rig) => number;
  fmt: (v: number) => string;
  /** Hide the slider when the rig has nothing to adjust. */
  needs?: (base: Rig) => boolean;
  apply: (rig: Rig, v: number, base: Rig) => void;
}

const pct = (v: number) => Math.round(v * 100) + '%';

export const TWEAKS: Tweak[] = [
  { key: 'depth', label: '立体感', min: 0.6, max: 1.4, step: 0.05, def: () => 1, fmt: pct,
    apply(r, v, b) {
      r.head.depth = b.head.depth * v;
      r.bumps[0].depth = b.bumps[0].depth * v;
      r.backShell.depth = b.backShell.depth * v;
    } },
  { key: 'layers', label: '刘海层次', min: 0, max: 2, step: 0.1, def: () => 1, fmt: pct,
    apply(r, v, b) {
      r.hairDepth = b.hairDepth * v;
      r.backDepth = b.backDepth * v;
    } },
  { key: 'turn', label: '转头幅度', min: 6, max: 26, step: 1, def: (b) => b.headYaw[1], fmt: (v) => `±${v}°`,
    apply(r, v) {
      r.headYaw = [-v, v];
      r.headPitch = [-Math.round((v * 12) / 18), Math.round((v * 8) / 18)];
    } },
  { key: 'zoom', label: '头大小', min: 0.8, max: 1.3, step: 0.01, def: (b) => b.zoom ?? 1, fmt: pct,
    apply(r, v) {
      // the whole drawing, about the middle of the box (the maker starts at Rin's face size)
      if (v === 1) delete r.zoom;
      else r.zoom = v;
    } },
  { key: 'faceWidth', label: '脸宽', min: 0.9, max: 1.3, step: 0.01, def: (b) => b.faceWidth ?? 1, fmt: pct,
    apply(r, v) {
      // stretched sideways about the middle: the face gets wider, the side hair moves out
      if (v === 1) delete r.faceWidth;
      else r.faceWidth = v;
    } },
  { key: 'eyeSize', label: '眼睛大小', min: 0.7, max: 1.6, step: 0.05, def: (b) => b.eyes?.scale ?? 1, fmt: pct,
    needs: (b) => !!b.eyes?.at,
    apply: (r, v) => (r.eyes.scale = v) },
  { key: 'eyeLight', label: '眼睛亮度', min: 0.3, max: 1.8, step: 0.05, def: (b) => b.eyes?.light ?? 1, fmt: pct,
    needs: (b) => b.eyes?.mode === 'sprite',
    apply(r, v) {
      if (v === 1) delete r.eyes.light;
      else r.eyes.light = v;
    } },
  { key: 'eyes', label: '眼睛移动', min: 0, max: 1.6, step: 0.1, def: () => 1, fmt: pct, needs: (b) => !!b.eyes,
    apply(r, v, b) {
      r.eyes.x = b.eyes.x.map((x: number) => x * v);
      r.eyes.y = b.eyes.y.map((y: number) => y * v);
    } },
  { key: 'lockW', label: '龙须粗细', min: 0.5, max: 1, step: 0.02, def: (b) => b.locks.width[0], fmt: pct,
    apply: (r, v) => (r.locks.width[0] = v) },
  { key: 'lockL', label: '龙须长度', min: 0.9, max: 1.3, step: 0.02, def: (b) => b.locks.length, fmt: pct,
    apply: (r, v) => (r.locks.length = v) },
  { key: 'swing', label: '龙须甩动', min: 0, max: 0.8, step: 0.05, def: (b) => b.locks.swing, fmt: (v) => v.toFixed(2),
    apply: (r, v) => (r.locks.swing = v) },
];

export const defaultTweaks = (base: Rig): Tweaks => Object.fromEntries(TWEAKS.map((t) => [t.key, t.def(base)]));

export function applyTweaks(base: Rig, tweaks: Tweaks): Rig {
  const rig = structuredClone(base);
  for (const t of TWEAKS) if (!t.needs || t.needs(base)) t.apply(rig, tweaks[t.key] ?? t.def(base), base);
  return rig;
}
