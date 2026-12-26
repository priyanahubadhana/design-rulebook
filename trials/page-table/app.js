const $ = s => document.querySelector(s), desk = $('#table'), way = $('#way'), book = $('#book'), root = document.documentElement;
// text, and where it lies at the start (part of the free table)
const START = [['One thing leads, the rest supports it.', .1, .03], ['Say why a rule matters.', .95, 0], ['Subtle: hard to notice, but there.', .02, .34],
  ['Three examples steer better.', .9, .31], ['A reader begins the poem.', .14, .67], ['Empty space is a tool.', .98, .63], ['Ask the library for chapter four.', .04, .98]];
const less = matchMedia('(prefers-reduced-motion: reduce)'), dark = matchMedia('(prefers-color-scheme: dark)'), wide = matchMedia('(min-width: 700px)');
let version = 'A', slow = false, z = 100, pages = [], dots = null, W, H, room = {}, home = {};

/* ---- pages ---- */
function page(text) {
  const e = document.createElement('article'), d = document.createElement('div'), p = document.createElement('p');
  p.textContent = text; d.append(p); e.className = 'page'; e.tabIndex = 0; e.append(d); desk.append(e);
  const c = { e, text, id: pages.length, at: { x: 0, y: 0 }, inBook: false, x: 0, y: 0, s: 1, r: 0, z: 0 };
  c.lean = [-2.4, 1.8, -1, 2.8, -1.8, 1.2, -3, 2.2][c.id % 8];
  e.setAttribute('aria-label', `Page: ${text} Arrow keys move it.`);
  e.addEventListener('pointerdown', ev => pick(c, ev));
  e.addEventListener('keydown', ev => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    if (k && !c.inBook) { ev.preventDefault(); raise(c); lay(c, { x: c.at.x + k[0] * 32, y: c.at.y + k[1] * 32 }); }
    else if (ev.key === 'Enter') { ev.preventDefault(); leaf(c); }
  });
  pages.push(c); return c;
}
function ink(c) { // a page torn out of a spiral pad: a ragged edge with the holes, everything else as in the card box
  seed(40 + c.id);
  layer(c.e.firstChild, 12, (x, w, h) => {
    const L = [], n = Math.round(h / 13), d = h / n;
    for (let i = n - 1; i >= 0; i--) { const m = (i + .5) * d; L.push([rnd(0, 2), m + d * .32], [7 + rnd(0, 1), m + d * .2], [7.6, m - d * .16], [rnd(0, 2), m - d * .3]); }
    const o = [[2, 0], [w - rnd(0, 1), rnd(0, 1)], [w - rnd(0, 1), h - rnd(0, 1)], [2, h], ...L];
    drop(x, o, 5, 2.4, T.flat); x.save(); cut(x, o, 1, .3); x.clip(); tex(x, T.card, w, h); x.restore();
    line(x, o, 1, .95, T.line, .2); x.globalAlpha = .55; line(x, [[14, 6], [14.4, h - 6]], 0, .9, T.red, .2); x.globalAlpha = 1;
  });
}
// a longer note is written a little smaller, so that no word is lost
function fit(c) {
  const p = c.e.querySelector('p'), free = c.e.firstChild.clientHeight - 14; p.style.fontSize = '';
  let f = parseFloat(getComputedStyle(p).fontSize);
  while (p.scrollHeight > free && f > 13) p.style.fontSize = (f -= .5) + 'px';
}
function measure() {
  const w = desk.clientWidth, h = desk.clientHeight, big = wide.matches, was = room.w && { ...room };
  W = big ? 196 : 130; H = big ? 142 : 96; const bw = big ? 184 : 124, bh = big ? 140 : 96;
  for (const [k, v] of [['w', W], ['h', H], ['bw', bw], ['bh', bh]]) desk.style.setProperty('--' + k, v + 'px');
  home = { x: w - bw / 2 - 8, y: h - bh / 2 - 6 }; book.style.left = home.x - bw / 2 + 'px'; book.style.top = home.y - bh / 2 + 'px';
  room = { x0: W / 2 + 2, x1: w - W / 2 - 2, y0: H / 2 + 2, y1: h - H / 2 - 4, w, h, bw, bh };
  if (was) pages.forEach(c => { c.at = inside_({ x: room.x0 + (c.at.x - was.x0) / (was.x1 - was.x0) * (room.x1 - room.x0), y: room.y0 + (c.at.y - was.y0) / (was.y1 - was.y0) * (room.y1 - room.y0) }); });
}
const inside_ = p => ({ x: Math.max(room.x0, Math.min(room.x1, p.x)), y: Math.max(room.y0, Math.min(room.y1, p.y)) });
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const pile = c => pages.filter(k => !k.inBook && far(k.at, c.at) < 1).sort((a, b) => a.z - b.z);
const spot = c => c.inBook ? { x: home.x + 7 + c.lean * .5, y: home.y + 4 + c.lean * .4, s: room.bw * .95 / W, r: c.lean * .2 }
  : pile(c).length > 1 ? { x: c.at.x + c.lean * 2, y: c.at.y - c.lean * 1.6, s: 1, r: c.lean * 1.2 } : { ...c.at, s: 1, r: c.lean * .6 };
