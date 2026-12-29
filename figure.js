/* Sathyasri in 3D, climbing her ladder. One unit = the gap between two rungs; a chapter is two rungs. */
import * as T from './vendor/three.module.min.js';
import {makeHead, SKIN, skinTone} from './her.js';

const C = {top: '#dfa040', jean: '#332873', lav: '#dad7f4', white: '#fcfbf7', gold: '#d9a441', silver: '#c9ccd6', dark: '#15102e'};
const YAW = -112 * Math.PI / 180;                       // where we stand: beside her, a little in front
const V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
const mat = (color, o = {}) => new T.MeshStandardMaterial({color, roughness: .72, metalness: 0, ...o});
const mesh = (g, m, p, s) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); if (s) o.scale.set(...s); o.castShadow = o.receiveShadow = true; return o; };
const ball = (r, m, p, s) => mesh(new T.SphereGeometry(r, 32, 24), m, p, s);
const pill = (r, l, m, p) => mesh(new T.CapsuleGeometry(r, l, 8, 20), m, p);
const cone = (a, b, l, m, p) => mesh(new T.CylinderGeometry(b, a, l, 28), m, p);   // a at the start of the bone, b at the end
const ring = (r, t, m, p, arc = Math.PI * 2) => mesh(new T.TorusGeometry(r, t, 12, 40, arc), m, p);
const group = (...a) => { const g = new T.Group(); g.add(...a); return g; };
const ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };

function floral(u, v) {                                 // the top from the photo: mustard with big lilac-pink blooms
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = C.top; x.fillRect(0, 0, 512, 512);
  const all = (cx, cy, fn) => { for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { x.save(); x.translate(cx + ox, cy + oy); fn(); x.restore(); } };
  for (const [cx, cy, r, a] of [[110, 120, 92, .3], [360, 70, 74, 1.4], [250, 300, 96, 2.2], [450, 330, 80, .8], [90, 410, 78, 1.9], [330, 480, 62, .1]]) all(cx, cy, () => {
    x.rotate(a);
    for (let i = 0; i < 7; i++) { x.save(); x.rotate(i * .898); x.fillStyle = i % 2 ? '#ecd9e0' : '#e2c8d6'; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(r * .5, -r * .34, r * 1.05, -r * .26, r, 0); x.bezierCurveTo(r * 1.05, r * .26, r * .5, r * .34, 0, 0); x.fill(); x.strokeStyle = 'rgba(164,96,120,.6)'; x.lineWidth = 2.4; x.stroke(); x.beginPath(); x.moveTo(r * .15, 0); x.lineTo(r * .8, 0); x.stroke(); x.restore(); }
    x.fillStyle = '#b9718c'; x.beginPath(); x.arc(0, 0, r * .13, 0, 7); x.fill();
  });
  for (const [cx, cy, a] of [[230, 160, .4], [470, 190, 2], [190, 480, 1], [20, 270, 2.6], [350, 400, .2]]) all(cx, cy, () => { x.rotate(a); x.fillStyle = '#f0e0dc'; for (const k of [-1, 0, 1]) { x.beginPath(); x.ellipse(k * 24, Math.abs(k) * 9, 17, 8, k * .6, 0, 7); x.fill(); } });
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.repeat.set(u, v); return t;
}

