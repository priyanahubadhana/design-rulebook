// The Table. What lies in the light is open.
//
// S is everything that is true at one moment (which pages lie where, what is written). It is never changed, only replaced, so
// Back and Forward simply go to another S. draw() compares S with what is on the screen and moves every scroll from where it is.

const stage = document.getElementById('stage'), $id = s => document.getElementById(s), still = matchMedia('(prefers-reduced-motion: reduce)');
let V = view(innerWidth, innerHeight), S, past = [], next = [], row = 2.5, fingerInk = false;

S = { cloth: null, open: ['science0'], full: false, cord: [], tied: [],
  loose: { science0: { u: 0, v: .4 }, notes0: { u: -.86, v: .2 }, notes1: { u: -.78, v: .72 }, ideas0: { u: .72, v: .1 }, ideas1: { u: .8, v: .52 }, ideas2: { u: .92, v: .92 } }, pages: FIRST };

const page = id => S.pages[id], subject = id => page(id).subject, first = q => q[0].toUpperCase() + q.slice(1);
const without = (o, k) => { const { [k]: _, ...rest } = o; return rest; };
function change(more, o = {}) { past.push(S); if (past.length > 200) past.shift(); next = []; S = { ...S, ...more }; draw(o); }
function back() { if (past.length) { next.push(S); S = past.pop(); draw(); } }
function forward() { if (next.length) { past.push(S); S = next.pop(); draw(); } }

