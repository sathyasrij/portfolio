/* Sathyasri in 3D, climbing her ladder. One unit = the gap between two rungs; a chapter is two rungs. */
import * as T from './vendor/three.module.min.js';

const C = {skin: '#b97c58', hair: '#1b1418', top: '#e9a93c', jean: '#332873', lav: '#dad7f4', white: '#fcfbf7', gold: '#d9a441', silver: '#c9ccd6', lip: '#a3403f', dark: '#15102e'};
const YAW = -112 * Math.PI / 180;                       // where we stand: beside her, a little in front
const V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
const mat = (color, o = {}) => new T.MeshStandardMaterial({color, roughness: .72, metalness: 0, ...o});
const mesh = (g, m, p, s) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); if (s) o.scale.set(...s); o.castShadow = o.receiveShadow = true; return o; };
const ball = (r, m, p, s) => mesh(new T.SphereGeometry(r, 32, 24), m, p, s);
const pill = (r, l, m, p) => mesh(new T.CapsuleGeometry(r, l, 8, 20), m, p);
const ring = (r, t, m, p, arc = Math.PI * 2) => mesh(new T.TorusGeometry(r, t, 12, 40, arc), m, p);
const group = (...a) => { const g = new T.Group(); g.add(...a); return g; };
const ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };

function floral(u, v) {                                     // her yellow top with pale lavender flowers
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = C.top; x.fillRect(0, 0, 256, 256);
  for (const [cx, cy, r] of [[58, 60, 34], [186, 40, 24], [128, 142, 30], [226, 158, 28], [40, 196, 26], [156, 228, 24]]) for (const ox of [-256, 0, 256]) {
    x.fillStyle = '#efe3ee'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(cx + ox + Math.cos(i * 1.257 + cx) * r * .55, cy + Math.sin(i * 1.257 + cx) * r * .55, r * .52, r * .36, i * 1.257 + cx, 0, 7); x.fill(); }
    x.fillStyle = '#c98aa8'; x.beginPath(); x.arc(cx + ox, cy, r * .2, 0, 7); x.fill();
  }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.repeat.set(u, v); return t;
}