const css = p => `translate3d(${(p.x - W / 2).toFixed(2)}px,${(p.y - H / 2).toFixed(2)}px,0) rotate(${p.r.toFixed(2)}deg) scale(${p.s.toFixed(4)})`;
const put = (c, p) => { Object.assign(c, { x: p.x, y: p.y, s: p.s, r: p.r }); c.e.style.transform = css(c); };
const raise = c => { c.e.style.zIndex = c.z = ++z; };

/* ---- the hand ---- */
function pick(c, ev) {
  if (ev.button || pages.some(k => k.held)) return;
  ev.preventDefault(); c.e.focus({ preventScroll: true }); document.activeElement === $('#text') && $('#text').blur();
  stop(c);
  const box = desk.getBoundingClientRect(), P = e => ({ x: e.clientX - box.left, y: e.clientY - box.top });
  const start = P(ev), grab = { x: (start.x - c.x) / c.s, y: (start.y - c.y) / c.s }, from = { ...c.at }, z0 = c.z;
  let hand = start, moved = 0, trail = [{ t: ev.timeStamp, ...start }], frame = 0;
  c.held = true; c.e.classList.add('held'); raise(c); c.e.setPointerCapture(ev.pointerId);
  dots = { hand: [] };
  const follow = () => {
    const soft = VERSIONS[version].soft;
    put(c, { x: hold(hand.x - grab.x * c.s, room.x0, room.x1, soft), y: hold(hand.y - grab.y * c.s, room.y0, room.y1, soft), s: c.s, r: c.r });
  };
  const tick = () => { c.s += (1 - c.s) * .2; c.r *= .85; follow(); dots.hand.push([performance.now(), c.x, c.y]); drawDots(); frame = requestAnimationFrame(tick); };
  const move = e => { if (e.pointerId !== ev.pointerId) return; hand = P(e); moved = Math.max(moved, far(hand, start)); trail.push({ t: e.timeStamp, ...hand }); follow(); };
  const end = e => {
    if (e.pointerId !== ev.pointerId) return;
    c.e.removeEventListener('pointermove', move); c.e.removeEventListener('pointerup', end); c.e.removeEventListener('pointercancel', end);
    cancelAnimationFrame(frame); c.held = false; c.e.classList.remove('held');
    if (e.type === 'pointerup') { hand = P(e); follow(); }
    if (moved < 8) { dots = null; drawDots(); c.at = from; if (pile(c).length > 1) { c.e.style.zIndex = c.z = z0; return leaf(c); } return land(c); }
    const recent = trail.filter(p => e.timeStamp - p.t < 90), a = recent[0], b = recent[recent.length - 1], dt = a ? (b.t - a.t) / 1000 : 0;
    const v = dt > .008 && e.type === 'pointerup' ? { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt } : { x: 0, y: 0 };
    const go = VERSIONS[version].letGo(c, v);
    lay(c, go.to, go.v, go, true);
  };
  c.e.addEventListener('pointermove', move); c.e.addEventListener('pointerup', end); c.e.addEventListener('pointercancel', end);
  frame = requestAnimationFrame(tick);
}