const SAFE = (() => { const e = make('div'); e.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)'; document.body.append(e); const c = getComputedStyle(e), r = { top: parseFloat(c.paddingTop) || 0, bottom: parseFloat(c.paddingBottom) || 0 }; e.remove(); return r; })();      // room for the clock and the home bar

// ---------- one small thing that can lie, fly and be caught ----------
class Thing {
  constructor(el) { this.el = el; this.p = null; this.m = null; this.o = 1; }
  css(p) { return `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) rotate(${(p.r || 0).toFixed(4)}rad) scale(${p.s.toFixed(4)})`; }
  put(p) { this.stop(); this.p = p; this.el.style.transform = this.css(p); }
  now() { if (!this.m) return { ...this.p, vx: 0, vy: 0 }; const t = (this.m.a.currentTime || 0) / 1000 - this.m.w; return t < 0 ? { ...this.m.from, vx: 0, vy: 0 } : this.m.f.at(Math.min(t, this.m.f.T)); }
  stop() { if (this.m) { const p = this.now(); this.m.a.cancel(); this.m = null; this.p = p; } }
  go(to, o = {}) {
    if (this.p && !this.m && Math.hypot(this.p.x - to.x, this.p.y - to.y) < .5 && Math.abs(this.p.s - to.s) < .002 && Math.abs((this.p.r || 0) - (to.r || 0)) < .002) { this.put(to); return Promise.resolve(true); }
    if (still.matches || !this.p) { this.put(to); return Promise.resolve(true); }
    const from = this.now(), f = flight({ r: 0, ...from }, { r: 0, ...to }, o.v || { x: from.vx || 0, y: from.vy || 0 }, o.damping || 1, o.response || CALM), w = o.delay || 0;
    this.stop(); const n = Math.ceil(f.T * 60), F = [this.css(from)]; for (let i = 0; i <= n; i++) F.push(this.css(i === n ? to : f.at(i / n * f.T)));
    this.p = to; this.el.style.transform = F[F.length - 1];
    const all = (f.T + w) * 1000, a = this.el.animate(F.map((t, i) => ({ transform: t, offset: i ? (w + (i - 1) / n * f.T) / (w + f.T) : 0 })), { duration: all, easing: 'linear' }), m = this.m = { a, f, w, from };
    return a.finished.then(() => { if (this.m === m) this.m = null; return true; }, () => false);
  }
  // seen or not: always a short soft change
  show(on, delay = 0, time = .18) {
    time = Math.max(.01, time);
    if (this.o === on) return; this.o = on; const e = this.el, was = getComputedStyle(e).opacity;
    if (this.fade) this.fade.cancel(); e.style.opacity = on; e.style.pointerEvents = on ? '' : 'none'; e.tabIndex = on ? 0 : -1; e.setAttribute('aria-hidden', !on);
    if (V.quick) return;
    this.fade = e.animate([{ opacity: was }, { opacity: was, offset: delay / (delay + time) }, { opacity: on }], { duration: (delay + time) * 1000, easing: 'linear' });
  }
}

// a name on a paper band, bent like the band
let bands = 0;
function bandName(text, pts, w, h) {
  const [a, m, b] = pts, c = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2], id = 'b' + ++bands;
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path id="${id}" d="M${a}Q${c} ${b}"/><text><textPath href="#${id}" startOffset="50%"><tspan dy=".32em">${text.replace(/[<&]/g, '')}</tspan></textPath></text></svg>`;
}
const reach = pts => Math.hypot(pts[2][0] - pts[0][0], pts[2][1] - pts[0][1]);
function sizeName(el, scale, len, room) {                   // as large as the band allows, about 14 px on the screen
  const f = Math.min(15 / scale, 44, room / (len * .5)); el.style.setProperty('--f', f.toFixed(1) + 'px'); el.classList.toggle('tiny', f * scale < 8.5);
}

// ---------- the seven tall scrolls ----------
const stand = {}, art = ART;
SUBJECTS.forEach((s, i) => {
  const [x, y, w, h] = art.stand[s.id], el = make('button', 'st', `<img src="table/st-${s.id}.webp" alt=""><img class="re" src="table/st-${s.id}.webp" alt=""><i class="warm" style="--m:url(table/st-${s.id}.webp)"></i>${bandName(s.name, s.band, w, h)}`);
  el.setAttribute('aria-label', `${s.name}: show its pages`); el.dataset.s = s.id; stage.append(el);
  stand[s.id] = Object.assign(new Thing(el), { i, w, h, x: x + w / 2, y: y + h, band: s.band, name: s.name });
});
function standAt(s) {
  const t = stand[s], L = V.L;
  if (L.name === 'wide') return { ...V.P(t.x, t.y), s: 1 };
  const all = V.vw / V.k > 1400, d = t.i - (all ? 3 : row); return { ...V.P(L.mid + d * (all ? 208 : L.gap), L.stand + Math.abs(d) * 8), s: 1 };
}
// the lantern shines on the side of a scroll that looks at it
function warm(el, p) { const q = V.P(V.L.lamp.x, V.L.lamp.y), d = (q.x - p.x) / V.k, near = Math.max(0, 1 - Math.abs(d) / 520), w = el.querySelector('.warm'); w.style.opacity = (near ** .8).toFixed(2); w.style.setProperty('--a', d > 0 ? '90deg' : '270deg'); }
function layStand(o) { for (const s in stand) { const p = standAt(s), lift = S.cloth === s; if (o && o.quick) stand[s].put(p); else stand[s].go(p, o); stand[s].el.classList.toggle('lit', lift); warm(stand[s].el, p); stand[s].el.setAttribute('aria-expanded', lift); } }

// ---------- the cloth ----------
const cloth = { el: $id('cloth'), inner: $id('cloth').firstElementChild, roll: $id('roll'), of: null, u: 0 };
function clothTo(id, o = {}) {
  const c = cloth, from = c.now ? c.now() : c.u, to = id ? 1 : 0;
  if (id && c.of !== id) { c.inner.style.backgroundImage = `url(table/cl-${V.L.name}-${id}.webp)`; c.roll.style.backgroundImage = c.inner.style.backgroundImage; c.of = id; }
  if (from === to) return;
  (c.a || []).forEach(a => a.cancel()); c.now = null; c.u = to;
  const [, , w, h] = c.box, look = u => { const wide = mix(c.top, 1, u), H = h * V.k; return [`translateY(${(-(1 - u) * H).toFixed(2)}px)`, `translateY(${((1 - u) * H).toFixed(2)}px)`, `translateY(${(u * H).toFixed(2)}px) scale(${wide.toFixed(4)},${(1.05 - .75 * u).toFixed(4)})`]; };
  const E = [c.el, c.inner, c.roll], end = look(to); E.forEach((e, i) => e.style.transform = end[i]);
  c.roll.style.opacity = 0; c.el.style.visibility = to ? 'visible' : 'hidden';
  if (still.matches || o.quick) return;
  const f = spring(from, to, 0, 1, to ? 1.05 : .8), T = to ? 1.15 : .85, w0 = o.delay || 0, n = Math.ceil(T * 60), F = []; for (let i = 0; i <= n; i++) F.push(look(Math.max(0, Math.min(1, i === n ? to : f(i / n * T)[0]))));
  const opt = { duration: T * 1000, delay: w0 * 1000, fill: 'backwards', easing: 'linear' };
  const A = c.a = E.map((e, i) => e.animate(F.map(q => ({ transform: q[i] })), opt));
  A.push(c.el.animate([{ visibility: 'visible' }, { visibility: 'visible' }], opt), c.roll.animate([{ opacity: to ? 1 : 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .75 }, { opacity: 0 }], opt));
  c.now = () => A[0].playState === 'finished' ? c.u : f(Math.max(0, (A[0].currentTime || 0) / 1000 - w0))[0];
}

// ---------- the small scrolls and the open pages ----------
const small = {}, sheets = {};
const LEAN = [.8, .47, 0, -.47, -.8];                    // how far each of the five painted scrolls lies turned
function smallOf(id) {
  let t = small[id]; if (t) return t;
  const g = page(id), j = g.shape ?? g.pic, [x, y, w, h] = art.small[j], pts = BANDS[j].map(q => [q[0] - x, q[1] - y]);
  const el = make('button', 'sm', `<img src="table/sm-${g.subject}-${j}.webp" alt="" draggable="false">${bandName(g.name, pts, w, h)}`);
  el.dataset.id = id; stage.append(el);
  t = small[id] = Object.assign(new Thing(el), { j, w, h, room: reach(pts), id, name: g.name }); t.o = 0; el.style.opacity = 0; el.style.pointerEvents = 'none'; measure(t); return t;
}
function measure(t) { t.el.style.width = t.w * V.k * V.L.top + 'px'; t.el.style.height = t.h * V.k * V.L.top + 'px'; }
function rename(t) { const n = page(t.id).name || 'New'; if (n === t.name) return; t.name = n; t.el.querySelector('tspan').textContent = n; }

// where the scroll of a page lies: { at, x, y, s, r } in pixels of the painting
function places() {
  const L = V.L, out = {}, opened = S.open.length, lay = [];
  const quads = opened ? quadsFor(S.open) : [];
  for (const b of S.tied) if (!L.chapters || !(S.cloth || opened)) lay.push([b.id, b.at]);
  const under = p => quads.some(q => inQuad(q, p, 70));
  for (const id in S.loose) if (page(id) && !S.open.includes(id) && !S.cord.includes(id) && !S.tied.some(b => b.ids.includes(id))) lay.push([id, S.loose[id]]);
  const crowd = S.cloth || (opened > 1 && !L.stack) || (opened && L.stack) ? makeRoom(L, lay, p => !p.s, L.aside) : null, away = crowd || makeRoom(L, lay, under);     // beside the cloth, or two pages, all of them wait at the edge
 
  for (const id in away) if (page(id)) out[id] = { at: 'loose', r: 0, x: away[id].x, y: away[id].y, s: away[id].s || L.size(away[id].y) };
  S.cord.forEach((id, i) => { const q = L.slot(i); out[id] = { at: 'cord', ...q, r: -LEAN[smallOf(id).j] }; });
  S.tied.forEach(b => b.ids.forEach((id, i) => {
    const n = b.ids.length, aside = away === crowd, by = aside && L.chapters ? L.chapters[S.tied.indexOf(b) % 3] : null, s = L.bundle * (by ? by[2] * .62 : .62 * (aside ? .72 : 1)), low = Math.ceil(n / 2 + .01), up = i >= low, c = up ? i - low - (n - low - 1) / 2 : i - (low - 1) / 2, p = by ? { x: by[0], y: by[1], quiet: true } : aside || !L.stack ? away[b.id] : { ...away[b.id], x: L.mid + Math.max(-330, Math.min(330, away[b.id].x - L.mid)) };
    out[id] = { at: 'tied', x: p.x + c * 188 * s, y: p.y - (up ? 118 * s : 0), s, r: -LEAN[smallOf(id).j], z: up ? 2 : 1, mid: p };
  }));
  if (S.cloth) for (const id in S.pages) { const g = page(id); if (g.subject === S.cloth && !out[id] && !S.open.includes(id)) out[id] = { at: 'cloth', ...clothSlot(id), r: 0 }; }
  return out;
}
const homeList = s => Object.keys(S.pages).filter(id => subject(id) === s);
function clothSlot(id) {
  const L = V.L, j = (page(id).shape ?? page(id).pic), slot = L.slots[j], n = homeList(subject(id)).filter(q => (page(q).shape ?? page(q).pic) === j).indexOf(id);
  return { x: slot[0] + n * 26, y: slot[1] - n * 34, s: slot[2] };                 // a new page lies on the one of the same shape
}
const inQuad = ([a, b, c, d], p, m) => { if (p.y < a[1] - m || p.y > d[1] + m) return false; const t = Math.max(0, Math.min(1, (p.y - a[1]) / (d[1] - a[1]))); return p.x > mix(a[0], d[0], t) - m && p.x < mix(b[0], c[0], t) + m; };
function quadsFor(ids) { const L = V.L; return ids.length < 2 ? [L.one] : L.stack && V.vw < 600 ? (S.top === ids[0] ? [L.stack[1], L.stack[0]] : L.stack) : L.two; }
function openPose(i, n) {
  const L = V.L, q = quadsFor(S.open)[i], o = poseOf(q.map(p => V.P(...p))); o.H = n < 2 ? L.page.H : L.stack && V.vw < 600 ? L.stackH : L.pageTwo; o.h = o.H; return o;
}
function fullPose() {
  const L = V.L, W = L.page.W, foot = 74, top = 8 + SAFE.top, high = V.vh - foot - SAFE.bottom - top, w = Math.min(V.vw - (V.vw < 600 ? 26 : 176), 1080, high / 624 * W), k = w / W, H = Math.min(LONG[L.name] - 20, high / k - 84);
  return { x: V.vw / 2, y: top + 42 * k, s: w, r: 0, c: [.5, H / W, -.5, H / W], H, h: H };
}
// a page rolled up, lying where its small scroll lies
function shutPose(p, j) {
  const L = V.L, a = p.r + LEAN[j], len = 470 * p.s * V.k, c = V.P(p.x, p.y), turn = a > 0 ? a - Math.PI / 2 : a + Math.PI / 2, W = L.page.W;
  const r = LEAN[j] >= 0 ? a - Math.PI / 2 : a + Math.PI / 2, thick = 60 / W * len;
  return { x: c.x + Math.sin(r) * thick / 2, y: c.y - Math.cos(r) * thick / 2, s: len, r, c: [.5, 1, -.5, 1], H: W, h: SHUT };
}

const px = p => ({ ...V.P(p.x, p.y), s: p.s / V.L.top, r: p.r || 0 });
let shown = {};
function draw(o = {}) {
  const was = shown, now = shown = places(), quick = V.quick = !!o.quick;
  if (V.L.name === 'tall' && S.cloth) row = Math.max(1, Math.min(5, stand[S.cloth].i));
  layStand({ quick, response: CALM });
  const clothCame = S.cloth && cloth.u === 0, clothOut = cloth.u === 1 && cloth.of !== S.cloth && S.cloth;
  if (clothOut) clothTo(null, { quick: true });
  clothTo(S.cloth, { quick, delay: S.cloth ? .04 : .06 });
  document.body.classList.toggle('hascloth', !!S.cloth); document.body.classList.toggle('hasopen', S.open.length > 0); document.body.classList.toggle('isfull', S.full && S.open.length > 0);

  // pages that roll up
  for (const id in sheets) if (!S.open.includes(id)) shut(id, now[id], quick);
  // small scrolls
  let k = 0;
  for (const id of new Set([...Object.keys(small), ...Object.keys(now), ...S.open])) {
    const p = now[id], open = S.open.includes(id), gone = !page(id);
    if (!p && !small[id] && !open) continue;
    const t = smallOf(id); if (!gone) rename(t);
    if (open) { if (!sheets[id]) unroll(id, was[id], quick); else t.show(0, 0, .16); continue; }
    const comes = !quick && !still.matches && sheets[id];                              // its page is just rolling up: shut() brings it
    if (p) {
      const to = px(p); sizeName(t.el, V.k * p.s, t.name.length, t.room * .92); label(t, p);
      t.el.style.zIndex = Math.round((p.at === 'tied' ? 6100 + p.y + p.z * 10 : p.y + (p.at === 'cord' ? 6000 : 0)) / 10) + 100;
      if (quick) { t.put(to); t.show(1); }
      else if (comes && !was[id]) { }
      else if (!was[id] || !t.p) {                                                     // comes out of its tall scroll
        const s = standAt(page(id).subject), i = k++; t.put({ x: s.x, y: s.y - stand[page(id).subject].h * V.k * V.L.q * .45, s: to.s * .42, r: to.r });
        t.show(1, clothCame ? .16 + i * .06 : 0); t.go(to, { delay: clothCame ? .1 + i * .06 : 0, response: .8 });
      } else { t.show(1); t.go(to, o.push && o.push.id === id ? o.push : { response: CALM, delay: p.at === 'tied' ? .03 * k++ : 0 }); }
    } else if (t.o && !comes) {                                                                  // goes home into its tall scroll
      if (gone) { t.go({ ...t.now(), y: t.now().y + 40 * V.k, s: t.now().s * .8 }); t.show(0, .02, .2); continue; }
      const s = standAt(page(id).subject), to = { x: s.x, y: s.y - stand[page(id).subject].h * V.k * V.L.q * .45, s: px({ x: 0, y: 0, s: .4 }).s, r: 0 };
      if (quick) t.show(0); else { t.go(to, { response: .6 }); t.show(0, .22, .16); }
    }
  }
  for (const e of document.querySelectorAll('.st, .sm')) e.inert = !!(S.full && S.open.length);      // a full page covers them
  // open pages
  S.open.forEach((id, i) => {
    const sh = sheets[id], pose = S.full && i === 0 ? fullPose() : openPose(i, S.open.length); sh.fill(page(id)); if (sh.leaving) { sh.leaving = false; sh.el.getAnimations().filter(a => a.effect.getKeyframes()[0].opacity != null).forEach(a => a.cancel()); }
    sh.el.classList.toggle('big', S.full && i === 0); sh.el.style.zIndex = S.full && i === 0 ? 2000 : V.L.stack && V.vw < 600 && S.open.length > 1 ? (quadsFor(S.open)[i] === V.L.stack[1] ? 701 : 700) : 700;
    const b = sh.el.querySelector('.full'), big = S.full && i === 0; if (b.dataset.big !== String(big)) { b.dataset.big = big; b.innerHTML = strokeIcon(big ? ICON.less : ICON.full, 1.6); b.setAttribute('aria-label', big ? 'Lay it back on the table' : 'Full screen'); }
    if (quick || still.matches) sh.put(pose); else if (sh.fresh) sh.go(pose, { response: .78, u: [.26, .82] }); else sh.go(pose, o.push && o.push.id === id ? { ...o.push, u: [0, .7] } : { response: .74 });
    sh.fresh = false;
  });
  // cord
  const L = V.L, cord = $id('cord'); cord.classList.toggle('ready', S.cord.length > 1);
  const hint = S.cord.length > 1 ? 'Pull the tassel to tie them' : S.cord.length ? 'One more, then pull the tassel' : 'Lay pages here to tie a chapter', H = $id('hint');
  if (H.textContent !== hint) { H.textContent = hint; if (!quick) H.animate([{ opacity: 0 }, { opacity: 0, offset: .43 }, { opacity: 1 }], 140); }      // new words are dark at once
  $id('tassel').disabled = S.cord.length < 2;
  drawTies(quick);
  $id('back').disabled = !past.length; $id('fwd').disabled = !next.length;
}
function label(t, p) {
  const n = page(t.id).title || page(t.id).name; t.el.setAttribute('aria-label', p.at === 'tied' ? `${n}, tied in a chapter. Press to spread it out` : p.at === 'cord' ? `${n}, on the cord. Press to take it off` : `${n}: open`);
}

const homePlace = id => { const s = subject(id), b = V.back(standAt(s)); return { x: b.x, y: b.y - stand[s].h * V.L.q * .45, s: .34, r: 0 }; };
const rolled = p => p.s / (470 * V.k * V.L.top);                                       // a rolled-up page is as long as its small scroll
function unroll(id, from, quick) {
  const sh = sheets[id] = new Page(page(id), V.L.name), t = smallOf(id); stage.append(sh.el);
  const p = t.o && t.p ? { ...V.back(t.now()), s: t.now().s * V.L.top, r: t.now().r || 0 } : from || homePlace(id), start = shutPose(p, t.j);
  sh.put(start); sh.fresh = true; if (quick || still.matches) { t.show(0); if (!quick) sh.el.animate([{ opacity: 0 }, { opacity: 1 }], 200); return; }
  // the small scroll sets out, and on the way it becomes the page
  if (!t.p || !t.o) { t.put(px(p)); t.show(1, 0, .1); }
  const to = openPose(S.open.indexOf(id), S.open.length); t.el.style.zIndex = 699; t.go({ x: to.x, y: to.y, s: Math.min(1.15, rolled(to)), r: (p.r || 0) - start.r }, { response: .78 }); t.o = 1; t.show(0, .14, .1);
  sh.el.animate([{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1 }], { duration: 150, easing: 'linear' });     // the page is there, dark and clear, before the scroll goes
}
function shut(id, p, quick) {
  const sh = sheets[id], t = small[id] || (page(id) && smallOf(id)); if (sh.leaving) return; sh.leaving = true; sh.el.classList.remove('big');
  const end = () => { if (sh.leaving && sheets[id] === sh) { sh.stop(); sh.el.remove(); delete sheets[id]; } };
  if (quick || still.matches) { end(); if (p) t.show(1); return; }
  if (!page(id)) { sh.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); setTimeout(end, 260); return; }
  const q = p || homePlace(id), to = shutPose(q, t.j); sh.el.style.zIndex = 650;
  const done = sh.go(to, { response: .86, delay: .06, u: [0, .6] }), T = sh.m.T, w = Math.min(.36, T * .4), m = sh.m.at(w);
  sh.el.animate([{ opacity: 1 }, { opacity: 1, offset: Math.min(.9, (w + .1) / T) }, { opacity: 0, offset: Math.min(.98, (w + .2) / T) }, { opacity: 0 }], { duration: T * 1000, fill: 'forwards' });
  // on the way it is the small scroll again
  t.put({ x: m.x, y: m.y, s: rolled(m), r: (q.r || 0) + m.r - to.r }); t.o = 0; t.el.style.opacity = 0; t.go(px(q), { delay: w, v: { x: m.vx, y: m.vy }, response: .7 });
  if (p) t.show(1, w, .1); else { t.o = 1; t.show(0, 0, 0); t.el.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1, offset: .5 }, { opacity: 1, offset: .72 }, { opacity: 0 }], { duration: (w + .75) * 1000 }); }
  done.then(ok => ok ? end() : 0);
}

// ---------- tied chapters: a cord round the scrolls, and how many they are ----------
const ties = {};
function drawTies(quick) {
  for (const id in ties) if (!S.tied.some(b => b.id === id)) { const t = ties[id]; delete ties[id]; t.show(0); setTimeout(() => t.el.remove(), 300); }
  for (const b of S.tied) {
    let t = ties[b.id]; const n = b.ids.length, s = shown[b.ids[0]].s, p = shown[b.ids[0]].mid, low = Math.ceil(n / 2 + .01), w = (low * 188 + 40) * s * V.k, h = 310 * s * V.k, fresh = !t;
    if (!t) { t = ties[b.id] = new Thing(make('div', 'tie', `<div class="ring"></div><p></p>`)); t.o = 0; t.el.style.opacity = 0; stage.append(t.el); }
    t.el.style.width = w + 'px'; t.el.style.height = h + 'px'; t.el.style.zIndex = Math.round((6100 + p.y + 40) / 10) + 100;
    t.el.lastElementChild.textContent = p.quiet ? '' : `${n} pages, press to spread`;
    const to = { ...V.P(p.x, p.y - (n > low ? 40 * s : 0)), s: 1 }; if (fresh || quick) t.put(to); else t.go(to); t.show(1, fresh ? .55 : 0, .3);
  }
}

// ---------- sizes, when the window changes ----------
function fit(quick = true) {
  const old = V.L; V = view(innerWidth, innerHeight); const L = V.L, k = V.k; document.body.dataset.form = L.name;
  if (old !== L) for (const id in sheets) { sheets[id].stop(); sheets[id].el.remove(); delete sheets[id]; }
  const set = (e, x, y, w, h) => { const p = V.P(x, y); Object.assign(e.style, { left: p.x + 'px', top: p.y + 'px', width: w * k + 'px', height: h * k + 'px' }); };
  for (const e of document.querySelectorAll('.land')) { set(e, 0, 0, L.w, L.h); const src = `table/${L.name}.webp`; if (e.getAttribute('src') !== src) e.src = src; }
  // beside the painting, only in a very wide window: the wall goes on and the round table closes
  for (const [e, x] of [[$id('sidel'), -759], [$id('sider'), L.w - 9]]) { const on = L.name === 'wide' && V.ox > 1; e.hidden = !on; if (on) { set(e, x, 0, 760, L.h); if (!e.getAttribute('src')) e.src = `table/${e.id === 'sidel' ? 'side-l' : 'side-r'}.webp`; } }
  for (const s in stand) { const t = stand[s], w = t.w * k * L.q, h = t.h * k * L.q; Object.assign(t.el.style, { width: w + 'px', height: h + 'px', marginLeft: -w / 2 + 'px', marginTop: -h + 'px' }); sizeName(t.el, k * L.q, t.name.length, reach(t.band) * .94); }
  for (const id in small) measure(small[id]);
  const c = cloth.box = L.clothBox; cloth.top = L.clothTop; set(cloth.el, ...c); set(cloth.roll, c[0], c[1] - 26, c[2], 52); cloth.of = null;
  const [cx, cy, cs] = L.cord, cw = art.cord[2], ch = art.cord[3]; set($id('cord'), cx, cy, cw * cs, ch * cs);
  set($id('glow'), L.light.x - L.light.rx * 1.5, L.light.y - L.light.ry * 1.5, L.light.rx * 3, L.light.ry * 3);
  draw({ quick });
}
