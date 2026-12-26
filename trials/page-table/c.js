// Version C: small scrolls on a scholar's desk. The movement itself is in c-move.js, the spring in move.js.
(() => {
const $ = s => document.querySelector(s), box = $('#c'), stage = $('#stage'), world = $('#world'), dotsAt = $('#dots'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const START = [['Walk the same way each time.', 420, 372], ['Put odd things at the door.', 632, 420], ['Say it aloud, then rest.', 392, 588], ['A room for every chapter.', 622, 622],
  ['A map drawn by water.', 1290, 830], ['What if notes had seasons?', 1500, 890], ['Start from the last page.', 1330, 1070],
  ['Ask the library for chapter four.', 470, 1420], ['Empty space is a tool.', 670, 1560], ['One thing leads, the rest supports it.', 262, 992], ['Say why a rule matters.', 772, 1004], ['Three examples steer better.', 1180, 330], ['Subtle: hard to notice, but there.', 1420, 1660]];
const W = 210, H = 168, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let scrolls = [], cam = { x: 0, y: 0, s: 1, r: 0 }, camRun = null, camF = null, wideView = false, here = CANVASES[0], slow = false, dots = null, z = 1, vw = 0, vh = 0, shown = false;

/* ---- the drawn canvases and the scrolls ---- */
const arc = d => { const r = R + d, a = Math.PI / 6, X = 330, Y = 330; return `M${X - Math.sin(a) * r} ${Y + Math.cos(a) * r}A${r} ${r} 0 1 1 ${X + Math.sin(a) * r} ${Y + Math.cos(a) * r}Z`; };
for (const c of CANVASES) {
  const e = document.createElement('div'); e.className = 'canvas'; e.style.cssText = `left:${c.x}px;top:${c.y}px`;
  // two pen lines that do not quite follow each other, as in the drawings
  e.innerHTML = `<i style="background-image:url(world/${c.id}.webp)"></i><svg viewBox="0 0 660 619" aria-hidden="true"><path class="dark" d="${arc(5)}"/><path class="glow" d="${arc(2)}"/><path class="rim" d="${arc(3)}"/><path class="fine" d="${arc(10)}" transform="rotate(.35 330 330)"/></svg>`;
  const b = document.createElement('button'); b.className = 'name'; b.innerHTML = `${c.name}<small></small>`; b.onclick = () => goTo(c); e.append(b); c.e = e; c.label = b.lastChild; world.append(e);
}
function scroll(text, x, y) {
  const e = document.createElement('article'), d = document.createElement('div'), p = document.createElement('p');
  p.textContent = text; d.append(p); e.className = 'scroll'; e.tabIndex = 0; e.append(d); world.append(e);
  const k = { e, text, at: { x, y }, x, y, s: 1, r: 0, lean: [-1.3, .9, -.6, 1.5, -1, .7][scrolls.length % 6] };
  e.setAttribute('aria-label', `Scroll: ${text} Arrow keys move it.`);
  e.addEventListener('pointerdown', ev => pick(k, ev));
  e.addEventListener('focus', () => { if (e.matches(':focus-visible')) see(k.at); });
  e.addEventListener('keydown', ev => {
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    if (!a) return; ev.preventDefault(); raise(k); stop(k);
    const from = canvasAt(k.at), p = { x: k.at.x + a[0] * 60, y: k.at.y + a[1] * 60 }; let to;
    if (from) to = far(tuck(from, p), p) < 20 ? tuck(from, p) : clear({ x: k.at.x + a[0] * R, y: k.at.y + a[1] * R });
    else { const c = CANVASES.find(c => side(c, p) < CLEAR - 20 && far(c, p) < far(c, k.at)); to = c && count(c) < FULL ? tuck(c, p) : onDesk(p); }
    lay(k, { to, v: { x: 0, y: 0 }, damping: 1, response: CALM, why: canvasAt(to) ? 'stays' : 'lies', canvas: canvasAt(to) });
  });
  scrolls.push(k); put(k, { x, y, s: 1, r: k.lean }); return k;
}
const css = p => `translate3d(${(p.x - W / 2).toFixed(2)}px,${(p.y - H / 2).toFixed(2)}px,0) rotate(${p.r.toFixed(3)}deg) scale(${p.s.toFixed(4)})`;
const put = (k, p) => { k.x = p.x; k.y = p.y; k.s = p.s; k.r = p.r; k.e.style.transform = css(k); };
const raise = k => { k.e.style.zIndex = ++z; };
const now = k => k.run ? k.f.at(Math.min(k.f.T, (k.run.currentTime || 0) / 1000)) : k;
const count = c => scrolls.filter(k => !k.held && side(c, k.at) <= 0).length;
function fit(k) { const p = k.e.querySelector('p'); let f = 25; while (p.scrollHeight > 114 && f > 21) p.style.fontSize = (f -= 1) + 'px'; }
function tell() { for (const c of CANVASES) { const n = count(c); c.label.textContent = n || ''; c.e.querySelector('.name').setAttribute('aria-label', `${c.name}, ${n} ${n === 1 ? 'scroll' : 'scrolls'}. Go there.`); } }
const over = c => CANVASES.forEach(k => k.e.classList.toggle('over', k === c));

/* ---- the view ---- */
const pad = () => ({ t: vh < 460 ? 56 : vw < 700 ? 104 : 118, b: 72, l: 16 });
const near = () => clamp(Math.min(vw / 652, (vh - pad().t - pad().b) / 660), .55, 1);
const whole = () => Math.min((vw - 32) / (DESK.w + 44), (vh - pad().t - pad().b) / (DESK.h + 44));
function keep(q, soft) {
  const p = pad(), out = { ...q };
  for (const [a, size, room, m0, m1] of [['x', DESK.w * q.s, vw, p.l, p.l], ['y', DESK.h * q.s, vh, p.t, p.b]]) {
    const free = room - m0 - m1, lo = room - m1 - size, hi = m0, mid = m0 + (free - size) / 2;
    out[a] = size <= free ? hold(q[a], mid, mid, false) + (soft ? soften(q[a] - mid, room) : 0) : hold(q[a], lo, hi, soft);
  }
  return out;
}
const camNow = () => camRun ? camF.at(Math.min(camF.T, (camRun.currentTime || 0) / 1000)) : cam;
const camCss = q => `translate3d(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px,0) scale(${q.s.toFixed(5)})`;
function setCam(q) {
  if (camRun) { const r = camRun; camRun = null; r.cancel(); }
  cam = { x: q.x, y: q.y, s: q.s, r: 0 }; world.style.transform = camCss(cam); looks(cam.s);
}
function looks(s) {
  world.classList.toggle('tiny', s < .3); world.classList.toggle('far', s < .5); world.style.setProperty('--name', clamp(17 / (36 * s), 1, 3).toFixed(2));
  wideView = s < (near() + whole()) / 2; $('#whole').textContent = wideView ? 'Come closer' : 'See the whole desk';
}
function moveCam(to, v = { x: 0, y: 0 }, response = .9) {
  const from = camNow(); setCam(from); to = { ...keep(to), r: 0 };
  if (calm.matches) return setCam(to);
  if (far(from, to) < 1 && Math.abs(from.s - to.s) < .001) return;
  const f = flight(cam, to, v, 1, response);
  // zooming: the size is part of the way, so it must have arrived too
  let T = f.T; for (let t = 0; t < 3; t += .02) if (Math.abs(f.at(t).s - to.s) * 2000 > .5) T = Math.max(T, t + .04);
  const n = Math.ceil(T * 60), K = []; for (let i = 0; i <= n; i++) K.push({ transform: camCss(i === n ? to : f.at(T * i / n)) });
  roll(K, { ...f, T }, to);
}
function roll(K, f, to) {
  const run = world.animate(K, { duration: f.T * 1000 }); camF = f; camRun = run; cam = to; world.style.transform = camCss(to); looks(to.s);
  run.playbackRate = slow ? .25 : 1; run.onfinish = () => { if (camRun === run) camRun = null; };
  const loop = () => { if (camRun !== run) return; drawDots(); requestAnimationFrame(loop); }; loop();
}
const nearCam = c => { const s = near(); return { x: vw / 2 - c.x * s, y: pad().t + (R + 12) * s - c.y * s, s }; };
const farCam = () => { const s = whole(); return { x: 0, y: 0, s }; };
function goTo(c) { here = c; moveCam(nearCam(c)); }
// a pushed scroll never leaves the screen: near its edge the desk begins to move along, softly, with the scroll's own movement
function along(f) {
  const q = { ...cam }, s = q.s, mx = W / 2 * s + 14, my = H / 2 * s + 14, t = pad().t + my, b = vh - pad().b - my, bend = x => (x + Math.hypot(x, 46)) / 2, T = Math.max(f.T, .8);
  const need = p => { const x = p.x * s + q.x, y = p.y * s + q.y; return [bend(mx - x), bend(x - vw + mx), bend(t - y), bend(y - b)]; };
  const n0 = need(f.at(0)), e = f.at(T), ex = e.x * s + q.x, ey = e.y * s + q.y;
  if (ex > mx - 14 && ex < vw - mx + 14 && ey > t - 14 && ey < b + 14) return;                       // it comes to rest in view
  const at = u => { const k = 1 - ease01(u / .35), n = need(f.at(u)).map((v, i) => v - n0[i] * k); return { ...keep({ x: q.x + n[0] - n[1], y: q.y + n[2] - n[3], s }), r: 0 }; };
  const n = Math.ceil(T * 60), K = []; for (let i = 0; i <= n; i++) K.push({ transform: camCss(at(T * i / n)) }); roll(K, { T, at }, at(T));
}
// brings a place into view
function see(p, response = 1) {
  const q = cam, s = q.s, x = p.x * s + q.x, y = p.y * s + q.y, mx = W / 2 * s + 12, my = H / 2 * s + 12, t = pad().t, b = vh - pad().b;
  const dx = x < mx ? mx - x : x > vw - mx ? vw - mx - x : 0, dy = y < t + my ? t + my - y : y > b - my ? b - my - y : 0;
  if (dx || dy) moveCam({ x: q.x + dx, y: q.y + dy, s }, undefined, response);
}

/* ---- the hand on a scroll ---- */
function pick(k, ev) {
  if (ev.button || scrolls.some(q => q.held) || hands.size) return;
  ev.preventDefault(); ev.stopPropagation(); stop(k); setCam(camNow());
  const P = e => ({ x: e.clientX, y: e.clientY }), D = h => ({ x: (h.x - cam.x) / cam.s, y: (h.y - cam.y) / cam.s });
  const start = P(ev), w = D(start), grab = { x: w.x - k.x, y: w.y - k.y }, was = { ...k.at }; let hand = start, moved = 0, trail = [{ t: ev.timeStamp, ...start }], frame = 0, last = performance.now();
  k.held = true; k.e.classList.add('held'); raise(k); k.e.setPointerCapture(ev.pointerId); dots = { hand: [] }; over(canvasAt(k));
  const follow = () => {
    const d = D(hand); k.r *= .9;
    put(k, { x: hold(d.x - grab.x, 105, DESK.w - 105, true), y: hold(d.y - grab.y, 84, DESK.h - 84, true), s: 1, r: k.r }); over(canvasAt(k));
  };
  const tick = t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    // at the edge of the screen the desk moves along
    if (moved > 24) {
      const z = 34, p = (v, a, b) => v < a + z ? (a + z - v) / z : v > b - z ? (b - z - v) / z : 0, ax = clamp(p(hand.x, 0, vw), -1, 1), ay = clamp(p(hand.y, pad().t - 30, vh - 40), -1, 1);
      if (ax || ay) setCam(keep({ x: cam.x + ax * Math.abs(ax) * 620 * dt, y: cam.y + ay * Math.abs(ay) * 620 * dt, s: cam.s }));
    }
    follow(); dots.hand.push([t, k.x, k.y]); drawDots(); frame = requestAnimationFrame(tick);
  };
  const move = e => { if (e.pointerId !== ev.pointerId) return; hand = P(e); moved = Math.max(moved, far(hand, start)); trail.push({ t: e.timeStamp, ...hand }); follow(); };
  const off = () => {
    k.e.removeEventListener('pointermove', move); k.e.removeEventListener('pointerup', end); k.e.removeEventListener('pointercancel', end);
    cancelAnimationFrame(frame); k.e.classList.remove('held'); over(null); drop = null;
  };
  const end = e => {
    if (e.pointerId !== ev.pointerId) return; off();
    if (e.type === 'pointerup') { hand = P(e); follow(); }
    if (moved < 6) { k.held = false; dots = null; drawDots(); lay(k, { to: was, v: { x: 0, y: 0 }, damping: 1, response: CALM }); if (wideView && e.type === 'pointerup') { const c = canvasAt(was); c ? goTo(c) : moveCam({ x: vw / 2 - was.x * near(), y: vh / 2 - was.y * near(), s: near() }); } return; }
    const recent = trail.filter(p => e.timeStamp - p.t < 90), a = recent[0], b = recent[recent.length - 1], dt = a ? (b.t - a.t) / 1000 : 0;
    const v = dt > .008 && e.type === 'pointerup' ? { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt } : { x: 0, y: 0 };
    const go = letGoC({ x: k.x, y: k.y }, v, cam.s, count); k.held = false; lay(k, go, true);
  };
  // a second finger: the two of them mean the view, not this scroll
  drop = () => { off(); k.held = false; dots = null; lay(k, { to: was, v: { x: 0, y: 0 }, damping: 1, response: CALM }); return [ev.pointerId, hand]; };
  k.e.addEventListener('pointermove', move); k.e.addEventListener('pointerup', end); k.e.addEventListener('pointercancel', end);
  frame = requestAnimationFrame(tick);
}
const WHY = { stays: c => `It stays where you let go, in ${c.name}.`, held: c => `The edge of ${c.name} held it.`, thrown: () => 'Thrown over the edge, it slid on across the wood.', caught: c => `${c.name} caught it.`, slides: () => 'On the wood it slides on.', lies: () => 'It lies on the open desk.' };
function lay(k, go, show) {
  k.at = { x: go.to.x, y: go.to.y }; const to = { ...go.to, s: 1, r: k.lean };
  if (go.why) $('#why').textContent = WHY[go.why](go.canvas); tell();
  if (calm.matches) { put(k, to); k.e.animate([{ opacity: .2 }, { opacity: 1 }], 200); see(k.at); return; }
  const f = flight(k, to, go.v, go.damping, go.response), n = Math.ceil(f.T * 60), K = []; for (let i = 0; i <= n; i++) K.push({ transform: css(f.at(f.T * i / n)) });
  const run = k.e.animate(K, { duration: f.T * 1000 }); run.playbackRate = slow ? .25 : 1; k.run = run; k.f = f; k.why = go.why; k.e.style.transform = css(to);
  if (show && dots) { dots.fly = k; dots.f = f; }
  const mark = go.why === 'caught' || go.why === 'held' ? go.canvas : null; if (mark) over(mark);
  const loop = () => { if (k.run !== run) return; if (dots?.fly === k) drawDots(); requestAnimationFrame(loop); }; loop();
  run.onfinish = () => { if (k.run !== run) return; k.run = null; put(k, to); if (dots?.fly === k) drawDots(true); if (mark && !scrolls.some(q => q.held)) over(null); };
  if (show) along(f); else if (go.why) see(k.at);
}
function stop(k) { if (!k.run) return; const p = now(k), r = k.run; k.run = null; r.cancel(); put(k, p); }

/* ---- the hand on the desk: one finger moves the view, two make it larger or smaller ---- */
const hands = new Map(); let drop = null, trail = [], base = null, went = 0, begun = null;
const middle = () => { const a = [...hands.values()], n = a.length; return { x: a.reduce((s, p) => s + p.x, 0) / n, y: a.reduce((s, p) => s + p.y, 0) / n, d: n > 1 ? far(a[0], a[1]) : 0 }; };
const rebase = () => { base = hands.size ? { m: middle(), cam: { ...cam } } : null; };
stage.addEventListener('pointerdown', ev => {
  if (drop && ev.pointerType === 'touch') { ev.stopPropagation(); ev.preventDefault(); const a = drop(); begun = a[1]; went = 99; for (const [id, p] of [a, [ev.pointerId, { x: ev.clientX, y: ev.clientY }]]) { hands.set(id, p); try { stage.setPointerCapture(id); } catch {} } trail = []; rebase(); return; }
  if (hands.size === 1 && ev.target.closest('.scroll')) ev.stopPropagation();
  else if (ev.button || ev.target.closest('.scroll,.name') || drop) return;
  // small scrolls in the whole view are easier to take: the nearest one within a finger's width
  if (cam.s < .5 && !hands.size) {
    const q = camNow(), k = scrolls.map(k => [Math.max(Math.abs(k.x * q.s + q.x - ev.clientX) - W / 2 * q.s, Math.abs(k.y * q.s + q.y - ev.clientY) - H / 2 * q.s), k]).filter(a => a[0] < 9).sort((a, b) => a[0] - b[0])[0];
    if (k) return pick(k[1], ev);
  }
  setCam(camNow()); if (!hands.size) { went = 0; begun = { x: ev.clientX, y: ev.clientY }; }
  hands.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); stage.setPointerCapture(ev.pointerId); trail = []; rebase();
}, true);
stage.addEventListener('pointermove', ev => {
  if (!hands.has(ev.pointerId) || !base) return;
  hands.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); const m = middle(); went = Math.max(went, hands.size > 1 ? 99 : far(m, begun));
  const s = base.m.d ? clamp(base.cam.s * m.d / base.m.d, whole() * .85, 1.08) : base.cam.s, k = s / base.cam.s;
  trail.push({ t: ev.timeStamp, x: m.x, y: m.y }); if (went < 4) return;
  setCam(keep({ x: m.x - (base.m.x - base.cam.x) * k, y: m.y - (base.m.y - base.cam.y) * k, s }, true)); drawDots();
});
const letDesk = ev => {
  if (!hands.delete(ev.pointerId)) return; if (hands.size) { trail = []; return rebase(); }
  base = null;
  if (went < 6 && ev.type === 'pointerup') { const p = { x: (ev.clientX - cam.x) / cam.s, y: (ev.clientY - cam.y) / cam.s }, c = canvasAt(p); if (wideView && c) goTo(c); return; }
  const recent = trail.filter(p => ev.timeStamp - p.t < 90), a = recent[0], b = recent[recent.length - 1], dt = a ? (b.t - a.t) / 1000 : 0, s = clamp(cam.s, whole(), 1);
  const v = dt > .008 ? { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt } : { x: 0, y: 0 }, k = s / cam.s;
  moveCam({ x: vw / 2 - (vw / 2 - cam.x) * k + v.x * .3, y: vh / 2 - (vh / 2 - cam.y) * k + v.y * .3, s }, v, 1.2);
};
stage.addEventListener('pointerup', letDesk); stage.addEventListener('pointercancel', letDesk);
stage.addEventListener('wheel', ev => {
  ev.preventDefault(); if (hands.size || scrolls.some(k => k.held)) return; const q = camNow();
  if (ev.ctrlKey || ev.metaKey) { const s = clamp(q.s * Math.exp(-ev.deltaY * .006), whole(), 1), k = s / q.s; setCam(keep({ x: ev.clientX - (ev.clientX - q.x) * k, y: ev.clientY - (ev.clientY - q.y) * k, s })); }
  else setCam(keep({ x: q.x - ev.deltaX, y: q.y - ev.deltaY, s: q.s }));
  drawDots();
}, { passive: false });

