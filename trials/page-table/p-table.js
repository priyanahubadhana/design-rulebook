// The table itself: the bars' lower row, drawing the scrolls, fingers and mouse. Places are in p-place.js, movements in p-move.js,
// the pages as they lie there in p-leaf.js. The frame around it is ordinary HTML and never zooms.
let dirty = true, held = null, sizing = false, marked = null;    // held: what a finger has lifted; marked: whose size is changed
const undone = [];

// --- the bar ---
const CROSS = '<svg viewBox="0 0 16 16"><path d="M2.4 2.2 13.7 13.8M13.6 2.4 2.3 13.6"/></svg>';
function bar() {
  const page = typeof Page !== 'undefined' && Page.open, on = page ? page.cid : focus || 'table', sig = tabs.map(id => id + by(id)?.name).join() + '|' + on;
  $('#back').disabled = !page && !Path.at && atHome(); $('#next').disabled = Path.at >= Path.list.length - 1; if (!page) tableTools();
  if (sig === bar.sig) return; bar.sig = sig;
  const box = $('#tabs'), old = new Map([...box.children].map(e => [e.dataset.id, e]));
  for (const id of ['table', ...tabs]) {
    let e = old.get(id); old.delete(id);
    if (!e && id === 'table') { e = document.createElement('div'); e.className = 'tab'; e.dataset.id = id; const go = document.createElement('button'); go.className = 'go all'; go.innerHTML = svg(ICON.table); go.setAttribute('aria-label', 'The whole table'); go.onclick = () => Move.first(() => { if (Page.open) Page.close(); look(null); Path.note(); }); e.append(go); }
    if (!e) {
      const s = by(id); e = document.createElement('div'); e.className = 'tab'; e.dataset.id = id;
      const go = document.createElement('button'); go.className = 'go'; go.textContent = s.tab || s.name; go.setAttribute('aria-label', 'Go to ' + s.name); go.onclick = () => Move.first(() => { if (Page.open) Page.close(); look(id); Path.note(); }); e.append(go);
      if (id !== 'now') { const x = document.createElement('button'); x.className = 'x'; x.innerHTML = CROSS; x.setAttribute('aria-label', 'Close ' + s.name); x.onclick = () => Move.first(() => { if (Page.open && Page.open.cid === id) Page.close(); toggle(id, false); Path.note(); }); e.append(x); }
    }
    if (id !== 'table') e.firstChild.textContent = by(id).tab || by(id).name;
    e.classList.toggle('on', id === on); e.firstChild.setAttribute('aria-current', id === on); box.append(e);
  }
  for (const e of old.values()) e.remove();
  const act = box.querySelector('.on'); if (act) box.scrollTo({ left: act.offsetLeft - box.offsetLeft - (box.clientWidth - act.offsetWidth) / 2, behavior: still.matches ? 'auto' : 'smooth' });
  keys();
}
function keys() {                                   // the same things for the keyboard and for screen readers
  const nav = $('#keys'), add = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; nav.append(b); }; nav.textContent = '';
  for (const s of subjects) { add((s.open ? 'Go to ' : 'Open ') + s.name, () => s.open ? look(s.id) : toggle(s.id, true)); if (s.open) s.list.forEach(pid => add(`${PAGES[pid].name || 'New page'}, ${s.name}`, () => Page.show(pid, s.id))); }
}
const ICON = {
  open: 'M3.8 6.2 24.2 6l.1 3.6-20.3.1zM3.8 18.4l20.4-.1.1 3.600-20.400.1zM6.200 9.800l-.1 8.500M22 9.700v8.600M14 11.500v5M11.800 14.600l2.200 2.200 2.300-2.200',
  size: 'M4.200 12.500V4.200l8.300-.1M4.300 4.300 23.700 23.700M23.800 15.500l-.1 8.300-8.300.1',
  smaller: 'M5 6.200h18v15.600H5zM10 14l8-.1', larger: 'M5 6.200h18v15.600H5zM10 14l8-.1M14 10v8',
  whole: 'M7 3.800h14v20.400H7zM10.500 8.500h7M10.500 12h7M10.500 15.500h7M10.500 19h4.500', usual: 'M6 6.500h16v15H6zM11 11.500l3-2.500v9.500',
  undo: 'M10 6 4.5 11.4l5.6 5.4M4.8 11.5c8-.8 17.6-.6 18 5.3.2 4.5-4.8 5.7-10 5.3',
  page: 'M5 4.2 23 3.8v3.4L5 7.4zM5 20.8l18 .2v3.3L5 24zM7 7.4l-.2 13.4M21.2 7.2l.2 13.7M14 10.2v7.6M10.2 14.1l7.7-.200',
  canvas: 'M4 9.8 24 9.5l.2 9-20 .3zM1.6 12l2.3-.1.1 4.7-2.3.1zM24.2 11.8l2.2-.1.1 4.7-2.2.1zM14 11v6.5M10.6 14.3l6.9-.1',
  search: 'M18.6 11.7a6.9 6.9 0 1 1-13.8.1 6.9 6.9 0 0 1 13.8-.1M16.9 16.9l6.3 6.5',
  table: 'M3.6 22.4C3.4 11 7 5.3 14 5.2s10.6 5.9 10.4 17.2zM10.2 12.2h7.6v5.8h-7.6z',
  list: 'M4 5.2 24 5l.1 17.8-20 .2zM10.8 5.2v17.7M6.3 9.5h2.2M6.3 13h2.2M6.3 16.5h2.2',
  back: 'M24.5 14.2 4 13.8M11.2 6.3 3.8 13.8l7.7 7.9', next: 'M3.5 14.2 24 13.8M16.8 6.3 24.2 13.8l-7.7 7.9',
  gear: 'M14 10.2a3.9 3.9 0 1 0 .1 7.8 3.9 3.9 0 0 0-.1-7.8M14 3.8v3M14 21.3v3M3.8 14h3M21.3 14h3M6.8 6.8l2.1 2.1M19.2 19.2l2.1 2.1M21.3 6.7l-2.1 2.2M8.9 19.2l-2.2 2.2',
  many: 'M4 4.5h8.5v8.3H4zM15.8 4.3h8.3v8.5h-8.3zM4.1 16h8.4v8.2H4.1zM17 20.3l2.5 2.7 5-6.3', sort: 'M8.5 4.5v18.5M4.5 19l4 4.2 4-4.2M16 6.5h8.5M16 12.5h6.3M16 18.5h4',
  lasso: 'M14 5c6 0 10 2.7 10 6.2S20 17.5 14 17.5 4 14.7 4 11.2 8 5 14 5M8.3 16.5c-2.5 1.2-1.2 3.7.7 3 1.7-.6 1-3-.7-3M8.6 19.6c.2 2-.6 3.3-2.3 4.3',
  add: 'M14 4.5v19M4.5 14.2l19-.3', bin: 'M5 8l18-.2M11 7.8V5h6v2.7M7 8l1.2 15.5 11.7-.2L21 8M12 12v7.5M16 12v7.5',
  link: 'M12 16.5l5-5M10.5 12.5l-4 4a4 4 0 0 0 5.6 5.6l4-4M17.5 15.5l4-4a4 4 0 0 0-5.6-5.6l-4 4', picture: 'M4 5.2 24 5l.1 18-20 .1zM4.3 19l6-6.5 5 5.5 3-3 5.5 5M17.5 9.2a1.7 1.7 0 1 0 .1 3.4 1.7 1.7 0 0 0-.1-3.4', sticky: 'M5 4.8 23 4.6l.2 12.2-6 6.3L5 23.2zM17.2 23v-6l6-.1',
  roll: 'M3.8 10.7 24.2 10.5l.1 7.2-20.3.2zM14 1.8v5.6M11 4.9l3 2.8 3.1-2.9M14 26.4v-5.5M11 23.4l3-2.8 3.1 2.9',
  edit: 'M5 23.3l1.5-5.6L19.2 4.9c1.3-1.1 4.3 1.7 3.2 3.2L9.9 21.2zM17 7.2l3.5 3.4',
  brush: 'M23.6 3.2 13.3 15.4M11 13.3l4.3 3.7M11 13.3c-3 .6-3.9 3-4.3 5.5-.4 2.1-1.3 3.7-2.7 5 4.5.5 10.7-.8 11.3-6.8',
  marker: 'M22.8 4.3 12.6 14.4l3.5 3.3L25 7.2zM12.6 14.4l-3 5.2 1.9 1.3 4.6-3.2M4 24.4l9.5-.2',
  eraser: 'M10.3 21.7 4.2 15.6 14.9 4.9l8.2 7.9-8.9 8.9zM9.2 10.7l8.3 7.9M10 21.8l13.5-.1',
  type: 'M5.5 8.2V5l17-.2v3.3M14 5v18.2M10.7 23.3l6.7-.1',
  box: 'M4 6.2 24 5.9l.2 16L4.1 22.2zM9.5 11.2V10l9-.1v1.2M14 10v8.3',
  down: 'M4 5.2 24 5l.1 11.2-20 .2zM8 9h.1M12 9h.1M16 8.9h.1M20 8.9h.1M9.5 12.8l9-.1M11 20.6l3 3 3.1-3.1'
};
const svg = d => `<svg viewBox="0 0 28 28"><path d="${d}"/></svg>`;
// One row of tools, always at the same place and as high; what lies in it follows the view: whole table, one canvas, full page.
let editing = false, choosing = null;               // choosing: the pages picked with "Choose", as a set
function row(name, list) {
  const sig = name + JSON.stringify(list.map(b => [b.id, b.on, b.off, b.n])); if (row.sig === sig) return; const same = row.name === name; row.sig = sig; row.name = name;
  tools.textContent = ''; tools.classList.toggle('new', !same);
  for (const b of list) { const e = document.createElement('button'), t = document.createElement('small'); e.innerHTML = b.html || svg(ICON[b.icon || b.id]); t.textContent = b.name; e.append(t); if (b.label) e.setAttribute('aria-label', b.label); if ('on' in b) e.setAttribute('aria-pressed', Boolean(b.on)); e.disabled = Boolean(b.off); e.onpointerdown = ev => { if (document.activeElement?.tagName === 'TEXTAREA') ev.preventDefault(); }; e.onclick = b.go; tools.append(e); }
}
function tableTools() {
  if (Page.open) return; const s = focus && by(focus), T = (id, name, go, x = {}) => ({ id, name, go, ...x });
  const back = T('undo', 'Undo', undo, { off: !undone.length }), size = T('size', 'Size', () => { sizing = true; editing = false; choosing = null; marked = focus ? null : tabs[tabs.length - 1]; tableTools(); wake(); });
  if (sizing) return row('size', [T('smaller', 'Smaller', () => resize(-1)), T('larger', 'Larger', () => resize(1)), T('whole', 'Whole text', () => resize('whole')), T('usual', 'Usual size', () => resize(0)), T('many', 'Done', () => { sizing = false; marked = null; tableTools(); wake(); }), back]);
  if (!s) { editing = false; choosing = null; row('table', [T('page', 'New page', () => newPage('now')), T('canvas', 'New subject', newSubject), T('open', 'Open all', openAll, { off: tabs.length === subjects.length }), T('roll', 'Roll all up', rollAll, { off: tabs.length < 2 }), size, back]); }
  else row('canvas', [T('page', 'New page', () => newPage(focus)), T('edit', 'Small edit', () => { editing = !editing; choosing = null; tableTools(); wake(); }, { on: editing }), T('many', 'Choose', () => { choosing = choosing ? null : new Set(); editing = false; tableTools(); wake(); }, { on: Boolean(choosing) }), T('sort', 'Sort', sortNames, { off: s.list.length < 2 }), size, T('roll', 'Roll up', () => { toggle(focus, false); Path.note(); }, { off: focus === 'now' }), back]);
}
// Size. On the table for one scroll (the marked one), in front for all its pages, or for the one page that was pressed.
const STEPS = [[1, 1], [1, 2], [1, 3], [2, 3], [2, 4], [3, 5], [3, 7]];
function remember(s) { const o = { kw: s.kw, kh: s.kh, pz: s.pz, whole: s.whole, sizes: JSON.stringify(s.sizes) }; undone.push(() => Object.assign(s, o, { sizes: JSON.parse(o.sizes) })); }
function resize(d) {
  const s = by(focus || marked); if (!s) return; remember(s);
  if (!focus) {
    if (d === 0) { s.kw = s.kh = 1; s.pz = 1; s.whole = false; s.sizes = {}; } else if (d === 'whole') { s.whole = !s.whole; s.sizes = {}; }
    else { s.kw = clamp(s.kw * 1.18 ** d, .7, 3); s.kh = clamp(s.kh * 1.18 ** d, .7, 3); }
  } else {
    const f = marked && leaves.get(marked);
    if (!f) { if (d === 0) { s.pz = 1; s.whole = false; s.sizes = {}; } else if (d === 'whole') { s.whole = !s.whole; s.sizes = {}; } else { s.pz = clamp(s.pz * 1.3 ** d, .35, 3.2); } }
    else if (d === 0) delete s.sizes[f.pid]; else if (d === 'whole') s.sizes[f.pid] = { c: s.sizes[f.pid]?.c || 1, whole: true };
    else { const z = s.sizes[f.pid] || {}, c = Math.min(z.c || 1, s.L.k), r = z.r || s.L.spots[s.list.indexOf(f.pid)] && Math.round((s.L.spots[s.list.indexOf(f.pid)].h + GY) / s.L.half); let i = 0; STEPS.forEach((q, j) => { if (Math.abs(q[0] - c) * 2 + Math.abs(q[1] - r) < Math.abs(STEPS[i][0] - c) * 2 + Math.abs(STEPS[i][1] - r)) i = j; }); const n = STEPS[clamp(i + d, 0, STEPS.length - 1)]; s.sizes[f.pid] = { c: n[0], r: n[1] }; }
  }
  focus ? again() : settleSize(s); tableTools();
}
function settleSize(s) {                              // a scroll on the table has a new size: if the table grew much, the letters stay readable and the eye goes to that scroll
  const l = Math.log(usual), was = cam.tl; if (planned().S > usual * .93 && was < l + .05) return look(null);
  arrange(CALM); const S = Math.exp(Math.max(was, l)), see = (VH - TOP) / S, fit = (v, m, size, see) => size + 40 / S > see ? m : clamp(v, m + size / 2 + 20 / S - see / 2, m - size / 2 - 20 / S + see / 2);
  const x = fit(cam.tx, s.to.x, s.L.W, VW / S), y = s.L.H + 40 / S > see ? s.to.y - s.L.H / 2 - 20 / S + see / 2 : fit(cam.ty, s.to.y, s.L.H, see); cam.tx = x; cam.ty = y; cam.tl = Math.log(S); Move.play(cam, { x, y, l: cam.tl }, CALM); bar();
}
function again(T = BACK) {                          // everything lies anew; the eye stays where it was, the whole table stays whole
  if (atHome()) return look(null); arrange(T); const [x, y] = within(cam.tx, cam.ty, cam.tl); if (Math.hypot(x - cam.tx, y - cam.ty) > .5) { cam.tx = x; cam.ty = y; Move.play(cam, { x, y }, T); }
}
function openAll() { const was = subjects.filter(s => !s.open); was.forEach(s => toggle(s.id, true, true)); undone.push(() => was.forEach(s => toggle(s.id, false))); tableTools(); }
function rollAll() { const was = tabs.slice(1); was.forEach(id => toggle(id, false)); undone.push(() => was.forEach(id => toggle(id, true, true))); tableTools(); }
function sortNames() { const s = by(focus), was = s.list.slice(); s.list.sort((a, b) => (PAGES[a].name || '~').localeCompare(PAGES[b].name || '~')); undone.push(() => { s.list.splice(0, 1e9, ...was); }); sync(); keys(); tableTools(); }
function undo() { const f = undone.pop(); if (f) { f(); again(); bar.sig = ''; bar(); } }
function newPage(cid) {
  const s = by(cid), id = 'p' + Date.now().toString(36); PAGES[id] = { id, name: '', home: cid === 'now' ? null : cid, texts: [], ink: [], fresh: true };
  s.list.push(id); sync(); Page.show(id, cid);
}
function newSubject() {
  let i = 0; while (subjects.some(s => s.place === 'more' + i)) i++;
  const id = 's' + Date.now().toString(36), s = fresh({ id, name: 'New subject', place: 'more' + i, open: false, i: subjects.length, list: [] }); subjects.push(s); arrange(); const [x, y] = plan.spot[s.place]; Object.assign(s, { x, y });
  toggle(id, true); undone.push(() => { toggle(id, false); subjects.splice(subjects.indexOf(s), 1); look(null); }); Path.note(); setTimeout(() => rename(s), still.matches ? 0 : 860);
}
// a small edit: a field exactly over the name or the line on the table
function field(x, y, w, size, font, value, done, lines) {
  const e = document.createElement(lines ? 'textarea' : 'input'); e.className = 'small'; e.value = value; Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', fontSize: Math.max(16, size) + 'px', fontFamily: font }); if (lines) e.style.height = lines + 'px';
  let over = false; const end = ok => { if (over) return; over = true; if (ok) done(e.value.trim()); e.remove(); bar.sig = ''; bar(); wake(); };
  e.onblur = () => end(true); e.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Escape') end(false); if (ev.key === 'Enter' && !lines) end(true); }; document.body.append(e); e.focus({ preventScroll: true }); e.select?.(); return e;
}
function rename(s) { const S = scale(), [x, y] = toScreen(s.x - s.w / 2 + 20, s.y - s.h / 2 + 8); const e = field(x, y, (s.w - 40) * S, 40 * S, 'Fell', s.name, t => { if (t) s.name = t; }); e.style.textAlign = 'center'; }
function smallEdit(f, sx, sy) {
  const p = PAGES[f.pid], r = leafRect(f), F = f.face, k = r.w / F.w, y = (sy - r.y) / k; let t = null;
  if (F.kind === 'page') t = p.texts.find(t => t.el !== undefined || t.t) && p.texts.find(t => !t.img && y * span(p).w / F.w > t.y - 14 && y * span(p).w / F.w < t.y + textHeight(t) + 14); else if (F.kind === 'flow' && y > F.head) t = (F.at.find(q => y < q[1] + 8) || F.at[F.at.length - 1])?.[2];
  if (!t || t.img) return field(r.x + 5, r.y + 5, r.w - 10, 24, 'Fell', p.name, v => { if (v) renamePage(p, v); again(0); });
  const fs = Math.max(16, F.kind === 'page' ? 27 * r.w / span(p).w : letters(scale())); field(r.x + 5, r.y + 5, r.w - 10, fs, 'Garamond', t.t, v => { if (v) t.t = v; else p.texts.splice(p.texts.indexOf(t), 1); again(0); }, Math.max(90, r.h - 10));
}
// a page that gets a new name keeps its links
function renamePage(p, name) { const old = p.name; p.name = name; if (old && name && old !== name) for (const q of Object.values(PAGES)) for (const t of q.texts) if (t.t) t.t = t.t.split(`[[${old}]]`).join(`[[${name}]]`); }