/* ---- after the hand ---- */
// into the book, onto a pile, or simply where it comes to rest
function lay(c, to, v, how, show) {
  to = inside_(to);
  if (far(to, home) < W * .6) c.inBook = true;
  else { c.inBook = false; const near = pages.filter(k => k !== c && !k.inBook && far(k.at, to) < W * .45).sort((a, b) => far(a.at, to) - far(b.at, to))[0]; c.at = near ? { ...near.at } : to; }
  const others = c.inBook ? [] : pile(c).filter(k => k !== c && !k.run);
  land(c, v, how, show); others.forEach(k => land(k)); tell();
}
function land(c, v = { x: 0, y: 0 }, how = {}, show) {
  const to = spot(c);
  if (less.matches) { put(c, to); c.e.animate([{ opacity: .2 }, { opacity: 1 }], 200); if (c.inBook) cover_(c); return; }
  const f = flight(c, to, v, how.damping, how.response), n = Math.ceil(f.T * 60), K = [];
  for (let i = 0; i <= n; i++) K.push({ transform: css(f.at(f.T * i / n)) });
  // a ready-made animation runs at the full speed of the screen, and its place is known at every moment, so it can be caught
  const run = c.e.animate(K, { duration: f.T * 1000 });
  run.playbackRate = slow ? .25 : 1; c.run = run; c.f = f; c.e.style.transform = css(to); cover_(c);
  if (show && dots) { dots.fly = c; dots.f = f; const loop = () => { drawDots(); if (dots?.fly === c && c.run === run) requestAnimationFrame(loop); }; loop(); }
  run.onfinish = () => { if (c.run === run) { c.run = null; put(c, to); if (dots?.fly === c) drawDots(true); } };
}
// what lies in the book is out of reach until the book is opened
const cover_ = c => { c.e.style.pointerEvents = c.inBook ? 'none' : ''; c.e.tabIndex = c.inBook ? -1 : 0; c.e.toggleAttribute('aria-hidden', c.inBook); if (c.inBook) c.e.setAttribute('aria-hidden', 'true'); };
function stop(c) {
  if (!c.run) return;
  const p = c.f.at(Math.min(c.f.T, (c.run.currentTime || 0) / 1000)), r = c.run; c.run = null; r.cancel(); put(c, p);
}
// the top page slides aside and goes under the pile
function leaf(c) {
  const all = pile(c); if (all.length < 2 || all.some(k => k.busy)) return;
  const t = all[all.length - 1], side = t.at.x > room.w / 2 ? -1 : 1, under = () => { t.e.style.zIndex = t.z = Math.min(...all.map(k => k.z)) - 1; };
  stop(t); all.filter(k => k !== t).forEach(k => { if (!k.run) land(k); });
  if (less.matches) { under(); land(t); return; }
  const at = t.at; t.busy = true; t.at = { x: at.x + side * W * 1.04, y: at.y }; land(t); t.at = at;
  setTimeout(() => { t.busy = false; if (t.held || t.inBook || far(t.at, at) > 1) return; stop(t); under(); land(t); }, slow ? 1800 : 450);
}
// all pages into the book, in the order of the table; or out again, each to its own place
book.onclick = () => {
  if (pages.some(k => k.held)) return;
  dots = null; drawDots();
  const out = pages.filter(c => !c.inBook), going = out.length ? out.sort((a, b) => Math.round(a.at.y / H) - Math.round(b.at.y / H) || a.at.x - b.at.x || b.z - a.z) : [...pages].sort((a, b) => a.z - b.z);
  const into = !!out.length;
  going.forEach(c => { stop(c); c.busy = false; c.inBook = into; });
  if (into) [...going].reverse().forEach(raise);
  going.forEach((c, i) => { const go = () => { if (c.inBook === into && !c.held) { stop(c); land(c); } }; less.matches || !i ? go() : setTimeout(go, i * (slow ? 160 : 40)); });
  tell();
};
$('#new').onsubmit = e => {
  e.preventDefault(); const t = $('#text').value.trim();
  if (!t) return $('#text').focus();
  if (pages.length >= 14) { $('#say').textContent = 'The table is full. This trial holds 14 pages.'; return; }
  const c = page(t); fit(c); ink(c); raise(c); put(c, { x: room.w - 60, y: room.h + H * .6, s: 1, r: 4 });
  // the emptiest place on the table
  let best, most = -1; for (let i = 0; i < 90; i++) { const p = { x: room.x0 + (i % 9) / 8 * (room.x1 - room.x0), y: room.y0 + Math.floor(i / 9) / 9 * (room.y1 - room.y0) }, d = Math.min(far(p, home), ...pages.filter(k => k !== c && !k.inBook).map(k => far(k.at, p))); if (d > most) { most = d; best = p; } }
  $('#text').value = ''; dots = null; drawDots(); lay(c, best);
};
function tell() {
  const n = pages.filter(c => c.inBook).length, all = n === pages.length;
  $('#name').textContent = all ? 'Spread out' : 'Make a book'; $('#count').textContent = n ? `${n} ${n > 1 ? 'pages' : 'page'}` : '';
  const seen = new Set(pages.filter(c => !c.inBook).map(c => pile(c)).filter(p => p.length > 1).map(p => p[0].id)).size;
  $('#say').textContent = all ? `All ${n} pages are in the book.` : `${pages.length - n} pages on the table${seen ? `, ${seen} ${seen > 1 ? 'piles' : 'pile'}` : ''}.`;
}