/* what she carries in each chapter */
function props() {
  const violet = mat(C.jean), lav = mat(C.lav), white = mat(C.white), gold = mat(C.gold, {metalness: .5, roughness: .35}), dark = mat(C.dark);
  const board = mesh(new T.BoxGeometry(.98, .045, .98), dark, [0, .13, 0]); board.rotation.y = Math.PI / 4;
  const cap = group(mesh(new T.CylinderGeometry(.36, .43, .24, 32), dark), board, ball(.03, gold, [0, .17, 0]), pill(.012, .3, gold, [-.44, -.03, 0]), pill(.03, .08, gold, [-.44, -.22, 0])); cap.position.set(0, .5, .07); cap.rotation.x = .2;
  const bag = group(mesh(new T.CapsuleGeometry(.3, .36, 8, 24), lav, [0, 0, 0], [1, 1, .62]), mesh(new T.CapsuleGeometry(.19, .16, 8, 20), violet, [0, -.14, .13], [1, .8, .5]), ring(.08, .02, violet, [0, .5, 0])); bag.position.set(0, .5, .52);
  for (const s of [-1, 1]) { const st = ring(.215, .036, violet, [s * .2, .3, -.4]); st.rotation.y = Math.PI / 2; st.scale.set(1.2, 1.2, 1); bag.add(st); }
  const badge = group(mesh(new T.BoxGeometry(.24, .3, .025), white, [0, .42, -.29]), mesh(new T.BoxGeometry(.24, .1, .03), violet, [0, .52, -.29]), ball(.045, lav, [0, .4, -.3], [1, 1, .3]));
  for (const k of [-1, 1]) { const st = pill(.017, .4, violet, [k * .085, .77, -.215]); st.rotation.set(-.3, 0, k * -.33); badge.add(st); }
  const band = ring(.5, .03, dark, [0, .06, .02], Math.PI), mic = ring(.3, .014, dark, [-.4, -.1, -.02], Math.PI * .5); mic.rotation.set(0, Math.PI / 2, Math.PI); 
  const set = group(band, ball(.026, dark, [-.4, -.4, -.02])); set.remove(set.children[1]);
  for (const s of [-1, 1]) { const e = mesh(new T.CylinderGeometry(.12, .12, .09, 28), violet, [s * .47, 0, -.01]); e.rotation.z = Math.PI / 2; set.add(e); }
  const boom = pill(.014, .3, dark, [-.4, -.2, -.2]); boom.rotation.x = 1.1; set.add(boom, ball(.036, dark, [-.36, -.27, -.35]));
  return {cap, bag, badge, set};
}
// chapters:   2nd year  self-taught  Snatched  Xfluence  RedPositive  trainee            junior     mentor   senior     next
const WEARS = [['cap'], ['cap'], ['bag'], ['bag'], ['bag'], ['cap', 'badge'], ['badge'], ['set'], ['badge'], ['badge']];