// --- drawing ---
let edge = null, edgeOf = '';
function drawEdge(S) {
  const e = rim, sig = [e.a, e.b, e.base].map(Math.round).join();
  if (edgeOf !== sig) {
    edgeOf = sig; edge = [new Path2D(), new Path2D()]; const sg = v => Math.sign(v) * Math.abs(v) ** .5, P = Array.from({ length: 49 }, (_, i) => { const t = Math.PI * (1 + i / 48); return [e.a * sg(Math.cos(t)) + jag(i, 1, 2), e.base + e.b * sg(Math.sin(t)) + jag(i, 2, 2)]; });
    edge[0].moveTo(...P[0]); for (let i = 1; i < 48; i++) edge[0].quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); edge[0].lineTo(...P[48]);
    for (const y of [0, 30]) { edge[1].moveTo(-e.a, e.base + y); for (let i = 1; i <= 12; i++) edge[1].lineTo(-e.a + e.a * i / 6, e.base + y + (i < 12 ? jag(i, y, 2.5) : 0)); }
    for (const s of [-1, 1]) { edge[1].moveTo(s * e.a, e.base); edge[1].lineTo(s * e.a, e.base + 30); }
  }
  g.strokeStyle = INK['--ink']; g.lineWidth = 2 / S; g.stroke(edge[0]); g.stroke(edge[1]);
}
function drawSubject(s, S) {
  const o = s.o, up = held && held.subject === s && !held.pull ? held.lift : 0, shut = 1 - soft(o, 0, .22), over = held && held.over === s && held.from !== s, back = Front.s === s ? 1 : 1 - Front.t;
  if (back < .02) return; g.save(); g.translate(s.x, s.y); if (up) g.scale(1 + .05 * up, 1 + .05 * up);
  if (shut) {
    g.save(); g.rotate(tilt(s)); g.globalAlpha = shut * back; g.strokeStyle = INK[over || up > .1 || s === hover ? '--ink' : '--soft']; const lw = (over ? 3.2 : 1.9) / S;
    g.translate(-SHUT_W / 2 + 6, 0); box(rough(24, 46, s.i + 60, 2), lw); g.translate(SHUT_W - 12, 0); box(rough(24, 46, s.i + 70, 2), lw); g.translate(-SHUT_W / 2 + 6, 0);
    box(rough(SHUT_W - 34, SHUT_H, s.i + 80, 3), lw); g.fillStyle = INK[over || up > .1 || s === hover ? '--ink' : '--quiet']; name(s.name, 0, 0, SHUT_W - 56, Math.max(46, 17 / S), SHUT_H - 14); g.restore();
  }
  if (o > .001) {
    const { w, h } = s, on = sizing && !focus && marked === s.id, lw = (over || on ? 3.4 : 1.9) / S, a = (1 - shut) * back; g.rotate(tilt(s) * (1 - o)); g.globalAlpha = a; g.strokeStyle = INK[on ? '--red' : '--ink'];
    box(rough(w, h, s.i + 5, 3), lw); for (const k of [-1, 1]) { g.save(); g.translate(0, k * h / 2); box(rough(w + 26, 17, s.i + 30 + k, 2), lw); g.restore(); }
    const ls = s.list.map(pid => leaves.get(s.id + ':' + pid)).filter(Boolean), px = ls.length ? Math.max(...ls.map(f => f.w)) * S : 99, far = 1 - soft(px, 20, 28); g.fillStyle = INK['--ink'];
    g.save(); g.beginPath(); g.rect(-w / 2 - 20, -h / 2, w + 40, h); if (o < 1) { g.clip(); const k = w / s.full.w; g.translate(0, -h / 2); g.scale(k, k); g.translate(0, h / 2); }      // while it unrolls, everything on it grows with the sheet
    g.translate(0, -h / 2); g.globalAlpha = a * (1 - far); name(s.name, 0, 33, s.full.w - 40, clamp(19 / S, 32, 42), 42); g.translate(0, h / 2);
    if (far) { g.globalAlpha = a * far; name(s.name, 0, 0, w - 60, 110, h - 60); }
    if (o < 1) g.translate(0, (s.full.h - h) / 2); const la = a * (1 - far * .8); for (const f of ls) if (!(held && held.leaf === f)) drawLeaf(f, S, la);
    g.restore(); if (!focus && w * S > 90) outside(w / 2 + 13, h / 2 + 8, S, sizing, a);
  }
  g.restore();
}
function draw() {
  const d = view.d, S = scale(); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, VW, VH); if (Page.t > .999 && Page.covers()) return;
  view.style.opacity = 1 - .7 * Page.t; g.globalAlpha = 1;
  g.lineJoin = g.lineCap = 'round'; g.translate(VW / 2, (VH + TOP) / 2); g.scale(S, S); g.translate(-cam.x, -cam.y);
  g.globalAlpha = 1 - Front.t; drawEdge(S); g.globalAlpha = 1; for (const s of subjects) if (!(held && held.subject === s) && Front.s !== s) drawSubject(s, S);
  if (Front.s) drawSubject(Front.s, S);
  if (held && held.subject) drawSubject(held.subject, S);
  if (held && held.leaf) { const f = held.leaf; g.save(); g.translate(f.s.x, f.s.y); drawLeaf(f, S, 1); g.restore(); }
}

