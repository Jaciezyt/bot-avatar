// The maker (packages/maker) reports its progress, notes and errors in Chinese. On the
// English site they're translated here; anything not listed is shown as it is.
import { lang } from './index';

const EXACT: Record<string, string> = {
  读取图片: 'Reading the pictures',
  对齐两张图: 'Aligning the two pictures',
  找肤色: 'Finding the skin color',
  '找脸、耳朵和眼睛': 'Finding the face, ears and eyes',
  拆出前发: 'Splitting off the bangs',
  '拆出后发、脸和眼睛': 'Splitting the back hair, face and eyes',
  生成贴图: 'Making the textures',
  计算头型参数: 'Fitting the head shape',
  '没找到被刘海挡住的额头，肤色是从脸中间估的；不对的话可以手动选肤色。':
    "Couldn't find the forehead under the bangs, so the skin color was taken from the middle of the face. If it looks wrong, pick it by hand.",
  '脸的面积很小，识别可能不准；试试调整肤色。': 'The face is very small, so detection may be off. Try picking the skin color.',
  '没认出眼睛，头像只会转头、眼睛不会单独动。': "No eyes were found: the head will turn, but the eyes won't move on their own.",
  '几乎没找到前发（刘海）：第二张图可能没把刘海去掉，转头时就没有刘海的层次感。':
    "Hardly any bangs were found. The second picture may still have them, so turning won't show the bangs' depth.",
  '第二张图的额头上还留着半透明的刘海痕迹，已经抹成肤色；效果不好的话让 AI 重画第二张。':
    'The second picture still had faint traces of bangs on the forehead; they were painted over with skin. If it looks off, ask the AI to redraw the second picture.',
  '图里没有找到角色（整张都是背景？）': 'No character found in the picture (is it all background?)',
  '找不到脸（肤色）': "Couldn't find the face (skin color)",
  图里没有肤色区域: 'No skin-colored area in the picture',
  '第三张图里的前发没有改色，没有用它（提示词 ③ 要在第一张图上把前发改成品红）。':
    "Picture ③ doesn't have the front hair recolored, so it wasn't used (prompt ③ asks for the front hair of the first picture in magenta).",
};

const PATTERNS: [RegExp, (...m: string[]) => string][] = [
  [
    /^两张图的轮廓差别很大（重合度 (\d+)%），第二张可能不是在第一张上编辑出来的。$/,
    (p) => `The two outlines differ a lot (${p}% overlap). The second picture may not be an edit of the first.`,
  ],
  [
    /^第二张图有偏移，已自动对齐（平移 (-?[\d.]+), (-?[\d.]+) px，缩放 ([\d.]+)）。$/,
    (x, y, s) => `The second picture was offset and has been aligned automatically (moved ${x}, ${y} px, scaled ${s}).`,
  ],
  [
    /^第三张图（改色）和第一张的轮廓差别很大（重合度 (\d+)%），可能不是在第一张上改的颜色，没有用它。$/,
    (p) => `Picture ③ (recolored) has a very different outline from the first one (${p}% overlap). It may not be a recolor of it, so it wasn't used.`,
  ],
  [
    /^第三张图有偏移，已自动对齐（平移 (-?[\d.]+), (-?[\d.]+) px，缩放 ([\d.]+)）。$/,
    (x, y, s) => `Picture ③ was offset and has been aligned automatically (moved ${x}, ${y} px, scaled ${s}).`,
  ],
];

export function makerText(msg: string): string {
  if (lang.value === 'zh') return msg;
  const trail = msg.endsWith('…') ? '…' : '';
  const core = trail ? msg.slice(0, -1) : msg;
  if (EXACT[core]) return EXACT[core] + trail;
  for (const [re, f] of PATTERNS) {
    const m = core.match(re);
    if (m) return f(...m.slice(1)) + trail;
  }
  return msg;
}