function head() {                                       // looks towards -z
  const skin = mat(C.skin), hair = mat(C.hair, {roughness: .42}), dark = mat('#120c10', {roughness: .2}), gold = mat(C.gold, {metalness: .7, roughness: .3}), white = mat('#ffffff', {roughness: .4});
  const h = new T.Group(), R = [.41, .46, .41];
  const on = (o, yaw, pitch, out = 1) => { const d = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)); o.position.set(d.x * R[0] * out, d.y * R[1] * out, d.z * R[2] * out); o.lookAt(d.multiplyScalar(5)); h.add(o); return o; };
  h.add(ball(1, skin, [0, 0, 0], R));
  // hair: a cap open at the face, swept from a centre parting
  const cap = mesh(new T.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI * .56), hair, [0, .035, .035], [.462, .505, .47]); cap.rotation.x = .62; h.add(cap);
  h.add(ball(1, hair, [0, -.06, .17], [.41, .4, .32]));
  for (const s of [-1, 1]) {
    const sweep = ball(1, hair, [s * .2, .275, -.185], [.29, .13, .22]); sweep.rotation.set(.5, s * -.2, s * -.62); h.add(sweep);
    const lock = ball(1, hair, [s * .385, .02, -.1], [.07, .3, .16]); lock.rotation.z = s * .06; h.add(lock);
    h.add(ball(.07, skin, [s * .41, -.07, .02], [.6, 1, .8]), ball(.032, gold, [s * .435, -.165, .01]));
  }
  // face
  const eyes = [-1, 1].map(s => {
    const e = group(ball(.072, white, [0, 0, 0], [.95, 1.05, .35]), ball(.052, dark, [0, -.002, .016], [1, 1.12, .35]), ball(.014, white, [.018, .024, .036]));
    const lash = ring(.074, .011, dark, [0, .002, .012], Math.PI * .84); lash.rotation.z = Math.PI * .08; e.add(lash); return on(e, s * .4, .06, 1);
  });
  const brows = [-1, 1].map(s => { const b = ring(.15, .014, hair, [0, -.15, 0], Math.PI * .34); b.rotation.z = Math.PI * .33 ; const g = on(group(b), s * .42, .36, 1.02); g.rotateZ(s * .1); return g; });
  on(ball(.012, mat('#5a1d22')), 0, .3, 1.01);           // bindi
  on(ball(.045, skin, null, [.9, .8, 1]), 0, -.13, 1.03); // nose
  const smile = (w, top, low, m, out) => {               // an open smile, wrapped round the face
    const sh = new T.Shape(); sh.moveTo(-w, top); sh.quadraticCurveTo(0, top - .055, w, top); sh.bezierCurveTo(w * .7, low, -w * .7, low, -w, top);
    const g = new T.ShapeGeometry(sh, 24), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, -(x * x + y * y * .8) / .78); }
    const o = mesh(g, m, [0, 0, out]); o.castShadow = o.receiveShadow = false; return o;
  };
  on(group(smile(.15, .035, -.125, mat(C.lip, {side: T.DoubleSide}), .012), smile(.128, .022, -.085, new T.MeshBasicMaterial({color: '#fffdfa'}), .02)), 0, -.4, 1.01);
  const blush = new T.MeshStandardMaterial({color: '#c56a55', transparent: true, opacity: .38, roughness: 1});
  for (const s of [-1, 1]) { const b = on(ball(.07, blush, null, [1, .7, .12]), s * .66, -.24, .985); b.children; }
  // two low ponytails, each a short chain so they can swing
  const tails = [-1, 1].map(s => {
    const root = new T.Group(); root.position.set(s * .33, -.24, .1); h.add(root); root.add(ball(.062, mat(C.lav)));
    const parts = []; let at = root;
    for (const [r, l] of [[.1, .15], [.115, .16], [.12, .16], [.112, .16], [.095, .16], [.066, .15]]) { const j = new T.Group(); j.position.y = at === root ? -.02 : -parts.at(-1).l; j.add(ball(1, hair, [0, -l * .5, 0], [r, l * 1.25, r])); at.add(j); parts.push({j, l, s}); at = j; }
    return parts;
  });
  return {h, eyes, brows, tails};
}

/* what she carries in each chapter */
function props() {
  const violet = mat(C.jean), lav = mat(C.lav), white = mat(C.white), gold = mat(C.gold, {metalness: .5, roughness: .35}), dark = mat(C.dark);
  const board = mesh(new T.BoxGeometry(.98, .045, .98), dark, [0, .13, 0]); board.rotation.y = Math.PI / 4;
  const cap = group(mesh(new T.CylinderGeometry(.36, .42, .24, 32), dark), board, ball(.03, gold, [0, .17, 0]), pill(.012, .3, gold, [-.44, -.03, 0]), pill(.03, .08, gold, [-.44, -.22, 0])); cap.position.set(0, .47, .06); cap.rotation.x = .16;
  const bag = group(mesh(new T.CapsuleGeometry(.3, .36, 8, 24), lav, [0, 0, 0], [1, 1, .62]), mesh(new T.CapsuleGeometry(.19, .16, 8, 20), violet, [0, -.14, .13], [1, .8, .5]), ring(.08, .02, violet, [0, .5, 0])); bag.position.set(0, .56, .4);
  for (const s of [-1, 1]) { const st = ring(.215, .036, violet, [s * .235, .24, -.33]); st.rotation.y = Math.PI / 2; st.scale.set(1.12, 1.25, 1); bag.add(st); }
  const badge = group(mesh(new T.BoxGeometry(.24, .3, .025), white, [0, .42, -.29]), mesh(new T.BoxGeometry(.24, .1, .03), violet, [0, .52, -.29]), ball(.045, lav, [0, .4, -.3], [1, 1, .3]));
  for (const k of [-1, 1]) { const st = pill(.017, .4, violet, [k * .085, .77, -.215]); st.rotation.set(-.3, 0, k * -.33); badge.add(st); }
  const band = ring(.535, .034, dark, [0, .03, .02], Math.PI), mic = ring(.3, .014, dark, [-.4, -.1, -.02], Math.PI * .5); mic.rotation.set(0, Math.PI / 2, Math.PI); 
  const set = group(band, ball(.026, dark, [-.4, -.4, -.02])); set.remove(set.children[1]);
  for (const s of [-1, 1]) { const e = mesh(new T.CylinderGeometry(.115, .115, .08, 28), violet, [s * .5, -.04, .02]); e.rotation.z = Math.PI / 2; set.add(e); }
  const boom = pill(.014, .3, dark, [-.4, -.2, -.2]); boom.rotation.x = 1.1; set.add(boom, ball(.036, dark, [-.36, -.27, -.35]));
  return {cap, bag, badge, set};
}
// chapters:   2nd year  self-taught  Snatched  Xfluence  RedPositive  trainee            junior     mentor   senior     next
const WEARS = [['cap'], ['cap'], ['bag'], ['bag'], ['bag'], ['cap', 'badge'], ['badge'], ['set'], ['badge'], ['badge']];

