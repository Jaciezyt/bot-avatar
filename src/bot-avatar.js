/*
 * <bot-avatar> — a flat bot avatar that looks at the cursor, faking 3D.
 *
 * How it works
 *   Like a person: the eyes go first, the head follows a little.
 *   - Head: the illustration is lifted onto a depth-relief mesh (an ellipsoid for the
 *     skull + soft bumps such as a hair bun) and rotated in 3D with WebGL. A single
 *     drawing only survives a small fake rotation, so the head turn is kept to ~±15°
 *     around the pose the drawing already has.
 *   - Volume: front hair floats in front of the face and back hair sinks behind it
 *     (parallax, faded out at the outline so the silhouette never doubles), the back hair
 *     is also drawn on a back-of-skull shell so the side turning away stays round, the
 *     side locks hang straight down from the temples (and swing a little), the turn
 *     darkens the side that rotates away (shading delta vs. the rest pose only), and a
 *     mild perspective makes the near side fuller. At rest it all matches the drawing.
 *   - Eyes: the shader erases the eyes and redraws them shifted inside the face, so the
 *     gaze can point well past what the head turn covers. Two ways to supply them:
 *     "mask" (Rin: an eye-coverage mask over src) or "sprite" (packs: the eyes alone as
 *     their own layer, already painted out of the face — rig.eyes.mode = 'sprite'; with
 *     rig.eyes.at = [left u, right u, v] the sprite is also resized by rig.eyes.scale;
 *     rig.eyes.light brightens (> 1) or darkens (< 1) the sprite's color).
 *
 * Usage
 *   <bot-avatar rig="rin" back="back.png" src="face.png" hair="front_hair.png" eyes="eyes.png">
 *   </bot-avatar>
 *
 *   Or with an avatar pack (one JSON file with rig + layers, made by maker.html /
 *   avatar-maker.js from any character):
 *   <bot-avatar pack="my-avatar.json"></bot-avatar>          (fetched; needs http)
 *   BotAvatar.define('mine', pack); <bot-avatar rig="mine">   (already in memory)
 *
 *   rig      key of BotAvatar.rigs (geometry + limits for that drawing) or of a defined pack
 *   pack     URL of an avatar pack JSON; its rig and layers are used (attributes still win)
 *   src      head layer (or the whole drawing); square power-of-two works best. Must be
 *            same-origin or CORS-enabled (WebGL can't read tainted images); data: URLs work.
 *   hair     optional front-hair layer drawn slightly in front of the head (parallax)
 *   back     optional back-hair layer drawn behind src (then src is just the face)
 *   eyes     optional eye layer. mask mode: R = eye coverage, G = where eyes may show (the
 *            face), B = area to paint out (eyes grown a little; falls back to R).
 *            sprite mode: the eyes themselves (RGBA).
 *   fallback optional flat image shown when WebGL is unavailable (defaults to the pack's
 *            flat drawing, else src)
 *   track    "hover" (default) – follow the pointer only while it is inside the closest
 *                                [data-bot-zone] ancestor (e.g. a chat row), else idle;
 *            "page"            – follow the pointer anywhere in the window.
 *   pose     "yaw pitch" gaze in degrees – freeze the look direction (static/debug).
 *
 *   Every attribute is also a property (el.pack = 'x.json', el.pose = [10, -5]).
 *   BotAvatar.undefine(id) frees a pack registered with define(). Vue / React wrappers:
 *   vue/index.js, react/index.js (import from 'bot-avatar/vue' / 'bot-avatar/react').
 *   Importing this file on a server (SSR) is a no-op.
 *
 * All avatars share one offscreen WebGL context and blit into their own 2D canvas,
 * so a long list doesn't run into the browser's WebGL context limit. Frames are only
 * rendered while something is moving.
 */
