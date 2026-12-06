<script setup lang="ts">
import { ref, computed } from 'vue';
import { BotAvatar, type AvatarAction, type AvatarExpression } from 'bot-avatar-vue';
import type { AvatarPack } from 'bot-avatar';
import { rinProps } from '../lib/rin';
import { saved, ago } from '../lib/saved';
// The example pack (made with the maker): fetched by URL, not bundled into the page's JS.
import nadeshiko from '../../../../avatars/nadeshiko.json?url';

const hero = ref<InstanceType<typeof BotAvatar> | null>(null);
const heroPack = ref<AvatarPack | string | null>(null); // null = Rin; a string is a pack URL
const heroKey = ref(0);
const expression = ref<AvatarExpression>('neutral');

const actions: [AvatarAction, string][] = [['blink', '眨眼'], ['nod', '点头'], ['shake', '摇头'], ['happy', '开心'], ['angry', '生气']];
const expressions: [AvatarExpression, string][] = [['neutral', '平静'], ['happy', '开心'], ['angry', '生气']];

const heroProps = computed(() => (heroPack.value ? { pack: heroPack.value } : rinProps));

function show(pack: AvatarPack | string | null) {
  if (heroPack.value === pack) return;
  heroPack.value = pack;
  heroKey.value++; // a fresh element starts with the right textures
}
</script>

<template>
  <main class="stage">
    <section class="hero" aria-label="大头像预览">
      <BotAvatar :key="heroKey" ref="hero" v-bind="heroProps" track="page" :expression="expression" />
      <div class="controls">
        <div class="acts" role="group" aria-label="动作">
          <button v-for="[a, label] in actions" :key="a" type="button" @click="hero?.play(a)">{{ label }}</button>
        </div>
        <div class="acts" role="group" aria-label="保持表情">
          <span>表情</span>
          <button
            v-for="[e, label] in expressions" :key="e" type="button" :aria-pressed="expression === e"
            @click="expression = e"
          >{{ label }}</button>
        </div>
      </div>
      <p>整页跟随 · 移动鼠标看看；移出窗口会回到原本的朝向</p>
    </section>

    <section class="panel" aria-label="对话列表">
      <div class="search">搜索</div>

      <a class="row" href="#" data-bot-zone @click.prevent="show(null)">
        <BotAvatar v-bind="rinProps" />
        <div class="meta">
          <div class="line">
            <span class="name">Rin Bot</span>
            <svg class="star" viewBox="0 0 24 24" aria-label="已认证"><path fill="currentColor" d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" /></svg>
            <span class="time">2 天</span>
          </div>
          <div class="line">
            <span class="preview">营地已经全部订好了：本栖湖，周六 13:00 入场，装备清单已更新…</span>
            <svg class="pin" viewBox="0 0 24 24" aria-label="已置顶"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7" /></svg>
          </div>
        </div>
      </a>

      <a class="row" href="#" data-bot-zone @click.prevent="show(null)">
        <BotAvatar v-bind="rinProps" />
        <div class="meta">
          <div class="line"><span class="name">Rin · 天气播报</span><span class="time">32 分钟</span></div>
          <div class="line"><span class="preview">晚间简报来了（覆盖今天下午约 14:00 到明早 8:00）：夜间最低 2°C，记得带睡袋…</span></div>
        </div>
      </a>

      <a class="row" href="#" data-bot-zone @click.prevent="show(nadeshiko)">
        <BotAvatar :pack="nadeshiko" />
        <div class="meta">
          <div class="line"><span class="name">抚子</span><span class="time">1 小时</span></div>
          <div class="line"><span class="preview">明天的咖喱锅我来准备！🍛</span></div>
        </div>
      </a>

      <a class="row" href="#" @click.prevent>
        <div class="avatar" style="background: linear-gradient(135deg, #8fd19e, #3f9a6b)">⛺</div>
        <div class="meta">
          <div class="line"><span class="name">野营部</span><span class="time">昨天</span></div>
          <div class="line"><span class="preview">千明：周末要不要一起去看富士山？</span></div>
        </div>
      </a>

      <a v-for="rec in saved" :key="rec.id" class="row" href="#" data-bot-zone @click.prevent="show(rec.pack)">
        <BotAvatar :pack="rec.pack" />
        <div class="meta">
          <div class="line"><span class="name">{{ rec.name }}</span><span class="time">{{ ago(rec.created) }}</span></div>
          <div class="line"><span class="preview">点一下，换到左边的大头像</span></div>
        </div>
      </a>

      <p class="hint">悬停某一行时，那一行的 Bot 头像会转头看向鼠标；移开后回到原本的朝向。</p>
      <p class="hint"><RouterLink class="make" to="/maker">＋ 用自己的角色做一个</RouterLink></p>
    </section>
  </main>
</template>

<style scoped>
.stage {
  min-height: calc(100vh - 40px); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 440px);
  gap: 48px; align-items: center; max-width: 1040px; margin: 0 auto; padding: 24px 24px 48px;
}
.hero { display: grid; justify-items: center; gap: 28px; }
.hero bot-avatar { width: min(260px, 60vw); }
.hero p { margin: 0; color: var(--muted); font-size: 13px; text-align: center; }
.controls { display: grid; gap: 10px; justify-items: center; }
.acts { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px; }
.acts span { color: var(--muted); font-size: 13px; margin-right: 2px; }
.acts button { font-size: 13px; background: #0f0f0f; padding: 4px 13px; }
.acts button:hover { background: #1c1c1c; border-color: #4a4a4a; }
.acts button[aria-pressed="true"] { background: var(--text); color: #000; border-color: var(--text); }

.panel { border-left: 1px solid var(--line); padding: 8px 0 8px 16px; }
.search {
  height: 44px; margin: 0 4px 22px; border-radius: 0 0 22px 22px; background: #0c0c0c;
  display: flex; align-items: center; padding: 0 18px; color: #555; font-size: 14px;
}
.row {
  display: flex; align-items: center; gap: 14px; padding: 12px 14px 12px 12px; border-radius: 18px;
  color: inherit; text-decoration: none; cursor: pointer; transition: background-color 120ms ease;
}
.row:hover, .row:focus-visible { background: #141414; outline: none; }
.row bot-avatar, .row .avatar { width: 50px; }
.avatar {
  flex: none; aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center;
  font-weight: 600; font-size: 19px; color: #fff;
}
.meta { flex: 1; min-width: 0; display: grid; gap: 3px; }
.line { display: flex; align-items: center; gap: 8px; min-width: 0; }
.name { font-weight: 650; font-size: 17px; white-space: nowrap; }
.star { width: 17px; height: 17px; flex: none; color: #ffc93c; }
.time { margin-left: auto; color: var(--muted); font-size: 14px; white-space: nowrap; }
.preview { color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1; min-width: 0; }
.pin { width: 15px; height: 15px; flex: none; color: var(--muted); }
.hint { margin: 18px 14px 0; color: #5d5d5d; font-size: 12.5px; }
.hint a.make { color: var(--text); text-decoration: none; font-size: 14px; }
.hint a.make:hover { text-decoration: underline; }

@media (max-width: 760px) {
  .stage { grid-template-columns: minmax(0, 1fr); gap: 32px; padding: 24px 16px; }
  .panel { border-left: 0; padding-left: 0; }
}
</style>