/* sheet: she stands on her own, without the ladder, for the character sheet */
export function createFigure(canvas, chapters, {sheet = false, look = {}} = {}) {
  const gl = new T.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'low-power'});
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 60);
  scene.add(new T.HemisphereLight('#ffffff', '#e2cfd2', 2.2));
  const sun = new T.DirectionalLight('#fff3e2', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0008; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, {left: -3, right: 3, top: 3.5, bottom: -3, near: .5, far: 16}); scene.add(sun, sun.target);
  const rim = new T.DirectionalLight('#d8cff0', .6); scene.add(rim, rim.target);

  /* the ladder */
  const last = (chapters - 1) * 2, lo = -14, hi = last + 4, rail = mat(C.jean, {roughness: .5});
  for (const s of [-1, 1]) scene.add(mesh(new T.CylinderGeometry(.062, .062, hi - lo + .6, 20), rail, [s * .74, (hi + lo + .6) / 2, 0]));
  const done = mat(C.jean, {roughness: .5}), ahead = mat('#bdb5ea', {roughness: .6}), rungs = [];
  const bar = new T.CylinderGeometry(.05, .05, 1.48, 16); bar.rotateZ(Math.PI / 2);
  for (let i = lo; i <= hi; i++) { const r = mesh(bar, ahead, [0, i, 0]); rungs.push([i, r]); scene.add(r); }

  if (sheet) scene.children.filter(o => o.isMesh).forEach(o => { o.visible = false; });

  /* her */
  const skin = mat(SKIN, {roughness: .58}), cloth = new T.MeshStandardMaterial({map: floral(2, 1), roughness: .8}), sleeve = new T.MeshStandardMaterial({map: floral(1, .5), roughness: .8}), jean = mat(C.jean, {roughness: .85}), shoe = mat(C.white), sole = mat('#b3aae6');
  const body = new T.Group(); scene.add(body);
  const pts = [[.365, -.2], [.362, -.08], [.325, .1], [.262, .32], [.268, .46], [.3, .66], [.305, .8], [.25, .93], [.13, 1.0], [.105, 1.03]].map(p => new T.Vector2(...p));
  const torso = new T.Group(); body.add(torso);
  const gold = mat(C.gold, {metalness: .75, roughness: .28}), steel = mat(C.silver, {metalness: .35, roughness: .3});
  torso.add(mesh(new T.LatheGeometry(new T.SplineCurve(pts).getPoints(48), 48), cloth, null, [1, 1, .74]), ball(.3, jean, [0, -.16, 0], [.98, .6, .7]), cone(.1, .088, .36, skin, [0, 1.12, -.01]));
  // the open collar, a little skin and the gold chain
  const line = new T.SplineCurve(pts).getPoints(80), chest = (x, y, out) => { let k = line.findIndex(q => q.y >= y); k = k < 1 ? line.length - 1 : k; const r = Math.max(line[k].x, .1); return V(x, y, -(Math.sqrt(Math.max(.0004, r * r - x * x)) * .74 + out)); };
  const patch = (m, rows) => { const p = [], ix = [], n = rows[0].length; rows.forEach(l => l.forEach(q => p.push(q.x, q.y, q.z))); for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < n - 1; k++) { const o = i * n + k; ix.push(o, o + n, o + 1, o + 1, o + n, o + n + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(p.filter((_, i) => i % 3 < 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return mesh(g, m); };
  const steps = [...Array(17)].map((_, i) => i / 16), half = y => .098 * Math.min(1, (y - .7) / .24) ** .85;
  const open = patch(new T.MeshStandardMaterial({color: SKIN, side: T.DoubleSide, roughness: .7}), steps.map(k => { const y = .702 + k * .29; return [...Array(9)].map((_, i) => chest((i / 4 - 1) * half(y), y, .005)); })); open.castShadow = false; torso.add(open);
  const band = new T.MeshStandardMaterial({color: '#e6b765', side: T.DoubleSide, roughness: .8});
  for (const s of [-1, 1]) torso.add(patch(band, steps.map(k => { const y = .69 + k * .3; return [0, .5, 1].map(i => chest(s * (half(Math.max(.7, y)) - .004 + i * .032), y - i * .012, .009 + Math.sin(i * Math.PI) * .008)); })));
  torso.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3([-1, -.8, -.55, -.28, 0, .28, .55, .8, 1].map(k => chest(k * .092, .845 + k * k * .125, .013))), 40, .0055, 8), gold));
  const LOOK = sheet ? 0 : .88, LIFT = 1.55, neck = new T.Group(); neck.position.set(0, LIFT, -.045); torso.add(neck);
  const P = props(), pop = {}; for (const k in P) { torso.add(P[k]); pop[k] = 0; }
  let H; function restyle(l) {
    if (H) { neck.remove(H.h); H.h.traverse(o => { if (o.geometry && !Object.values(P).some(g => g.getObjectById(o.id))) o.geometry.dispose(); }); }
    H = makeHead(LOOK, LIFT, l); H.h.scale.setScalar(1.1); neck.add(H.h); H.h.add(P.cap, P.set); skin.color.set(skinTone(l.skin || 1)); open.material.color.copy(skin.color);
  }
  restyle(look);

  const LEG = .87, ARM = .62, limbs = [];
  for (const s of [-1, 1]) {                            // s = -1 is her left, the side we see
    const arm = {s, up: group(cone(.105, .118, ARM * .86, sleeve, [0, -ARM * .07, 0]), ball(.118, sleeve, [0, -ARM / 2, 0]), cone(.078, .072, ARM * .3, skin, [0, ARM * .34, 0])), low: group(cone(.074, .047, ARM - .04, skin), ball(.075, skin, [0, -ARM / 2 + .01, 0])), hand: new T.Group()};
    // a hand closed round the rung, and an open one for the wave
    const grip = group(ball(.07, skin, [0, .012, .03], [1, .85, 1.1])), flat = group(ball(.068, skin, [0, .05, 0], [1, 1.2, .5]));
    for (let i = 0; i < 4; i++) { const f = ring(.062, .0195, skin, [(i - 1.5) * .036, 0, -.07], Math.PI * 1.15); f.rotation.set(0, -Math.PI / 2, 0); grip.add(f); const o = pill(.0175, .085, skin, [(i - 1.5) * .034, .17 - Math.abs(i - 1.4) * .012, 0]); o.rotation.z = (1.5 - i) * .1; flat.add(o); }
    const th = pill(.021, .06, skin, [-s * .062, .0, -.03]); th.rotation.set(1.1, 0, 0); grip.add(th); const to = pill(.02, .055, skin, [.08, .075, 0]); to.rotation.z = -.75; flat.add(to);
    arm.grip = grip; arm.flat = flat; flat.visible = false; arm.hand.add(grip, flat);
    if (s < 0) { const w = ring(.056, .019, steel); w.scale.z = 1.5; w.rotation.x = Math.PI / 2; const f = mesh(new T.CylinderGeometry(.044, .044, .022, 28), steel, [-.068, 0, 0]), d = mesh(new T.CylinderGeometry(.034, .034, .026, 28), mat(C.white), [-.068, 0, 0]); f.rotation.z = d.rotation.z = Math.PI / 2; const g = group(w, f, d); g.position.y = .2; arm.low.add(g); }
    else { const g = ring(.06, .006, gold); for (let i = 0; i < 9; i++) g.add(ball(.014, gold, [Math.cos(i * .698) * .06, Math.sin(i * .698) * .06, 0])); g.rotation.x = Math.PI / 2; g.position.y = .18; arm.low.add(g); }
    const leg = {s, up: group(cone(.165, .118, LEG, jean), ball(.166, jean, [0, -LEG / 2, 0])), low: group(cone(.116, .1, LEG - .06, jean, [0, -.03, 0]), ball(.1175, jean, [0, -LEG / 2, 0])), foot: group(mesh(new T.CapsuleGeometry(.1, .2, 8, 20), shoe, [0, .05, -.03], [1, 1, .9]), mesh(new T.CapsuleGeometry(.104, .2, 8, 20), sole, [0, .012, -.03], [1, 1, .62]))};
    leg.foot.children.forEach(m => { m.rotation.x = Math.PI / 2; });
    scene.add(arm.up, arm.low, arm.hand, leg.up, leg.low, leg.foot); limbs.push({arm, leg});
  }
  // two bones from a to b, bending towards the pole; 'up' geometry runs along +y
  const d = V(), pole = V(), mid = V(), q = V();
  function reach(a, b, px, py, pz, L, A, B) {
    d.copy(b).sub(a); let n = d.length(); if (n > L * 1.995) { d.multiplyScalar(L * 1.995 / n); b.copy(a).add(d); n = L * 1.995; } d.normalize();
    pole.set(px, py, pz); pole.addScaledVector(d, -pole.dot(d)).normalize();
    mid.copy(a).addScaledVector(d, n / 2).addScaledVector(pole, Math.sqrt(Math.max(0, L * L - n * n / 4)));
    A.position.copy(a).add(mid).multiplyScalar(.5); A.quaternion.setFromUnitVectors(UP, q.copy(mid).sub(a).normalize());
    B.position.copy(b).add(mid).multiplyScalar(.5); B.quaternion.setFromUnitVectors(UP, q.copy(b).sub(mid).normalize());
  }
  // each hand and foot holds a rung, then swings up two
  const hold = (p, late) => { const u = p - late, k = Math.floor(u / 2), f = u - k * 2, m = ease((f - .08) / .84); return {y: k * 2 + late + m * 2, lift: f < 1 ? Math.sin(m * Math.PI) : 0}; };

  let W = 0, HH = 0, U = 1, foot = .7, vel = 0, was = null, swing = 0, sv = 0, wave = 0, tl = 0;
  const a = V(), b = V();
  function size(w, h, unit, footAt) { W = w; HH = h; U = unit; foot = footAt; gl.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl.setSize(w, h, false); }

  /* p: height in rungs, step: chapter, t: seconds */
  function draw(p, step, t, still) {
    const dt = Math.min(.05, Math.max(.001, t - tl)); tl = t; if (was === null) was = p;
    vel += ((p - was) / dt - vel) * .2; was = p; if (still) vel = 0;
    const life = still ? 0 : 1, breath = Math.sin(t * 2) * .012 * life, sway = Math.sin(p * Math.PI);
    const top = p + foot * HH / U, cx = .5; // she and the ladder sit centred together
    cam.left = -W / U / 2; cam.right = W / U / 2; cam.top = top; cam.bottom = top - HH / U; cam.updateProjectionMatrix();
    cam.position.set(Math.sin(YAW) * 20 + Math.cos(YAW) * cx, 0, Math.cos(YAW) * 20 - Math.sin(YAW) * cx); cam.rotation.set(0, YAW, 0);
    sun.position.set(-6, p + 6.5, -1.5); sun.target.position.set(0, p + 1.8, .5); rim.position.set(3, p + 4, 6); rim.target.position.set(0, p + 1.8, .5);
    for (const [i, r] of rungs) r.material = i <= p + .3 ? done : ahead;

    const hipY = p + 1.6 + Math.abs(sway) * .05, hipZ = 1.02;
    body.position.set(sway * .05, hipY, hipZ); torso.rotation.set(-.02, .4 + sway * .08, sway * -.05); torso.scale.y = 1 + breath;
    wave += ((step === chapters - 1 ? 1 : 0) - wave) * (still ? 1 : .08);
    for (const {arm, leg} of limbs) {
      const {s} = arm, f = hold(p, s < 0 ? 0 : 1 - 2), g = hold(p, s < 0 ? 0 : -1);
      // foot: her left on even rungs, her right on odd. A foot swings from hip-low to one rung above the other
      a.set(s * .17 + sway * .05, hipY - .02, hipZ); b.set(s * .24, f.y + .13, .2 + f.lift * .34);
      reach(a, b, s * .75, .35, -.7, LEG, leg.up, leg.low); leg.foot.position.set(b.x, b.y - .07, b.z - .04); leg.foot.rotation.set(f.lift * -.5, s * -.12, 0);
      a.set(s * .275, .83, 0).applyEuler(torso.rotation).add(body.position); b.set(s * .4, g.y + 2, .07 + g.lift * .3);
      let px = s * .8, py = -.8, pz = .5;
      if (s < 0 && wave > .001) { q.set(-.78, p + 3.35 + Math.sin(t * 1.3) * .02, 1.2 + Math.sin(t * 7) * .13 * life); b.lerp(q, ease(wave)); px = -.6; pz = .8; }
      reach(a, b, px, py, pz, ARM, arm.up, arm.low); const flat = s < 0 && wave > .5; arm.flat.visible = flat; arm.grip.visible = !flat; arm.hand.position.copy(b);
      if (flat) { arm.hand.rotation.set(0, YAW + Math.PI, 0); arm.hand.rotateZ(Math.sin(t * 7) * .22 * life); } else arm.hand.rotation.set(g.lift * -.6, 0, 0);
    }
    // she glances up while climbing and back at us when she lands
    const busy = Math.min(1, Math.abs(vel) * .5);
    neck.rotation.set(busy * .14 - .03 + Math.sin(t * .9) * .018 * life, LOOK - busy * .22 + Math.sin(t * .6) * .045 * life, Math.sin(t * .8) * .025 * life - .07);
    H.blink(!still && t % 3.7 < .13);
    sv += ((-vel * .05 - swing) * 60 - sv * 6) * dt; swing = Math.min(.3, Math.max(-.3, swing + sv * dt)); if (still) swing = 0;
    H.sway.set(sway * -.05 + Math.sin(t * 1.5) * .012 * life, swing * .35, swing * .5 + Math.sin(t * 1.1 + 1) * .012 * life);
    const on = WEARS[step] || []; for (const k in P) { const w = on.includes(k) ? 1 : 0; pop[k] += (w - pop[k]) * (still ? 1 : .16); P[k].visible = pop[k] > .02; P[k].scale.setScalar(Math.max(.02, pop[k] * (1 + Math.sin(pop[k] * Math.PI) * .25))); }
    gl.render(scene, cam);
  }
  /* one view for the character sheet. turn: 0 front, 90 her left side, 180 back */
  function stand({turn = 0, cy = 2.2, unit = 100, wear = [], mood = 'smile', wave: hi = false, tilt = 0}) {
    const yaw = Math.PI + turn * Math.PI / 180, hip = 1.855;
    cam.left = -W / unit / 2; cam.right = W / unit / 2; cam.top = cy + HH / unit / 2; cam.bottom = cy - HH / unit / 2; cam.updateProjectionMatrix();
    cam.position.set(Math.sin(yaw) * 20, 0, Math.cos(yaw) * 20); cam.rotation.set(0, yaw, 0);
    sun.position.set(Math.sin(yaw - .5) * 6, 8, Math.cos(yaw - .5) * 6); sun.target.position.set(0, 2, 0); rim.position.set(Math.sin(yaw + 2.4) * 6, 5, Math.cos(yaw + 2.4) * 6); rim.target.position.set(0, 2, 0);
    body.position.set(0, hip, 0); torso.rotation.set(0, 0, 0); neck.rotation.set(-.02, 0, tilt); H.sway.set(0, 0, 0); H.mood(mood);
    for (const {arm, leg} of limbs) {
      const {s} = arm; a.set(s * .15, hip - .04, 0); b.set(s * .17, .11, 0); reach(a, b, 0, 0, -1, LEG, leg.up, leg.low); leg.foot.position.set(b.x, b.y - .07, b.z - .04); leg.foot.rotation.set(0, s * -.16, 0);
      const up = hi && s < 0; a.set(s * .275, hip + .83, 0); if (up) b.set(-.82, hip + 1.42, -.2); else b.set(s * .5, hip - .33, -.07);
      reach(a, b, up ? -.5 : s * .3, up ? -1 : 0, up ? 0 : 1, ARM, arm.up, arm.low);
      arm.grip.visible = false; arm.flat.visible = true; arm.hand.position.copy(b); arm.hand.quaternion.copy(arm.low.quaternion); arm.hand.rotateY(up ? Math.PI : Math.PI / 2);
    }
    for (const k in P) { P[k].visible = wear.includes(k); P[k].scale.setScalar(1); }
    gl.render(scene, cam);
  }
  return {size, draw, stand, restyle};
}
