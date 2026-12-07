// Everything the Maker page knows: the pictures, the built avatar, the slider values, the
// eye/skin colors and saving. Created once by MakerView and shared with its parts through
// provide/inject (useMaker()).
import { computed, inject, onBeforeUnmount, onMounted, provide, reactive, ref, shallowRef, watch, type InjectionKey } from 'vue';
import type { AvatarPack } from 'bot-avatar';
import { AvatarMaker, AvatarStore, type SavedAvatar } from 'bot-avatar-maker';
import { refreshSaved, removeSaved, newId } from '../lib/saved';
import { TWEAKS, defaultTweaks, applyTweaks, type Rig, type Tweaks } from '../lib/tweaks';
import { t, type MsgKey } from '../i18n';
import { makerText } from '../i18n/maker';

export type RGB = [number, number, number];
/** A hand-picked eye color: one for both eyes, or one per eye [left, right] (as on the picture; null = its own). */
export type EyeTint = RGB | [RGB | null, RGB | null];
const isPair = (t: EyeTint): t is [RGB | null, RGB | null] => typeof t[0] !== 'number';
export type Slot = 'front' | 'nofront' | 'recolor';

interface Current {
  id: string;
  name: string;
  /** The rig as the maker fitted it; sliders are applied on top of a copy. */
  base: Rig;
  pack: AvatarPack;
  skin: RGB | null;
  fileVer: number;
}

/** A status line: a message key, or raw text from the maker (translated when shown). */
interface Status {
  key?: MsgKey;
  raw?: string;
  params?: Record<string, string | number>;
  error?: boolean;
}

const LAYERS = ['back', 'face', 'hair', 'eyes'] as const;
export const toHex = (c: RGB) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');

