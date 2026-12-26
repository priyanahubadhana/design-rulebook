// One open page: it grows out of its scroll on the table until it is everything below the two bars, and is written on.
// The words stand in a column of 600 in the middle, the same on every device; the paper has no edge, beside the column is room to draw. The Pencil always writes, fingers move, a press types.
const sheet = $('#sheet'), nameEl = $('#name'), textsEl = $('#texts'), ink = $('#ink'), ig = ink.getContext('2d'), paper = $('#paper'), rods = [...document.querySelectorAll('#page > .rod')];
const SECOND = 54;                                  // the height of the second bar
const Page = {
  open: null, t: 0, vt: 0, going: 0, tool: null, pens: { brush: { c: 0, w: 1 }, marker: { c: 0, w: 1 }, eraser: { w: 1 } }, second: false, inserting: false, past: [], later: [], off: new Set(), H: 900, from: null, penSeen: 0,
  v: { x: 0, y: 0, l: 0, vx: 0, vy: 0, vl: 0, tx: 0, ty: 0, tl: 0 },
  loose: { v: 0 },                                  // 0 to 1: how far two fingers have already pulled the page off the window
  fit() { const w = VW - Frame.pad(), s = Math.min(w / 600, clamp(VW / 1200, .95, 1.25)); return { s, x: VW - w + (w - 600 * s) / 2, y: TOP + SECOND + 10 }; },      // above the name the paper is empty: there the second bar opens
  refit() { if (!this.open || this.going < 0) return; const f = this.fit(), v = this.v; v.tx = f.x; v.tl = Math.log(f.s); this.grow(); this.bounds(); Move.play(v, { x: v.tx, y: v.ty, l: v.tl }, .35); wake(); },      // a panel opened or closed: the words move into the free part
  goTo(y) { const v = this.v; v.ty = TOP + SECOND + 20 - y * Math.exp(v.tl); this.bounds(); Move.play(v, { x: v.tx, y: v.ty, l: v.tl }, UP); wake(); },
  low() { return Math.log(Math.min(this.fit().s, (VW - Frame.pad()) / span(this.open.page).w)); },      // a page drawn wide on a computer can be seen whole on a phone
  top() { return TOP + (own.hidden ? 0 : SECOND); },
  covers() { return !this.loose.v; },
  // the paper on the screen: at first where the page lies, at the end the whole window below the bars
  rect() {
    const t = this.t, f = this.from, q = this.loose.v, v = this.v, s = Math.exp(v.l), m = span(this.open.page), full = { x: -4, y: TOP, w: VW + 8, h: FULL - TOP + 24 };
    if (q) { const c = { x: v.x + m.x * s, y: Math.max(TOP + 6, v.y), w: m.w * s, h: (FULL - TOP) * .8 }; for (const k in full) full[k] = mix(full[k], c[k], q); }
    return { x: mix(f.x, full.x, t), y: mix(f.y, full.y, t), w: mix(f.w, full.w, t), h: mix(f.h, full.h, t) };
  },
  show(pid, cid) {
    if (this.open) { this.tidy(); this.finish(); } closePanels(); app.classList.add('full'); const s = by(cid); if (!s.open) quietly(() => toggle(cid, true));
    const f = leaves.get(cid + ':' + pid), p = PAGES[pid]; this.open = { pid, cid, page: p }; this.tool = null; this.chosen = null; this.past = []; this.later = []; this.off.clear(); this.second = this.inserting = false; this.going = 1; this.t = .001;
    pageEl.hidden = false; nameEl.value = p.name; const home = p.home && by(p.home); $('#from').textContent = home ? home.name : '';
    textsEl.textContent = ''; for (const t of p.texts) this.text(t); this.leads(); this.loose.v = 0; Move.stop(this.loose); this.grow(true);
    const r = leafRect(f), m = span(p), k = r.w / m.w, to = this.fit(), v = this.v; Object.assign(v, { x: r.x - m.x * k, y: r.y, l: Math.log(k), vx: 0, vy: 0, vl: 0, tx: to.x, ty: to.y, tl: Math.log(to.s) }); this.from = r;
    Move.play(v, { x: to.x, y: to.y, l: v.tl }, UP); Move.play(this, { t: 1 }, UP, { press: true }); this.tools(); bar(); Path.note(); wake();
    if (p.fresh && matchMedia('(hover: hover) and (pointer: fine)').matches) nameEl.focus({ preventScroll: true });
  },
  close() {
    if (!this.open || this.going < 0) return; document.activeElement?.blur?.(); this.tidy(); this.chosen = null; closePanels(); const { pid, cid, page: p } = this.open; this.live = null;
    if (p.fresh && !p.name && !p.texts.length && !p.ink.length) { const s = by(cid); s.list.splice(s.list.indexOf(pid), 1); delete PAGES[pid]; this.finish(); sync(); Path.note(); return; }
    delete p.fresh; const f = leaves.get(cid + ':' + pid); this.going = -1; const v = this.v; v.vx = v.vy = v.vl = 0;
    if (!f || !f.s.open || still.matches) return this.finish(); const r = this.from = leafGoal(f), m = span(p), k = r.w / m.w; v.tx = r.x - m.x * k; v.ty = r.y; v.tl = Math.log(k);
    Move.play(v, { x: v.tx, y: v.ty, l: v.tl }, BACK); Move.play(this, { t: 0 }, BACK, { press: true, done: () => this.finish() }); again(); row.sig = ''; Path.note(); wake();
  },
  finish() { if (!this.open) return; app.classList.remove('full'); this.open = null; Move.stop(this.v); Move.stop(this); this.t = 0; this.loose.v = 0; this.going = 0; pageEl.hidden = true; pageEl.className = ''; second(null); row.sig = ''; bar.sig = ''; bar(); keys(); wake(); },
  step(dt) {
    if (!this.open) return false; const v = this.v; let m = false;
    if (!pg.live && !Move.on(v)) m = near(v, 'x', 'vx', v.tx, 9.8, dt, .3) | near(v, 'y', 'vy', v.ty, 9.8, dt, .3) | near(v, 'l', 'vl', v.tl, 9.8, dt, .001);
    this.draw(); return m;
  },
  draw() {
    const v = this.v, s = Math.exp(v.l), t = this.t, r = this.rect(), rod = mix(8, 13, t), full = t * (1 - this.loose.v), top = r.y - rod / 2 * (1 - full) + 5 * full, sides = full > .98 ? r.y : top + rod / 2; sheet.style.height = this.H + 'px';
    Object.assign(paper.style, { transform: `translate(${r.x}px,${sides}px)`, width: r.w + 'px', height: r.y + r.h - sides + 'px' }); const edge = mix(7, -9, full);
    rods.forEach((e, i) => Object.assign(e.style, { transform: `translate(${r.x - edge}px,${i ? r.y + r.h - rod / 2 : top}px)`, width: r.w + 2 * edge + 'px', height: rod + 'px' }));
    pageEl.style.clipPath = t > .999 && !this.loose.v ? 'none' : `inset(${r.y - rod}px ${VW - r.x - r.w - 12}px ${FULL - r.y - r.h - rod}px ${r.x - 12}px)`;
    sheet.style.transform = `translate(${v.x}px,${v.y}px) scale(${s})`; pageEl.style.opacity = soft(t, 0, .06); sheet.style.opacity = ink.style.opacity = soft(t, .03, .15);      // the paper first, then its words: never two texts over each other
    const d = view.d; if (ink.width !== view.width || ink.height !== Math.round(FULL * d)) { ink.width = view.width; ink.height = Math.round(FULL * d); }
    ig.setTransform(d, 0, 0, d, 0, 0); ig.clearRect(0, 0, VW, FULL); ig.save(); ig.translate(v.x, v.y); ig.scale(s, s); drawInk(ig, this.off.size ? this.open.page.ink.filter(k => !this.off.has(k.tool === 'marker' ? 'marker' : 'drawing')) : this.open.page.ink);
    const L = this.loop || (this.chosen && this.chosen.ink.size && (([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d], [a, b]])(this.frame())); if (L) { ig.strokeStyle = INK['--red']; ig.lineWidth = 2.2 / s; ig.setLineDash([9 / s, 8 / s]); ig.beginPath(); L.forEach((q, i) => i ? ig.lineTo(q[0], q[1]) : ig.moveTo(q[0], q[1])); ig.stroke(); }
    ig.restore();
  },
  // the page has no end: it is always longer than what stands on it
  grow(now) { const p = this.open.page; let b = 0; for (const t of p.texts) b = Math.max(b, t.y + (t.box ? t.box.offsetHeight : 60)); for (const k of p.ink) for (const q of k.p) b = Math.max(b, q[1]); const min = (FULL - TOP - SECOND - 10) / this.fit().s; const foot = $('#lead').textContent ? $('#lead').offsetHeight + 60 : 0; this.H = Math.max(now ? 0 : this.H, min, b + Math.max(300, foot + 120)); },
  bounds() {                                        // the column stays in the middle; sideways only as far as something is drawn there
    const v = this.v, s = Math.exp(v.tl), m = span(this.open.page), h = this.H * s, top = TOP + SECOND + 10, l = Frame.pad(), a = l - m.x * s, b = VW - (m.x + m.w) * s;
    v.tx = b >= a ? clamp((VW + l - 600 * s) / 2, a, b) : clamp(v.tx, b, a); v.ty = clamp(v.ty, Math.min(top, FULL - h), top);
  },
  text(t) {                                         // one thing on the page: words, a sticky note or a picture
    const box = document.createElement('div'); Object.defineProperty(t, 'box', { value: box, configurable: true, writable: true, enumerable: false }); Object.assign(box.style, { left: t.x + 'px', top: t.y + 'px', width: t.w + 'px' });
    box.className = (t.big ? 'big ' : '') + (t.sticky ? 'sticky ' : '') + (t.img ? 'pic' : ''); textsEl.append(box); tint(t);
    if (t.img) { const im = new Image(); im.src = t.img; im.alt = 'Picture'; Object.defineProperty(t, 'pic', { value: im, configurable: true, enumerable: false }); im.onload = wake; box.append(im); box.style.height = t.h + 'px'; return; }
    const e = document.createElement('textarea'), show = document.createElement('div'); Object.defineProperty(t, 'el', { value: e, configurable: true, writable: true, enumerable: false }); e.value = t.t; e.rows = 1; e.spellcheck = false; e.setAttribute('aria-label', t.sticky ? 'Sticky note' : 'Text'); show.className = 'shown';
    const size = () => { const f = document.activeElement === e; e.style.height = 0; const h = f || !show.textContent ? e.scrollHeight : show.scrollHeight || show.offsetHeight; e.style.height = h + 'px'; };
    const paint = () => { show.textContent = ''; const on = marked(t.t); box.classList.toggle('linked', on); if (on) { showMarks(show, t.t); show.style.inset = 'auto'; show.style.position = 'relative'; e.style.height = 0; const h = show.offsetHeight; show.style.position = show.style.inset = ''; e.style.height = h + 'px'; } else size(); };
    e.oninput = () => { const at = e.selectionStart; if (e.value.slice(at - 2, at) === '[[') { e.value = e.value.slice(0, at - 2) + e.value.slice(at); e.setSelectionRange(at - 2, at - 2); t.t = e.value; return this.addLink(); } if (!this.kept && this.snap) { this.past.push(this.snap); this.later = []; this.kept = true; this.tools(); } t.t = e.value; size(); this.grow(); this.see(e); wake(); };
    e.onfocus = () => { if (this.last !== t || !this.kept) { this.snap = this.now(); this.kept = false; } this.last = t; this.tool = null; this.inserting = false; this.second = true; if (this.chosen) { this.chosen = null; this.mark(); } size(); this.tools(); this.see(e); }; e.onblur = () => { this.kept = false; paint(); setTimeout(() => { if (!this.open) return; this.tools(); if (!this.typing()) { this.bounds(); wake(); } }, 0); };
    box.append(e, show); paint(); return e;
  },
  keep() { this.past.push(this.now()); if (this.past.length > 80) this.past.shift(); this.later = []; },
  now() { const p = this.open.page; return { ink: p.ink.slice(), texts: p.texts.map(t => ({ ...t })) }; },
  leads() { const p = this.open.page, f = $('#lead'); f.textContent = ''; if (!p.name) return; const from = Object.values(PAGES).filter(q => q !== p && q.texts.some(t => t.t?.includes(`[[${p.name}]]`))); if (from.length) { f.append('These lead here:'); from.forEach(q => f.append(linkTo(q.name))); } },
  addLink() {                                       // at the cursor, or as a new line
    let t = this.typing() && this.typing() !== nameEl ? this.last : null; const at = t ? t.el.selectionStart : 0;
    Search.show(p => { const l = `[[${p.name}]]`; if (t && this.open.page.texts.includes(t)) { this.keep(); this.kept = true; this.last = t; t.t = t.t.slice(0, at) + l + t.t.slice(at); t.el.value = t.t; } else { this.newText(undefined, undefined, true); t = this.last; t.t = l; t.el.value = l; } t.el.focus({ preventScroll: true }); t.el.setSelectionRange(at + l.length, at + l.length); t.el.oninput(); });
  },
  free() { const p = this.open.page; let y = 116; for (const t of p.texts) y = Math.max(y, t.y + t.box.offsetHeight + 18); for (const k of p.ink) for (const q of k.p) y = Math.max(y, q[1] + 28); return y; },
  addSticky() { this.keep(); const t = { x: 330, y: this.free(), w: 230, t: '', sticky: true }; this.open.page.texts.push(t); this.kept = true; this.last = t; this.text(t).focus({ preventScroll: true }); this.grow(); wake(); },
  addPicture(img, ratio) { this.keep(); const w = 420, t = { x: 40, y: this.free(), w, h: w * ratio, img }; this.open.page.texts.push(t); this.text(t); this.grow(); this.v.ty = TOP + SECOND + 20 - t.y * Math.exp(this.v.tl); this.bounds(); this.write('lasso'); this.chosen = { ink: new Set(), texts: new Set([t]) }; this.mark(); this.tools(); wake(); },
  tidy() { const p = this.open.page; p.texts = p.texts.filter(t => { if (t.img || t.t.trim()) return true; t.box?.remove(); return false; }); },
  // Lasso: draw around things, then move them or take them away
  choose(loop) {
    const inside = (x, y) => { let c = false; for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) { const [a, b] = loop[i], [u, v] = loop[j]; if ((b > y) !== (v > y) && x < (u - a) * (y - b) / (v - b) + a) c = !c; } return c; }, p = this.open.page;
    const ink = p.ink.filter(k => k.p.filter(q => inside(q[0], q[1])).length > k.p.length * .55), texts = p.texts.filter(t => inside(t.x + Math.min(t.w, 300) / 2, t.y + t.box.offsetHeight / 2)); this.chosen = ink.length || texts.length ? { ink: new Set(ink), texts: new Set(texts) } : null; this.mark(); this.tools();
  },
  mark() { for (const t of this.open.page.texts) t.box.classList.toggle('chosen', Boolean(this.chosen?.texts.has(t))); wake(); },
  frame() { const c = this.chosen; let b = [1e9, 1e9, -1e9, -1e9]; const add = (x, y) => { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }; for (const k of c.ink) for (const q of k.p) add(q[0], q[1]); for (const t of c.texts) { add(t.x, t.y); add(t.x + t.w, t.y + t.box.offsetHeight); } return [b[0] - 14, b[1] - 14, b[2] + 14, b[3] + 14]; },
  shift(dx, dy) { const p = this.open.page, c = this.chosen, n = new Set(); p.ink = p.ink.map(k => { if (!c.ink.has(k)) return k; const m = { tool: k.tool, c: k.c, w: k.w, p: k.p.map(q => [q[0] + dx, q[1] + dy, q[2]]) }; n.add(m); return m; }); c.ink = n; for (const t of c.texts) { t.x += dx; t.y += dy; t.box.style.left = t.x + 'px'; t.box.style.top = t.y + 'px'; } },
  remove() { this.keep(); const p = this.open.page, c = this.chosen; p.ink = p.ink.filter(k => !c.ink.has(k)); p.texts = p.texts.filter(t => { if (!c.texts.has(t)) return true; t.box.remove(); return false; }); this.chosen = null; this.tools(); wake(); },
  typing() { const e = document.activeElement; return e && e.tagName === 'TEXTAREA' && pageEl.contains(e) ? e : null; },
  see(e) {                                          // what is typed stays in the upper part, above the keyboard of a phone
    const touch = matchMedia('(pointer: coarse)').matches, v = this.v, s = Math.exp(v.tl), y = v.ty + (e === nameEl ? 0 : parseFloat(e.parentNode.style.top) * s), b = y + e.offsetHeight * s, low = touch ? TOP + (FULL - TOP) * .3 : FULL - 40; let d = 0;
    if (b > low) d = low - b; else if (y < this.top() + 10) d = this.top() + 10 - y; if (d) { v.ty += d; wake(); }
  },
  write(tool) { if (this.typing()) document.activeElement.blur(); this.tool = tool; this.inserting = false; this.second = Boolean(tool); if (this.chosen) { this.chosen = null; this.mark(); } this.tools(); },
  everything() { const p = this.open.page; this.write('lasso'); this.chosen = p.ink.length || p.texts.length ? { ink: new Set(p.ink), texts: new Set(p.texts) } : null; this.mark(); this.tools(); },
  recolour(c) { this.keep(); const p = this.open.page, h = this.chosen, n = new Set(); p.ink = p.ink.map(k => { if (!h.ink.has(k)) return k; const m = { tool: k.tool, c, w: k.w, p: k.p }; n.add(m); return m; }); h.ink = n; for (const t of h.texts) if (!t.img) { t.c = c; tint(t); } this.tools(); wake(); },
  letters(t) { return [[T('style', 'Large letters', () => { this.keep(); this.kept = true; t.big = !t.big; t.box.classList.toggle('big', t.big); t.el.oninput(); this.tools(); }, { on: Boolean(t.big), rare: true }), ...MARKS.map(([id, name, go]) => T(id, name, () => go(t), { rare: id === 'italic' || id === 'strike' })), T('link', 'Link to a page', () => this.addLink())], colours(t.c || 0, i => { this.keep(); this.kept = true; t.c = i; tint(t); this.tools(); })]; },
  // one tap chooses a tool and opens its bar, the next tap closes the bar, the tool stays in the hand; Done lays it down
  tap(id) { const on = id === 'insert' ? this.inserting : id === 'box' ? this.typing() && this.typing() !== nameEl : this.tool === id; if (on) { this.second = !this.second; if (id === 'insert') this.inserting = false; } else if (id === 'box') { this.write(null); this.newText(); } else { this.write(id === 'insert' ? null : id); this.inserting = id === 'insert'; this.second = true; } this.tools(); },
  down() { if (this.typing()) { document.activeElement.blur(); this.tidy(); } this.write(null); },
  tools() {
    if (!this.open || this.going < 0) return; const typing = this.typing(), pen = !typing && this.tool, t = typing && typing !== nameEl ? this.last : null, o = this.pens[pen], set = k => i => { o[k] = i; this.tools(); };
    pageEl.classList.toggle('draw', Boolean(pen)); const P = (id, name, on = pen === id) => T(id, name, () => this.tap(id), { on: Boolean(on), look: 'tool' });
    row('page', [[P('brush', 'Brush'), P('marker', 'Marker'), P('eraser', 'Eraser'), P('lasso', 'Lasso')], [P('box', 'Text', t), P('insert', 'Insert', this.inserting)]], ends(() => this.undo(), () => this.redo(), !this.past.length, !this.later.length));
    const what = !this.second ? null : t ? 'letters' : pen || (this.inserting ? 'insert' : null), widths = (names, html) => names.map((n, i) => T('w' + i, n, () => set('w')(i), { html: html(i), on: o.w === i, look: 'pick' }));
    second(what, !what ? null : [...(t ? this.letters(t).map(g => g.filter(b => !(b.rare && narrow()))) : what === 'insert' ? [ADD.map(([id, name, go]) => T(id, name, () => { this.inserting = false; go(); this.tools(); }, { word: true }))]
      : what === 'lasso' ? [[T('many', 'Choose everything', () => this.everything(), { word: !this.chosen }), this.chosen && T('bin', 'Take away', () => this.remove())], this.chosen ? colours(-1, i => this.recolour(i)) : []]
      : what === 'eraser' ? [widths(['Small', 'Middle', 'Large'], i => `<em style="--s:${[9, 16, 25][i]}px"></em>`)]
      : [colours(o.c, set('c')), widths(['Thin', 'Middle', 'Thick'], i => `<svg viewBox="0 0 28 28"><path style="stroke-width:${[2, 4.4, 8.4][i]}" d="M6 17.500c4.500-7 7.500 5 16-6"/></svg>`)]), [T('check', 'Done', () => this.down())]]);
    Context.fill();
  },
  newText(x, y) {
    const p = this.open.page; this.keep(); this.kept = true; if (y === undefined) { x = 40; y = this.free(); }
    const v = this.v, s = Math.exp(v.tl), l = -v.tx / s + 24, r = (VW - v.tx) / s - 24;      // a press in the column writes in the column, beside it right there
    if (x > -30 && x < 230) x = 40; else if (x <= -30) x = clamp(x, l, Math.max(l, -190)); else if (x <= 600) x = Math.min(x, 400); else x = Math.max(620, Math.min(x, r - 160));
    const w = x < 0 ? Math.min(420, -24 - x) : x < 600 ? 560 - x : Math.min(420, Math.max(160, r - x)), t = { x, y: Math.max(x < 0 || x > 600 ? 12 : 104, y), w, t: '' }; p.texts.push(t); this.last = t; this.text(t).focus({ preventScroll: true }); this.grow(); wake();
  },
  undo() { const f = this.past.pop(); if (f) { this.later.push(this.now()); this.put(f); } },
  redo() { const f = this.later.pop(); if (f) { this.past.push(this.now()); this.put(f); } },
  put(f) { const p = this.open.page; p.ink = f.ink; p.texts = f.texts; this.chosen = null; textsEl.textContent = ''; for (const t of p.texts) this.text(t); this.tools(); wake(); },
  zoomTo(l, sx, sy) { const v = this.v, f = Math.log(this.fit().s); l = clamp(l, this.low() - .5, f + 1.8); const k = Math.exp(l - v.tl); v.tx = sx - (sx - v.tx) * k; v.ty = sy - (sy - v.ty) * k; v.tl = l; },
};
const colours = (on, go) => ['Ink', 'Red', 'Green'].map((n, i) => T('c' + i, n, () => go(i), { html: `<i style="--c:var(${COLOURS[i]})"></i>`, on: on === i, look: 'pick' }));
const tint = t => { t.box.style.color = t.c ? `var(${COLOURS[t.c]})` : ''; };
function linkTo(name) { const b = document.createElement('button'); b.className = 'link'; b.textContent = name; b.onclick = e => { e.stopPropagation(); const p = Object.values(PAGES).find(q => q.name === name && subjects.some(s => s.list.includes(q.id))); if (!p) return; const s = by(p.home)?.list.includes(p.id) ? by(p.home) : subjects.find(s => s.list.includes(p.id)); Page.show(p.id, s.id); }; return b; }
nameEl.onchange = () => { renamePage(Page.open.page, nameEl.value.replace(/\n/g, ' ').trim()); keys(); }; nameEl.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const t = Page.open.page.texts[0]; t ? t.el.focus({ preventScroll: true }) : Page.newText(40, 116); } };
nameEl.onfocus = () => { Page.tool = null; Page.tools(); }; nameEl.onblur = () => { if (Page.open) nameEl.onchange(); }; nameEl.addEventListener('blur', () => setTimeout(() => Page.open && Page.tools(), 0));

