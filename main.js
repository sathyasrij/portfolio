/* A day with Sathyasri. Content lives in data.js, looks in style.css. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = {get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch {} }};
const work = id => WORK.find(w => w.id === id);
const clip = n => `<img src="clips/${n}.webp" alt="" loading="lazy"><video data-src="clips/${n}.mp4" muted loop playsinline preload="none"></video>`;

/* clips only load and play while they can be seen */
const seen = new IntersectionObserver(es => es.forEach(({target: v, isIntersecting}) => play(v, isIntersecting)), {rootMargin: '80px'});
function play(v, on) {
  if (calm) return;
  if (on) { if (!v.src) { v.src = v.dataset.src; v.muted = true; } if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause();
}

/* ---------- the way in ---------- */
const gate = $('#gate');
const enter = () => { gate.classList.add('go'); gate.inert = true; store.set('in', '1'); document.body.style.overflow = ''; };
if (store.get('in') || location.hash.length > 1) { gate.remove(); } else { document.body.style.overflow = 'hidden'; $('#begin').addEventListener('click', enter); $('#begin').focus({preventScroll: true}); }

/* ---------- 5:30 AM: the orbit ---------- */
const RING = [['heylevo', 'heylevo'], ['softype', 'websites', 'Softype', 'Website'], ['dashboards', 'dashboards'], ['janitri', 'websites', 'Janitri', 'Website'], ['munchmate', 'munchmate'], ['conclave', 'websites', 'IVCA Conclave 2027', 'Website'], ['grade', 'grade'], ['desk', 'desk']]
  .map(([c, id, name, kind]) => ({c, id, name: name || work(id).name, kind: kind || work(id).kind}));
const stage = $('#stage'), front = $('#front');
$('#orbit').innerHTML = RING.map((r, i) => `<button type="button" class="card" data-i="${i}" tabindex="-1" aria-hidden="true">${clip(r.c).replaceAll('loading="lazy"', '')}</button>`).join('');
$('#list').innerHTML = RING.map((r, i) => `<li><button type="button" data-i="${i}">${esc(r.name)}</button></li>`).join('');
const cards = $$('.card'), vids = cards.map(c => c.querySelector('video'));
let turn = -.35, spin = 0, dragX = null, moved = 0, now = -1, listing = false, heroOn = true, last = 0, peek = 0;
function draw(t) {
  const dt = Math.min(50, t - last || 16); last = t;
  if (heroOn && !listing && !document.hidden) {
    if (dragX === null) { turn += (calm ? 0 : dt * .00009) + spin; spin *= .94; }
    const a0 = turn - scrollY / innerHeight * 2.2, W = innerWidth, R = Math.max(W * .37, 210), P = W < 861 ? 900 : 1500;
    let best = -2, bi = 0;
    cards.forEach((c, i) => {
      const a = a0 + i / cards.length * Math.PI * 2, z = Math.cos(a), x = Math.sin(a), s = P / (P - z * R * .8 + R * .35);
      c.style.transform = `translate(${x * R}px,${z * innerHeight * .055 + Math.sin(a * .5 + .6) * 14}px) perspective(900px) rotateY(${x * -34}deg) scale(${s * (z < 0 ? .8 + z * .1 : .8 + z * .2)})`;
      c.style.zIndex = z > 0 ? 21 + Math.round(z * 9) : 10 + Math.round(z * 9);
      c.style.opacity = Math.min(1, 1 + (z + .35) * .75).toFixed(3);
      play(vids[i], z > -.15);
      if (z > best) { best = z; bi = i; }
    });
    if (bi !== now) { now = bi; front.innerHTML = `<b>${esc(RING[bi].name)}</b><small>${esc(RING[bi].kind)}</small>`; front.setAttribute('aria-label', `Open ${RING[bi].name}`); }
  }
  requestAnimationFrame(draw);
}
new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; if (!heroOn) vids.forEach(v => play(v, false)); }).observe($('#rise'));
stage.addEventListener('pointerdown', e => { if (listing || e.target.closest('.film,.front')) return; dragX = e.clientX; moved = 0; spin = 0; });
addEventListener('pointermove', e => { if (dragX === null) return; const d = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(d); turn += d * .0042; spin = d * .0016; if (moved > 6) stage.classList.add('drag'); });
const drop = () => { dragX = null; stage.classList.remove('drag'); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
stage.addEventListener('dragstart', e => e.preventDefault());
cards.forEach((c, i) => c.addEventListener('click', () => { if (moved < 7) go(RING[i].id); }));
front.addEventListener('click', () => go(RING[now].id));

/* orbit or list */
function show(i) { cards[peek].classList.remove('peek'); play(vids[peek], false); peek = i; cards[i].classList.add('peek'); $$('#list button').forEach((b, j) => b.classList.toggle('cur', i === j)); play(vids[i], true); }
$('#view').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  listing = b.dataset.v === 'list'; stage.classList.toggle('listing', listing);
  $$('#view button').forEach(x => x.setAttribute('aria-pressed', x === b));
  cards[peek].classList.remove('peek'); vids.forEach(v => play(v, false)); if (listing) show(0); ground();
});
for (const ev of ['pointerover', 'focusin']) $('#list').addEventListener(ev, e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
$('#list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(RING[b.dataset.i].id); });

/* ---------- the rest of the day ---------- */
/* a notebook: one open spread at a time. pages = [{tab, left, right}] */
function book(el, pages, named) {
  let at = 0, busy = false;
  el.innerHTML = `<div class="turns"><button type="button" class="arr" data-d="-1" aria-label="Previous page">←</button>${named ? `<div class="tabs">${pages.map((p, i) => `<button type="button" data-p="${i}">${esc(p.tab)}</button>`).join('')}</div>` : ''}<span class="count${named ? ' few' : ''}" aria-live="polite"></span><button type="button" class="arr" data-d="1" aria-label="Next page">→</button></div>
    <div class="spread"><div class="pg l"></div><div class="pg r"></div><i class="leaf" aria-hidden="true"></i></div>`;
  const [l, r] = el.querySelectorAll('.pg'), leaf = el.querySelector('.leaf');
  const put = () => {
    l.innerHTML = pages[at].left; r.innerHTML = pages[at].right; r.classList.toggle('blank', !pages[at].right);
    el.querySelectorAll('[data-p]').forEach((b, i) => b.setAttribute('aria-current', i === at));
    el.querySelector('.count').textContent = `Page ${at + 1} of ${pages.length}`;
    el.querySelector('[data-d="-1"]').disabled = !at; el.querySelector('[data-d="1"]').disabled = at === pages.length - 1;
    el.querySelectorAll('.pick').forEach(p => pick(p, 0));
  };
  const turn = n => {
    if (busy || n === at || n < 0 || n >= pages.length) return;
    const fwd = n > at; at = n;
    if (calm || innerWidth < 861) return put();
    busy = true;
    const f = fwd ? [0, -180] : [-180, 0];
    leaf.style.display = 'block';
    leaf.animate(f.map(d => ({transform: `rotateY(${d}deg)`})), {duration: 750, easing: 'cubic-bezier(.45,.05,.3,1)'}).onfinish = () => { leaf.style.display = ''; busy = false; };
    setTimeout(put, 330);
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-d],[data-p],[data-k]'); if (!b) return;
    if (b.dataset.k) return pick(b.closest('.pick'), +b.dataset.k);
    turn(b.dataset.d ? at + +b.dataset.d : +b.dataset.p);
  });
  put();
}
/* on a page: tap one thing, read one note */
const picker = (items, cls) => `<div class="pick ${cls}"><div class="keys">${items.map((x, i) => `<button type="button" data-k="${i}">${x.key}</button>`).join('')}</div>${items.map(x => `<div class="note" hidden>${x.note}</div>`).join('')}</div>`;
function pick(p, n) {
  p.querySelectorAll('[data-k]').forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  p.querySelectorAll('.note').forEach((b, i) => { b.hidden = i !== n; });
}