// --- time ---
let last = 0, ticking = false;
const Front = { s: null, t: 0 };                    // the scroll that fills the window, and how far the others have stepped back
function wake() { dirty = true; if (!ticking) { ticking = true; last = performance.now(); requestAnimationFrame(tick); } }
function tick(now) {
  const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; dirty = false; let m = Move.step(dt);
  if (!gesture.live && !Move.on(cam)) { const e = 1 / scale(); m = near(cam, 'x', 'vx', cam.tx, 9.8, dt, .3 * e) | near(cam, 'y', 'vy', cam.ty, 9.8, dt, .3 * e) | near(cam, 'l', 'vl', cam.tl, 9.8, dt, .0008) || m; }
  for (const f of leaves.values()) if (f.lift || (held && held.leaf === f)) m = near(f, 'lift', 'vlift', held && held.leaf === f && !held.pull ? 1 : 0, 16, dt, .004) || m;
  if (held && held.subject) m = near(held, 'lift', 'vlift', 1, 16, dt, .004) || m;
  if (held) m = carry(dt) || m;
  m = Page.step(dt) || m; if (!m && !gesture.live) m = faces(); draw();
  if (m || dirty) requestAnimationFrame(tick); else ticking = false;
}
function faces() { let n = Move.runs.size; const S = scale(); for (const f of leaves.values()) if (f.s.open) face(f, f.w, f.h, S, 1); return Move.runs.size > n; }   // at rest every page shows as much as its size allows

