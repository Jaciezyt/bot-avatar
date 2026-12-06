# bot-avatar

仿 3D 的 Bot 头像跟随鼠标效果（复刻自对话列表里 Grok / X Bot 头像的转头动画）。自带 Rin 的头像，也可以用**任何角色**做一个（见下面的「用自己的角色做一个」）。

## 仓库结构（pnpm workspace）

| 目录 | 包名 | 内容 |
| --- | --- | --- |
| `packages/core` | `bot-avatar` | `<bot-avatar>` 自定义元素（渲染器），`bot-avatar/rin` 是内置 Rin 的贴图 |
| `packages/vue` | `bot-avatar-vue` | Vue 3 封装 |
| `packages/react` | `bot-avatar-react` | React 封装 |
| `packages/maker` | `bot-avatar-maker` | 拆层（两张图 → 头像包）、提示词、保存头像的存储 |
| `apps/playground` | — | Vite + Vue 3 + TS：演示页 + 做头像的页面（取代原来的 `index.html` / `maker.html`） |

```sh
pnpm install
pnpm dev        # 打开 playground（http://127.0.0.1:5173）
pnpm build      # 构建到 apps/playground/dist（静态站，hash 路由，可放在任意子路径）
pnpm typecheck
```

playground 用的是 ES module，需要通过 http 打开（`pnpm dev` 或 `vite preview`），不能直接双击 `file://`。`tools/` 里的检查页仍是普通 script，可以直接用 `file://`。

## 用自己的角色做一个（playground 的「做一个」页）

1. 运行 `pnpm dev`，打开「做一个」页，复制**提示词 ①**，和角色图片一起发给能画图 / 改图的 AI（推荐 Gemini）。它会画一张 Q 版正脸：纯色背景、平涂、没有描边，脸是和 Rin 一样的 bot 风格（眼睛是两个实心椭圆，颜色取角色的瞳色，没有眼白和高光；没有嘴和鼻子；腮红可有可无）。
2. 在**同一个对话里**接着发**提示词 ②**：让它只去掉刘海，其它保持逐像素不变。
3. 把两张图拖进页面（也可以点选或粘贴）。拆层、算头型大约 2–3 秒，全在浏览器里完成，图片不会上传。
4. 用滑块微调：立体感、刘海层次、转头幅度、头大小、脸宽、眼睛大小、眼睛亮度、眼睛移动、龙须粗细 / 长度 / 甩动。脸和头发分错了就在图①上点一下真正的肤色重新拆。
5. **保存到演示页**：存在这个浏览器里（IndexedDB），「演示」页的列表里会多出这一行，点它可以换到左边的大头像。也可以**下载 .json**，放到别的网站上用：

```html
<script src="bot-avatar.js"></script>
<bot-avatar pack="my-avatar.json" track="page" style="width: 200px"></bot-avatar>
```

（`pack="…"` 要 fetch 文件，需要用 http/https 打开页面；在 `file://` 下可以用 `BotAvatar.define('mine', pack)` 后写 `rig="mine"`。）

**头像包（pack）格式**：`{ format: 'bot-avatar-pack', version: 1, name, created, rig, layers: { back, face, hair, eyes, flat }, meta }`。`layers` 都是 WebP data URL（后发 / 脸 / 前发 / 眼睛 / 原图），`rig` 是自动拟合出来的参数，含义同下面的「调参」；`meta` 记录识别到的肤色、头发暗部色、对齐结果、眼睛的大小和颜色（`eyes`），以及提示。

拆层是怎么做的（`packages/maker/src/avatar-maker.js`）：

