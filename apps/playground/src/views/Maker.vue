<script setup lang="ts">
import { ref, shallowRef, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { BotAvatar, type AvatarAction } from 'bot-avatar-vue';
import type { AvatarPack } from 'bot-avatar';
import { AvatarMaker, AvatarStore, prompts, type SavedAvatar } from 'bot-avatar-maker';
import DropZone from '../components/DropZone.vue';
import { rinProps } from '../lib/rin';
import { saved, refreshSaved, removeSaved, newId } from '../lib/saved';
import { copy } from '../lib/clipboard';
import { TWEAKS, defaultTweaks, applyTweaks, type Rig, type Tweaks } from '../lib/tweaks';

type RGB = [number, number, number];
interface Current {
  id: string;
  name: string;
  /** The rig as the maker fitted it; sliders are applied on top of a copy. */
  base: Rig;
  pack: AvatarPack;
  skin: RGB | null;
  fileVer: number;
}


const actions: [AvatarAction, string][] = [['blink', '眨眼'], ['nod', '点头'], ['shake', '摇头'], ['happy', '开心'], ['angry', '生气']];
const layerNames: Record<string, string> = { back: '后发', face: '脸', hair: '前发', eyes: '眼睛' };

// ---------- step 1: prompts ----------
const copied = reactive<Record<string, string>>({ front: '', noFrontHair: '' });
const copyTimers: Record<string, number> = {};
async function copyPrompt(key: 'front' | 'noFrontHair') {
  await copy(prompts[key]);
  copied[key] = '已复制';
  clearTimeout(copyTimers[key]);
  copyTimers[key] = window.setTimeout(() => (copied[key] = ''), 1800);
}

// ---------- step 2: pictures ----------
const files = reactive<{ front: Blob | null; nofront: Blob | null }>({ front: null, nofront: null });
let fileVer = 0; // bumps whenever either picture changes
const canBuild = computed(() => !!(files.front && files.nofront));

function setFile(slot: 'front' | 'nofront', f: Blob) {
  files[slot] = f;
  fileVer++;
  if (files.front && files.nofront) build();
}
function onPaste(e: ClipboardEvent) {
  const f = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'));
  if (!f) return;
  // the picture box under the mouse / focused one, else the first empty one
  const target = document.querySelector<HTMLElement>('.drop:hover') || (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('.drop');
  setFile((target?.dataset.slot as 'front' | 'nofront') || (!files.front ? 'front' : 'nofront'), f);
}
onMounted(() => addEventListener('paste', onPaste));
onBeforeUnmount(() => removeEventListener('paste', onPaste));

// ---------- building ----------
const current = shallowRef<Current | null>(null);
const tweaks = reactive<Tweaks>({});
/** Eye color picked by hand (null = the character's own pupil color, as detected). */
const eyeTint = ref<RGB | null>(null);
const name = ref('');
const status = ref('');
const statusError = ref(false);
const notes = ref<string[]>([]);
const building = ref(false);
const isSaved = ref(false);
const saveStatus = ref('');
let again = false;

const setStatus = (msg: string, err = false) => ((status.value = msg), (statusError.value = err));

function adopt(c: Current, t: Tweaks, tint: RGB | null = null) {
  current.value = c;
  eyeTint.value = tint ?? (c.base.eyes?.tint as RGB | undefined) ?? null;
  for (const k of Object.keys(tweaks)) delete tweaks[k];
  Object.assign(tweaks, t);
}

async function build() {
  if (!files.front || !files.nofront) return;
  if (building.value) return void (again = true);
  building.value = true;
  notes.value = [];
  try {
    const t0 = performance.now();
    const ver = fileVer;
    // same two pictures as before → keep the slider settings and a hand-picked skin color
    const keep = !!current.value && current.value.fileVer === ver;
    const skin = keep ? current.value!.skin : null;
    const pack = (await AvatarMaker.build(files.front, files.nofront, {
      skin: skin || undefined,
      onProgress: (m) => setStatus(m + '…'),
    })) as AvatarPack;
    adopt(
      {
        id: current.value?.id || newId(),
        name: name.value.trim() || current.value?.name || '',
        base: structuredClone(pack.rig),
        pack,
        skin,
        fileVer: ver,
      },
      keep ? { ...tweaks } : defaultTweaks(pack.rig),
      keep ? eyeTint.value : null,
    );
    isSaved.value = false;
    setStatus(`完成（${((performance.now() - t0) / 1000).toFixed(1)} 秒）`);
    notes.value = pack.meta?.notes ?? [];
  } catch (err) {
    console.error(err);
    setStatus('没做成：' + ((err as Error).message || err), true);
  } finally {
    building.value = false;
    if (again) (again = false), build();
  }
}

// ---------- step 3: tweaks (live) ----------
// The eye color picker needs eyes that are one solid color (detected as meta.eyes.color).
const canTint = computed(() => !!current.value && current.value.base.eyes?.mode === 'sprite' && !!current.value.pack.meta?.eyes && (current.value.pack.meta.eyes as { solid?: boolean }).solid !== false);
const detectedEye = computed<RGB | null>(() => (current.value?.pack.meta?.eyes as { color?: RGB } | undefined)?.color ?? null);
const eyeShown = computed<RGB>(() => {
  if (eyeTint.value) return eyeTint.value;
  const c = detectedEye.value ?? [0, 0, 0];
  const l = (current.value?.base.eyes?.light as number | undefined) ?? 1; // the maker may have darkened it
  return c.map((v) => Math.min(255, Math.round(v * l))) as RGB;
});
const toHex = (c: RGB) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
function setEyeColor(e: Event) {
  const h = (e.target as HTMLInputElement).value;
  eyeTint.value = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
}
// With a hand-picked color the brightness slider has nothing left to do.
const visibleTweaks = computed(() =>
  current.value ? TWEAKS.filter((t) => (!t.needs || t.needs(current.value!.base)) && !(t.key === 'eyeLight' && eyeTint.value)) : [],
);
/** What the preview shows: the built pack with the slider values applied to its rig. */
const draft = computed<AvatarPack | null>(() => {
  const c = current.value;
  if (!c) return null;
  const rig = applyTweaks(c.base, tweaks);
  if (rig.eyes) {
    if (canTint.value && eyeTint.value) rig.eyes.tint = eyeTint.value;
    else delete rig.eyes.tint;
  }
  return { ...c.pack, rig };
});
const layers = computed(() => Object.entries(layerNames).filter(([k]) => draft.value?.layers[k as 'face']).map(([k, label]) => ({ label, src: draft.value!.layers[k as 'face']! })));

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

// ---------- step 4: save / export ----------
watch(name, (n) => {
  if (current.value) current.value.name = n.trim();
});
const displayName = computed(() => name.value.trim() || (current.value ? '新头像' : 'Rin Bot'));
const fileName = computed(() => (current.value?.name || 'my-avatar').replace(/[\\/:*?"<>|\s]+/g, '-') + '.json');
const embedCode = computed(
  () =>
    `<script src="bot-avatar.js"><\/script>\n\n` +
    `<!-- 跟随整页鼠标 -->\n<bot-avatar pack="${fileName.value}" track="page" style="width: 200px"></bot-avatar>\n\n` +
    `<!-- 只在悬停时看向鼠标（放在一行/卡片里，给那一行加 data-bot-zone） -->\n` +
    `<a data-bot-zone>\n  <bot-avatar pack="${fileName.value}"></bot-avatar> ${current.value?.name || '名字'}\n</a>`,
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
  c.name = name.value.trim() || c.name || '新头像';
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
      sources: { front: files.front, nofront: files.nofront },
    } as SavedAvatar);
    saveStatus.value = '已保存，回到演示页就能看到';
    isSaved.value = true;
    refreshSaved();
  } catch (err) {
    console.error(err);
    saveStatus.value = '这个浏览器不让存（用 http 打开页面试试，或者下载 .json）';
  }
}

// ---------- saved avatars ----------
function openRecord(rec: SavedAvatar) {
  files.front = rec.sources?.front ?? null;
  files.nofront = rec.sources?.nofront ?? null;
  fileVer++;
  const base = rec.base || structuredClone(rec.pack.rig);
  adopt({ id: rec.id, name: rec.name, base, pack: rec.pack, skin: rec.skin || null, fileVer }, { ...defaultTweaks(base), ...rec.tweaks }, rec.eyeTint ?? null);
  name.value = rec.name;
  notes.value = [];
  isSaved.value = true;
  setStatus(rec.sources ? '' : '这个头像没有原图，只能微调参数');
  scrollTo({ top: 0, behavior: 'smooth' });
}
async function remove(rec: SavedAvatar) {
  if (!confirm(`删除「${rec.name}」？`)) return;
  await removeSaved(rec.id);
}
async function importJson(e: Event) {
  const input = e.target as HTMLInputElement;
  const f = input.files?.[0];
  if (!f) return;
  try {
    const pack = JSON.parse(await f.text());
    if (pack.format !== 'bot-avatar-pack') throw new Error('不是头像文件');
    pack.meta ??= { skin: [0, 0, 0], notes: [] };
    openRecord({ id: newId(), name: pack.name || f.name.replace(/\.json$/, ''), created: pack.created || new Date().toISOString(), pack });
    isSaved.value = false;
  } catch (err) {
    alert('导入失败：' + ((err as Error).message || err));
  }
  input.value = '';
}

const big = ref<InstanceType<typeof BotAvatar> | null>(null);
</script>

<template>
  <header class="head">
    <h1>做一个会看鼠标的 bot 头像</h1>
    <p>任何角色图都可以：让 AI 按提示词画两张图，放进来，几秒钟就能拆好图层、算好头型，效果和 Rin 一样。图片只在你的浏览器里处理，不会上传。</p>
  </header>

  <main class="maker">
    <section class="steps">
      <article class="card">
        <h2><span class="num">1</span>让 AI 画两张图</h2>
        <p>把<b>你的角色图片</b>和下面这段提示词一起发给能画图、改图的 AI（推荐 Gemini，它改图时最能保持对齐；ChatGPT 等也可以）。</p>
        <div class="prompt">
          <button type="button" @click="copyPrompt('front')">复制提示词 ①</button><span class="copied" aria-live="polite">{{ copied.front }}</span>
          <details><summary>看看提示词写了什么</summary><pre>{{ prompts.front }}</pre></details>
        </div>
        <p>画好之后，<b>在同一个对话里</b>接着发这一段，让它去掉刘海：</p>
        <div class="prompt">
          <button type="button" @click="copyPrompt('noFrontHair')">复制提示词 ②</button><span class="copied" aria-live="polite">{{ copied.noFrontHair }}</span>
          <details><summary>看看提示词写了什么</summary><pre>{{ prompts.noFrontHair }}</pre></details>
        </div>
        <ul class="tips">
          <li>第一张要是正脸、纯色背景、平涂风格，脸是 bot 风格：眼睛是两个实心椭圆，没有嘴。眼睛画得太细（有眼白、高光、睫毛）或者有嘴，就让它重画。</li>
          <li>第二张<b>只能</b>少了刘海，位置、大小、颜色都要和第一张一样（略有偏移会自动对齐）。刘海要去干净：额头上不能留半透明的发丝，脸的两边和腮红也不能被头发压着。</li>
          <li>提示词是英文的，对画图模型更稳；直接复制发过去就行。</li>
        </ul>
      </article>

      <article class="card">
        <h2><span class="num">2</span>把两张图放进来</h2>
        <div class="drops">
          <DropZone data-slot="front" :file="files.front" tag="① 正脸" title="① 正脸（有刘海）" :picking="picking" @file="setFile('front', $event)" @color="pickedSkin" />
          <DropZone data-slot="nofront" :file="files.nofront" tag="② 去掉前发" title="② 去掉刘海的那张" @file="setFile('nofront', $event)" />
        </div>
        <div class="actions">
          <button type="button" class="primary" id="build" :disabled="!canBuild || building" @click="build()">生成头像</button>
          <span id="status" :class="{ error: statusError }" role="status">{{ status }}</span>
        </div>
        <ul v-if="notes.length" id="notes"><li v-for="n in notes" :key="n">{{ n }}</li></ul>
      </article>

      <article v-if="current" id="tune" class="card">
        <h2><span class="num">3</span>微调</h2>
        <div class="tweaks">
          <template v-for="t in visibleTweaks" :key="t.key">
            <label :for="'tw-' + t.key">{{ t.label }}</label>
            <input :id="'tw-' + t.key" v-model.number="tweaks[t.key]" type="range" :min="t.min" :max="t.max" :step="t.step" />
            <output>{{ t.fmt(tweaks[t.key]) }}</output>
          </template>
        </div>
        <div v-if="canTint" class="skinrow eyerow">
          <label for="eyeColor">眼睛颜色</label>
          <input id="eyeColor" type="color" :value="toHex(eyeShown)" @input="setEyeColor" />
          <span class="grow">{{ eyeTint ? '手动选的颜色' : '跟随角色的瞳色（自动识别）' }}</span>
          <button v-if="eyeTint" type="button" class="link" id="autoEye" @click="eyeTint = null">改回自动</button>
        </div>
        <div class="skinrow">
          <span class="swatch" id="skinSwatch" title="识别到的肤色" :style="{ background: skinCss }"></span>
          <span id="skinText" class="grow">{{ current.skin ? '肤色（手动选的）' : '肤色（自动识别）' }}</span>
          <button type="button" id="pickSkin" @click="picking = !picking">{{ picking ? '点一下图①里的脸…' : '在图①上点选肤色' }}</button>
          <button v-if="current.skin" type="button" class="link" id="autoSkin" @click="autoSkin">改回自动</button>
        </div>
        <p class="hint">头发和脸分错了（比如脸上缺一块、头发被当成脸）时，点选一下真正的肤色再试。</p>
      </article>

      <article v-if="current" id="saveCard" class="card">
        <h2><span class="num">4</span>保存</h2>
        <div class="actions">
          <input id="name" v-model="name" type="text" placeholder="给它起个名字" maxlength="40" />
          <button type="button" class="primary" id="save" @click="save">保存到演示页</button>
          <button type="button" id="download" @click="download">下载 .json</button>
          <span id="saveStatus" class="hint" role="status">{{ saveStatus }}</span>
        </div>
        <details class="embed">
          <summary>放到自己的网页里</summary>
          <p class="hint">下载 .json，和 <code>bot-avatar.js</code> 一起放到网站上（需要通过 http/https 打开）：</p>
          <pre id="embedCode">{{ embedCode }}</pre>
        </details>
      </article>

      <article class="card">
        <h2>已保存的头像</h2>
        <ul class="saved" id="savedList">
          <li v-if="!saved.length" class="empty">还没有。做好一个点“保存”就会出现在这里，也会出现在演示页的列表里。</li>
          <li v-for="rec in saved" :key="rec.id" data-bot-zone>
            <BotAvatar :pack="rec.pack" />
            <span class="nm">{{ rec.name }}<small>{{ new Date(rec.created).toLocaleDateString() }}</small></span>
            <button type="button" @click="openRecord(rec)">编辑</button>
            <button type="button" class="danger" @click="remove(rec)">删除</button>
          </li>
        </ul>
        <label class="btn">导入 .json<input id="importJson" type="file" accept=".json,application/json" hidden @change="importJson" /></label>
      </article>
    </section>

    <aside class="preview" aria-label="预览">
      <div class="stage-card">
        <BotAvatar v-if="draft" id="big" ref="big" :pack="draft" track="page" />
        <BotAvatar v-else id="big" ref="big" v-bind="rinProps" track="page" />
        <div class="acts" role="group" aria-label="动作">
          <button v-for="[a, label] in actions" :key="a" type="button" @click="big?.play(a)">{{ label }}</button>
        </div>
        <p id="stageText">
          <template v-if="!current">示例：Rin · 移动鼠标看看</template>
          <template v-else>{{ current.name || '你的头像' }}<span v-if="!isSaved" class="badge">未保存</span></template>
        </p>
      </div>
      <div class="row" data-bot-zone>
        <BotAvatar v-if="draft" id="small" :pack="draft" />
        <BotAvatar v-else id="small" v-bind="rinProps" />
        <div class="meta">
          <span class="name" id="rowName">{{ displayName }}</span>
          <span class="sub">悬停这一行时它会看向鼠标</span>
        </div>
      </div>
      <div v-if="layers.length" class="layers" id="layers">
        <figure v-for="l in layers" :key="l.label"><img :src="l.src" :alt="l.label" /><figcaption>{{ l.label }}</figcaption></figure>
      </div>
    </aside>
  </main>
</template>

<style scoped>
.head { max-width: 1120px; margin: 0 auto; padding: 14px 24px 0; }
.head h1 { margin: 0 0 4px; font-size: 22px; letter-spacing: 0.01em; }
.head p { margin: 0; color: var(--muted); font-size: 14px; }

.maker {
  max-width: 1120px; margin: 0 auto; padding: 20px 24px 64px; display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 380px); gap: 28px; align-items: start;
}
.steps { display: grid; gap: 16px; min-width: 0; }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px 22px; min-width: 0; }
.card h2 { margin: 0 0 10px; font-size: 17px; display: flex; align-items: center; gap: 10px; }
.num {
  width: 24px; height: 24px; border-radius: 50%; background: var(--text); color: #000; font-size: 13px;
  display: grid; place-items: center; flex: none;
}
.card p { margin: 8px 0; color: #cfcfcf; }
.card .hint, .tips { color: var(--muted); font-size: 13px; }
.tips { margin: 10px 0 0; padding-left: 18px; }
.tips li { margin: 2px 0; }
.prompt { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 10px 0 14px; }
.prompt details { flex: 1 1 100%; }
.prompt summary { color: var(--muted); font-size: 13px; cursor: pointer; width: max-content; }
.prompt pre, .embed pre {
  margin: 8px 0 0; padding: 12px 14px; background: #050505; border: 1px solid var(--line); border-radius: 12px;
  white-space: pre-wrap; font: 12.5px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; color: #bdbdbd;
}
.prompt pre { max-height: 260px; overflow: auto; }
.copied { color: var(--accent); font-size: 13px; }

.drops { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 12px 0 14px; }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
#status { color: var(--muted); font-size: 14px; }
#status.error { color: var(--danger); }
#notes { margin: 10px 0 0; padding-left: 18px; color: var(--accent); font-size: 13px; }

.tweaks { display: grid; grid-template-columns: max-content minmax(0, 1fr) 52px; gap: 10px 14px; align-items: center; }
.tweaks label { color: #cfcfcf; font-size: 14px; }
.tweaks output { color: var(--muted); font-size: 13px; text-align: right; font-variant-numeric: tabular-nums; }
.skinrow { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--line); }
.swatch { width: 22px; height: 22px; border-radius: 50%; border: 1px solid var(--line-strong); flex: none; }
.eyerow { margin-top: 14px; }
.eyerow label { color: #cfcfcf; font-size: 14px; }
.eyerow input[type="color"] { width: 34px; height: 26px; padding: 0; border: 1px solid var(--line-strong); border-radius: 8px; background: none; cursor: pointer; }
.skinrow .grow { flex: 1; color: var(--muted); font-size: 13px; min-width: 160px; }
.embed summary { color: var(--muted); font-size: 13px; cursor: pointer; margin-top: 12px; width: max-content; }

.saved { list-style: none; margin: 6px 0 12px; padding: 0; display: grid; gap: 4px; }
.saved li { display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: 14px; }
.saved li:hover { background: #121212; }
.saved bot-avatar { width: 40px; }
.saved .nm { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.saved .nm small { color: var(--muted); margin-left: 8px; }
.saved button { padding: 4px 12px; font-size: 13px; }
.saved .empty { color: var(--faint); font-size: 13px; }

.preview { position: sticky; top: 20px; display: grid; gap: 16px; min-width: 0; }
.stage-card { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 26px 20px 18px; display: grid; justify-items: center; gap: 14px; }
.stage-card bot-avatar { width: min(220px, 56vw); }
.stage-card p { margin: 0; color: var(--muted); font-size: 13px; text-align: center; }
.acts { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.acts button { padding: 4px 12px; font-size: 13px; }
.badge { font-size: 12px; color: #000; background: var(--accent); border-radius: 999px; padding: 1px 8px; margin-left: 6px; }
.row {
  display: flex; align-items: center; gap: 14px; padding: 12px 14px 12px 12px; border-radius: 18px;
  border: 1px solid var(--line); background: var(--card); transition: background-color 120ms ease;
}
.row:hover { background: #141414; }
.row bot-avatar { width: 50px; }
.row .meta { min-width: 0; display: grid; gap: 2px; }
.row .name { font-weight: 650; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.row .sub { color: var(--muted); font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.layers { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.layers figure { margin: 0; display: grid; gap: 4px; justify-items: center; }
.layers img {
  width: 100%; aspect-ratio: 1; border-radius: 10px; border: 1px solid var(--line);
  background: repeating-conic-gradient(#1c1c1c 0 25%, #111 0 50%) 0 0 / 12px 12px;
}
.layers figcaption { color: var(--muted); font-size: 12px; }

@media (max-width: 860px) {
  .maker { grid-template-columns: minmax(0, 1fr); padding: 16px 16px 48px; }
  .head { padding: 12px 16px 0; }
  .preview { position: static; order: -1; }
}
@media (max-width: 420px) {
  .card { padding: 16px; }
  .drops { gap: 8px; }
  .tweaks { grid-template-columns: max-content minmax(0, 1fr); }
  .tweaks output { display: none; }
}
</style>