// --- fingers, mouse, Pencil on the table ---
const pts = new Map(), gesture = { live: false }; let press = null, hover = null;
function hit(sx, sy) {
  const [x, y] = toWorld(sx, sy), S = scale(), order = focus ? [by(focus)] : subjects.slice().reverse(), pull = (dx, dy, w, h, px) => dx > w / 2 - px / S && dy > h / 2 - px / S, out = focus ? 0 : (sizing ? 26 : 18) / S;
  for (const s of order) {
    const { w: W, h: H } = s, dx = x - s.x, dy = y - s.y;
    if (!s.open) { const c = Math.cos(tilt(s)), q = Math.sin(tilt(s)), u = dx * c + dy * q, v = dy * c - dx * q, pad = Math.max(0, 22 / S - SHUT_H / 2); if (Math.abs(u) < SHUT_W / 2 + 10 && Math.abs(v) < SHUT_H / 2 + 4 + pad) return { s }; continue; }
    if (!focus && W * S > 90 && dx < W / 2 + 13 + out && dy < H / 2 + 8 + out && dx > W / 2 - out * .6 && dy > H / 2 - out * .6) return { s, pull: true };
    if (Math.abs(dx) > W / 2 + 13 || Math.abs(dy) > H / 2 + 10) continue;
    for (const pid of s.list) { const f = leaves.get(s.id + ':' + pid); if (f && Math.abs(dx - f.x) < f.w / 2 + 8 && Math.abs(dy - f.y) < f.h / 2 + 7) return { s, f, pull: Boolean(focus) && f.w * S > 110 && pull(dx - f.x, dy - f.y, f.w, f.h, sizing ? 40 : 30) }; }
    return { s, head: dy < -H / 2 + HEAD };
  }
  return {};
}
const rectOf = (s, f, c) => { const k = Math.exp(c.l); return { x: (s.x + f.x - f.w / 2 - c.x) * k + VW / 2, y: (s.y + f.y - f.h / 2 - c.y) * k + (VH + TOP) / 2, w: f.w * k, h: f.h * k }; };
const leafRect = f => rectOf(f.s, f, cam), leafGoal = f => rectOf(f.s.to || f.s, f.to || f, { x: cam.tx, y: cam.ty, l: cam.tl });     // where it lies, where it will lie
function lift(p) {
  const h = p.hit; if (h.f && h.f.w * scale() > 26) { Move.stop(h.f, ['x', 'y', 'w', 'h']); held = { leaf: h.f, from: h.s, px: p.x, py: p.y, dx: h.f.x - (p.wx - h.s.x), dy: h.f.y - (p.wy - h.s.y) }; }
  else if (h.s && h.s.id !== 'now' && !focus && (!h.s.open || h.head)) { Move.stop(h.s, ['x', 'y']); held = { subject: h.s, from: h.s, lift: 0, vlift: 0, px: p.x, py: p.y, dx: h.s.x - p.wx, dy: h.s.y - p.wy }; }
  else return false;
  p.mode = 'carry'; view.className = 'held'; if (navigator.vibrate) navigator.vibrate(8); wake(); return true;
}
// Pulling a corner: the thing follows the finger exactly, its upper left corner stays. What lies around it makes room as soon as it must.
function pull(p) {
  const h = p.hit, o = h.f || h.s; remember(h.s); Move.stop(o, ['x', 'y', 'w', 'h']); held = { pull: true, [h.f ? 'leaf' : 'subject']: o, from: h.s, lift: 0, vlift: 0, px: p.x, py: p.y, w0: o.w, h0: o.h, gx: p.wx, gy: p.wy, left: (h.f ? h.s.x : 0) + o.x - o.w / 2, top: (h.f ? h.s.y : 0) + o.y - o.h / 2 };
  p.mode = 'pull'; view.className = 'held'; wake();
}
function pulled() {
  const [x, y] = toWorld(held.px, held.py), s = held.from, S = scale(), w = held.w0 + x - held.gx, h = held.h0 + y - held.gy;
  if (held.leaf) {
    const f = held.leaf, L = s.L; f.w = clamp(w, 90, L.k * L.u - gap(L.u)); f.h = Math.max(44, h); f.x = held.left + f.w / 2 - s.x; f.y = held.top + f.h / 2 - s.y;
    const c = clamp(Math.round((f.w + gap(L.u)) / L.u), 1, L.k), r = clamp(Math.round((f.h + GY) / L.half), 1, 40), z = s.sizes[f.pid] || {}; if (z.c !== c || z.r !== r) { s.sizes[f.pid] = { c, r }; arrange(CALM); }
    face(f, f.w, f.h, S, 0);
  } else {
    const [bw, bh] = BASE[s.place === 'middle' ? 'middle' : 'other']; s.kw = clamp(w / bw / broad, .7, 3); s.kh = clamp(h / bh, .7, 3); const L = s.L = layout(s, s.list, S); s.w = L.W; s.h = L.H; s.x = held.left + s.w / 2; s.y = held.top + s.h / 2;
    s.list.forEach((pid, i) => { const f = leaves.get(s.id + ':' + pid); Move.stop(f, ['x', 'y', 'w', 'h']); f.to = L.spots[i]; Object.assign(f, f.to); face(f, f.w, f.h, S, 0); });
  }
}
function carry(dt) {                                // the lifted thing stays under the finger; near the edge of the window the table moves along
  if (held.pull) { pulled(); return false; }
  const E = 44, k = 520 * dt / scale(), ax = held.px < E ? -1 : held.px > VW - E ? 1 : 0, ay = held.py < TOP + E - 14 && held.py > TOP - 8 ? -1 : held.py > VH - E ? 1 : 0;
  if ((ax || ay) && !atHome()) { Move.stop(cam); [cam.x, cam.y] = within(cam.x + ax * k, cam.y + ay * k, cam.l); cam.tx = cam.x; cam.ty = cam.y; }
  const [x, y] = toWorld(held.px, held.py);
  if (held.leaf) {
    const f = held.leaf; f.x = x + held.dx - held.from.x; f.y = y + held.dy - held.from.y; const tab = held.py < TOP ? document.elementFromPoint(held.px, held.py)?.closest('.tab') : null, id = tab?.dataset.id;   // a page can also be laid on a tab
    if (held.tab !== tab) { held.tab?.classList.remove('over'); held.tab = tab; if (tab && by(id)) tab.classList.add('over'); } held.over = (tab ? by(id) : hit(held.px, held.py).s) || null;
  } else { held.subject.x = x + held.dx; held.subject.y = y + held.dy; held.over = nearest(held.subject); }
  return Boolean(ax || ay);
}
function nearest(a) { let b = null; for (const s of subjects) if (s.id !== 'now' && s !== a) { const [u, v] = plan.spot[s.place], d = Math.hypot(u - a.x, v - a.y); if (d < 190 && (!b || d < b.d)) b = { d, s }; } return b && b.s; }
function drop(push = { x: 0, y: 0, speed: 0 }) {
  const h = held; held = null; view.className = ''; if (!h) return; h.tab?.classList.remove('over'); const S = scale(), v = { x: push.x / S, y: push.y / S };
  if (h.pull) { if (h.subject) settleSize(h.subject); else again(CALM); return tableTools(); }
  if (h.subject) {                                  // a rolled scroll on the bare wood slides on, to the place that lies there
    const a = h.subject, x = a.x, y = a.y; a.x += v.x * WOOD; a.y += v.y * WOOD; const b = h.over || nearest(a); a.x = x; a.y = y;
    if (b) { const p = a.place, swap = () => { [a.place, b.place] = [b.place, a.place]; }; swap(); undone.push(swap); tableTools(); }
    a.to = null; arrange(UP); const [tx, ty] = plan.spot[a.place]; a.to = { ...a.to, x: tx, y: ty }; Move.fly(a, { x: tx, y: ty }, v, push.speed > 300 ? 1 : CALM); return wake();
  }
  const f = h.leaf, from = h.from; let to = h.over || from, way = slide(push.speed);
  if (!focus && way > (WOOD + CLOTH) / 2) for (let i = 1; i <= 24; i++) { const s = hit(h.px + push.x * WOOD * i / 24, h.py + push.y * WOOD * i / 24).s; if (s && s !== from) { to = s; break; } }     // thrown out of its canvas: the next one on the way catches it
  const was = subjects.map(s => [s, s.list.slice()]), homes = [], many = choosing && from.id === focus && choosing.has(f.pid) ? from.list.filter(id => choosing.has(id)) : [f.pid];
  let at = 0; { const L = layout(to, to === from ? to.list : [...to.list, f.pid], focus === to.id ? 1 : plan.S, focus === to.id), lx = f.x + from.x - to.x + v.x * way, ly = f.y + from.y - to.y + v.y * way; let b = 1e9; L.spots.forEach((q, j) => { const d = Math.hypot(q.x - lx, q.y - ly); if (d < b) { b = d; at = j; } }); }
  const spots = new Map(many.map(id => { const l = leaves.get(from.id + ':' + id); return [id, { x: l.x + from.x - to.x, y: l.y + from.y - to.y, w: l.w, h: l.h, lift: l.lift }]; }));
  const cut = (s, id) => { const j = s.list.indexOf(id); if (j >= 0) s.list.splice(j, 1); }, same = to === from && many.length === 1 && at === from.list.indexOf(f.pid);
  if (!same) {
    for (const id of many) {                        // a page laid on "My pages now" also stays in its subject; everywhere else it moves
      if (to === from || to.id !== 'now') cut(from, id); cut(to, id); if (to !== from && from.sizes[id]) to.sizes[id] = from.sizes[id];
      if (to !== from && to.id !== 'now') { homes.push([id, PAGES[id].home]); for (const s of subjects) if (s.id === PAGES[id].home && s !== to) cut(s, id); PAGES[id].home = to.id; }
    }
    to.list.splice(Math.min(at, to.list.length), 0, ...many);
    undone.push(() => { for (const [s, l] of was) s.list.splice(0, 1e9, ...l); for (const [id, o] of homes) PAGES[id].home = o; }); if (undone.length > 60) undone.shift(); if (choosing) choosing = null;
  }
  arrange(CALM);
  for (const [id, o] of spots) { const l = leaves.get(to.id + ':' + id), q = l?.to; if (!q || !to.open) continue; Move.stop(l); Object.assign(l, o, { a: 1, rise: 0, vlift: 0 }); Move.fly(l, { ...q }, id === f.pid ? v : {}, to !== from && push.speed > GENTLE ? 1 : CALM); }
  if (!same) { row.sig = ''; keys(); tableTools(); } else wake();
}
function where() {                                  // after a hand has moved or zoomed: a scroll that fills the view comes to the front, one made small goes back
  if (focus) { if (cam.tl < -.2) { look(null); Path.note(); } return bar(); }
  const S = Math.exp(cam.tl); if (cam.tl > Math.log(plan.S) + .3) for (const s of subjects) if (s.open && Math.abs(cam.tx - s.x) < s.w / 2 && Math.abs(cam.ty - s.y) < s.h / 2 && (s.w * S > VW * .62 || s.h * S > (VH - TOP) * .8)) { look(s.id); Path.note(); return; }
  Path.stay(); bar();
}
function startPinch() { const [a, b] = [...pts.values()]; gesture.two = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, l: cam.l, w: toWorld((a.x + b.x) / 2, (a.y + b.y) / 2) }; }
view.addEventListener('pointerdown', e => {
  if (e.button > 1 || Page.open) return; e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  try { view.setPointerCapture(e.pointerId); } catch {}
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); gesture.live = true; Move.stop(cam); cam.vx = cam.vy = cam.vl = 0; cam.tx = cam.x; cam.ty = cam.y; cam.tl = cam.l;
  if (pts.size === 2) { if (held) drop(); if (press) { if (press.stroke) press.undo?.(); clearTimeout(press.timer); press = null; } startPinch(); return; }
  if (pts.size > 2) return;
  const [wx, wy] = toWorld(e.clientX, e.clientY); if (e.pointerType === 'pen' && !hit(e.clientX, e.clientY).f) { pts.delete(e.pointerId); gesture.live = false; return; }   // the Pencil works on pages and on the bars, never on the bare table
  press = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, wx, wy, cx: cam.x, cy: cam.y, hit: hit(e.clientX, e.clientY), type: e.pointerType, mode: 'wait', log: [] };
  const p = press; if (writes(p)) { p.mode = 'write'; const q = PAGES[p.hit.f.pid], old = q.ink.slice(); p.stroke = { tool: 'brush', c: 0, p: [onLeaf(p.hit.f, e)] }; q.ink.push(p.stroke); undone.push(() => { q.ink.splice(0, 1e9, ...old); }); return wake(); }
  if (p.type === 'pen' || p.hit.pull) return; p.timer = setTimeout(() => { if (press === p && p.mode === 'wait') lift(p); }, p.hit.f ? 260 : 480);
});
view.addEventListener('pointermove', e => {
  const q = pts.get(e.pointerId);
  if (!q) { if (e.pointerType === 'mouse') { const h = hit(e.clientX, e.clientY), n = h.s && !h.s.open ? h.s : null; view.classList.toggle('press', Boolean(h.f || h.s)); view.classList.toggle('pull', Boolean(h.pull)); if (n !== hover) { hover = n; wake(); } } return; }
  q.x = e.clientX; q.y = e.clientY;
  if (gesture.two && pts.size >= 2) { const [a, b] = [...pts.values()], t = gesture.two, l = clamp(t.l + Math.log((Math.hypot(a.x - b.x, a.y - b.y) || 1) / t.d), ...limits()), s = Math.exp(l), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; place(t.w[0] - (mx - VW / 2) / s, t.w[1] - (my - (VH + TOP) / 2) / s, l); return wake(); }
  const p = press; if (!p || p.id !== e.pointerId) return; p.x = e.clientX; p.y = e.clientY;
  if (p.mode === 'write') { for (const c of e.getCoalescedEvents?.() || [e]) p.stroke.p.push(onLeaf(p.hit.f, c)); return wake(); }
  if (p.type === 'pen') return;
  if (p.mode === 'wait' && Math.hypot(p.x - p.x0, p.y - p.y0) > (p.type === 'touch' ? 9 : 5)) { clearTimeout(p.timer); if (p.hit.pull) pull(p); else if (!(p.type !== 'touch' && p.hit.f && lift(p))) { p.mode = 'pan'; view.className = 'held'; } }
  p.log.push([e.timeStamp, p.x, p.y]); if (p.log.length > 8) p.log.shift();
  if ((p.mode === 'carry' || p.mode === 'pull') && held) { held.px = p.x; held.py = p.y; wake(); }
  if (p.mode === 'pan') { const s = scale(); place(p.cx - (p.x - p.x0) / s, p.cy - (p.y - p.y0) / s, cam.l); wake(); }
});
// a page that lies there in full size is written on at once with the Pencil; a smaller one opens first
const writes = p => p.hit.f && focus === p.hit.s.id && p.hit.f.face?.kind === 'page' && p.type === 'pen';
const onLeaf = (f, e) => { const r = leafRect(f), m = span(PAGES[f.pid]), k = r.w / m.w; return [(e.clientX - r.x) / k + m.x, (e.clientY - r.y) / k, e.pressure || .5]; };
function up(e) {
  if (!pts.delete(e.pointerId)) return; const p = press && press.id === e.pointerId ? press : null;
  if (gesture.two) { if (pts.size < 2) { gesture.two = null; if (pts.size === 1) { const [id, q] = [...pts][0]; press = { id, x: q.x, y: q.y, x0: q.x, y0: q.y, cx: cam.x, cy: cam.y, hit: {}, type: 'touch', mode: 'pan', log: [] }; } zoomedIn(); } }
  if (!pts.size) gesture.live = false;
  if (p) {
    clearTimeout(p.timer); press = null;
    if (p.mode === 'write') tableTools();
    else if (p.mode === 'carry' || p.mode === 'pull') drop(pushOf(p.log, e.timeStamp));
    else if (p.mode === 'pan') { const v = pushOf(p.log, e.timeStamp), s = scale(); if (v.speed) { const [x, y] = within(cam.x - v.x * WOOD / s, cam.y - v.y * WOOD / s, cam.l); cam.tx = x; cam.ty = y; Move.fly(cam, { x, y }, { x: -v.x / s, y: -v.y / s }, 1); } where(); }
    else if (p.mode === 'wait' && e.type === 'pointerup') tap(p.hit, p);
    view.className = '';
  }
  wake();
}
view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
function tap(h, p) { Move.first(() => { press1(h, p); Path.note(); }); }
function press1({ s, f, head }, p) {
  if (!s) return bar(); if (!s.open) return toggle(s.id, true);
  if (sizing) { marked = focus ? (f ? (marked === f.key ? null : f.key) : null) : s.id; return tableTools(), wake(); }
  if (s.id === focus) { if (choosing && f) { choosing.has(f.pid) ? choosing.delete(f.pid) : choosing.add(f.pid); return wake(); } if (editing) { if (f) return smallEdit(f, p.x, p.y); if (head && s.id !== 'now') return rename(s); } }
  if (f && f.w * scale() > 60) return Page.show(f.pid, s.id); if (focus !== s.id) look(s.id); else if (f) Page.show(f.pid, s.id);
}
function zoomedIn() {                               // a page pulled large with two fingers opens
  const h = hit(VW / 2, (VH + TOP) / 2); if (h.f && cam.tl > .2 && h.f.w * scale() > Math.min(VW * .9, 620)) Page.show(h.f.pid, h.s.id); else where();
}
let wheel = { t: 0 }, wheelEnd;
function wheelKind(e) { if (e.timeStamp - wheel.t > 220) wheel.zoom = e.ctrlKey || e.metaKey || (!e.deltaX && (e.deltaMode || Math.abs(e.deltaY) >= 50)); wheel.t = e.timeStamp; return wheel.zoom || e.ctrlKey; }
view.addEventListener('wheel', e => {
  if (Page.open) return; const k = e.deltaMode ? 33 : 1, s = focus && by(focus), long = s && s.L.H + 30 > (VH - TOP) / scale();
  if (wheelKind(e) && (e.ctrlKey || e.metaKey || !long)) { Move.stop(cam); const [wx, wy] = [(e.clientX - VW / 2), (e.clientY - (VH + TOP) / 2)], s0 = Math.exp(cam.tl), l = clamp(cam.tl - e.deltaY * k * (e.ctrlKey && Math.abs(e.deltaY) < 50 ? .01 : .0022), ...limits()), s1 = Math.exp(l); [cam.tx, cam.ty] = within(cam.tx + wx / s0 - wx / s1, cam.ty + wy / s0 - wy / s1, l); cam.tl = l; }
  else if (long && wheel.zoom) { Move.stop(cam); [cam.tx, cam.ty] = within(cam.tx, cam.ty + e.deltaY * k / scale(), cam.tl); }
  else place(cam.x + e.deltaX * k / scale(), cam.y + e.deltaY * k / scale(), cam.l);
  wake(); clearTimeout(wheelEnd); wheelEnd = setTimeout(zoomedIn, 260);
}, { passive: false });

// the frame is locked: the browser itself never zooms or scrolls here
addEventListener('wheel', e => e.preventDefault(), { passive: false });
for (const t of ['gesturestart', 'gesturechange', 'contextmenu', 'dragstart']) addEventListener(t, e => e.preventDefault(), { passive: false });
addEventListener('scroll', () => scrollTo(0, 0));