/* ---- slow, with dots: one dot for every thirtieth of a second ---- */
function drawDots(whole) {
  const d = Math.min(3, devicePixelRatio || 1), w = desk.clientWidth, h = desk.clientHeight, x = way.getContext('2d');
  if (way.width !== Math.round(w * d) || way.height !== Math.round(h * d)) { way.width = Math.round(w * d); way.height = Math.round(h * d); }
  x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  if (!slow || !dots) return;
  const look = getComputedStyle(root), dot = (X, Y, c, r = 3.6) => { for (const [q, f] of [[r + 1, '--paper'], [r, c]]) { x.beginPath(); x.arc(X, Y, q, 0, 7); x.fillStyle = look.getPropertyValue(f); x.fill(); } };
  const tEnd = dots.hand.length ? dots.hand[dots.hand.length - 1][0] : 0; let last = -99;
  dots.hand.forEach(([t, X, Y]) => { if (t - last >= 32 && tEnd - t < 900) { last = t; dot(X, Y, '--red'); } });
  if (!dots.f) return;
  const now = whole || !dots.fly.run ? dots.f.T : (dots.fly.run.currentTime || 0) / 1000;
  for (let t = 0; t <= now; t += 1 / 30) { const p = dots.f.at(t); dot(p.x, p.y, '--green', t ? 3.6 : 6); }
}

/* ---- switches ---- */
const show_ = () => { $('#va').setAttribute('aria-pressed', version === 'A'); $('#vb').setAttribute('aria-pressed', version === 'B'); $('#slow').setAttribute('aria-pressed', slow); };
$('#va').onclick = () => { version = 'A'; show_(); }; $('#vb').onclick = () => { version = 'B'; show_(); };
$('#slow').onclick = () => { slow = !slow; pages.forEach(c => { if (c.run) c.run.playbackRate = slow ? .25 : 1; }); show_(); drawDots(); };

/* ---- printing ---- */
function print() {
  const t = root.dataset.theme, light = (t ? t === 'dark' : dark.matches) ? 'night' : 'day';
  if (root.dataset.light !== light) root.dataset.light = light;
  T = light === 'night' ? TONE.night : TONE.day;
  document.querySelectorAll('.ly').forEach(e => e.remove());
  measure(); seed(21); layer(book, 8, (x, w, h) => cover(x, w, h, 'green')); layer($('#book b'), 8, slip); slab($('#tear'), 3);
  pages.forEach(c => { fit(c); ink(c); if (!c.held) { stop(c); put(c, spot(c)); } });
  drawDots();
}
Promise.all([...[['wood', 'wood.jpg'], ['green', 'green.jpg'], ['speckle', 'colour-speckle.webp'], ['straw', 'straw.jpg'], ['card-day', 'card-day.jpg'], ['card-night', 'card-night.jpg']].map(([k, f]) => load(k, 'art/' + f)),
  ...['400 18px Klee', '700 18px Klee', '400 40px Brush'].map(f => document.fonts.load(f).catch(() => {}))]).then(() => {
  measure();
  START.forEach(([t, x, y]) => { const c = page(t); c.at = { x: room.x0 + x * (room.x1 - room.x0), y: room.y0 + y * (room.y1 - room.y0) }; raise(c); });
  room = {}; print(); tell();
  let w = desk.clientWidth, h = desk.clientHeight, wait;
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (desk.clientWidth !== w || desk.clientHeight !== h) { w = desk.clientWidth; h = desk.clientHeight; print(); } }, 120); });
  dark.addEventListener('change', print);
  const themed = new MutationObserver(print); themed.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  root.dataset.ready = 1;
});