export function createMaker() {
  // ---------- the pictures (① and ②, plus the optional ③) ----------
  // Dropping a picture in doesn't build anything: the avatar is (re)built when "Build avatar" is
  // clicked (or a skin color is picked, which asks for exactly that).
  const files = reactive<Record<Slot, Blob | null>>({ front: null, nofront: null, recolor: null });
  // bumps whenever ① or ② changes (③ only refines the bangs, so the sliders stay as they are)
  let fileVer = 0;
  const canBuild = computed(() => !!(files.front && files.nofront));
  // bumps whenever any picture changes; builtVer is the one the avatar on screen was built from
  const srcVer = ref(0);
  const builtVer = ref(0);
  /** Both pictures are in, and the avatar on screen wasn't built from them (or there is none). */
  const stale = computed(() => canBuild.value && (!current.value || builtVer.value !== srcVer.value));

  function setFile(slot: Slot, f: Blob | null) {
    files[slot] = f;
    if (slot !== 'recolor') fileVer++;
    srcVer.value++;
  }
  function onPaste(e: ClipboardEvent) {
    const f = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'));
    if (!f) return;
    // the picture box under the mouse / focused one, else the first empty one
    const target = document.querySelector<HTMLElement>('.drop:hover') || (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('.drop');
    setFile((target?.dataset.slot as Slot) || (!files.front ? 'front' : !files.nofront || files.recolor ? 'nofront' : 'recolor'), f);
  }
  onMounted(() => addEventListener('paste', onPaste));
  onBeforeUnmount(() => removeEventListener('paste', onPaste));

  // ---------- building ----------
  const current = shallowRef<Current | null>(null);
  const tweaks = reactive<Tweaks>({});
  /** Eye color picked by hand (null = the character's own pupil color, as detected). */
  const eyeTint = ref<EyeTint | null>(null);
  const name = ref('');
  const status = ref<Status>({});
  const notes = ref<string[]>([]);
  const building = ref(false);
  const isSaved = ref(false);
  const saveStatus = ref<Status>({});
  let again = false;

  const show = (s: Status) => (s.key ? t(s.key, { ...s.params, msg: s.raw ? makerText(s.raw) : '' }) : s.raw ? makerText(s.raw) : '');
  const statusText = computed(() => show(status.value));
  const saveStatusText = computed(() => show(saveStatus.value));
  const notesText = computed(() => notes.value.map(makerText));

  function adopt(c: Current, tw: Tweaks, tint: EyeTint | null = null) {
    current.value = c;
    eyeTint.value = tint ?? (c.base.eyes?.tint as EyeTint | undefined) ?? null;
    for (const k of Object.keys(tweaks)) delete tweaks[k];
    Object.assign(tweaks, tw);
  }

  async function build() {
    if (!files.front || !files.nofront) return;
    if (building.value) return void (again = true);
    building.value = true;
    notes.value = [];
    const sv = srcVer.value;
    try {
      const t0 = performance.now();
      const ver = fileVer;
      // same two pictures as before → keep the slider settings and a hand-picked skin color
      const keep = !!current.value && current.value.fileVer === ver;
      const skin = keep ? current.value!.skin : null;
      const pack = (await AvatarMaker.build(files.front, files.nofront, {
        skin: skin || undefined,
        recolor: files.recolor || undefined,
        onProgress: (m) => (status.value = { raw: m + '…' }),
      })) as AvatarPack;
      adopt(
        { id: current.value?.id || newId(), name: name.value.trim() || current.value?.name || '', base: structuredClone(pack.rig), pack, skin, fileVer: ver },
        keep ? { ...tweaks } : defaultTweaks(pack.rig),
        keep ? eyeTint.value : null,
      );
      isSaved.value = false;
      status.value = { key: 'maker.step2.done', params: { s: ((performance.now() - t0) / 1000).toFixed(1) } };
      notes.value = pack.meta?.notes ?? [];
    } catch (err) {
      console.error(err);
      status.value = { key: 'maker.step2.failed', raw: String((err as Error).message || err), error: true };
    } finally {
      builtVer.value = sv; // (also after a failure: its error stays on screen)
      building.value = false;
      if (again) (again = false), build();
    }
  }

  // ---------- fine-tuning (live) ----------
  // The eye color picker needs solid-colored eyes (detected as meta.eyes.color: one color, or
  // one per eye [left, right] for eyes of two colors).
  const canTint = computed(
    () =>
      !!current.value &&
      current.value.base.eyes?.mode === 'sprite' &&
      !!current.value.pack.meta?.eyes &&
      (current.value.pack.meta.eyes as { solid?: boolean }).solid !== false,
  );
  const detectedEyes = computed<[RGB, RGB] | null>(() => {
    const c = (current.value?.pack.meta?.eyes as { color?: RGB | [RGB, RGB] } | undefined)?.color;
    return !c ? null : typeof c[0] === 'number' ? [c as RGB, c as RGB] : (c as [RGB, RGB]);
  });
  /** The character's eyes have two colors (detected), so each eye gets its own picker. */
  const twoEyes = computed(() => {
    const c = (current.value?.pack.meta?.eyes as { color?: unknown[] } | undefined)?.color;
    return !!c && typeof c[0] !== 'number';
  });
  /** One picker per eye: the eyes have two colors, or they were split by hand. */
  const eyeSplit = computed(() => twoEyes.value || (!!eyeTint.value && isPair(eyeTint.value)));
  // per eye [left, right]: the hand-picked color, else the detected one (as the maker may have darkened it)
  const eyeTints = computed<[RGB | null, RGB | null]>(() => {
    const t = eyeTint.value;
    return !t ? [null, null] : isPair(t) ? t : [t, t];
  });
  const eyeShown = computed<[RGB, RGB]>(() => {
    const d = detectedEyes.value ?? [[0, 0, 0], [0, 0, 0]];
    const l = current.value?.base.eyes?.light as number | [number, number] | undefined;
    const ls = Array.isArray(l) ? l : [l ?? 1, l ?? 1];
    return [0, 1].map((k) => eyeTints.value[k] ?? (d[k].map((v) => Math.min(255, Math.round(v * ls[k]))) as RGB)) as [RGB, RGB];
  });
  /** Some eye's color was picked by hand. */
  const eyePicked = computed(() => eyeTints.value.some((c) => c));
  /** "Back to automatic" has something to undo: a picked color, or eyes split by hand. */
  const eyeCanReset = computed(() => eyePicked.value || (eyeSplit.value && !twoEyes.value));
  /** Pick a color: for both eyes, or for one (0 = left, 1 = right, as on the picture). */
  function setEyeHex(h: string, eye?: 0 | 1) {
    const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
    if (eye === undefined) return void (eyeTint.value = c);
    const pair = [...eyeTints.value] as [RGB | null, RGB | null];
    pair[eye] = c;
    eyeTint.value = pair;
  }
  /** Give each eye its own picker (both start from the color they have now). */
  function splitEyes() {
    eyeTint.value = [...eyeTints.value] as [RGB | null, RGB | null];
  }
  // With a hand-picked color (for both eyes) the brightness slider has nothing left to do.
  const visibleTweaks = computed(() =>
    current.value ? TWEAKS.filter((tw) => (!tw.needs || tw.needs(current.value!.base)) && !(tw.key === 'eyeLight' && eyeTints.value.every((c) => c))) : [],
  );
  /** What the preview shows: the built pack with the slider values applied to its rig. */
  const draft = computed<AvatarPack | null>(() => {
    const c = current.value;
    if (!c) return null;
    const rig = applyTweaks(c.base, tweaks);
    if (rig.eyes) {
      const t = eyeTint.value;
      if (canTint.value && t && eyePicked.value) rig.eyes.tint = t;
      else delete rig.eyes.tint;
    }
    return { ...c.pack, rig };
  });
  const layers = computed(() => LAYERS.filter((k) => draft.value?.layers[k]).map((k) => ({ key: k, src: draft.value!.layers[k]! })));

  // skin color: pick it on picture ① if the automatic guess split hair and face wrongly
  const picking = ref(false);
  const skinCss = computed(() => (draft.value?.meta?.skin ? `rgb(${draft.value.meta.skin.join(',')})` : 'transparent'));
  function pickedSkin(c: RGB) {
    picking.value = false;
    if (!current.value) return;
    current.value.skin = c;
    build();
  }
  function autoSkin() {
    if (!current.value) return;
    current.value.skin = null;
    build();
  }

  // ---------- save / export ----------
  watch(name, (n) => {
    if (current.value) current.value.name = n.trim();
  });
  const displayName = computed(() => name.value.trim() || (current.value ? t('maker.preview.newName') : 'Rin Bot'));
  const fileName = computed(() => (current.value?.name || 'my-avatar').replace(/[\\/:*?"<>|\s]+/g, '-') + '.json');
  const embedCode = computed(
    () =>
      `<script src="bot-avatar.js"><\/script>\n\n` +
      `<!-- ${t('maker.step4.embedPage')} -->\n<bot-avatar pack="${fileName.value}" track="page" style="width: 200px"></bot-avatar>\n\n` +
      `<!-- ${t('maker.step4.embedHover')} -->\n` +
      `<a data-bot-zone>\n  <bot-avatar pack="${fileName.value}"></bot-avatar> ${current.value?.name || t('maker.step4.embedName')}\n</a>`,
  );
  const exportPack = () => ({ ...draft.value!, name: current.value!.name, created: current.value!.pack.created });

  function download() {
    if (!draft.value) return;
    const blob = new Blob([JSON.stringify(exportPack())], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: fileName.value });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function save() {
    const c = current.value;
    if (!c) return;
    c.name = name.value.trim() || c.name || t('maker.preview.newName');
    name.value = c.name;
    try {
      await AvatarStore.put({
        id: c.id,
        name: c.name,
        created: c.pack.created,
        pack: exportPack(),
        base: c.base,
        tweaks: { ...tweaks },
        eyeTint: eyeTint.value,
        skin: c.skin,
        sources: { front: files.front, nofront: files.nofront, ...(files.recolor ? { recolor: files.recolor } : {}) },
      } as SavedAvatar);
      saveStatus.value = { key: 'maker.step4.saved' };
      isSaved.value = true;
      refreshSaved();
    } catch (err) {
      console.error(err);
      saveStatus.value = { key: 'maker.step4.saveFailed', error: true };
    }
  }

  // ---------- saved avatars ----------
  function openRecord(rec: SavedAvatar) {
    files.front = rec.sources?.front ?? null;
    files.nofront = rec.sources?.nofront ?? null;
    files.recolor = rec.sources?.recolor ?? null;
    fileVer++;
    builtVer.value = ++srcVer.value; // the saved avatar was built from these
    const base = rec.base || structuredClone(rec.pack.rig);
    adopt({ id: rec.id, name: rec.name, base, pack: rec.pack, skin: (rec.skin as RGB) || null, fileVer }, { ...defaultTweaks(base), ...rec.tweaks }, (rec.eyeTint as EyeTint) ?? null);
    name.value = rec.name;
    notes.value = [];
    isSaved.value = true;
    saveStatus.value = {};
    status.value = rec.sources ? {} : { key: 'maker.step2.noSources' };
    scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function remove(rec: SavedAvatar) {
    if (!confirm(t('maker.saved.confirm', { name: rec.name }))) return;
    await removeSaved(rec.id);
  }
  async function importFile(f: File) {
    try {
      const pack = JSON.parse(await f.text());
      if (pack.format !== 'bot-avatar-pack') throw new Error(t('maker.saved.notPack'));
      pack.meta ??= { skin: [0, 0, 0], notes: [] };
      openRecord({ id: newId(), name: pack.name || f.name.replace(/\.json$/, ''), created: pack.created || new Date().toISOString(), pack });
      isSaved.value = false;
    } catch (err) {
      alert(t('maker.saved.importFailed', { msg: (err as Error).message || String(err) }));
    }
  }

  return {
    files, canBuild, stale, setFile, build, building, statusText, status, notesText,
    current, tweaks, visibleTweaks, eyeTint, canTint, eyeShown, eyeSplit, twoEyes, eyePicked, eyeCanReset, setEyeHex, splitEyes, draft, layers,
    picking, skinCss, pickedSkin, autoSkin,
    name, isSaved, saveStatus, saveStatusText, displayName, fileName, embedCode, download, save,
    openRecord, remove, importFile,
  };
}

export type Maker = ReturnType<typeof createMaker>;
const KEY: InjectionKey<Maker> = Symbol('maker');
export const provideMaker = (m: Maker) => provide(KEY, m);
export function useMaker(): Maker {
  const m = inject(KEY);
  if (!m) throw new Error('useMaker() outside the Maker page');
  return m;
}
