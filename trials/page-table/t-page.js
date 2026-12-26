// The Table: one open page. A scroll that lies open: rod, silk edge, paper, rod. It unrolls downward, so the longer the
// space, the more of it shows. Needs t-place.js and move.js.
//
// Finger or mouse: move the page, press words to change them. Apple Pencil: writes. (Finger writing can be switched on.)

const LONG = { wide: 1340, tall: 1500 };             // how long a whole page is
const SHUT = 34;                                     // what still shows of a rolled-up page, between its rods
const PEN = { fill: '#26365f' };

const strokeIcon = (d, w = 1.7) => `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${d}" stroke-width="${w}"/><path d="${d}" stroke-width="${w * .45}" opacity=".5" transform="translate(.7 -.5) rotate(1.2)"/></svg>`;
const ICON = {
  back: 'M9.5 -.4C4 .3 -3 -.3 -9.4 .1M-3.2 -6.2C-5 -4 -7.4 -1.7 -9.6 .1C-7.2 1.8 -4.8 4.1 -3.4 6.3',
  fwd: 'M-9.5 -.4C-4 .3 3 -.3 9.4 .1M3.2 -6.2C5 -4 7.4 -1.7 9.6 .1C7.2 1.8 4.8 4.1 3.4 6.3',
  x: 'M-5.8 -6C-2.4 -2.2 2.2 2 5.9 5.8M5.6 -6.1C2.3 -2 -2 2.3 -5.7 6',
  full: 'M-6.8 -2.2C-7 -4 -6.8 -5.4 -6.7 -6.7C-5.2 -6.9 -3.6 -6.7 -2.2 -6.8M6.9 2.1C6.8 3.8 7 5.3 6.7 6.8C5.2 6.7 3.7 6.9 2.2 6.7M-6.6 -6.6L-1.6 -1.7M6.6 6.6L1.7 1.6',
  less: 'M-1.6 -6.2C-1.4 -4.4 -1.6 -3 -1.7 -1.7C-3.2 -1.5 -4.8 -1.7 -6.2 -1.6M1.7 6.1C1.8 4.3 1.6 3 1.7 1.6C3.2 1.7 4.7 1.5 6.2 1.7M-1.7 -1.7L-6.8 -6.8M1.7 1.6L6.8 6.8',
  plus: 'M.1 -7.4C-.2 -2.5 .2 2.6 0 7.4M-7.4 .1C-2.6 -.2 2.5 .2 7.4 -.1',
  dots: 'M-6.6 0l.1 .1M0 0l.1 .1M6.6 0l.1 .1',
  find: 'M4 3.8C6.6 .6 5.9 -4.4 2.2 -6.2C-1.7 -8 -6.6 -5.6 -7 -1.4C-7.4 3 -3.4 6 .6 5.2C1.9 5 3.2 4.6 4 3.8L8.4 8.6'
};
const make = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

