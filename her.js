/* Sathyasri's head: a sculpted face, painted features and long loose hair, all from the hero photo.
   Built facing +z with x to the viewer's right, so it reads the way the photo does. */
import * as T from './vendor/three.module.min.js';

export const SKIN = '#c08767';
/* what can be tuned from the character sheet. 1 is the drawn value */
export const LOOKS = {face: 1, jaw: 1, eyes: 1, brows: 1, nose: 1, lips: 1, smile: 1, skin: 1, length: 1, wave: 1, volume: 1};
let L = {...LOOKS};
export const skinTone = k => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(SKIN.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
const HAIR = '#130c0b', RAD = Math.PI / 180;
const V = (x, y, z) => new T.Vector3(x, y, z);
const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- the face, as a surface ---------- */
// [x, y, width, height, push], mirrored when x is not 0
const FORM = [
  [.15, -.12, .085, .08, .03], [.14, .012, .075, .042, -.026], [.135, .092, .1, .03, .011], [.142, -.002, .05, .03, .017],
  [0, -.02, .026, .085, .036], [0, -.112, .044, .038, .06], [.05, -.128, .026, .024, .034],
  [0, -.265, .14, .08, .012], [0, -.232, .07, .014, .01], [0, -.325, .08, .02, .016], [0, -.364, .07, .016, -.006], [0, -.415, .08, .05, .022],
  [0, .23, .2, .12, .012]
];
const isNose = f => f[1] < .05 && f[1] > -.15 && f[0] < .06;
function surface(d) {
  const low = Math.max(0, -d.y);
  let x = .35 * L.face * d.x * (1 - .2 * L.jaw * low ** 2.4), y = (d.y < 0 ? .452 : .475) * d.y, z = .385 * d.z;
  if (z < 0) z *= 1 - .4 * low ** 1.5; else z += .035 * low * low;
  const w = smooth(.05, .5, d.z);
  if (w) for (const f of FORM) { let [cx, cy, sx, sy, a] = f; if (isNose(f)) { cx *= L.nose; sx *= L.nose; } for (const s of cx ? [-1, 1] : [1]) z += w * a * Math.exp(-(((x - s * cx) / sx) ** 2) - ((y - cy) / sy) ** 2); }
  return V(x, y, z);
}
function faceMesh(mat) {
  const g = new T.SphereGeometry(1, 150, 150), p = g.attributes.position, uv = g.attributes.uv, d = V();
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); const q = surface(d); p.setXYZ(i, q.x, q.y, q.z); uv.setXY(i, q.x / .8 + .5, q.y + .5); }
  g.computeVertexNormals(); return new T.Mesh(g, mat);
}