- 两张图先抠掉纯色背景（也接受透明 PNG），第二张自动对齐到第一张（缩放 + 平移）。
- **肤色**取"去掉刘海后露出来的区域"里最多的颜色；容差按画面里其它颜色离肤色多近自动收紧。
- **脸** = 露出区域投票选出的那块肤色区域（补洞）；**耳朵** = 紧挨着脸、形状紧凑、颜色干净的小块肤色；**眼睛** = 脸里一对左右对称的非肤色块。
- **前发** = 第一张里像头发、而第二张里变成皮肤（或变了样）的像素，再往周围头发里多长一圈，滑动时不会露边；耳朵外侧那条头发留在后发层。
- **后发** = 前发以外直接用第一张（保证静止时和原图一致），前发下面用第二张；脸的位置上面涂头发暗部色、往下巴渐变成阴影里的肤色（抬头时看到的是下巴底下，不是头发）。
- **眼睛**单独成一层（sprite 模式），脸层里把眼睛用周围的肤色补掉。AI 画的眼睛常常比要求的小：比 Rin 的比例（眼睛 √(宽×高) ≈ 脸宽的 0.19）小 5% 以上就自动放大到这个比例（最多 1.4 倍，绕各自中心放大，渲染时做，不改贴图），滑块「眼睛大小」可以再调。眼睛颜色太浅、和皮肤对比不够（亮度 L* 高于 min(52, 肤色 L* − 35)）时会自动压暗到这个值，滑块「眼睛亮度」可以再调；不会自动提亮。
- **头大小**：整张图按较长的一边缩放到框的 84%，头发蓬松、很宽的角色脸就会显得小（抚子比 Rin 小约 8%）。所以按脸宽（脸颊处的宽度 ÷ 0.94）把整张图放大到和 Rin 一样（脸宽 ≈ 框宽的 0.523，`rig.zoom`），差不到 4% 不动，范围 0.8–1.19。滑块「头大小」可以再调。
- **脸宽**：不自动设，默认 100%。滑块「脸宽」把脸横向拉宽（`rig.faceWidth`），脸更圆、更 Q，两边的头发跟着往外移但不变粗，眼睛保持原来的形状。示例里的抚子设的是 115%。
- **头型**：从脸中心往外做鲁棒的椭圆拟合得到头骨；脸板、脸颊、发髻 / 双马尾等凸起，龙须的范围和眼睛的移动范围都按脸和眼睛的位置算。

做得好不好主要看那两张图：第二张如果连别的地方也改了（换了眼睛、头发轮廓变了），转头时就会露出来；不满意就让 AI 重画第二张。

提示词每一条为什么这么写、AI 生成图的常见毛病、拿到图后怎么检查，以及一路踩过的坑，见 [`docs/pitfalls.md`](docs/pitfalls.md)。

## 在 Vue / React 里用

还没发布到 registry，先从本地目录装（推到 GitHub 后也可以 `pnpm add github:<用户名>/bot-avatar`）：

```sh
pnpm add ~/Code/Jaciezyt/bot-avatar/packages/core ~/Code/Jaciezyt/bot-avatar/packages/vue   # 或 .../react
```

**Vue 3**

```vue
<script setup>
import { BotAvatar } from 'bot-avatar-vue'
import mika from './mika.json' // playground 下载的头像包
</script>

<template>
  <BotAvatar :pack="mika" track="page" style="width: 200px" @load="onReady" />

  <!-- 列表里：悬停这一行时它看向鼠标 -->
  <a class="row" data-bot-zone>
    <BotAvatar pack="/avatars/mika.json" style="width: 48px" /> Mika
  </a>
</template>
```

想全局用就 `app.use(BotAvatarPlugin)`（`import { BotAvatarPlugin } from 'bot-avatar-vue'`）。

**React 18 / 19**

```jsx
import { BotAvatar } from 'bot-avatar-react'
import mika from './mika.json'

<BotAvatar pack={mika} track="page" style={{ width: 200 }} onLoad={onReady} />

<a className="row" data-bot-zone>
  <BotAvatar pack="/avatars/mika.json" style={{ width: 48 }} /> Mika
</a>
```

| 属性 | 说明 |
| --- | --- |
| `pack` | 头像包：import 进来的对象，或 `.json` 的 URL（只请求一次，多个头像共用） |
| `track` | `hover`（默认）：只在最近的 `[data-bot-zone]` 祖先里跟随鼠标；`page`：整页跟随 |
| `pose` | `[yaw, pitch]`（度）固定视线，不跟鼠标 |
| `expression` | 保持的表情：`neutral`（默认）/ `happy` / `angry`，见下面「表情和动作」 |
| `blink` | `off`：不自动眨眼 |
| `rig` | 用 `defineAvatar(id, pack)` 注册过的 id（多处共用同一个头像时） |
| `src` / `hair` / `back` / `eyes` / `fallback` | 不用头像包、直接给各层图片 |
| `load` 事件 | 贴图加载完、画出来了（Vue `@load`，React `onLoad`） |
| ref | React：就是 `<bot-avatar>` 元素（`ref.current.play('nod')`）；Vue：`ref.value.el`，以及 `ref.value.play('nod')` |