const AR = {landscape: .77, rose: .81, city: 1.04, fuchsia: 1.475, beach: 1.5, hoverboard: 1.35, plate: 1.55};
const RIGHT = [
  `<div class="art">${MYART.map(([f, c]) => `<button type="button" data-pic="work/art/${f}.webp" aria-label="See my ${f} drawing big"><img src="work/art/${f}.webp" alt="${esc(f)}, ${esc(c)}" loading="lazy" style="aspect-ratio:${AR[f]}"></button>`).join('')}</div><p class="cap">from pencil to digital</p>`,
  `<pre class="code">function solve(problem) {
  think();
  code();
  debug();
  debug(); // again
  return true;
}

// but something’s missing?</pre>`,
  '<p class="say">“Have you heard of UX design? It’s literally you.”</p><p class="cap">ring ring…</p>',
  `<dl class="counts">${COUNTS.map(([n, p, t]) => `<div><dt>${esc(t)}</dt><dd>${n}${p}</dd></div>`).join('')}</dl>`
];
book($('#story'), SKETCH.map((s, i) => ({tab: s.h, left: `<h3>${esc(s.h)}</h3><p>${esc(s.p)}</p>${i === 3 ? '<p>Now I lead design and growth for Heylevo: from its first design system to a live product, and the content that helps people adopt it.</p>' : ''}`, right: RIGHT[i]})), true);
$('#miles').innerHTML = [...MILES].reverse().map(([k, h, t]) => `<li><small>${esc(k)}</small><h3>${esc(h)}</h3><p>${esc(t)}${/Cybernaut/.test(h) ? ' <button type="button" class="link" style="min-height:0" data-go="classroom">See the classroom</button>' : ''}</p></li>`).join('');
$('#tools').innerHTML = TOOLS.map(([n, t]) => `<div><dt>${esc(n)}</dt><dd>${esc(t)}</dd></div>`).join('');
$('#works').innerHTML = ['heylevo', 'dashboards', 'munchmate', 'websites', 'grade', 'desk'].map(id => { const w = work(id); return `<button type="button" class="work rv" data-go="${id}"><span class="shot">${clip(w.clip)}</span><b>${esc(w.name)}</b><small>${esc(w.kind)}</small></button>`; }).join('');
$('#strip').innerHTML = TALK_PICS.map(([s, c, p]) => `<figure><img src="${s}" alt="${esc(c)}" loading="lazy"${p ? ` style="object-position:${p}"` : ''}><figcaption>${esc(c.replace(' ✦', ''))}</figcaption></figure>`).join('');
$('#winsList').innerHTML = AWARDS.map(([k, h, t], i) => `<div class="rv"><small>${esc(k)}</small><h3>${esc(h)}</h3><p>${esc(t)}</p>${i ? '' : '<button type="button" class="link" data-pic="proof/topmate-top25.webp">See the list</button>'}</div>`).join('');
$('#books').innerHTML = BOOKS.map(b => `<a href="${b.link}" target="_blank" rel="noopener"><img src="${b.img}" alt="" loading="lazy"><b>${esc(b.title)}</b><span>${esc(b.note)}</span></a>`).join('');
$('#nature').innerHTML = PHOTOS.map(([f, c]) => `<button type="button" data-pic="nature/${f}.webp" aria-label="${esc(c)}, see it big"><img src="nature/${f}-sq.webp" alt="${esc(c)}" loading="lazy"></button>`).join('');
$('#links').innerHTML = `<li><a href="mailto:${EMAIL}?subject=Working%20together">Email<span>${EMAIL}</span></a></li><li><button type="button" id="copy">Copy my email<span id="copied"></span></button></li><li><a href="${LINKS.linkedin}" target="_blank" rel="noopener">LinkedIn<span>sathyasri-jegan ↗</span></a></li><li><a href="${LINKS.instagram}" target="_blank" rel="noopener">Instagram<span>@sathyasriuxui ↗</span></a></li><li><a href="https://topmate.io/sathyasri_jegan" target="_blank" rel="noopener">Book a design talk<span>Topmate ↗</span></a></li>`;
$('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(EMAIL); $('#copied').textContent = 'Copied'; } catch { $('#copied').textContent = EMAIL; } });

let qi = 0;
const quote = d => { qi = (qi + d + FEATURED.length) % FEATURED.length; const [n, r, t] = QUOTES[FEATURED[qi]], q = $('#quote'); q.classList.remove('in'); void q.offsetWidth; q.classList.add('in'); q.innerHTML = `<blockquote>${esc(t)}</blockquote><figcaption><b>${esc(n)}</b><span>${esc(r)}</span></figcaption>`; };
quote(0); $('#qn').addEventListener('click', () => quote(1)); $('#qp').addEventListener('click', () => quote(-1)); $('#qa').addEventListener('click', () => go('messages'));

/* the clock and the light follow the scroll */
const hours = $$('main > *'), links = $$('.dock a');
function ground() {
  const mid = innerHeight * .55, h = hours.findLast(s => s.getBoundingClientRect().top <= mid) || hours[0], root = document.documentElement;
  root.dataset.g = h.id === 'rise' && listing ? 'ink' : h.dataset.g;
  document.body.classList.toggle('past', hours[1].getBoundingClientRect().top < innerHeight * .35);
  $('#scene').textContent = h.dataset.n || 'Rise';
  // minutes tick on between one hour and the next
  const min = s => { const [, a, b, p] = (s.dataset.t || '5:30 AM').match(/(\d+):(\d+) (\w)/); return (a % 12 + (p === 'P' ? 12 : 0)) * 60 + +b; };
  const n = hours[hours.indexOf(h) + 1], r = h.getBoundingClientRect(), k = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - mid)));
  const m = n ? min(h) + Math.floor(Math.max(0, min(n) - min(h) - 1) * k / 5) * 5 : min(h);
  $('#time').textContent = `${(Math.floor(m / 60) + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;
  const cur = {rise: 'rise', about: 'about', journey: 'about', work: 'work', contact: 'contact'}[h.id];
  links.forEach(a => a.hash === '#' + cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
let tick = 0; const onScroll = () => { tick ||= requestAnimationFrame(() => { tick = 0; ground(); }); };
addEventListener('scroll', onScroll, {passive: true}); addEventListener('resize', onScroll);
const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); rise.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
$$('.rv').forEach(e => rise.observe(e)); $$('.work video').forEach(v => seen.observe(v));

/* ---------- 10:00 PM: three slow breaths ---------- */
const lung = $('#lung'), lungT = $('#lungT'), wait = s => new Promise(r => setTimeout(r, s * 1000));
lung.addEventListener('click', async () => {
  if (lung.dataset.on) return; lung.dataset.on = 1;
  for (let i = 0; i < 3; i++) {
    lung.style.transitionDuration = '4s'; lungT.textContent = 'Breathe in'; lung.classList.add('in'); await wait(4);
    lungT.textContent = 'Hold'; await wait(2);
    lung.style.transitionDuration = '6s'; lungT.textContent = 'Breathe out'; lung.classList.remove('in'); await wait(6);
  }
  lungT.textContent = 'Once more?'; delete lung.dataset.on;
});

/* ---------- case studies ---------- */
const fig = im => im ? `<figure class="fig"><img src="${im[0]}" alt="${esc(im[1])}" width="${im[2]}" height="${im[3]}" loading="lazy"><figcaption>${esc(im[1])}</figcaption></figure>` : '';
const nums = a => `<div class="nums">${a.map(([n, t]) => `<div><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join('')}</div>`;
const ps = a => (a || []).map(t => `<p>${esc(t)}</p>`).join('');
const pics = (a, cls) => `<div class="cols">${a.map(([im, h, t]) => `<div>${im ? `<img class="${cls}" src="${im}" alt="" loading="lazy">` : ''}<b>${esc(h)}</b><span>${esc(t || '')}</span></div>`).join('')}</div>`;
const shots = a => `<div>${a.filter(x => x[0]).map(([im, t]) => `<figure><img src="${im}" alt="${esc(t)}" loading="lazy"><figcaption>${esc(t)}</figcaption></figure>`).join('')}</div>`;
const li = a => `<ul>${a.map(([b, t]) => `<li><b>${esc(b)}</b> ${esc(t)}</li>`).join('')}</ul>`;
const block = k => `<section class="blk"><h3>${esc(k.h)}</h3>${ps(k.p)}
  ${k.stats ? nums(k.stats) : ''}
  ${k.quotes ? `<div class="cols">${k.quotes.map(([n, r, q]) => `<blockquote><p>“${esc(q)}”</p><cite>${esc(n)}, ${esc(r)}</cite></blockquote>`).join('')}</div>` : ''}
  ${k.process ? pics(k.process, 'pic') : ''}
  ${k.feats ? pics(k.feats.map(([h, t, im]) => [im, h, t]), 'obj') : ''}
  ${k.day ? pics(k.day.map(([t, n, g]) => ['', t, `${n} · ${g}`])) : ''}
  ${k.light ? pics(k.light, 'pic') : ''}
  ${k.objs ? pics(k.objs.map(([h, t, im]) => [im, h, t]), 'obj') : ''}
  ${(k.iters || []).map(i => `<div class="duo"><h4>${esc(i.n)}</h4>${i.steps ? shots(i.steps) : i.ai ? shots([[i.bi, 'Before: ' + i.a], [i.ai, 'After: ' + i.z]]) : ''}${i.li ? li(i.li) : ''}${i.y ? `<p>${esc(i.y)}</p>` : ''}</div>`).join('')}
  ${k.li ? li(k.li) : ''}${fig(k.img)}${fig(k.img2)}</section>`;
const nda = (h, t, n) => `<div class="nda"><h3>${h}</h3><p>${t}</p><button type="button" class="btn" data-ask="${esc(n)}">Request a walkthrough</button></div>`;
const out = (u, t) => `<a class="btn" href="${esc(u)}"${/^http/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${esc(t)}</a>`;
const SITECLIP = {softype: 'softype', lineupx: 'lineupx', janitri: 'janitri', 'ivca-conclave': 'conclave', aerlync: 'aerlync'};

function caseStudy(w) {
  let h = `<h2>${esc(w.name)}</h2><p class="big">${esc(w.lede)}</p><div class="cover"><span class="shot">${clip(w.clip)}</span></div>`;
  if (w.facts) h += `<dl class="facts">${w.facts.map(([a, t]) => `<div><dt>${esc(a)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>`;
  if (w.nums) h += nums(w.nums.map(([a, t]) => [t, a]));
  if (w.id === 'desk') h += '<div class="book" id="deskbook" role="group" aria-label="The story of this project, page by page"></div>';
  else if (w.blocks) h += w.blocks.map(block).join('');
  if (w.secs) h += w.secs.map(([t, p]) => block({h: t, p})).join('');
  if (w.nda) h += nda('The full case study is under NDA', 'Heylevo is a live product, so the research, Figma files, flows and numbers stay private here. I’m happy to walk you through all of it, from the first component to adoption, on a quick call.', w.name);
  if (w.prods) h += PRODS.map(p => `<section class="blk"><h3>${esc(p.name)}</h3><p>${esc(p.what)}</p><p>${esc(p.did)}</p>${p.web ? fig([p.web, `The ${p.name} homepage`, 1200, 633]) : ''}${p.shots ? `<div class="phones">${p.shots.map(s => `<img src="${s}" alt="A screen from the ${esc(p.name)} app" loading="lazy">`).join('')}</div>` : ''}<div class="after" style="margin-top:28px">${out(p.link, p.linkLabel)}</div></section>`).join('') + nda('The flows themselves are under NDA', 'These are live client products, so the detailed screens and dashboards stay private here. I’m happy to walk you through them, and how I designed them, on a quick call.', 'dashboards');
  if (w.sites) h += `<div class="sites">${SITES.map(([n, d, u, im, by, t]) => `<a href="${esc(u)}" target="_blank" rel="noopener"><span class="shot">${SITECLIP[im] ? clip(SITECLIP[im]) : `<img src="work/websites/${im}.webp" alt="" loading="lazy">`}</span><b>${esc(n)}</b><span>${esc(t)}</span><i>${by === 'TIF' ? 'Designed at TIF' : by === 'Heylevo' ? 'Built with Heylevo' : 'Freelance'}, visit ${esc(d)} ↗</i></a>`).join('')}</div>`;
  h += '<div class="after">' + (w.proto ? out(w.proto, w.protoLabel || 'Try the Figma prototype ↗') : '') + (w.site ? out(w.site, 'Visit the live site ↗') : '') + '</div>';
  return h;
}
/* the desk case study, written in the notebook */
const photo = ([im, t]) => `<figure><button type="button" data-pic="${im}" aria-label="See it big: ${esc(t)}"><img src="${im}" alt="${esc(t)}" loading="lazy"></button><figcaption>${esc(t)}</figcaption></figure>`;
function deskPage(k) {
  const objs = a => picker(a.map(([h, t, im]) => ({key: `<img src="${im}" alt="${esc(h)}">`, note: `<b>${esc(h)}</b><p>${esc(t)}</p>`})), `things n${a.length}`);
  const right = k.process ? picker(k.process.map(([im, h, t]) => ({key: esc(h.replace(/^\d · /, '')), note: photo([im, t])})), 'words')
    : k.feats ? objs(k.feats) : k.objs ? objs(k.objs)
    : k.day ? `<ul class="hours">${k.day.map(([t, n]) => `<li><span>${esc(t)}</span>${esc(n)}</li>`).join('')}</ul>`
    : k.light ? `<div class="four">${k.light.map(([im, n, t]) => photo([im, `${n}, ${t}`])).join('')}</div>`
    : k.iters ? picker(k.iters.map(i => ({key: esc(i.n.split(' · ')[0]), note: (i.steps ? `<div class="four">${i.steps.map(photo).join('')}</div>` : i.ai ? `<div class="four">${[[i.bi, i.a], [i.ai, i.z]].filter(x => x[0]).map(photo).join('')}</div>` : '') + (i.li ? li(i.li) : '') + (i.y ? `<p class="why">${esc(i.y)}</p>` : '')})), 'words')
    : k.stats ? `<dl class="counts">${k.stats.map(([n, t]) => `<div><dt>${esc(t)}</dt><dd>${esc(n)}</dd></div>`).join('')}</dl>`
    : k.li ? li(k.li) : '';
  return {tab: k.h, left: `<h3>${esc(k.h)}</h3>${ps(k.p)}`, right};
}
const PAGES = {
  messages: () => `<h2>Kind words</h2><div class="msgs">${QUOTES.map(([n, r, t]) => `<figure><blockquote>${esc(t)}</blockquote><figcaption>${esc(n)} <span>${esc(r)}</span></figcaption></figure>`).join('')}</div>`,
  classroom: () => `<h2>The classroom</h2><p class="big">250+ students trained in UI/UX and Figma with Cybernaut, through live sessions and hands-on projects.</p>${pics(CLASS_PICS.map(([s, c]) => [s, c]), 'pic')}<div class="msgs">${CLASS_WORDS.map(([q, n]) => `<figure><blockquote>${esc(q)}</blockquote><figcaption>${esc(n)}</figcaption></figure>`).join('')}</div>`
};

/* every sheet has its own link: #munchmate, #messages… */
const sheet = $('#sheet'), cinema = $('#cinema'), film = $('#film'), pic = $('#pic');
let pushed = false;
function go(id) { pushed = true; location.hash = id; }
function route() {
  const id = location.hash.slice(1), w = work(id);
  if (!w && !PAGES[id]) { if (sheet.open) sheet.close(); return; }
  $('#page').innerHTML = w ? caseStudy(w) : PAGES[id]();
  if (id === 'desk') book($('#deskbook'), w.blocks.map(deskPage));
  sheet.setAttribute('aria-label', w ? w.name : id);
  sheet.classList.toggle('desk', id === 'desk');
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0; document.body.style.overflow = 'hidden'; vids.forEach(v => play(v, false)); heroOn = false;
  sheet.querySelectorAll('video').forEach(v => seen.observe(v));
}
let ask = '';
sheet.addEventListener('close', () => {
  document.body.style.overflow = ''; $('#page').innerHTML = ''; heroOn = $('#rise').getBoundingClientRect().bottom > 0;
  if (work(location.hash.slice(1)) || PAGES[location.hash.slice(1)]) { if (pushed) history.back(); else history.replaceState(null, '', location.pathname + location.search); }
  pushed = false;
  if (ask) { const m = $('#nMsg'); if (!m.value.trim()) m.value = `Hi Sathyasri, I’d love a walkthrough of your ${ask} work. `; ask = ''; setTimeout(() => { $('#contact').scrollIntoView(); $('#nName').focus({preventScroll: true}); }, 120); }
});
addEventListener('hashchange', route); route();
cinema.addEventListener('close', () => { film.pause(); film.removeAttribute('src'); film.load(); if (!sheet.open) document.body.style.overflow = ''; });
document.addEventListener('click', e => {
  const t = e.target, b = t.closest('[data-x],[data-go],[data-film],[data-pic],[data-ask]');
  if (t === cinema) return cinema.close();
  if (!b) return;
  if ('x' in b.dataset) return b.closest('dialog').close();
  if (b.dataset.go) return go(b.dataset.go);
  if (b.dataset.ask) { ask = b.dataset.ask; return sheet.close(); }
  const isFilm = !!b.dataset.film; film.hidden = !isFilm; pic.hidden = isFilm;
  cinema.showModal(); document.body.style.overflow = 'hidden';
  if (isFilm) { film.src = `video/${b.dataset.film}.mp4`; film.play().catch(() => {}); } else { pic.src = b.dataset.pic; pic.alt = b.querySelector('img')?.alt || b.textContent; }
});

/* ---------- write me a note ---------- */
$('#note').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#nName'), mail = $('#nMail'), msg = $('#nMsg'), stat = $('#nStat'), btn = e.target.querySelector('button');
  if ($('#nHoney').value) return;
  const bad = !name.value.trim() ? [name, 'Add your name, so I know who it’s from.'] : !mail.checkValidity() ? [mail, 'Add your email, so I can write back.'] : !msg.value.trim() ? [msg, 'Write a few words first.'] : null;
  if (bad) { stat.textContent = bad[1]; bad[0].focus(); return; }
  btn.disabled = true; stat.textContent = 'Sending…';
  try {
    const fd = new FormData(); fd.append('name', name.value.trim()); fd.append('email', mail.value.trim()); fd.append('message', msg.value.trim());
    fd.append('_subject', `A note from ${name.value.trim()}, via your portfolio`); fd.append('_template', 'box'); fd.append('_captcha', 'false');
    const r = await fetch('https://formsubmit.co/ajax/' + EMAIL, {method: 'POST', headers: {Accept: 'application/json'}, body: fd, signal: AbortSignal.timeout(12000)});
    const j = await r.json(); if (!r.ok || String(j.success) !== 'true') throw 0;
    stat.textContent = 'Sent. Thank you, it’s on its way to my inbox.'; msg.value = '';
  } catch {
    stat.innerHTML = `That didn’t go through. <a href="mailto:${EMAIL}?subject=${encodeURIComponent('A note from ' + name.value.trim())}&body=${encodeURIComponent(msg.value.trim())}">Send it by email instead</a>`;
  } finally { btn.disabled = false; }
});

ground(); requestAnimationFrame(draw);

/* visitor analytics: GoatCounter, only on the real site */
if (/(^|\.)github\.io$/.test(location.hostname)) { const s = document.createElement('script'); s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = 'https://sathyasrij.goatcounter.com/count'; document.head.appendChild(s); }