/* ---------- the face, as a painting (units match the surface, y up) ---------- */
/* mood: smile, laugh, think or calm. shut: mid-blink */
function paint(shut, mood = 'smile') {
  const laugh = mood === 'laugh', think = mood === 'think', calm = mood === 'calm', closed = shut || laugh;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1280; const x = c.getContext('2d'), K = 1280;
  x.fillStyle = skinTone(L.skin); x.fillRect(0, 0, 1024, 1280); x.setTransform(K, 0, 0, -K, 512, 640); x.lineCap = x.lineJoin = 'round';
  const glow = (cx, cy, rx, ry, col, a) => { x.save(); x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.5, `rgba(${col},${a * .45})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); };
  const soft = (px, fn) => {
    if ('filter' in x) { x.save(); x.filter = `blur(${px}px)`; fn(); x.restore(); return; }
    for (let i = 0; i < 10; i++) { x.save(); x.globalAlpha = .17; x.translate(Math.cos(i * 2.4) * px * (i + 1) / 10 / K, Math.sin(i * 2.4) * px * (i + 1) / 10 / K); fn(); x.restore(); }   // Safari has no canvas blur
  };
  const shade = '112,56,38', light = '246,196,162', rose = '200,92,78';
  glow(0, .24, .2, .13, light, .34); glow(0, -.05, .035, .13, light, .5); glow(0, -.12, .036, .03, light, .55); glow(0, -.43, .07, .05, light, .28);
  for (const s of [-1, 1]) {
    glow(s * .185, -.1, .1, .075, light, .4); glow(s * .2, -.135, .12, .085, rose, .26); glow(s * .33, -.28, .12, .22, shade, .3);
    glow(s * .145, .03, .1, .04, shade, .34); glow(s * .05, .03, .03, .06, shade, .16); glow(s * .068, -.125, .018, .035, shade, .3); glow(s * .045, -.128, .02, .02, light, .3);
    soft(5, () => { x.strokeStyle = `rgba(${shade},.17)`; x.lineWidth = .006; x.beginPath(); x.moveTo(s * .068, -.15); x.quadraticCurveTo(s * .135, -.175, s * .168, -.235); x.stroke(); });
  }
  glow(0, -.17, .045, .012, shade, .28); glow(0, -.372, .07, .014, shade, .3);
  for (const s of [-1, 1]) soft(2, () => { x.fillStyle = 'rgba(70,28,20,.75)'; x.beginPath(); x.ellipse(s * .026, -.158, .0135, .0062, s * .35, 0, 7); x.fill(); });

  for (const s of [-1, 1]) {
    // brow: full, softly arched, tapering outwards
    soft(2.2, () => { const up = think && s > 0 ? .028 : laugh ? .012 : 0; x.translate(0, .078 + up); x.scale(1, L.brows); x.translate(0, -.078); x.fillStyle = 'rgba(30,18,15,.88)'; x.beginPath(); x.moveTo(s * .053, .083); x.bezierCurveTo(s * .1, .103, s * .17, .116, s * .25, .064); x.bezierCurveTo(s * .18, .087, s * .11, .076, s * .057, .057); x.quadraticCurveTo(s * .043, .068, s * .053, .083); x.fill(); });
    // eye: almond, lined with kohl
    x.save(); x.translate(s * .142, -.002); x.scale(s * 1.06 * L.eyes, .9 * L.eyes * (calm ? .86 : 1)); const gx = think ? s * .02 : 0, gy = think ? .012 : 0;
    const inn = [-.074, -.012], out = [.082, .012];
    const upper = () => x.bezierCurveTo(-.045, .036, .035, .056, ...out), lower = () => x.bezierCurveTo(.05, -.03, -.03, -.043, ...inn);
    if (closed) {
      soft(1.2, () => { x.strokeStyle = '#1a0e0c'; x.lineWidth = .011; x.beginPath(); x.moveTo(...inn); laugh ? x.bezierCurveTo(-.03, .036, .04, .042, ...out) : x.bezierCurveTo(-.03, -.036, .045, -.03, ...out); x.stroke(); });
    } else {
      soft(6, () => { x.strokeStyle = 'rgba(64,28,20,.6)'; x.lineWidth = .024; x.beginPath(); x.moveTo(...inn); upper(); x.stroke(); });
      x.save(); x.beginPath(); x.moveTo(...inn); upper(); lower(); x.closePath(); x.fillStyle = '#f7f1ec'; x.fill(); x.clip();
      x.save(); x.translate(gx, gy);
      x.fillStyle = '#24120d'; x.beginPath(); x.arc(.004, .003, .036, 0, 7); x.fill();
      const g = x.createRadialGradient(.004, -.014, .002, .004, .003, .034); g.addColorStop(0, '#54301f'); g.addColorStop(.7, '#2c160f'); g.addColorStop(1, '#24120d'); x.fillStyle = g; x.beginPath(); x.arc(.004, .003, .032, 0, 7); x.fill();
      x.fillStyle = '#0c0606'; x.beginPath(); x.arc(.004, .003, .0165, 0, 7); x.fill();
      x.restore();
      soft(5, () => { x.strokeStyle = 'rgba(30,12,10,.6)'; x.lineWidth = .02; x.beginPath(); x.moveTo(...inn); upper(); x.stroke(); });
      x.fillStyle = '#fff'; x.beginPath(); x.arc(.004 + gx + s * .013, .016 + gy, .0085, 0, 7); x.fill(); x.globalAlpha = .5; x.beginPath(); x.arc(.004 - s * .012, -.012, .004, 0, 7); x.fill(); x.restore();
      soft(.8, () => {
        x.fillStyle = '#140a09'; x.beginPath(); x.moveTo(-.079, -.014); x.bezierCurveTo(-.046, .044, .034, .067, .098, .023); x.bezierCurveTo(.04, .05, -.044, .033, -.079, -.014); x.fill();
        x.strokeStyle = 'rgba(20,10,9,.9)'; x.lineWidth = .0085; x.beginPath(); x.moveTo(...out); lower(); x.stroke();
      });
      soft(1.6, () => { x.strokeStyle = 'rgba(82,38,26,.75)'; x.lineWidth = .0045; x.beginPath(); x.moveTo(-.066, .016); x.bezierCurveTo(-.036, .058, .036, .078, .088, .04); x.stroke(); });
    }
    x.restore();
  }

  // the smile: wide, teeth showing, a full lower lip
  const cx = .142, cy = -.226; x.save(); x.scale(L.smile * (laugh ? 1.04 : calm || think ? .84 : 1), 1);
  soft(5, () => { x.strokeStyle = `rgba(${shade},.4)`; x.lineWidth = .009; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * (cx - .002), cy - .008); x.quadraticCurveTo(s * (cx + .013), cy + .002, s * (cx + .014), cy + .016); x.stroke(); } });
  const lip = x.createLinearGradient(0, -.21, 0, -.365); lip.addColorStop(0, '#a4584e'); lip.addColorStop(.45, '#b4675d'); lip.addColorStop(.8, '#cd8379'); lip.addColorStop(1, '#b06457');
  if (calm || think) {                                   // lips together, still smiling
    const full = L.lips;
    soft(1.2, () => { x.fillStyle = lip; x.beginPath(); x.moveTo(-.135, -.238); x.bezierCurveTo(-.08, -.25, -.04, -.262 + .034 * full, -.017, -.262 + .03 * full); x.quadraticCurveTo(0, -.262 + .022 * full, .017, -.262 + .03 * full); x.bezierCurveTo(.04, -.262 + .034 * full, .08, -.25, .135, -.238); x.bezierCurveTo(.08, -.29, .045, -.268 - .055 * full, 0, -.268 - .055 * full); x.bezierCurveTo(-.045, -.268 - .055 * full, -.08, -.29, -.135, -.238); x.fill(); });
    soft(1.4, () => { x.strokeStyle = 'rgba(84,30,28,.85)'; x.lineWidth = .0055; x.beginPath(); x.moveTo(-.138, -.235); x.bezierCurveTo(-.07, -.27, .07, -.27, .138, -.235); x.stroke(); });
    glow(0, -.302, .05, .012, '255,214,200', .5);
  } else {
    if (laugh) { x.translate(0, cy); x.scale(1, 1.28); x.translate(0, -cy); }
  soft(1.2, () => { x.fillStyle = lip; x.beginPath(); x.moveTo(-cx, cy); const tp = -.25 + .026 * L.lips, bt = -.299 - .053 * L.lips; x.bezierCurveTo(-.085, -.228, -.045, tp + .004, -.017, tp); x.quadraticCurveTo(0, tp - .007, .017, tp); x.bezierCurveTo(.045, tp + .004, .085, -.228, cx, cy); x.bezierCurveTo(.115, -.31, .06, bt, 0, bt); x.bezierCurveTo(-.06, bt, -.115, -.31, -cx, cy); x.fill(); });
  const mouth = () => { x.beginPath(); x.moveTo(-cx + .012, cy - .004); x.bezierCurveTo(-.075, -.247, -.03, -.251, 0, -.253); x.bezierCurveTo(.03, -.251, .075, -.247, cx - .012, cy - .004); x.bezierCurveTo(.1, -.28, .05, -.299, 0, -.299); x.bezierCurveTo(-.05, -.299, -.1, -.28, -cx + .012, cy - .004); x.closePath(); };
  x.save(); mouth(); x.fillStyle = '#4a1a18'; x.fill(); x.clip();
  x.fillStyle = '#fdf9f3'; x.beginPath(); x.moveTo(-.118, -.225); x.lineTo(.118, -.225); x.bezierCurveTo(.095, -.278, .05, -.295, 0, -.295); x.bezierCurveTo(-.05, -.295, -.095, -.278, -.118, -.225); x.fill();
  x.strokeStyle = 'rgba(140,96,84,.28)'; x.lineWidth = .0018; for (const t of [0, .029, .054, .076, .094]) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * t, -.23); x.lineTo(s * t * .97, -.312); x.stroke(); }
  soft(4, () => { x.strokeStyle = 'rgba(90,40,34,.3)'; x.lineWidth = .006; mouth(); x.stroke(); }); x.restore();
  glow(0, -.324, .055, .011, '255,214,200', .6);
  }
  x.restore();
  // the small bindi
  soft(.6, () => { x.fillStyle = '#2a0e10'; x.beginPath(); x.arc(0, .098, .0082, 0, 7); x.fill(); });
  // a soft hairline
  soft(7, () => { x.fillStyle = HAIR; x.beginPath(); x.moveTo(-.4, .5); x.lineTo(-.4, -.05); x.lineTo(-.352, -.05); x.bezierCurveTo(-.35, .2, -.25, .33, -.022, .39); x.bezierCurveTo(.23, .33, .35, .2, .352, -.05); x.lineTo(.4, -.05); x.lineTo(.4, .5); x.fill(); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- the hair ---------- */
const E = [.372, .512, .43];                              // the shape it lies on
const onHead = (d, k = 1) => V(d.x * E[0] * k, d.y * E[1] * k, d.z * E[2] * k);
const dir = (az, el) => V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
const slerp = (a, b, k) => { const w = Math.acos(clamp(a.dot(b), -1, 1)), s = Math.sin(w); return a.clone().multiplyScalar(Math.sin((1 - k) * w) / s).addScaledVector(b, Math.sin(k * w) / s); };

function strands() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 8; const x = c.getContext('2d');
  for (let i = 0; i < 128; i++) { const v = 192 + rnd() * 63 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, 8); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t;
}
/* one lock: a soft flat ribbon that tapers to a point. Locks are gathered into one mesh */
function lock(out, pts, wide, thick, tint) {
  const N = 34, M = 8, cv = new T.CatmullRomCurve3(pts, false, 'centripetal'), P = cv.getPoints(N), start = out.p.length / 3, t = V(), n = V(), b = V();
  for (let i = 0; i <= N; i++) {
    const k = i / N; t.copy(P[Math.min(N, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize();
    n.set(P[i].x, Math.max(0, P[i].y) * .7, P[i].z).normalize(); n.addScaledVector(t, -n.dot(t)).normalize(); b.crossVectors(t, n);
    const w = wide * smooth(-.12, .16, k) * (1 - .97 * smooth(.66, 1, k) ** 1.7) * (1 + .18 * Math.sin(k * 9 + tint * 20)), h = thick * smooth(-.1, .2, k) * (1 - .85 * smooth(.7, 1, k));
    for (let j = 0; j <= M; j++) { const a = j / M * Math.PI * 2, cb = Math.cos(a) * w, cn = Math.sin(a) * h; out.p.push(P[i].x + b.x * cb + n.x * cn, P[i].y + b.y * cb + n.y * cn, P[i].z + b.z * cb + n.z * cn); out.u.push(j / M * wide * 9 + tint, k); out.c.push(tint, tint, tint); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = start + i * (M + 1) + j, c = a + M + 1; out.i.push(a, a + 1, c, a + 1, c + 1, c); }
}
/* yaw, lift: how the head sits on the shoulders, so the hair can drape over them */
function hair(yaw, lift, uniforms) {
  const out = {p: [], u: [], c: [], i: []}, turn = Math.PI + yaw, Y = V(0, 1, 0);
  const drape = (p, side, off) => {                       // keep a point off the neck, shoulders and chest
    const q = p.clone().applyAxisAngle(Y, turn), y = q.y + lift, k = smooth(1.14, .84, y), rx = mix(.15, .47, k), rz = mix(.14, .275, k) + off;
    const near = Math.sqrt(Math.max(.12, 1 - Math.min(1, Math.abs(q.x) / rx) ** 2)) * rz;
    if (side > 0 ? q.z < near : q.z > -near) q.z = mix(q.z, side * near, smooth(1.2, .98, y));
    return q.applyAxisAngle(Y, -turn);
  };
  const clear = (p, gap) => {                             // and off the cheeks and jaw
    const v = clamp(p.y < 0 ? -p.y / .452 : p.y / .475), c = Math.sqrt(Math.max(0, 1 - v * v)), l = p.y < 0 ? v : 0, r = Math.hypot(p.x, p.z) || 1e-4, sx = Math.abs(p.x) / r, cz = p.z / r;
    const X = .35 * L.face * c * (1 - .2 * L.jaw * l ** 2.4) + .012 * c, Z = cz > 0 ? .385 * c + .03 : .385 * c * (1 - .4 * l ** 1.5), need = 1 / Math.hypot(sx / Math.max(.02, X), cz / Math.max(.02, Z)) + gap;
    if (c > .05 && r < need) { p.x *= need / r; p.z *= need / r; } return p;
  };
  const add = (s, az, layer, len, wide, wave) => {
    len *= L.length; wave *= L.wave; layer = (layer + .6) * L.volume - .6;
    const u = az / Math.PI, psi = (37 + u * 98 + rnd() * 5) * RAD, k = 1 + layer * .028;
    const a = V(0, Math.sin(psi), Math.cos(psi)), b = dir(s * az, -.04), pts = [];
    const cling = .42 * (1 - smooth(75, 125, az / RAD)), hug = (q, m) => { q.z += cling * Math.sin(m * Math.PI) ** 1.2; q.y -= cling * .1 * Math.sin(m * Math.PI); return q.normalize(); };
    const root = onHead(a, .985 + layer * .02); root.x = -.022 + s * .008; pts.push(root);
    for (const m of [.18, .4, .62, .82, 1]) pts.push(clear(onHead(hug(slerp(a, b, m), m), k + .03 * Math.sin(m * Math.PI) - .03 * m * m), .022 + layer * .02));
    const e = pts.at(-1), ph = rnd() * .5 + az * 1.1, tx = Math.cos(s * az), tz = -Math.sin(s * az), zt = e.clone().applyAxisAngle(Y, turn).z, side = zt > .02 ? 1 : -1;
    for (let i = 1; i <= 9; i++) {
      const v = i / 9, y = e.y - v * len, amp = wave * smooth(.2, .8, v), w = Math.sin(v * 7.4 + ph) * amp, tuck = 1 - .24 * Math.sin(Math.min(1, v * 1.9) * Math.PI);
      pts.push(drape(clear(V(e.x * tuck + tx * w, y, e.z * tuck + tz * w), .02 + layer * .02), side, .035 + layer * .028 + .02 * Math.sin(v * 6 + ph)));
    }
    lock(out, pts, wide, .012 + wide * .1, .86 + rnd() * .28);
  };
  for (const s of [-1, 1]) {
    for (let i = 0; i < 15; i++) add(s, (80 + i * 7.1) * RAD, 0, 1.12 + rnd() * .06, .115, .06);
    for (let i = 0; i < 14; i++) add(s, (79 + i * 7.7 + rnd() * 3) * RAD, .7, 1.12 + rnd() * .1, .1 + rnd() * .03, .075);
    for (let i = 0; i < 12; i++) add(s, (78 + i * 8.8 + rnd() * 6) * RAD, 1.2, 1.08 + rnd() * .16, .06 + rnd() * .03, .09);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(out.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(out.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(out.c, 3)); g.setIndex(out.i); g.computeVertexNormals();
  const m = new T.MeshStandardMaterial({color: '#241a1a', map: strands(), vertexColors: true, roughness: .4, side: T.DoubleSide});
  const sway = sh => { Object.assign(sh.uniforms, uniforms); sh.vertexShader = 'uniform vec3 uSway;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat hk = smoothstep(.05, 1.15, -position.y); transformed.xz += uSway.xz * hk * hk; transformed.y += uSway.y * hk;'); };
  m.onBeforeCompile = sway; const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
  o.customDepthMaterial = new T.MeshDepthMaterial({depthPacking: T.RGBADepthPacking}); o.customDepthMaterial.onBeforeCompile = sway;
  // the scalp underneath, open at the face
  const sg = new T.SphereGeometry(1, 72, 56), p = sg.attributes.position, d = V(), keep = [], idx = sg.index.array;
  const bare = i => { d.fromBufferAttribute(p, i).normalize(); const az = Math.abs(Math.atan2(d.x, d.z)) / RAD, el = Math.asin(d.y) / RAD; return el < -32 || (az < 78 && el < 68 - (az / 78) ** 2 * 38); };
  for (let i = 0; i < idx.length; i += 3) if (![0, 1, 2].some(j => bare(idx[i + j]))) keep.push(idx[i], idx[i + 1], idx[i + 2]);
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); const q = onHead(d, .972); p.setXYZ(i, q.x, q.y, q.z); }
  sg.setIndex(keep); const scalp = new T.Mesh(sg, new T.MeshStandardMaterial({color: HAIR, roughness: .7})); scalp.receiveShadow = true;
  return [o, scalp];
}

export function makeHead(yaw, lift, look = {}) {
  L = {...LOOKS, ...look}; L.nose *= 1.14; L.smile *= 1.08; L.face *= 1.03; seed = 7; const mine = L, moods = {};
  const face = (mood, shut) => moods[mood + shut] ||= (L = mine, paint(shut, mood));
  let mood = 'smile'; const skin = new T.MeshStandardMaterial({map: face(mood, false), roughness: .74}), uniforms = {uSway: {value: V()}}; face(mood, true);
  const inner = new T.Group(), f = faceMesh(skin); f.castShadow = f.receiveShadow = true;
  inner.add(f, ...hair(yaw, lift, uniforms)); inner.rotation.y = Math.PI;
  const h = new T.Group(); h.add(inner);
  return {h, blink: on => { skin.map = face(mood, on); }, mood: m => { mood = m; skin.map = face(m, false); }, sway: uniforms.uSway.value};
}