// --- fingers, mouse, Pencil on the page ---
const pp = new Map(), pg = { live: false }; let pr = null, lastPen = -1e9;
const local = e => { const v = Page.v, s = Math.exp(v.l); return [(X(e) - v.x) / s, (e.clientY - v.y) / s, e.pressure && e.pointerType === 'pen' ? e.pressure : .5]; };
const onSheet = e => { const [x, y] = local(e); return e.clientY > TOP && y > -12; };
const stop = () => { const v = Page.v; Move.stop(v); v.tx = v.x; v.ty = v.y; v.tl = v.l; v.vx = v.vy = v.vl = 0; };
function eraseAt(q) { const p = Page.open.page, r = [7, 13, 30][Page.pens.eraser.w], n = p.ink.filter(k => !k.p.some((a, i) => { const b = k.p[i + 1] || a, dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(a[0] + dx * t - q[0], a[1] + dy * t - q[1]) < r; })); if (n.length < p.ink.length) p.ink = n; }
function startStroke(e) {
  const q = local(e); pg.live = true; stop(); pr.mode = 'draw';
  if (Page.tool === 'lasso') { if (Page.chosen) { const [a, b, c, d] = Page.frame(); if (q[0] > a && q[0] < c && q[1] > b && q[1] < d) { Page.keep(); pr.drag = q; return; } Page.chosen = null; Page.mark(); } Page.loop = [q]; return wake(); }
  Page.keep(); Page.open.page.ink = Page.open.page.ink.slice();
  if (Page.tool === 'eraser') eraseAt(q); else { pr.stroke = { tool: Page.tool, ...Page.pens[Page.tool], p: [q] }; Page.open.page.ink.push(pr.stroke); } wake();
}
pageEl.addEventListener('pointerdown', e => {
  if (!Page.open || Page.going < 0 || e.button > 1) return;
  if (e.pointerType === 'pen') { e.preventDefault(); lastPen = e.timeStamp; Page.penSeen = 1; if (!onSheet(e)) return; if (!Page.tool || Page.typing()) { Page.write('brush'); Page.second = false; Page.tools(); } for (const k of pp.keys()) pp.delete(k); pg.two = null; pr = { id: e.pointerId, type: 'pen' }; pp.set(e.pointerId, e); pageEl.setPointerCapture(e.pointerId); return startStroke(e); }
  if (e.pointerType === 'touch' && ((pr && pr.type === 'pen') || e.width > 90)) return;       // the hand that rests on the page
  pp.set(e.pointerId, { clientX: X(e), clientY: e.clientY });
  if (pp.size === 2) { if (pr && pr.mode === 'draw') { if (Page.loop) Page.loop = null; else Page.undo(); } pr = null; pg.live = true; stop(); const [a, b] = [...pp.values()]; pg.two = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, l: Page.v.l, x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, vx: Page.v.x, vy: Page.v.y }; return; }
  if (pp.size > 2) return;
  pr = { id: e.pointerId, type: e.pointerType, x0: X(e), y0: e.clientY, ox: Page.v.x, oy: Page.v.y, mode: 'wait', on: onSheet(e), text: e.target.tagName === 'TEXTAREA', typing: Boolean(Page.typing()), naming: Page.typing() === nameEl, log: [] };
  if (Page.tool && pr.on && (e.pointerType === 'mouse' || Settings.finger && !Page.penSeen)) { e.preventDefault(); pageEl.setPointerCapture(e.pointerId); startStroke(e); }
});
pageEl.addEventListener('pointermove', e => {
  if (!pp.has(e.pointerId) || !Page.open) return; pp.set(e.pointerId, { clientX: X(e), clientY: e.clientY }); const v = Page.v;
  if (pg.two && pp.size === 2) { const [a, b] = [...pp.values()], t = pg.two, f = Math.log(Page.fit().s), l = clamp(t.l + Math.log((Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1) / t.d), Page.low() - 1.6, f + 1.8), k = Math.exp(l - t.l), mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2; v.x = v.tx = mx - (t.x - t.vx) * k; v.y = v.ty = my - (t.y - t.vy) * k; v.l = v.tl = l; Page.loose.v = clamp((Page.low() - l - .06) / .5, 0, 1); return wake(); }
  if (!pr || pr.id !== e.pointerId) return;
  if (pr.mode === 'draw') { if (pr.type === 'pen') lastPen = e.timeStamp; if (pr.drag) { const q = local(e); Page.shift(q[0] - pr.drag[0], q[1] - pr.drag[1]); pr.drag = q; return wake(); } if (Page.loop) { Page.loop.push(local(e)); return wake(); } for (const c of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const q = local(c); if (!pr.stroke) eraseAt(q); else { const p = pr.stroke.p, z = p[p.length - 1]; if (Math.hypot(q[0] - z[0], q[1] - z[1]) > .8) { if (pr.type !== 'pen') q[2] = clamp(.75 - Math.hypot(q[0] - z[0], q[1] - z[1]) / 60, .28, .62) * .35 + z[2] * .65; p.push(q); } } } return wake(); }
  if (pr.mode === 'wait' && Math.hypot(X(e) - pr.x0, e.clientY - pr.y0) > 9 && !(pr.type === 'mouse' && pr.text)) { pr.mode = 'pan'; pg.live = true; stop(); pr.ox = v.x - X(e) + pr.x0; pr.oy = v.y - e.clientY + pr.y0; pageEl.setPointerCapture(e.pointerId); }
  if (pr.mode === 'pan') { v.x = v.tx = pr.ox + X(e) - pr.x0; v.y = v.ty = pr.oy + e.clientY - pr.y0; const x = v.tx, y = v.ty; Page.bounds(); v.x = mix(v.tx, x, .35); v.y = mix(v.ty, y, .35); if (v.tx === x) v.x = x; if (v.ty === y) v.y = y; v.tx = v.x; v.ty = v.y; pr.log.push([e.timeStamp, X(e), e.clientY]); if (pr.log.length > 8) pr.log.shift(); wake(); }
});
function pageUp(e) {
  if (!pp.delete(e.pointerId) || !Page.open) return; const p = pr && pr.id === e.pointerId ? pr : null;
  if (pg.two) { if (pp.size < 2) { pg.two = null; pp.clear(); pg.live = false; const f = Page.low(); if (Page.v.l < f - .38) return Page.close(); if (Page.loose.v) Move.play(Page.loose, { v: 0 }, .3); if (Page.v.tl < f) Page.zoomTo(f, VW / 2, TOP); Page.bounds(); wake(); } return; }
  if (!p) return; pr = null; pg.live = false;
  if (p.mode === 'draw') { if (p.type === 'pen') lastPen = e.timeStamp; if (Page.loop) { const l = Page.loop; Page.loop = null; Page.choose(l); } Page.grow(); Page.tools(); }
  else if (p.mode === 'pan') { const s = pushOf(p.log, e.timeStamp), v = Page.v; v.tx += s.x * WOOD; v.ty += s.y * WOOD; Page.bounds(); if (s.speed) Move.fly(v, { x: v.tx, y: v.ty }, s, 1); }
  else if (p.mode === 'wait' && e.type === 'pointerup') Page.tapped = { x: X(e), y: e.clientY, on: p.on, text: p.text, typing: p.typing, naming: p.naming, t: e.timeStamp };
  wake();
}
pageEl.addEventListener('pointerup', pageUp); pageEl.addEventListener('pointercancel', pageUp);
pageEl.addEventListener('click', e => {             // a press on the free paper types there; back to the table lead Back, the tabs and two fingers
  const t = Page.tapped; Page.tapped = null; if (e.target.classList.contains('link')) return; if (!t || !Page.open || e.timeStamp - lastPen < 900) return;
  if (!t.on || t.text || Page.tool) return; if (t.typing && !t.naming) { document.activeElement?.blur?.(); return Page.tidy(); }
  const [x, y] = local({ clientX: t.x + LEFT, clientY: t.y }); Page.newText(x, y - 18);
});
for (const n of ['touchstart', 'touchmove']) pageEl.addEventListener(n, e => { if ([...e.changedTouches].some(t => t.touchType === 'stylus')) e.preventDefault(); }, { passive: false });
pageEl.addEventListener('wheel', e => { if (!Page.open || Page.going < 0) return; const k = e.deltaMode ? 33 : 1, v = Page.v; Move.stop(v); if (e.ctrlKey || e.metaKey) { Page.zoomTo(v.tl - e.deltaY * k * (Math.abs(e.deltaY) < 50 ? .01 : .0022), X(e), e.clientY); if (v.tl < Page.low() - .42) return Page.close(); clearTimeout(Page.rest); Page.rest = setTimeout(() => { if (Page.open && Page.going > 0 && v.tl < Page.low()) { Page.zoomTo(Page.low(), VW / 2, TOP); Page.bounds(); wake(); } }, 350); } else { v.ty -= e.deltaY * k; v.tx -= e.deltaX * k; } Page.bounds(); wake(); }, { passive: false });