class Page {
  constructor(page, form) {                          // form: 'wide' or 'tall'
    this.id = page.id; this.form = form; this.W = (form === 'wide' ? WIDE : TALL).page.W; this.L = LONG[form];
    const el = this.el = make('article', `pg ${form} s-${page.subject}`);
    el.dataset.id = page.id; el.style.width = this.W + 'px'; el.style.height = this.L + 'px';
    el.innerHTML = `<div class="shade"></div><div class="clip"><div class="sheet"><div class="paper"></div><h2></h2><div class="pic" hidden></div><div class="words"></div><canvas aria-label="Your writing" role="img"></canvas></div></div>
      <div class="rod top"></div><div class="rod bot"></div>
      <div class="signs"><button class="full" aria-label="Full screen">${strokeIcon(ICON.full, 1.6)}</button><button class="more" aria-label="More" aria-haspopup="menu">${strokeIcon(ICON.dots, 3.4)}</button><button class="shut" aria-label="Roll up and put away">${strokeIcon(ICON.x, 1.8)}</button></div>`;
    const $ = s => el.querySelector(s);
    [this.clip, this.sheet, this.title, this.pic, this.words, this.ink, this.bot, this.shade, this.signs] = ['.clip', '.sheet', 'h2', '.pic', '.words', 'canvas', '.rod.bot', '.shade', '.signs'].map($);
    this.fine = 1.6; this.ink.width = this.W * this.fine; this.ink.height = this.L * this.fine;
    this.p = null; this.m = null; this.fill(page);
  }
  // what is written
  fill(page) {
    if (this.data === page) return;
    const old = this.data; this.data = page;
    if (this.title.textContent !== page.title && document.activeElement !== this.title) this.title.textContent = page.title;
    if (this.words.innerText !== page.text && document.activeElement !== this.words) this.words.textContent = page.text;
    this.title.dataset.empty = page.title ? '' : 'Name'; this.words.dataset.empty = page.text ? '' : 'Press here to write';
    this.el.setAttribute('aria-label', page.title || 'New page');
    if (page.pic != null) { this.pic.hidden = false; this.pic.style.backgroundImage = `url(table/v-${page.subject}.webp)`; this.pic.style.backgroundPosition = `${page.pic * 25}% 0`; }
    if (!old || old.ink !== page.ink) this.redraw();
  }
  redraw() { const g = this.ink.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.ink.width, this.ink.height); for (const s of this.data.ink) for (let i = 1; i < s.length; i++) this.line(s, i); }
  // one piece of a brush line; points are [x, y, width], measured in page widths
  line(s, i) {
    const g = this.ink.getContext('2d'), k = this.W * this.fine, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], a = s[i - 1], b = s[i], m0 = i > 1 ? mid(s[i - 2], a) : a, m1 = i === s.length - 1 && s.done ? b : mid(a, b);
    g.strokeStyle = PEN.fill; g.lineCap = 'round'; g.lineWidth = (a[2] + b[2]) / 2 * k; g.globalAlpha = .93;
    g.beginPath(); g.moveTo(m0[0] * k, m0[1] * k); g.quadraticCurveTo(a[0] * k, a[1] * k, m1[0] * k, m1[1] * k); g.stroke();
  }

  // ---- place and movement ----  pose: { x, y, s, r, c[4], H, h }   H: height that is laid onto the four corners, h: how far it is unrolled
  look(p) {
    const gap = this.L - p.h;
    return [lay(this.W, p.H, cornersOf(p)), `translateY(${(-gap).toFixed(2)}px)`, `translateY(${gap.toFixed(2)}px)`, `translateY(${p.h.toFixed(2)}px)`, `scaleY(${(p.h / this.L).toFixed(4)})`];
  }
  get parts() { return [this.el, this.clip, this.sheet, this.bot, this.shade]; }
  put(p) { this.stop(); this.p = p; const l = this.look(p); this.parts.forEach((e, i) => e.style.transform = l[i]); }
  now() { return this.m ? this.m.at(Math.min(this.m.T, (this.m.a[0].currentTime || 0) / 1000)) : { ...this.p, vx: 0, vy: 0 }; }
  stop() { if (this.m) { const p = this.now(); this.m.a.forEach(a => a.cancel()); this.m = null; this.p = p; } }
  // to: a pose; o: v (px per second), damping, response, delay, and u: [delay, response] of the unrolling. Resolves when it lies still.
  go(to, o = {}) {
    const from = this.now(), v = o.v || { x: from.vx || 0, y: from.vy || 0 }, re = o.response || .7, w = o.delay || 0, u = o.u || [w, re];
    const X = spring(from.x, to.x, v.x, o.damping || 1, re), Y = spring(from.y, to.y, v.y, o.damping || 1, re), G = spring(0, 1, 0, 1, re), U = spring(from.h, to.h, 0, 1, u[1]);
    const mixed = g => ({ s: mix(from.s, to.s, g), r: mix(from.r, to.r, g), H: mix(from.H, to.H, g), c: from.c.map((q, i) => mix(q, to.c[i], g)) });
    const at = t => { const a = Math.max(0, t - w), [x, vx] = X(a), [y, vy] = Y(a); return { x, y, vx, vy, ...mixed(G(a)[0]), h: Math.max(6, U(Math.max(0, t - u[0]))[0]) }; };
    let T = .12; for (let t = 0; t < 3; t += .02) { const p = at(t); if (Math.hypot(p.x - to.x, p.y - to.y) > .4 || Math.abs(p.h - to.h) > .8 || Math.abs(p.s - to.s) > .5) T = t + .04; }
    this.stop();
    const n = Math.ceil(T * 60), F = []; for (let i = 0; i <= n; i++) F.push(this.look(i === n ? to : at(i / n * T)));
    this.p = to; const end = F[n]; this.parts.forEach((e, i) => e.style.transform = end[i]);
    const a = this.parts.map((e, i) => e.animate(F.map(f => ({ transform: f[i] })), { duration: T * 1000, easing: 'linear' })), m = this.m = { a, at, T };
    return a[0].finished.then(() => { if (this.m === m) this.m = null; return true; }, () => false);
  }
  corners() { return cornersOf(this.now()); }
  // a point on the screen, in page widths
  spot(e) { const p = under(this.W, this.now().H, this.corners(), { x: e.clientX, y: e.clientY }); return [p.x / this.W, p.y / this.W]; }
}