export function createFigure(canvas, chapters) {
  const gl = new T.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'low-power'});
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 60);
  scene.add(new T.HemisphereLight('#ffffff', '#b9aee8', 2.1));
  const sun = new T.DirectionalLight('#fff3e2', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0008; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, {left: -3, right: 3, top: 3.5, bottom: -3, near: .5, far: 16}); scene.add(sun, sun.target);
  const rim = new T.DirectionalLight('#8f7dff', 1.3); scene.add(rim, rim.target);

  /* the ladder */
  const last = (chapters - 1) * 2, lo = -14, hi = last + 4, rail = mat(C.jean, {roughness: .5});
  for (const s of [-1, 1]) scene.add(mesh(new T.CylinderGeometry(.062, .062, hi - lo + .6, 20), rail, [s * .74, (hi + lo + .6) / 2, 0]));
  const done = mat(C.jean, {roughness: .5}), ahead = mat('#bdb5ea', {roughness: .6}), rungs = [];
  const bar = new T.CylinderGeometry(.05, .05, 1.48, 16); bar.rotateZ(Math.PI / 2);
  for (let i = lo; i <= hi; i++) { const r = mesh(bar, ahead, [0, i, 0]); rungs.push([i, r]); scene.add(r); }

  /* her */
  const skin = mat(C.skin), cloth = new T.MeshStandardMaterial({map: floral(3, 1.5), roughness: .8}), sleeve = new T.MeshStandardMaterial({map: floral(1, .8), roughness: .8}), jean = mat(C.jean, {roughness: .85}), shoe = mat(C.white), sole = mat('#b3aae6');
  const body = new T.Group(); scene.add(body);
  const pts = [[.0, -.12], [.33, -.12], [.345, 0], [.3, .26], [.285, .45], [.32, .72], [.31, .86], [.2, .98], [.1, 1.02], [0, 1.02]].map(p => new T.Vector2(...p));
  const torso = new T.Group(); body.add(torso);
  torso.add(mesh(new T.LatheGeometry(new T.SplineCurve(pts.slice(1, -1)).getPoints(40), 40), cloth, null, [1, 1, .74]), ball(.3, jean, [0, -.08, 0], [1.06, .7, .76]), pill(.115, .2, skin, [0, 1.08, -.01]), ring(.15, .011, mat(C.gold, {metalness: .7, roughness: .3}), [0, .98, -.03]));
  torso.children[3].rotation.x = Math.PI / 2 - .5;
  const H = head(), neck = new T.Group(); neck.position.set(0, 1.5, -.03); neck.add(H.h); torso.add(neck);
  const P = props(), pop = {}; for (const k in P) { (k === 'cap' || k === 'set' ? H.h : torso).add(P[k]); pop[k] = 0; }

  const LEG = .87, ARM = .62, limbs = [];
  for (const s of [-1, 1]) {                            // s = -1 is her left, the side we see
    const arm = {s, up: group(pill(.112, ARM - .16, sleeve), ball(.135, sleeve, [0, -ARM * .42, 0])), low: group(pill(.068, ARM - .1, skin)), hand: group(ball(.095, skin, null, [1, .85, 1]), pill(.03, .07, skin, [0, .06, -.05]))};
    arm.low.add(s < 0 ? group(ring(.078, .024, mat(C.silver, {metalness: .8, roughness: .25})), mesh(new T.CylinderGeometry(.052, .052, .03, 24), mat(C.white), [-.085, 0, 0])) : ring(.08, .014, mat(C.gold, {metalness: .7, roughness: .3})));
    const w = arm.low.children[1]; w.position.y = .17; if (s < 0) { w.children[0].rotation.x = Math.PI / 2; w.children[1].rotation.z = Math.PI / 2; } else w.rotation.x = Math.PI / 2;
    const leg = {s, up: pill(.155, LEG - .22, jean), low: pill(.115, LEG - .2, jean), foot: group(mesh(new T.CapsuleGeometry(.105, .2, 8, 20), shoe, [0, .05, -.03], [1, 1, .9]), mesh(new T.CapsuleGeometry(.108, .2, 8, 20), sole, [0, .012, -.03], [1, 1, .62]))};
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
    body.position.set(sway * .05, hipY, hipZ); torso.rotation.set(-.02, .1 + sway * .08, sway * -.05); torso.scale.y = 1 + breath;
    wave += ((step === chapters - 1 ? 1 : 0) - wave) * (still ? 1 : .08);
    for (const {arm, leg} of limbs) {
      const {s} = arm, f = hold(p, s < 0 ? 0 : 1 - 2), g = hold(p, s < 0 ? 0 : -1);
      // foot: her left on even rungs, her right on odd. A foot swings from hip-low to one rung above the other
      a.set(s * .17 + sway * .05, hipY - .02, hipZ); b.set(s * .24, f.y + .13, .2 + f.lift * .34);
      reach(a, b, s * .75, .35, -.7, LEG, leg.up, leg.low); leg.foot.position.set(b.x, b.y - .07, b.z - .04); leg.foot.rotation.set(f.lift * -.5, s * -.12, 0);
      a.set(s * .3, .8, 0).applyEuler(torso.rotation).add(body.position); b.set(s * .4, g.y + 2, .07 + g.lift * .3);
      let px = s * .8, py = -.8, pz = .5;
      if (s < 0 && wave > .001) { q.set(-.78, p + 3.35 + Math.sin(t * 1.3) * .02, 1.2 + Math.sin(t * 7) * .13 * life); b.lerp(q, ease(wave)); px = -.6; pz = .8; }
      reach(a, b, px, py, pz, ARM, arm.up, arm.low); arm.hand.position.copy(b); arm.hand.quaternion.copy(arm.low.quaternion);
    }
    // she glances up while climbing and back at us when she lands
    const busy = Math.min(1, Math.abs(vel) * .5);
    neck.rotation.set(busy * .16 - .02 + Math.sin(t * .9) * .02 * life, .92 - busy * .34 + Math.sin(t * .6) * .05 * life, Math.sin(t * .8) * .03 * life + .04);
    const bl = still ? 0 : Math.max(0, 1 - Math.abs((t % 3.7) - .1) / .09); H.eyes.forEach(e => { e.scale.y = 1 - bl * .92; });
    sv += ((-vel * .09 - swing) * 60 - sv * 7) * dt; swing = Math.min(.7, Math.max(-.7, swing + sv * dt)); if (still) swing = 0;
    H.tails.forEach(parts => parts.forEach(({j, s}, i) => { j.rotation.x = (i ? .035 : -.2) + swing * (.3 + i * .1) + Math.sin(t * 1.7 + i * .7 + s) * .025 * life; j.rotation.z = s * (i ? -.035 : .2); }));
    const on = WEARS[step] || []; for (const k in P) { const w = on.includes(k) ? 1 : 0; pop[k] += (w - pop[k]) * (still ? 1 : .16); P[k].visible = pop[k] > .02; P[k].scale.setScalar(Math.max(.02, pop[k] * (1 + Math.sin(pop[k] * Math.PI) * .25))); }
    gl.render(scene, cam);
  }
  return {size, draw};
}