/* ---- slow, with dots: one dot for every thirtieth of a second ---- */
function drawDots(whole) {
  const d = Math.min(3, devicePixelRatio || 1), x = dotsAt.getContext('2d'), w = Math.round(vw * d), h = Math.round(vh * d);
  if (dotsAt.width !== w || dotsAt.height !== h) { dotsAt.width = w; dotsAt.height = h; } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, vw, vh);
  if (!slow || !dots) return;
  const q = camNow(), dot = (X, Y, c, r = 3.6) => { for (const [a, f] of [[r + 1.2, '#070c1c'], [r, c]]) { x.beginPath(); x.arc(X * q.s + q.x, Y * q.s + q.y, a, 0, 7); x.fillStyle = f; x.fill(); } };
  const end = dots.hand.length ? dots.hand[dots.hand.length - 1][0] : 0; let last = -99;
  dots.hand.forEach(([t, X, Y]) => { if (t - last >= 32 && end - t < 900) { last = t; dot(X, Y, '#f0785a'); } });
  if (!dots.f) return;
  const until = whole || !dots.fly.run ? dots.f.T : (dots.fly.run.currentTime || 0) / 1000;
  for (let t = 0; t <= until; t += 1 / 30) { const p = dots.f.at(t); dot(p.x, p.y, '#dfe8ff', t ? 3.6 : 6); }
}