- 大小用 CSS 的 `width` 控制（默认 48px，正方形）。画布比元素大一圈，转头时超出框的头发不会被裁掉。
- 换一个 `pack` 对象会原地更新、保持当前朝向（可以做实时编辑）；组件卸载时自动释放显存。
- **SSR（Nuxt / Next.js）**可以直接用：服务端只输出一个空的 `<bot-avatar>` 标签，到浏览器里才开始画。React 版带了 `'use client'`。
- 头像包里的图片是 data URL，一个三四百 KB。`import` 进来会打进 JS 包里；头像多的话放到 `public/` 用 URL 加载更好。
- 自带 TypeScript 类型（`AvatarPack`、`BotAvatarElement` 等）。
- 不用框架：`import 'bot-avatar'`（或 `<script src="packages/core/src/bot-avatar.js">`），然后直接写 `<bot-avatar pack="...">`。在 Vue 模板里直接写原生标签的话，要在 `vite.config` 里加 `isCustomElement: (tag) => tag === 'bot-avatar'`；用上面的 `<BotAvatar>` 组件就不需要。

## 行为

- **不跟随时**：微微看向右上（`idle`，仿录屏里的静止姿势）。
- **悬停某一行**：那一行的头像看向鼠标；鼠标在头像正中时正视你，越远看得越偏（平滑饱和）。
- **移开**：弹簧回到 idle。
- 左侧大头像是 `track="page"`：整页跟随。
- **待机眨眼**：每隔 2–6 秒眨一次（偶尔连眨两下），只在头像在屏幕上时。设了 `pose`、`blink="off"` 或系统开了「减少动态效果」时不眨。
- 大头像下面的按钮可以试动作和表情。

## 表情和动作

```js
const el = document.querySelector('bot-avatar')
el.play('happy')            // 动作：blink 眨眼 · nod 点头 · shake 摇头 · happy 开心 · angry 生气
await el.play('nod')        // 返回 Promise，动作结束（或被下一个动作替换）时 resolve
el.expression = 'angry'     // 保持表情：neutral · happy · angry（也可以写成属性 expression="happy"）
```

| 动作 | 样子 | 时长 |
| --- | --- | --- |
| `blink` | 眼睛上下压扁成一条线再睁开 | 0.26 s |
| `nod` | 点两下头 | 0.8 s |
| `shake` | 左右摇头，幅度逐渐变小 | 0.85 s |
| `happy` | 眨眼的同时眼睛变成 ^ ^，跳两下（起跳前压扁、落地再压扁），左右歪头，然后恢复 | 1.6 s |
| `angry` | 上眼皮从内眼角斜着压下来，低头，快速抖几下，鼓一下气，然后恢复 | 1.8 s |

- 动作叠加在跟随鼠标上：做动作时头照样看着鼠标的方向。头可以比平时的转头范围多转 6°，动作结束后回到范围内。
- 新动作会替换正在播的动作（旧动作的头部运动和眼睛形状在 0.2 秒内淡出，不会跳）；眨眼不会打断别的动作，眼睛已经闭着（^ ^）时不眨。
- **换表情**时：如果眼睛形状要变（开心 ↔ 别的），就先闭眼、闭着的时候换形状、再睁开，切换被眨眼盖住；平静 ↔ 生气直接过渡。
- **眼睛形状是着色器现画的**：闭眼的线、^ 形弧线、生气的斜切，都由眼睛层算出来（加载时量一下每只眼睛的位置、大小和颜色），所以 Rin 和所有头像包不用重新生成图片就有表情，「眼睛大小」「眼睛亮度」也一样生效。
- 系统开了「减少动态效果」时，动作只改眼睛，头不动。
- 不播动作时，画面和以前逐像素一致。

**自定义动作**：一个动作就是几条关键帧曲线。

```js
BotAvatar.clips.wave = {
  tracks: {
    roll: [[0, 0], [0.2, 10, 'out'], [0.5, -8], [0.8, 0]],   // [时间 s, 值, 缓动]
    lid:  [[0, 'base'], [0.1, 0.6], [0.7, 0.6], [0.8, 'base']],
  },
}
el.play('wave')
BotAvatar.expressions.sleepy = { lid: 0.35, bend: 0, cut: 0 }  // 自定义表情
```