(() => {
  'use strict';
  // No DOM (server-side rendering in Node): nothing to register. Loaded twice (a <script>
  // tag and a bundler import): keep the first one.
  if (typeof window === 'undefined' || typeof HTMLElement === 'undefined') return;
  if (window.customElements?.get('bot-avatar')) return;

  const DEG = Math.PI / 180;
  const GRID = 112; // mesh resolution (GRID x GRID quads)

  // ---------------------------------------------------------------------------
  // Rigs: everything that is specific to one drawing. Coordinates are texture UV
  // (0..1, y down); depth is in the same units (1 = texture width). Angles in degrees,
  // +yaw = looking to the viewer's right, +pitch = looking down.
  // ---------------------------------------------------------------------------
  const rigs = {
    // Front view (generated from the original art), split into a head layer and a
    // front-hair layer so the bangs slide over the forehead when the head turns.
    rin: {
      head: { x: 0.5, y: 0.585, rx: 0.367, ry: 0.325, depth: 0.32, profile: 0.8 },
      bumps: [
        { x: 0.49, y: 0.19, r: 0.2, depth: 0.08, mode: 'max' }, // hair bun (on top, set back)
        // The face sits on the front of the head like a mask: the chin is forward, not on
        // the skull's rim, so the whole jawline turns with the face instead of staying put.
        // Wide + gentle (power 1) so the slope falls off in the hair / below the chin.
        { x: 0.5, y: 0.66, rx: 0.4, ry: 0.38, depth: 0.33, power: 1, mode: 'max' },
        { x: 0.5, y: 0.75, r: 0.3, depth: 0.03, mode: 'add' }, // mochi cheeks
      ],
      outlineFill: 0, // small turns don't need the outline stretched back out (it widens the face)
      // Layer depths: front hair floats in front of the head, back hair (+ bun) sits behind
      // it, so turning slides them past each other (the main thing that kills the cut-out look).
      hairDepth: 0.06,
      backDepth: -0.07,
      // The drawing only shows the front of the head; without a back, turning just squeezes
      // the far side of the outline flat. The back-hair layer also gets drawn on the back
      // half of the skull (an ellipsoid shell this deep), so the far side stays round.
      // It fades out toward the chin (taper, UV y range) — looking up must not show hair
      // under the chin.
      // uv < 1 samples it slightly inward: the rim of the drawing is anti-aliased, and the
      // fold would put that soft edge right next to the front's soft edge (a visible seam).
      backShell: { depth: 0.34, taper: [0.62, 0.88], uv: 0.92 },
      // Side locks (front-hair layer, outside `x`): below `root` (UV y) they hang straight
      // down from the temple instead of following the cheek, fully from `full` on; they
      // trail behind when the head turns and swing back (`swing` = how much, per radian of lag).
      // `straighten` [from, to, dx]: the generated front view has the locks curl in around
      // the jaw below `from` (~0.095 UV by the tips at `to`); push that part back out by up
      // to dx (∝ t²) so they fall straight like in the original art. Much more and the tips
      // flare outward.
      // `rootBlur`: how much the depth a lock hangs at is smoothed across its columns (UV).
      // `width` [scale, from, to]: below the bangs (from → to, UV y) the locks are narrowed
      // toward `center` (UV distance of each lock's center line from the middle);
      // `length`: the hanging part is stretched down by this factor.
      locks: {
        root: 0.54, full: 0.68, x: [0.36, 0.64], center: 0.29, rootBlur: 0.06, swing: 0.35, maxSwing: 0.14,
        straighten: [0.72, 0.9, 0.055], width: [0.72, 0.64, 0.74], length: 1.12,
      },
      shade: 0.45, // turn shading strength (0 = flat); rest pose is unaffected
      camera: 3.2, // perspective distance; smaller = stronger perspective
      rest: { yaw: 0, pitch: 0 }, // the drawing faces the viewer
      idle: { yaw: 12, pitch: -9 }, // where she looks when not following (up-right, like the recording)
      // How far the head may turn. Past ~20° from the drawn pose the face visibly warps;
      // looking down is tighter because the bangs then cover the eyes.
      headYaw: [-18, 18],
      headPitch: [-12, 8],
      // Where the gaze can point. Whatever the head can't cover, the eyes make up.
      gazeYaw: [-40, 40],
      gazePitch: [-28, 28],
      eyes: {
        iris: [134, 80, 112],
        skin: [252, 242, 230],
        perDeg: 0.0012, // eye shift (UV) per degree the head didn't turn
        x: [-0.035, 0.035], // shift limits (UV)
        y: [-0.025, 0.022],
      },
      reach: 1.4,
      overflow: 0.1,
    },

    // The original ¾ drawing (looks right). Kept for reference; it can't turn far.
    'rin-side': {
      // Ellipsoid that stands in for the skull. profile 0.5 = true ellipsoid, 1 = flatter
      // rim (less smearing of hair drawn at the outline when that side turns toward you).
      head: { x: 0.523, y: 0.577, rx: 0.42, ry: 0.374, depth: 0.38, profile: 1 },
      bumps: [
        { x: 0.245, y: 0.25, r: 0.22, depth: 0.13, mode: 'max' }, // hair bun (separate lump)
        { x: 0.7, y: 0.71, r: 0.24, depth: 0.035, mode: 'add' }, // cheek volume on the face
      ],
      rest: { yaw: 25, pitch: 6 }, // where the drawing already looks
      // How far the head may turn. Past ~15° from the drawn pose the face visibly warps.
      headYaw: [10, 37],
      headPitch: [-3, 14],
      // Where the gaze can point. Whatever the head can't cover, the eyes make up.
      gazeYaw: [-40, 40],
      gazePitch: [-28, 28],
      eyes: {
        iris: [140, 85, 121], // flat eye color in the drawing
        skin: [253, 243, 232], // face color around the eyes
        perDeg: 0.0011, // eye shift (UV) per degree the head didn't turn
        x: [-0.03, 0.014], // shift limits (UV): room before hair / the face edge
        y: [-0.012, 0.022],
      },
      reach: 1.4, // pointer distance (in avatar widths) at which the gaze is ~60% of max
      overflow: 0.14, // canvas bleed around the box so turning never clips
    },
  };

  // Avatar packs registered with BotAvatar.define(): id → layer URLs { back, face, hair, eyes, flat }.
  const packs = {};
  const packFetches = {};

  // Springs (per-second units). The eyes are quick, the head lags behind them.
  const HEAD_SPRING = { stiffness: 110, damping: 0.8 };
  const EYE_SPRING = { stiffness: 520, damping: 0.85 };
  const LOCK_SPRING = { stiffness: 60, damping: 0.45 }; // side locks: a slower follower → a swing or two
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const clamp = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v));

  // ---------------------------------------------------------------------------
  // Geometry
  // ---------------------------------------------------------------------------
  function smax(a, b, k) {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.max(a, b) + (h * h * k) / 4;
  }

  function headReliefAt(h, u, v) {
    const nx = (u - h.x) / h.rx;
    const ny = (v - h.y) / h.ry;
    return h.depth * Math.pow(Math.max(0, 1 - nx * nx - ny * ny), h.profile ?? 0.5);
  }

  function reliefAt(rig, u, v) {
    let z = headReliefAt(rig.head, u, v);
    for (const b of rig.bumps || []) {
      const dx = (u - b.x) / (b.rx ?? b.r);
      const dy = (v - b.y) / (b.ry ?? b.r);
      const d2 = dx * dx + dy * dy;
      if (b.mode === 'add') {
        const q = Math.max(0, 1 - d2);
        z += b.depth * q * q; // soft swelling on the surface
      } else {
        // separate lump, smoothly unioned: power 0.5 = round cap, 1 = gentle dome
        z = smax(z, b.depth * Math.pow(Math.max(0, 1 - d2), b.power ?? 0.5), 0.05);
      }
    }
    return z;
  }

  const smoothstep = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  // Back of the skull: an ellipsoid half-shell behind the drawing plane, on a mesh of rings
  // that follow the head ellipse (a square grid would make its outline ragged — it *is*
  // the outline on the side turning away). Shallower toward the chin (taper), so looking
  // up doesn't grow hair under the chin.
  function buildBackMesh(rig) {
    const h = rig.head;
    const { depth, taper: [t0, t1] } = rig.backShell;
    const RINGS = [0, 0.25, 0.45, 0.6, 0.72, 0.82, 0.89, 0.94, 0.97, 0.985, 0.995, 1];
    const SEG = 192;
    const nv = 1 + (RINGS.length - 1) * SEG;
    const pos = new Float32Array(nv * 3);
    const uv = new Float32Array(nv * 2);
    const nrm = new Float32Array(nv * 3);
    const put = (k, r, a) => {
      const nx = r * Math.cos(a);
      const ny = r * Math.sin(a); // v-down
      const u = h.x + nx * h.rx;
      const v = h.y + ny * h.ry;
      const d = depth * Math.max(0.05, 1 - smoothstep(t0, t1, v));
      const z = -d * Math.sqrt(Math.max(0, 1 - r * r));
      pos.set([u - 0.5, 0.5 - v, z], k * 3);
      uv.set([u, v], k * 2);
      // outward normal of the ellipsoid (u/rx)² + (v/ry)² + (z/d)² = 1, model y-up
      const n = [nx / h.rx, -ny / h.ry, z / (d * d)];
      const len = Math.hypot(...n);
      nrm.set(n.map((c) => c / len), k * 3);
    };
    put(0, 0, 0);
    for (let i = 1; i < RINGS.length; i++)
      for (let j = 0; j < SEG; j++) put(1 + (i - 1) * SEG + j, RINGS[i], (j / SEG) * 2 * Math.PI);
    const idx = [];
    for (let j = 0; j < SEG; j++) idx.push(0, 1 + j, 1 + ((j + 1) % SEG));
    for (let i = 1; i < RINGS.length - 1; i++) {
      const a0 = 1 + (i - 1) * SEG;
      const b0 = a0 + SEG;
      for (let j = 0; j < SEG; j++) {
        const j1 = (j + 1) % SEG;
        idx.push(a0 + j, b0 + j, a0 + j1, a0 + j1, b0 + j, b0 + j1);
      }
    }
    return { pos, uv, nrm, hang: new Float32Array(nv), root: new Float32Array(nv * 3), idx: new Uint16Array(idx) };
  }

  // Same falloff as the layer offset in the vertex shader (full inside, 0 at the rim).
  function insideAt(rig, u, v) {
    const h = rig.head;
    const nx = (u - h.x) / h.rx;
    const ny = (v - h.y) / h.ry;
    return smoothstep(0, 0.4, 1 - nx * nx - ny * ny);
  }

  // How much a point of the front hair hangs freely (0 = stuck to the head, 1 = hangs).
  function lockWeight(rig, u, v) {
    const L = rig.locks;
    if (!L) return 0;
    const side = Math.max(1 - smoothstep(L.x[0] - 0.03, L.x[0] + 0.03, u), smoothstep(L.x[1] - 0.03, L.x[1] + 0.03, u));
    return side * smoothstep(L.root, L.full, v);
  }

  function buildMesh(rig) {
    const n = GRID + 1;
    const pos = new Float32Array(n * n * 3);
    const uv = new Float32Array(n * n * 2);
    const nrm = new Float32Array(n * n * 3);
    const hang = new Float32Array(n * n);
    const root = new Float32Array(n * n * 3);
    const e = 1 / GRID;
    // Depth each lock column hangs at: the head surface (+ the front-hair layer offset) at
    // root height, smoothed across columns by `rootBlur` (UV). Unsmoothed, it follows the
    // steep rim of the head and neighbouring columns converge when the head turns (the
    // strand gets squeezed into a faint line); one depth for the whole lock instead pushes
    // its outer edge far forward, and turning then opens a hole next to the ear.
    let rootZ = null;
    if (rig.locks) {
      const L = rig.locks;
      const zAt = (u) => reliefAt(rig, u, L.root) + (rig.hairDepth ?? 0.05) * insideAt(rig, u, L.root);
      const s = L.rootBlur ?? 0;
      const taps = s > 0 ? Array.from({ length: 25 }, (_, t) => ((t - 12) / 12) * 3 * s) : [0];
      const w = taps.map((d) => (s > 0 ? Math.exp(-0.5 * (d / s) ** 2) : 1));
      const wsum = w.reduce((a, b) => a + b, 0);
      rootZ = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const u = i / GRID;
        rootZ[i] = taps.reduce((acc, d, t) => acc + w[t] * zAt(u + d), 0) / wsum;
      }
    }
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const u = i / GRID;
        const v = j / GRID;
        const k = j * n + i;
        pos[k * 3] = u - 0.5;
        pos[k * 3 + 1] = 0.5 - v; // model space is y-up
        pos[k * 3 + 2] = reliefAt(rig, u, v);
        uv[k * 2] = u;
        uv[k * 2 + 1] = v;
        // surface normal from the relief slope (model space: +x right, +y up, +z to viewer)
        const dzdx = (reliefAt(rig, u + e, v) - reliefAt(rig, u - e, v)) / (2 * e);
        const dzdy = -(reliefAt(rig, u, v + e) - reliefAt(rig, u, v - e)) / (2 * e);
        const len = Math.hypot(dzdx, dzdy, 1);
        nrm[k * 3] = -dzdx / len;
        nrm[k * 3 + 1] = -dzdy / len;
        nrm[k * 3 + 2] = 1 / len;
        // each column of a lock hangs from the point straight above it at root height
        hang[k] = lockWeight(rig, u, v);
        if (rootZ) root.set([u - 0.5, 0.5 - rig.locks.root, rootZ[i]], k * 3);
      }
    }
    const idx = new Uint16Array(GRID * GRID * 6);
    let p = 0;
    for (let j = 0; j < GRID; j++) {
      for (let i = 0; i < GRID; i++) {
        const a = j * n + i;
        idx.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], p);
        p += 6;
      }
    }
    return { pos, uv, nrm, hang, root, idx };
  }

  // Rotation that takes the drawing's own pose to the requested head direction:
  // R = Ry(yaw) · Rx(pitch − rest.pitch) · Ry(−rest.yaw). Row-major.
  function headMatrix(rig, yawDeg, pitchDeg) {
    const ry = (a) => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
    const rx = (a) => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
    const mul = (A, B) => {
      const C = new Array(9).fill(0);
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++)
          for (let k = 0; k < 3; k++) C[r * 3 + c] += A[r * 3 + k] * B[k * 3 + c];
      return C;
    };
    return mul(mul(ry(yawDeg * DEG), rx((pitchDeg - rig.rest.pitch) * DEG)), ry(-rig.rest.yaw * DEG));
  }

  const toColumnMajor = (m) => new Float32Array([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);

  // A drawing only has the front of the head, so after rotating, the side that should
  // reveal the back of the skull comes up short (outline shrinks by ~cos θ). Measure the
  // rotated front shell against a full ellipsoid and return how far to stretch each side
  // back out, per axis: [min, max, shortfallAtMin, shortfallAtMax] relative to the pivot.
  const SHELL = (() => {
    const pts = [[0, 0]];
    for (const r of [1, 0.97, 0.9, 0.8, 0.65, 0.45, 0.2])
      for (let i = 0; i < 64; i++) pts.push([r * Math.cos((i / 64) * 2 * Math.PI), r * Math.sin((i / 64) * 2 * Math.PI)]);
    return pts;
  })();

  function outlineStretch(rig, m) {
    const h = rig.head;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [nx, ny] of SHELL) {
      const x = nx * h.rx;
      const y = -ny * h.ry;
      const z = headReliefAt(h, h.x + x, h.y - y);
      const px = m[0] * x + m[1] * y + m[2] * z;
      const py = m[3] * x + m[4] * y + m[5] * z;
      if (px < x0) x0 = px;
      if (px > x1) x1 = px;
      if (py < y0) y0 = py;
      if (py > y1) y1 = py;
    }
    const ex = Math.hypot(m[0] * h.rx, m[1] * h.ry, m[2] * h.depth);
    const ey = Math.hypot(m[3] * h.rx, m[4] * h.ry, m[5] * h.depth);
    return [
      [x0, x1, Math.max(0, x0 + ex), Math.max(0, ex - x1)],
      [y0, y1, Math.max(0, y0 + ey), Math.max(0, ey - y1)],
    ];
  }

  // ---------------------------------------------------------------------------
  // Shared WebGL renderer
  // ---------------------------------------------------------------------------
  const VS = `
    attribute vec3 aPos;
    attribute vec2 aUV;
    attribute vec3 aNrm;
    attribute float aHang; // side locks: how freely this point hangs (0 = stuck to the head)
    attribute vec3 aRoot;  // ...and the point it hangs from
    uniform mat3 uRot;
    uniform vec3 uPivot;
    uniform vec4 uSX;     // outline stretch, see outlineStretch()
    uniform vec4 uSY;
    uniform float uCam;   // camera distance in model units (mild perspective)
    uniform float uScale; // NDC per model unit
    uniform float uDz;    // layer offset toward the viewer (front hair +, back hair −)
    uniform vec4 uHeadE;  // head ellipse in model space (cx, cy, rx, ry)
    uniform vec3 uLight;  // fixed light direction (model space)
    uniform float uShade; // strength of the turn shading
    uniform mediump float uBackPass; // drawing the back shell (shared with the FS → same precision)
    uniform vec3 uBackUV;  // back shell texture lookup: center (uv) + inward scale
    uniform float uHang;   // 1 while drawing the front hair (locks hang), else 0
    uniform float uSwing;  // lock swing angle (radians, + = tips to the right)
    uniform vec3 uStraight; // lock straightening: from (v), to (v), max outward shift
    uniform vec3 uLockW;    // lock width: scale, from (v), to (v)
    uniform float uLockC;   // lock center line (|x| from the middle)
    uniform float uLockLen; // lock length scale below the root
    varying vec2 vUV;
    varying float vShade;

    // Smoothly push the short side(s) of [s.x, s.y] out by s.z / s.w; linear past the ends.
    float stretch(float x, vec4 s) {
      float span = s.y - s.x;
      float tl = (s.y - x) / span;
      float tr = (x - s.x) / span;
      float wl = tl <= 1.0 ? max(tl, 0.0) * max(tl, 0.0) : 2.0 * tl - 1.0;
      float wr = tr <= 1.0 ? max(tr, 0.0) * max(tr, 0.0) : 2.0 * tr - 1.0;
      return x - s.z * wl + s.w * wr;
    }

    void main() {
      // Layers separate inside the head (bangs in front of the face, back hair behind it)
      // but meet at the outline, where front and back are the same hair — otherwise the
      // silhouette doubles up when they slide apart.
      vec2 e = (aPos.xy - uHeadE.xy) / uHeadE.zw;
      float inside = smoothstep(0.0, 0.4, 1.0 - dot(e, e)); // full offset except near the rim
      vec3 a = aPos + vec3(0.0, 0.0, uDz * inside);
      // Side locks: the hanging part lies in its root's depth plane, a vertical strand.
      float wh = aHang * uHang;
      if (wh > 0.0) {
        // Reshape the drawn lock: straighten the tips, slim it, make it a bit longer.
        float side = sign(aUV.x - 0.5);
        float t = clamp((aUV.y - uStraight.x) / (uStraight.y - uStraight.x), 0.0, 1.0);
        a.x += side * uStraight.z * t * t * wh;
        float cx = side * uLockC;
        a.x = cx + (a.x - cx) * mix(1.0, uLockW.x, wh * smoothstep(uLockW.y, uLockW.z, aUV.y));
        a.y = aRoot.y + (a.y - aRoot.y) * mix(1.0, uLockLen, wh);
      }
      vec3 r = aRoot; // depth already includes the front-hair offset
      a.z = mix(a.z, r.z, wh);
      // Pre-shrink by the perspective factor at rest, so the unrotated pose projects to
      // exactly the drawing (no fish-eye bulge, layers at different depths stay aligned).
      a.xy *= 1.0 - a.z / uCam;
      r.xy *= 1.0 - r.z / uCam;
      vec3 p = uRot * (a - uPivot);
      if (wh > 0.0) {
        // The root turns with the head; below it the lock keeps hanging straight down
        // (gravity doesn't turn with the head), swung about the root by uSwing.
        vec2 d = a.xy - r.xy;
        float c = cos(uSwing), s = sin(uSwing);
        vec3 hung = uRot * (r - uPivot) + vec3(c * d.x - s * d.y, s * d.x + c * d.y, a.z - r.z);
        p = mix(p, hung, wh);
      }
      p.x = stretch(p.x, uSX);
      p.y = stretch(p.y, uSY);
      p += uPivot;
      float w = 1.0 - p.z / uCam;
      gl_Position = vec4(p.xy * uScale, -p.z * w, w);
      vUV = uBackPass > 0.5 ? uBackUV.xy + (aUV - uBackUV.xy) * uBackUV.z : aUV;
      // Only the *change* in lighting is applied, so the rest pose is exactly the drawing:
      // the side turning toward the light brightens a touch, the side turning away dims.
      // Brightening is damped: the skin is already near white and would just wash out.
      vec3 n2 = uRot * aNrm;
      // The back shell only ever shows texels from near the outline, drawn as lit at the rim.
      vec3 n0 = uBackPass > 0.5 ? normalize(vec3(aNrm.xy, 0.001)) : aNrm;
      float d = max(dot(n2, uLight), 0.0) - max(dot(n0, uLight), 0.0);
      vShade = 1.0 + uShade * (d < 0.0 ? d : 0.3 * d);
    }`;
  const FS = `
    precision mediump float;
    uniform sampler2D uTex;    // the drawing, premultiplied
    uniform sampler2D uEyes;   // mode 1: r = eye coverage, g = where eyes may show, b = erase area
                               // mode 2: the eyes themselves (the face layer has them painted out)
    uniform float uEyeMode;    // 0 = no eyes, 1 = coverage mask (flat-colored eyes), 2 = eye sprite
    uniform vec2 uEyeShift;    // UV offset of the eyes
    uniform vec4 uEyeAt;       // sprite: left eye u, right eye u, eye v, size (scaled about each)
    uniform float uEyeLight;   // sprite: brightness factor of the eye color
    uniform vec3 uIris;
    uniform vec3 uSkin;
    uniform float uCutoff;
    uniform float uBackPass;
    uniform float uBackFade;   // the back shell fades in as the head leaves the drawn pose
    varying vec2 vUV;
    varying float vShade;
    void main() {
      vec4 c = texture2D(uTex, vUV);
      if (uEyeMode > 1.5) {
        // Shifted (and resized) eyes over the face, only where there is face (premultiplied "over").
        vec2 p = vUV - uEyeShift;
        vec2 o = vec2(p.x < 0.5 * (uEyeAt.x + uEyeAt.y) ? uEyeAt.x : uEyeAt.y, uEyeAt.z);
        vec4 e = texture2D(uEyes, o + (p - o) / uEyeAt.w) * c.a;
        e.rgb = min(e.rgb * uEyeLight, vec3(e.a));
        c.rgb = e.rgb + c.rgb * (1.0 - e.a);
      } else if (uEyeMode > 0.5) {
        vec4 m = texture2D(uEyes, vUV);
        float moved = texture2D(uEyes, vUV - uEyeShift).r * m.g;
        // Paint the drawn eyes out with skin (they sit on plain skin), then redraw them shifted.
        // The erase area (b) is a little larger than the eyes so no faint rim stays behind.
        c.rgb = mix(c.rgb, uSkin * c.a, max(clamp(m.r * 3.0, 0.0, 1.0), m.b));
        c.rgb = mix(c.rgb, uIris * c.a, moved);
      }
      if (uBackPass > 0.5) c *= uBackFade;
      if (c.a < uCutoff) discard;
      c.rgb *= vShade;
      gl_FragColor = c;
    }`;

  class Renderer {
    constructor() {
      this.canvas = document.createElement('canvas');
      const gl = this.canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        depth: true,
      });
      if (!gl) throw new Error('bot-avatar: WebGL unavailable');
      this.gl = gl;
      this.meshes = new Map();
      this.textures = new Map();
      this.active = new Set();
      this.frame = 0;
      this.last = 0;

      const sh = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const U = (name) => gl.getUniformLocation(prog, name);
      this.loc = {
        aPos: gl.getAttribLocation(prog, 'aPos'),
        aUV: gl.getAttribLocation(prog, 'aUV'),
        aNrm: gl.getAttribLocation(prog, 'aNrm'),
        aHang: gl.getAttribLocation(prog, 'aHang'),
        aRoot: gl.getAttribLocation(prog, 'aRoot'),
        uHang: U('uHang'),
        uSwing: U('uSwing'),
        uStraight: U('uStraight'),
        uLockW: U('uLockW'),
        uLockC: U('uLockC'),
        uLockLen: U('uLockLen'),
        uBackPass: U('uBackPass'),
        uBackUV: U('uBackUV'),
        uBackFade: U('uBackFade'),
        uLight: U('uLight'),
        uShade: U('uShade'),
        uRot: U('uRot'),
        uPivot: U('uPivot'),
        uSX: U('uSX'),
        uSY: U('uSY'),
        uCam: U('uCam'),
        uScale: U('uScale'),
        uDz: U('uDz'),
        uHeadE: U('uHeadE'),
        uCutoff: U('uCutoff'),
        uEyeMode: U('uEyeMode'),
        uEyeShift: U('uEyeShift'),
        uEyeAt: U('uEyeAt'),
        uEyeLight: U('uEyeLight'),
        uIris: U('uIris'),
        uSkin: U('uSkin'),
      };
      gl.enableVertexAttribArray(this.loc.aPos);
      gl.enableVertexAttribArray(this.loc.aUV);
      gl.enableVertexAttribArray(this.loc.aNrm);
      gl.enableVertexAttribArray(this.loc.aHang);
      gl.enableVertexAttribArray(this.loc.aRoot);
      gl.uniform1i(U('uTex'), 0);
      gl.uniform1i(U('uEyes'), 1);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.SCISSOR_TEST);

      this.tick = this.tick.bind(this);
    }

    mesh(rigName, back = false) {
      const key = back ? `${rigName}|back` : rigName;
      let m = this.meshes.get(key);
      if (m) return m;
      const gl = this.gl;
      const data = back ? buildBackMesh(rigs[rigName]) : buildMesh(rigs[rigName]);
      const buf = (target, arr) => {
        const b = gl.createBuffer();
        gl.bindBuffer(target, b);
        gl.bufferData(target, arr, gl.STATIC_DRAW);
        return b;
      };
      m = {
        pos: buf(gl.ARRAY_BUFFER, data.pos),
        uv: buf(gl.ARRAY_BUFFER, data.uv),
        nrm: buf(gl.ARRAY_BUFFER, data.nrm),
        hang: buf(gl.ARRAY_BUFFER, data.hang),
        root: buf(gl.ARRAY_BUFFER, data.root),
        idx: buf(gl.ELEMENT_ARRAY_BUFFER, data.idx),
        count: data.idx.length,
      };
      this.meshes.set(key, m);
      return m;
    }

    // Drop the meshes of a rig whose geometry changed (they're rebuilt on the next draw).
    forget(rigName) {
      for (const key of [rigName, `${rigName}|back`]) {
        const m = this.meshes.get(key);
        if (!m) continue;
        for (const b of [m.pos, m.uv, m.nrm, m.hang, m.root, m.idx]) this.gl.deleteBuffer(b);
        this.meshes.delete(key);
      }
    }

    // Resolves to a GL texture; shared between avatars with the same src.
    texture(src) {
      let t = this.textures.get(src);
      if (t) return t;
      t = new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const gl = this.gl;
          const tex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          const pot = (x) => (x & (x - 1)) === 0;
          if (pot(img.width) && pot(img.height)) {
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          } else {
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          }
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          resolve(tex);
        };
        img.onerror = () => reject(new Error(`bot-avatar: failed to load ${src.slice(0, 64)}`));
        img.src = src;
      });
      this.textures.set(src, t);
      return t;
    }

    dropTexture(src) {
      const t = this.textures.get(src);
      if (!t) return;
      this.textures.delete(src);
      t.then((tex) => this.gl.deleteTexture(tex)).catch(() => {});
    }

    draw(av) {
      const { gl, loc } = this;
      const w = av.canvas.width;
      const h = av.canvas.height;
      if (!w || !h || !av.tex) return;
      if (this.canvas.width < w || this.canvas.height < h) {
        this.canvas.width = Math.max(this.canvas.width, w);
        this.canvas.height = Math.max(this.canvas.height, h);
      }
      const rig = av.config;
      const m = this.mesh(av.rigName);

      gl.viewport(0, 0, w, h);
      gl.scissor(0, 0, w, h);
      gl.depthMask(true);
      gl.colorMask(true, true, true, true);
      gl.clearColor(0, 0, 0, 0);
      gl.clearDepth(1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const bind = (mm) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, mm.pos);
        gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, mm.uv);
        gl.vertexAttribPointer(loc.aUV, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, mm.nrm);
        gl.vertexAttribPointer(loc.aNrm, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, mm.hang);
        gl.vertexAttribPointer(loc.aHang, 1, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, mm.root);
        gl.vertexAttribPointer(loc.aRoot, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mm.idx);
      };
      bind(m);
      gl.uniform1f(loc.uBackPass, 0);
      gl.uniform1f(loc.uHang, 0);
      const lk = rig.locks;
      // swing angle from how far the locks trail the head, softly capped at maxSwing
      const swing = lk ? lk.maxSwing * Math.tanh(((av.lockYaw - av.yaw) * DEG * lk.swing) / lk.maxSwing) : 0;
      gl.uniform1f(loc.uSwing, swing);
      gl.uniform3fv(loc.uStraight, lk?.straighten ?? [0.5, 1, 0]);
      gl.uniform3fv(loc.uLockW, lk?.width ?? [1, 0, 1]);
      gl.uniform1f(loc.uLockC, lk?.center ?? 0);
      gl.uniform1f(loc.uLockLen, lk?.length ?? 1);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, av.eyesTex);

      const rot = headMatrix(rig, av.yaw, av.pitch);
      const [sx, sy] = outlineStretch(rig, rot);
      const fill = rig.outlineFill ?? 1;
      sx[2] *= fill;
      sx[3] *= fill;
      sy[2] *= fill;
      sy[3] *= fill;
      gl.uniformMatrix3fv(loc.uRot, false, toColumnMajor(rot));
      gl.uniform4fv(loc.uSX, sx);
      gl.uniform4fv(loc.uSY, sy);
      gl.uniform3f(loc.uPivot, rig.head.x - 0.5, 0.5 - rig.head.y, 0);
      gl.uniform4f(loc.uHeadE, rig.head.x - 0.5, 0.5 - rig.head.y, rig.head.rx, rig.head.ry);
      gl.uniform1f(loc.uCam, rig.camera ?? 4);
      gl.uniform1f(loc.uScale, 2 / (1 + 2 * rig.overflow));
      const L = rig.light ?? [-0.35, 0.55, 0.76];
      const ll = Math.hypot(...L);
      gl.uniform3f(loc.uLight, L[0] / ll, L[1] / ll, L[2] / ll);
      gl.uniform1f(loc.uShade, rig.shade ?? 0);
      const eyes = av.eyesTex && rig.eyes;
      const eyeMode = !eyes ? 0 : rig.eyes.mode === 'sprite' ? 2 : 1;
      if (eyes) {
        gl.uniform2f(loc.uEyeShift, av.ex, av.ey);
        if (eyeMode === 2) {
          const at = rig.eyes.at;
          gl.uniform4f(loc.uEyeAt, at?.[0] ?? 0.5, at?.[1] ?? 0.5, at?.[2] ?? 0.5, at ? rig.eyes.scale || 1 : 1);
          gl.uniform1f(loc.uEyeLight, rig.eyes.light || 1);
        }
        if (eyeMode === 1) {
          gl.uniform3fv(loc.uIris, rig.eyes.iris.map((c) => c / 255));
          gl.uniform3fv(loc.uSkin, rig.eyes.skin.map((c) => c / 255));
        }
      }
      const layer = (tex, dz, withEyes) => {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1f(loc.uDz, dz);
        gl.uniform1f(loc.uEyeMode, withEyes ? eyeMode : 0);
      };

      // Back hair (+ bun): sits behind the face, so it drifts the other way when she turns
      // and the face slides across it. Painted first, no depth.
      if (av.backTex) {
        if (rig.backShell) {
          // First the back of the skull, with the same hair. Only its rim ever shows: on the
          // side turning away, where the front shrinks, it keeps the outline round. Depth-
          // tested against itself (the part folding toward the viewer wins), then cleared.
          const bm = this.mesh(av.rigName, true);
          bind(bm);
          layer(av.backTex, 0, false);
          gl.uniform1f(loc.uBackPass, 1);
          gl.uniform3f(loc.uBackUV, rig.head.x, rig.head.y, rig.backShell.uv ?? 1);
          // Hidden at the drawn pose (the drawing is shown exactly as drawn there), so fade
          // it in over the first few degrees of turning.
          const turned = Math.acos(Math.min(1, Math.max(-1, (rot[0] + rot[4] + rot[8] - 1) / 2))) / DEG;
          gl.uniform1f(loc.uBackFade, smoothstep(0, 4, turned));
          gl.enable(gl.DEPTH_TEST);
          gl.depthMask(true);
          gl.depthFunc(gl.LESS);
          gl.colorMask(false, false, false, false);
          gl.uniform1f(loc.uCutoff, 0.5);
          gl.drawElements(gl.TRIANGLES, bm.count, gl.UNSIGNED_SHORT, 0);
          gl.colorMask(true, true, true, true);
          gl.depthMask(false);
          gl.depthFunc(gl.LEQUAL);
          gl.uniform1f(loc.uCutoff, 0.002);
          gl.drawElements(gl.TRIANGLES, bm.count, gl.UNSIGNED_SHORT, 0);
          gl.depthMask(true);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          gl.uniform1f(loc.uBackPass, 0);
          bind(m);
        }
        gl.disable(gl.DEPTH_TEST);
        gl.depthMask(false);
        gl.uniform1f(loc.uCutoff, 0.002);
        layer(av.backTex, rig.backDepth ?? -0.08, false);
        gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
      }

      // Main layer (face, or the whole head without a back layer).
      // Pass 1: depth only, from its solid part. Whatever folds behind the front of the
      // head when it turns is then hidden in pass 2.
      layer(av.tex, 0, eyes);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.depthFunc(gl.LESS);
      gl.colorMask(false, false, false, false);
      gl.uniform1f(loc.uCutoff, 0.5);
      gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);

      // Pass 2: color with soft (antialiased) edges, no depth writes.
      gl.colorMask(true, true, true, true);
      gl.depthMask(false);
      gl.depthFunc(gl.LEQUAL);
      gl.uniform1f(loc.uCutoff, 0.002);
      gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);

      // Front hair, floating in front of the head so it slides over the forehead / cheeks
      // when the head turns. Always on top.
      if (av.hairTex) {
        gl.disable(gl.DEPTH_TEST);
        layer(av.hairTex, rig.hairDepth ?? 0.05, false);
        gl.uniform1f(loc.uHang, 1);
        gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
        gl.uniform1f(loc.uHang, 0);
      }

      // Viewport (0,0) is the bottom-left of the GL canvas.
      av.ctx.globalCompositeOperation = 'copy';
      av.ctx.drawImage(this.canvas, 0, this.canvas.height - h, w, h, 0, 0, w, h);
    }

    wake(av) {
      this.active.add(av);
      if (!this.frame) {
        this.last = performance.now();
        this.frame = requestAnimationFrame(this.tick);
      }
    }

    tick(now) {
      const dt = Math.min((now - this.last) / 1000, 1 / 20);
      this.last = now;
      for (const av of this.active) {
        if (av.step(dt)) this.active.delete(av);
        this.draw(av);
      }
      this.frame = this.active.size ? requestAnimationFrame(this.tick) : 0;
    }
  }

  let renderer = null;
  const getRenderer = () => (renderer ??= new Renderer());

  // ---------------------------------------------------------------------------
  // Pointer tracking (one window listener for "page" avatars)
  // ---------------------------------------------------------------------------
  const pageAvatars = new Set();
  let pagePointer = null;
  addEventListener(
    'pointermove',
    (e) => {
      pagePointer = { x: e.clientX, y: e.clientY };
      for (const av of pageAvatars) av.lookAt(pagePointer.x, pagePointer.y);
    },
    { passive: true },
  );
  const pageRest = () => {
    pagePointer = null;
    for (const av of pageAvatars) av.rest();
  };
  document.documentElement.addEventListener('pointerleave', pageRest);
  addEventListener('blur', pageRest);

  // Critically-ish damped spring step on one value; returns [value, velocity].
  function spring(x, v, target, cfg, h) {
    const zeta = reduceMotion?.matches ? 1 : cfg.damping;
    const c = 2 * zeta * Math.sqrt(cfg.stiffness);
    v += (cfg.stiffness * (target - x) - c * v) * h;
    return [x + v * h, v];
  }

  // ---------------------------------------------------------------------------
  // The element
  // ---------------------------------------------------------------------------
  class BotAvatar extends HTMLElement {
    static rigs = rigs;
    static packs = packs;

    // Register an avatar pack (see avatar-maker.js) under `id`; <bot-avatar rig="id"> then
    // uses its rig and layers. Re-defining an id updates the avatars already showing it
    // (keeping their pose, for live editing); an avatar that was waiting for this id —
    // e.g. rendered by a framework before its pack arrived — starts from its idle pose.
    static define(id, pack) {
      if (!pack || !pack.rig || !pack.layers) throw new Error('bot-avatar: not an avatar pack');
      const old = packs[id];
      rigs[id] = pack.rig;
      packs[id] = pack.layers;
      renderer?.forget(id);
      const loads = [];
      for (const el of document.querySelectorAll('bot-avatar')) if (el.rigName === id) loads.push(el.reset(!!old));
      // Free the textures of replaced layers once nothing draws with them anymore (another
      // id may share the same layers, e.g. a draft that was just saved under its own id).
      if (old && renderer) Promise.all(loads).then(() => dropUnused(old));
    }

    // Forget a pack registered with define() and free its GPU memory. Safe to call while an
    // element still shows it (e.g. from a framework's unmount hook, before the element is
    // removed): the cleanup waits a tick and skips ids that are still on the page.
    static undefine(id) {
      if (!packs[id]) return;
      setTimeout(() => {
        const old = packs[id];
        if (!old) return;
        for (const el of document.querySelectorAll('bot-avatar'))
          if ((el.getAttribute('pack') || el.getAttribute('rig')) === id) return;
        delete packs[id];
        delete rigs[id];
        renderer?.forget(id);
        dropUnused(old);
      });
    }

    static get observedAttributes() {
      return ['pose', 'src', 'eyes', 'hair', 'back', 'rig', 'pack', 'track'];
    }

    constructor() {
      super();
      this.canvas = document.createElement('canvas');
      this.canvas.setAttribute('aria-hidden', 'true');
      this.ctx = this.canvas.getContext('2d');
      // gaze target (where we want to look), head pose, eye shift (UV) — each with velocity
      this.gy = this.gp = 0;
      this.yaw = this.pitch = this.vy = this.vp = 0;
      this.ex = this.ey = this.vex = this.vey = 0;
      this.lockYaw = this.vLock = 0; // the side locks trail the head yaw
      this.tex = null;
      this.eyesTex = null;
      this.hairTex = null;
      this.backTex = null;
      this.onEnter = (e) => this.lookAt(e.clientX, e.clientY);
      this.onMove = (e) => this.lookAt(e.clientX, e.clientY);
      this.onLeave = () => this.rest();
      this.onWindowResize = () => this.resize();
    }

    get rigName() {
      const id = this.getAttribute('pack') || this.getAttribute('rig');
      return rigs[id] ? id : 'rin';
    }
    get config() {
      return rigs[this.rigName];
    }

    connectedCallback() {
      // A framework may have set properties before this element was upgraded; those own
      // properties would hide the attribute-backed accessors below, so move them over.
      for (const name of REFLECTED)
        if (Object.prototype.hasOwnProperty.call(this, name)) {
          const v = this[name];
          delete this[name];
          this[name] = v;
        }
      if (!this.canvas.isConnected) this.append(this.canvas);
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(this);
      addEventListener('resize', this.onWindowResize); // zoom / DPR changes
      this.bindTracking();
      this.reset();
    }

    // (Re)start from the rig's idle pose and load the layers. keepPose: only pick up a
    // changed rig / new layers (live editing) without snapping the gaze back.
    reset(keepPose = false) {
      if (!this.isConnected) return;
      const r = this.config;
      if (!keepPose) {
        const idle = r.idle ?? r.rest;
        this.gy = idle.yaw;
        this.gp = idle.pitch;
        [this.yaw, this.pitch] = this.headTarget();
        this.vy = this.vp = this.vex = this.vey = 0;
        this.lockYaw = this.yaw;
        this.vLock = 0;
      }
      this.style.setProperty('--bot-avatar-bleed', `${(r.overflow * 100).toFixed(2)}%`);
      this.resize();
      const loaded = this.load();
      if (!keepPose) this.applyPose();
      return loaded;
    }

    disconnectedCallback() {
      this.ro?.disconnect();
      removeEventListener('resize', this.onWindowResize);
      this.unbindTracking();
      renderer?.active.delete(this);
    }

    attributeChangedCallback(name) {
      if (!this.isConnected) return;
      if (name === 'rig' || name === 'pack') this.reset();
      else if (['src', 'eyes', 'hair', 'back'].includes(name)) this.load();
      if (name === 'track') {
        this.unbindTracking();
        this.bindTracking();
      }
      if (name === 'pose') this.applyPose();
    }

    bindTracking() {
      if (this.getAttribute('track') === 'page') {
        pageAvatars.add(this);
        if (pagePointer) this.lookAt(pagePointer.x, pagePointer.y);
        return;
      }
      this.zone = this.closest('[data-bot-zone]') || this;
      this.zone.addEventListener('pointerenter', this.onEnter);
      this.zone.addEventListener('pointermove', this.onMove, { passive: true });
      this.zone.addEventListener('pointerleave', this.onLeave);
    }

    unbindTracking() {
      pageAvatars.delete(this);
      if (!this.zone) return;
      this.zone.removeEventListener('pointerenter', this.onEnter);
      this.zone.removeEventListener('pointermove', this.onMove);
      this.zone.removeEventListener('pointerleave', this.onLeave);
      this.zone = null;
    }

    async load() {
      const packUrl = this.getAttribute('pack');
      if (packUrl && !packs[packUrl]) {
        // <bot-avatar pack="my-avatar.json">: fetch it once, then every element using it resets
        packFetches[packUrl] ??= fetch(packUrl)
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`bot-avatar: ${packUrl}: ${r.status}`))))
          .then((pack) => BotAvatar.define(packUrl, pack))
          .catch((err) => console.error(err));
        return;
      }
      const pk = packs[this.rigName];
      const attr = (name, layer) => this.getAttribute(name) || pk?.[layer] || null;
      const src = attr('src', 'face');
      const eyes = attr('eyes', 'eyes');
      const hair = attr('hair', 'hair');
      const back = attr('back', 'back');
      if (!src) return;
      const token = (this.loading = {});
      try {
        const r = getRenderer();
        const optional = (url) => (url ? r.texture(url).catch(() => null) : null);
        const tex = await Promise.all([
          r.texture(src),
          optional(eyes), // no eye layer → head turn only
          optional(hair), // no front-hair layer → no bangs parallax
          optional(back), // no back layer → src is the whole head
        ]);
        if (token !== this.loading) return; // superseded by a newer load
        [this.tex, this.eyesTex, this.hairTex, this.backTex] = tex;
        [this.ex, this.ey] = this.eyeTarget();
        r.draw(this);
        this.dispatchEvent(new Event('load'));
      } catch (err) {
        console.error(err);
        // No WebGL (or a tainted image): show the flat drawing instead.
        this.canvas.remove();
        const flat = this.getAttribute('fallback') || pk?.flat || src;
        this.style.background = `center / contain no-repeat url("${flat}")`;
      }
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const box = this.getBoundingClientRect();
      const side = Math.round(box.width * (1 + 2 * this.config.overflow) * dpr);
      if (side && side !== this.canvas.width) {
        this.canvas.width = this.canvas.height = side;
        renderer?.draw(this);
      }
    }

    // Head goes as far as it's allowed toward the gaze; eyes cover the rest of the way
    // from wherever the head currently is (so they lead while the head catches up).
    headTarget() {
      const r = this.config;
      return [clamp(this.gy, r.headYaw), clamp(this.gp, r.headPitch)];
    }
    eyeTarget() {
      const e = this.config.eyes;
      if (!e || !this.eyesTex) return [0, 0];
      return [clamp((this.gy - this.yaw) * e.perDeg, e.x), clamp((this.gp - this.pitch) * e.perDeg, e.y)];
    }

    applyPose() {
      const pose = this.getAttribute('pose');
      if (!pose) return;
      const [y, p] = pose.trim().split(/[\s,]+/).map(Number);
      this.gy = y || 0;
      this.gp = p || 0;
      [this.yaw, this.pitch] = this.headTarget();
      [this.ex, this.ey] = this.eyeTarget();
      this.vy = this.vp = this.vex = this.vey = 0;
      this.lockYaw = this.yaw;
      this.vLock = 0;
      renderer?.draw(this);
    }

    // Look toward a viewport point. The gaze saturates smoothly with distance, so the
    // face looks straight at you when the pointer sits on it and fully away when far.
    lookAt(px, py) {
      if (this.hasAttribute('pose')) return;
      const r = this.config;
      const box = this.getBoundingClientRect();
      const dx = px - (box.left + box.width * r.head.x);
      const dy = py - (box.top + box.height * r.head.y);
      const d = Math.hypot(dx, dy, box.width * r.reach);
      const nx = dx / d;
      const ny = dy / d;
      const [y0, y1] = r.gazeYaw;
      const [p0, p1] = r.gazePitch;
      this.setGaze(nx * (nx < 0 ? -y0 : y1), ny * (ny < 0 ? -p0 : p1));
    }

    rest() {
      if (this.hasAttribute('pose')) return;
      const idle = this.config.idle ?? this.config.rest;
      this.setGaze(idle.yaw, idle.pitch);
    }

    setGaze(yaw, pitch) {
      this.gy = yaw;
      this.gp = pitch;
      if (this.tex) getRenderer().wake(this);
    }

    // Advance the springs; returns true once everything has settled.
    step(dt) {
      const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
      const h = dt / steps;
      const [hy, hp] = this.headTarget();
      for (let i = 0; i < steps; i++) {
        [this.yaw, this.vy] = spring(this.yaw, this.vy, hy, HEAD_SPRING, h);
        [this.pitch, this.vp] = spring(this.pitch, this.vp, hp, HEAD_SPRING, h);
        const [ex, ey] = this.eyeTarget();
        [this.ex, this.vex] = spring(this.ex, this.vex, ex, EYE_SPRING, h);
        [this.ey, this.vey] = spring(this.ey, this.vey, ey, EYE_SPRING, h);
        [this.lockYaw, this.vLock] = spring(this.lockYaw, this.vLock, this.yaw, LOCK_SPRING, h);
      }
      const [ex, ey] = this.eyeTarget();
      const done =
        Math.abs(hy - this.yaw) < 0.02 &&
        Math.abs(hp - this.pitch) < 0.02 &&
        Math.abs(this.vy) < 0.05 &&
        Math.abs(this.vp) < 0.05 &&
        Math.abs(ex - this.ex) < 2e-5 &&
        Math.abs(ey - this.ey) < 2e-5 &&
        Math.abs(this.vex) < 1e-4 &&
        Math.abs(this.vey) < 1e-4 &&
        Math.abs(this.lockYaw - this.yaw) < 0.05 &&
        Math.abs(this.vLock) < 0.2;
      if (done) {
        this.yaw = hy;
        this.pitch = hp;
        [this.ex, this.ey] = this.eyeTarget();
        this.vy = this.vp = this.vex = this.vey = 0;
        this.lockYaw = this.yaw;
        this.vLock = 0;
      }
      return done;
    }
  }

  // Every attribute is also a string property (el.rig = 'mine', el.pose = [10, -5]), so
  // frameworks that prefer setting properties (React 19, Vue) just work. null removes it.
  const REFLECTED = ['rig', 'pack', 'track', 'pose', 'src', 'eyes', 'hair', 'back', 'fallback'];
  for (const name of REFLECTED)
    Object.defineProperty(BotAvatar.prototype, name, {
      configurable: true,
      get() {
        return this.getAttribute(name);
      },
      set(v) {
        if (v == null || v === false) this.removeAttribute(name);
        else this.setAttribute(name, Array.isArray(v) ? v.join(' ') : String(v));
      },
    });

  function dropUnused(layers) {
    if (!renderer) return;
    const inUse = new Set(Object.values(packs).flatMap((l) => Object.values(l)));
    for (const url of Object.values(layers)) if (url && !inUse.has(url)) renderer.dropTexture(url);
  }

  // Base styles: the element is the layout box; the canvas bleeds past it.
  const style = document.createElement('style');
  style.textContent = `
    bot-avatar { display: inline-block; position: relative; width: 48px; aspect-ratio: 1; flex: none; }
    bot-avatar > canvas {
      position: absolute; inset: calc(-1 * var(--bot-avatar-bleed, 0%));
      width: calc(100% + 2 * var(--bot-avatar-bleed, 0%)); height: auto; aspect-ratio: 1;
      pointer-events: none;
    }`;
  document.head.prepend(style);

  window.BotAvatar = BotAvatar;
  customElements.define('bot-avatar', BotAvatar);
})();