/* ---- switches ---- */
function size() { const was = wideView, first = !vw; vw = stage.clientWidth; vh = stage.clientHeight; if (!vw) return; setCam(keep(was && !first ? farCam() : nearCam(here))); drawDots(); }
function show(on) {
  shown = on; box.hidden = !on; document.documentElement.classList.toggle('c', on); $('main').inert = on; if (on) { scrollTo(0, 0); size(); scrolls.forEach(fit); }
}
$('#vc').onclick = () => show(true);
box.querySelectorAll('[data-to]').forEach(b => b.onclick = () => { show(false); $(b.dataset.to).click(); $(b.dataset.to).focus(); });
$('#whole').onclick = () => wideView ? goTo(here) : moveCam(farCam());
$('#cslow').onclick = e => { slow = !slow; e.currentTarget.setAttribute('aria-pressed', slow); scrolls.forEach(k => { if (k.run) k.run.playbackRate = slow ? .25 : 1; }); if (camRun) camRun.playbackRate = slow ? .25 : 1; drawDots(); };
$('#ask').onclick = () => $('#tips').showModal(); $('#tips').addEventListener('click', e => { if (e.target === e.currentTarget || e.target.closest('.shut')) e.currentTarget.close(); });
addEventListener('resize', () => { if (shown) size(); });

START.forEach(a => raise(scroll(...a))); tell();
Promise.all([document.fonts.load('400 32px Fell'), document.fonts.load('500 25px Garamond'), ...['desk', 'scroll', ...CANVASES.map(c => c.id)].map(n => { const i = new Image(); i.src = `world/${n}.webp`; return i.decode(); })].map(p => p.catch(() => {}))).then(() => { if (shown) scrolls.forEach(fit); box.dataset.ready = 1; });
show(!/^#[ab]$/.test(location.hash));
window.tableC = { scrolls, now, camNow, get cam() { return cam; }, get dots() { return dots; } };   // for the tests
})();