- 通道：眼睛（绝对值）`lid` 睁眼程度（1 睁开 → 0 闭上）、`bend` 闭眼线弯成 ^（0 → 1）、`cut` 生气的斜切（0 → 1）；头部（叠加在跟随上）`yaw` / `pitch` / `roll`（度，`roll` 正值是逆时针歪头）、`x` / `y` 平移（1 = 头像宽度，`y` 向上）、`sy` 压扁（−0.05 = 矮 5%，同时变宽保持体积）。
- 值可以写 `'base'`（这个动作下面的值，比如当前表情）或 `'from'`（动作开始时的值）。每条曲线最后要回到开始的值（0 / `'base'`），否则动作结束时会跳一下。
- 缓动：`linear` / `in` / `out` / `inOut`（默认）/ `outBack`（回弹），或者 `[x1, y1, x2, y2]` 三次贝塞尔。
- `layer: 'blink'` 的动作叠在别的动作上播（像眨眼），其它的互相替换。

思路参考了 [Grok Bot 头像引擎的拆解](https://grokbot.yin.wiki/)：能预知的动作用关键帧曲线，跟随鼠标这种不可预知的才用弹簧；换表情穿过一次眨眼。代码和数据都是自己写的。

## 原理（2.5D）

素材是一张**正脸**（由原图经 agy / Gemini 生成），从后往前拆成几层：

| 层 | 文件 | 说明 |
| --- | --- | --- |
| 后发 | `assets/rin_front_back.png` | 整个头的轮廓：后发、发髻、头顶；脸的位置涂成头发暗部色，只在层错开时露出边缘 |
| 脸 | `assets/rin_front_face.png` | 皮肤、耳朵、腮红（刘海下面也补全成皮肤；眼睛的位置补成了肤色） |
| 前发 | `assets/rin_front_hair.png` | 刘海 + 挂在脸前的发束 |
| 眼睛 | `assets/rin_front_eyes.png` | 只有眼睛（颜色 + 覆盖度做 alpha），和 maker 做的头像包一样是单独一层（sprite），所以「脸宽」「眼睛大小 / 亮度 / 颜色」对 Rin 也有效 |

- **网格**：所有层贴在同一张带深度的网格上（椭球当头骨 + 发髻、脸板、脸颊凸起），WebGL 里做 3D 旋转，只转 ±18°（再大脸会变形）。
- **后脑勺**：原画只有头的正面，转头时远离你的那一侧轮廓会被压扁。所以后发层还会再画一遍在"后半个头骨"上（一个沿头部椭圆布网格的半椭球壳，越往下巴越浅，抬头时不会在下巴下面长出头发）。转头时它从远侧翻出来，让轮廓保持圆形；正对时它完全被挡住，不影响原画。
- **龙须（两侧发束）自然下垂**：前发层两侧、太阳穴以下的部分不再贴着脸颊的曲面走，而是每一列从正上方的"发根"垂直挂下来，原图里往下巴内卷的发梢也被拉直——发根跟着头转，下面始终竖直向下。转头时发束还会稍微滞后、甩一下再回正（一个比头更慢的弹簧）。
- **视差**：前发往前浮 `hairDepth`、后发往后沉 `backDepth`。转头时刘海在额头上滑、后发和发髻反向错开，头就有了"厚度"，不再像一张纸。偏移量在头的轮廓处衰减到 0——轮廓上前后其实是同一缕头发，否则转头时外轮廓会出现重影。
- **明暗**：按网格法线算转头带来的光照**变化量**（`shade`），转走的那半边脸会变暗，像一个球在转；正对时完全是原画颜色。
- **透视**：轻微透视（`camera`）让近大远小，近的那侧脸更饱满。静止姿势做了预补偿，正脸时和原画逐像素一致。
- **眼睛**：单独一层，脸层里原来眼睛的位置已经补成肤色，shader 把眼睛画到偏移的位置（只在有脸的地方）。头转不到的视线由眼睛补上，但移动范围要小：眼睛移到太靠边，往外转的那一侧会钻到侧发下面。眼睛弹簧更快，先看过去，头随后跟上。
- **表情**：眨眼是把眼睛绕自己的中心纵向压扁，快闭上时换成一条圆头的线（带反向 LOD 偏移采样，压扁时不会糊）；开心是把这条线弯成圆弧；生气是用一条斜线把眼睛内上角切掉。都在片元着色器里算，抗锯齿宽度按屏幕像素算。歪头、跳、压扁在顶点着色器最后做；歪头时龙须反向转回去，保持竖直下垂。

所有头像共用一个离屏 WebGL 上下文，只有在动时才渲染。没有 WebGL 时显示 `fallback` 平面图。

## 用法

```html
<a class="row" data-bot-zone>            <!-- 悬停范围 -->
  <bot-avatar rig="rin"
              back="assets/rin_front_back.png"
              src="assets/rin_front_face.png"
              hair="assets/rin_front_hair.png"
              eyes="assets/rin_front_eyes.png"
              fallback="assets/rin_front.png"></bot-avatar>
</a>
<script src="packages/core/src/bot-avatar.js"></script>
```

- `back`、`hair`、`eyes` 都是可选的；只给 `src="assets/rin_front_head.png"`（后发 + 脸合在一张）也能用，只是没有后发视差
- `pack="my-avatar.json"`：用 playground 做出来的头像包（rig + 各层都在里面），或者先 `BotAvatar.define(id, pack)` 再写 `rig="id"`；重新 define 同一个 id 会实时更新已经显示的头像
- `track="hover"`（默认）只在最近的 `[data-bot-zone]` 祖先内跟随；`track="page"` 整页跟随
- `pose="yaw pitch"` 固定视线方向（调试用；这时不自动眨眼）
- `expression="happy"` 保持表情，`blink="off"` 关掉待机眨眼；`el.play('nod')` 播动作（见上面「表情和动作」）
- 图片需同源或带 CORS；`file://` 下请用 data URL（见 `packages/core/src/rin-front-texture.js`）

## 调参（`packages/core/src/bot-avatar.js` 顶部的 `rigs.rin`）

| 参数 | 作用 |
| --- | --- |
| `head` | 头骨椭球（纹理 UV 坐标）；`depth` 越大转头越"立体" |
| `bumps` | 额外凸起：发髻、**脸板**（让脸和下巴整体朝前，转头时下颌线跟着转，而不是贴在头骨边缘不动）、脸颊。`power` 0.5 = 圆球，1 = 平缓的穹顶 |
| `outlineFill` | 转头后把缩进去的轮廓拉回原宽度的比例。正脸版设 0（小角度用不着，开了会把脸拉宽、拉方） |
| `hairDepth` | 前发层离头多远；越大刘海滑动越明显，太大会露出接缝 |
| `backDepth` | 后发层往后沉多少（负数）；越大发髻和后发反向错开越明显 |
| `locks` | 龙须：`x` 中间这段 UV 横向范围之外算两侧发束；`root`→`full`（纹理 v）之间从"贴头"过渡到"完全下垂"；`swing` 甩动幅度，`maxSwing` 最大甩动角（弧度）；`straighten` [起点 v, 终点 v, 最大外推量]：生成的正脸图里发束下端往下巴内卷，把这段往外推直（0.055；再大发梢会外翘）；`width` [比例, 起点 v, 终点 v]：刘海以下把发束往中心线 `center`（离中间的 UV 距离）收窄（0.72）；`length`：下垂部分拉长（1.12）；`rootBlur`：发束各列下垂时所在深度的横向平滑（0.06；太小转头时发束会被挤成一条细线，太大发束外缘前移，转头时耳朵旁会露出空洞）。手感在 `LOCK_SPRING`。耳朵外侧那条头发在预处理时留在后发层（不跟着龙须收窄，否则会划过耳朵） |
| `backShell` | 后脑勺：`depth` 后半个头有多深（≈ `head.rx` 时转头轮廓基本不缩）；`taper` 从哪到哪（纹理 v）逐渐变浅到下巴。壳上不贴原画，而是把后发层轮廓处的颜色往外延伸：加载时沿每个方向量出轮廓、取轮廓内侧几个像素的颜色和那里的深度，着色器沿视线找到每个像素在轮廓上对应的方向（低头抬头时壳和正面会上下错开，不能直接用壳顶点自己的方向），这样壳接着正面的头发往后延伸，不会出现镜像的发丝；往后走时，轮廓上的细节在 `fade`（默认 0.2，超出头部椭圆多远，以椭圆半径计）内融进周围 ±20° 的头发颜色，并按 `flow`（默认 1.5）往下斜，像头发往后、往下垂，而不是一条水平的色块横穿后脑勺；`uv` 只在读不到图层像素时用（往内取样的比例） |
| `shade` / `light` | 转头明暗的强度 / 光源方向。只叠加相对原姿势的变化，变亮部分再打 3 折，避免抬头时发白 |
| `camera` | 透视相机距离，越小透视越强（默认 4，现在 3.2） |
| `zoom` | 整张图绕框中心放大的倍数（默认 1）。画布跟着变大，放大后超出框的头发转头时也不会被裁掉；视线跟随、平面兜底图都按放大后的位置算 |
| `faceWidth` | 脸宽（默认 1）：整张图绕头部中心横向拉伸，离中心 0.6 × `head.rx` 以内拉满，到 1.1 × `head.rx` 渐变回不拉，所以脸变宽、两边的头发整体往外移而不变粗。头骨、龙须、后脑勺壳跟着一起变宽；sprite 眼睛反向压回去，形状不变（mask 模式的眼睛会跟着变宽，现在只有 `rin-side` 还是 mask 模式）。没有 WebGL 时的平面图不拉伸 |
| `rest` / `idle` | 原画朝向（正脸 0,0）/ 不跟随时看的方向 |
| `headYaw` / `headPitch` | 头能转的角度。往下看收得更紧，否则刘海会盖住眼睛 |
| `gazeYaw` / `gazePitch` | 视线能指向的角度（头 + 眼睛） |
| `eyes.*` | 眼睛颜色、每度位移、移动范围（UV）；sprite 模式还有 `at`（左眼 u、右眼 u、眼睛 v）、`scale`（绕各自中心放大的倍数）和 `light`（眼睛颜色亮度倍数，> 1 变浅） |
| `reach` | 鼠标多远（以头像宽度计）算"看过去" |

弹簧手感在 `HEAD_SPRING` / `EYE_SPRING`（`stiffness` / `damping`，damping < 1 会有一点回弹）。

## 重新生成素材

1. 用 `tools/agy-prompts/1-front-view.md` 让 agy 的 `image-generator` 出几张正脸（参考图是原图垫绿底），挑一张。
2. 用 `tools/agy-prompts/2-remove-bangs.md` 让它在那张图上**只去掉刘海**（必须和原图逐像素对齐）。
3. `tools/prep_front_layers.py <正脸.jpg> <去刘海.jpg> <项目目录>` 拆层、抠绿、生成 `packages/core/src/rin-front-texture.js`，并打印眼睛位置等参数（需要 Pillow、NumPy、SciPy）。
4. 换了图的话按打印出来的数值更新 `rigs.rin`。

这次用到的两张生成图在 `assets/generated/`。

`rigs['rin-side']` + `packages/core/src/rin-texture.js` 是最早基于原 ¾ 侧脸图的版本，留作对比；它只能往一侧转，效果不如正脸版。

## 检查工具（`tools/`）

都用 macOS 上的 Google Chrome 无头模式渲染；`.mjs` 需要 Node ≥ 22（内置 WebSocket）。

- `poses.html?y=-18,0,18&p=-12,0,8&s=300`：一次摆出多个固定姿势（`y` 左右、`p` 上下、`s` 尺寸），还能用 URL 临时改参数（`lw` / `ll` / `blur` / `straight` / `nolocks` / `noshell` 等，见文件里的脚本）。截图：
  `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --use-angle=metal --allow-file-access-from-files --virtual-time-budget=3000 --window-size=2000,460 --screenshot=out.png "file://$PWD/tools/poses.html?y=-18,-14,0,14,18&p=0&s=300"`
- `node tools/drive.mjs <输出目录> "http://127.0.0.1:5173/#/"`：模拟鼠标在列表和大头像上移动，逐步截图，并打印页面报错。
- `node tools/film.mjs <输出目录> "http://127.0.0.1:5173/#/"`：快速从左甩到右的连拍，附带每帧的头部 / 龙须角度（看甩动和回弹）。
- `tools/streak_scan.py <截图...>`：找远离实体像素的淡色细线（龙须被挤扁时会出现）。噪声不小，只适合粗筛，确认还是要放大看图。
- `tools/maker-test.html?f=正脸.png&a=去刘海.png&y=-18,0,18&p=-12,0,8&s=220`：用两张图跑一遍拆层，摆出姿势网格 + 各层贴图（加 `&debug=1` 还会显示中间的遮罩）。需要 http（图片要同源），例如在上一级目录 `python3 -m http.server`。
- `node tools/maker-run.mjs "<maker-test.html 的 URL>" out.png [pack.json]`：无头跑上面这页，截图并打印识别结果和 rig。
