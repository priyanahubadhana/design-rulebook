// The table: places, drawing, fingers and mouse. One world, one camera. The frame around it is ordinary HTML and never zooms.
const $ = q => document.querySelector(q), view = $('#view'), g = view.getContext('2d'), tools = $('#tools');
const LEAF_W = 150, LEAF_H = 110, STEP_X = 186, STEP_Y = 146, HEAD = 78, SHUT_W = 230, SHUT_H = 92;
const ROOM = { middle: [588, 530], other: [402, 384] };
// the middle of every place. Every place has room for its open canvas, so open neighbours never cover each other.
const WIDE = { middle: [0, 0], top: [0, -501], left: [-539, -351], right: [539, -351], lowleft: [-539, 73], lowright: [539, 73] };
const TALL = { middle: [0, 0], top: [0, -929], left: [-223, -501], right: [223, -501], lowleft: [-223, 501], lowright: [223, 501] };
// more subjects than six: the table grows at its edge, nobody has to move
for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1; WIDE['more' + i] = [s * (985 + 446 * (i >> 2)), (i >> 1) % 2 ? -351 : 73]; TALL['more' + i] = [s * 223, 929 + 428 * (i >> 1)]; }
const tilt = s => TILT[s.place] ?? (plan[s.place][0] < 0 ? -.1 : .1), TILT = { left: -.21, right: .21, lowleft: -.12, lowright: .12, top: 0, middle: 0 };
const still = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const LOW = 0;
let VW = 1, VH = 1, TOP = 56, plan = WIDE, dirty = true, focus = null;
const cam = { x: 0, y: 0, l: 0, vx: 0, vy: 0, vl: 0, tx: 0, ty: 0, tl: 0 };
const subjects = SUBJECTS.map((s, i) => ({ ...s, i, list: LISTS[s.id], o: s.open ? 1 : 0, vo: 0, x: 0, y: 0, vx: 0, vy: 0 }));
const by = id => subjects.find(s => s.id === id), tabs = subjects.filter(s => s.open).map(s => s.id), leaves = new Map(), undone = [];
let held = null;                                   // what a finger has lifted: { leaf } or { subject }

// a calm spring without any bounce; returns true while it still moves
function spring(o, k, v, to, w, dt, eps) {
  const d = o[k] - to, c = o[v] + w * d, e = still.matches ? 0 : Math.exp(-w * dt);
  o[k] = to + (d + c * dt) * e; o[v] = still.matches ? 0 : (o[v] - w * c * dt) * e;
  if (Math.abs(o[k] - to) < eps && Math.abs(o[v]) < eps * 8) { o[k] = to; o[v] = 0; return false; }
  return true;
}
const scale = () => Math.exp(cam.l), toScreen = (x, y) => [(x - cam.x) * scale() + VW / 2, (y - cam.y) * scale() + (VH + TOP - LOW) / 2], toWorld = (x, y) => [(x - VW / 2) / scale() + cam.x, (y - (VH + TOP - LOW) / 2) / scale() + cam.y];
// the edge of the table: a round top that holds every place, open or not
function edges(p) {
  const R = subjects.map(s => { const [w, h] = room(s), [x, y] = p[s.place]; return [Math.abs(x) + w / 2, y - h / 2, y + h / 2]; }), base = Math.max(...R.map(r => r[2])) + 62, b = base - Math.min(...R.map(r => r[1])) + 74;
  return { base, b, a: Math.max(...R.map(([x, t]) => (x + 16) / (1 - ((base - t) / b) ** 4) ** .25)) };
}
const room = s => ROOM[s.place === 'middle' ? 'middle' : 'other'];

// How the pages lie in a canvas: always in line, as large as the place allows. There is no limit, many pages simply lie smaller.
function grid(s) {
  const [w, h] = room(s), n = Math.max(1, s.list.length); let best = { z: 0 };
  for (let k = 1; k <= n; k++) { const z = Math.min(1, (w - 26) / (k * STEP_X), (h - HEAD - 12) / (Math.ceil(n / k) * STEP_Y)); if (z > best.z + 1e-6) best = { z, k, rows: Math.ceil(n / k) }; }
  if (best.z === 1) best.k = Math.max(best.k, Math.min(Math.floor((w - 26) / STEP_X), 99));
  return best;
}
function cell(s, i, q = grid(s)) {
  const [, h] = room(s);
  return [(i % q.k - (q.k - 1) / 2) * STEP_X * q.z, -h / 2 + HEAD + STEP_Y * q.z * (Math.floor(i / q.k) + .5), q.z];
}
function sync() {                                   // give every page in every list its leaf
  const seen = new Set();
  for (const s of subjects) { const q = grid(s); s.list.forEach((pid, i) => {
    const key = s.id + ':' + pid, [tx, ty, tz] = cell(s, i, q); seen.add(key);
    let f = leaves.get(key);
    if (!f) leaves.set(key, f = { key, pid, s, x: tx, y: ty, z: s.o > .5 ? tz * .7 : tz, a: s.o > .5 ? 0 : 1, vx: 0, vy: 0, vz: 0, va: 0, lift: 0, vlift: 0, seed: [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) });
    f.tx = tx; f.ty = ty; f.tz = tz;
  }); }
  for (const k of leaves.keys()) if (!seen.has(k)) leaves.delete(k);
  wake();
}
function measure() {
  VW = innerWidth; VH = innerHeight; TOP = $('header').offsetHeight;
  const d = Math.min(devicePixelRatio || 1, 3); view.width = VW * d; view.height = VH * d; view.d = d;
  WIDE.edge = edges(WIDE); TALL.edge = edges(TALL);
  const fit = p => Math.min(VW / (p.edge.a * 2), (VH - TOP - LOW) / (p.edge.b + 30)), was = plan;
  plan = fit(WIDE) >= fit(TALL) ? WIDE : TALL;
  if (was !== plan || !measure.done) { for (const s of subjects) [s.x, s.y] = plan[s.place]; Object.assign(rim, plan.edge); }
  look(focus, !measure.done || was !== plan); measure.done = true; wake();
}
function home() { const e = plan.edge, s = Math.min((VW - 16) / (e.a * 2), (VH - TOP - LOW - 14) / (e.b + 34)); return { x: 0, y: e.base + 17 - e.b / 2, l: Math.log(s) }; }
function look(id, now) {                            // the camera goes to one canvas, or to the whole table
  const s = id && by(id); let to = home(); focus = s ? id : null;
  if (s) { const [w, h] = room(s), [x, y] = plan[s.place]; to = { x, y, l: Math.log(Math.min((VW - 8) / (w + 26), (VH - TOP - LOW - 14) / (h + 20))) }; }
  cam.tx = to.x; cam.ty = to.y; cam.tl = to.l; if (now) { cam.x = to.x; cam.y = to.y; cam.l = to.l; cam.vx = cam.vy = cam.vl = 0; }
  bar(); wake();
}
const atHome = () => { const h = home(); return Math.abs(cam.tl - h.l) < .05 && Math.hypot(cam.tx - h.x, cam.ty - h.y) * Math.exp(h.l) < 24; };

function toggle(id, open = !by(id).open) {
  const s = by(id); if (id === 'now' && !open) return; closePanels();
  s.open = open; const i = tabs.indexOf(id);
  if (open && i < 0) tabs.push(id); if (!open && i >= 0) tabs.splice(i, 1);
  if (open) look(id); else if (focus === id) look(null); else { bar(); wake(); }
}

// --- the bar ---
const CROSS = '<svg viewBox="0 0 16 16"><path d="M2.4 2.2 13.7 13.8M13.6 2.4 2.3 13.6"/></svg>';
function bar() {
  const page = typeof Page !== 'undefined' && Page.open, on = page ? page.cid : focus || 'table', sig = tabs.map(id => id + by(id)?.name).join() + '|' + on;
  $('#back').disabled = !page && !Path.at && atHome(); $('#next').disabled = Path.at >= Path.list.length - 1; if (!page) tableTools();
  if (sig === bar.sig) return; bar.sig = sig;
  const box = $('#tabs'), old = new Map([...box.children].map(e => [e.dataset.id, e]));
  for (const id of ['table', ...tabs]) {
    let e = old.get(id); old.delete(id);
    if (!e && id === 'table') { e = document.createElement('div'); e.className = 'tab'; e.dataset.id = id; const go = document.createElement('button'); go.className = 'go all'; go.innerHTML = svg(ICON.table); go.setAttribute('aria-label', 'The whole table'); go.onclick = () => { if (Page.open) Page.close(); look(null); Path.note(); }; e.append(go); }
    if (!e) {
      const s = by(id); e = document.createElement('div'); e.className = 'tab'; e.dataset.id = id;
      const go = document.createElement('button'); go.className = 'go'; go.textContent = s.tab || s.name; go.setAttribute('aria-label', 'Go to ' + s.name); go.onclick = () => { if (Page.open) Page.close(); look(id); Path.note(); }; e.append(go);
      if (id !== 'now') { const x = document.createElement('button'); x.className = 'x'; x.innerHTML = CROSS; x.setAttribute('aria-label', 'Close ' + s.name); x.onclick = () => { if (Page.open && Page.open.cid === id) Page.close(); toggle(id, false); Path.note(); }; e.append(x); }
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
  if (Page.open) return;
  const back = { id: 'undo', name: 'Undo', off: !undone.length, go: undo };
  if (!focus) { editing = false; choosing = null; row('table', [{ id: 'page', name: 'New page', go: () => newPage('now') }, { id: 'canvas', name: 'New subject', go: newSubject }, { id: 'roll', name: 'Roll all up', off: tabs.length < 2, go: rollAll }, back]); }
  else row('canvas', [{ id: 'page', name: 'New page', go: () => newPage(focus) }, { id: 'edit', name: 'Small edit', on: editing, go: () => { editing = !editing; choosing = null; tableTools(); wake(); } }, { id: 'many', name: 'Choose', on: Boolean(choosing), go: () => { choosing = choosing ? null : new Set(); editing = false; tableTools(); wake(); } }, { id: 'sort', name: 'Sort A to Z', off: by(focus).list.length < 2, go: sortNames }, { id: 'roll', name: 'Roll up', off: focus === 'now', go: () => { toggle(focus, false); Path.note(); } }, back]);
}
function rollAll() { const was = tabs.slice(1); was.forEach(id => toggle(id, false)); undone.push(() => was.forEach(id => { toggle(id, true); look(null); })); tableTools(); }
function sortNames() { const s = by(focus), was = s.list.slice(); s.list.sort((a, b) => (PAGES[a].name || '~').localeCompare(PAGES[b].name || '~')); undone.push(() => { s.list.splice(0, 1e9, ...was); }); sync(); keys(); tableTools(); }
function undo() { const f = undone.pop(); if (f) { f(); sync(); bar.sig = ''; bar(); } }
function newPage(cid) {
  const s = by(cid), id = 'p' + Date.now().toString(36); PAGES[id] = { id, name: '', home: cid === 'now' ? null : cid, texts: [], ink: [], fresh: true };
  s.list.push(id); sync(); Page.show(id, cid);
}
function newSubject() {
  let i = 0; while (subjects.some(s => s.place === 'more' + i)) i++;
  const id = 's' + Date.now().toString(36), s = { id, name: 'New subject', place: 'more' + i, open: false, i: subjects.length, list: [], o: 0, vo: 0, vx: 0, vy: 0 }; subjects.push(s); [s.x, s.y] = plan[s.place];
  measure(); toggle(id, true); undone.push(() => { toggle(id, false); subjects.splice(subjects.indexOf(s), 1); measure(); look(null); }); Path.note(); setTimeout(() => rename(s), still.matches ? 0 : 620);
}
// a small edit: a field exactly over the name or the line on the table
function field(x, y, w, size, font, value, done, lines) {
  const e = document.createElement(lines ? 'textarea' : 'input'); e.className = 'small'; e.value = value; Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', fontSize: Math.max(16, size) + 'px', fontFamily: font }); if (lines) e.style.height = lines + 'px';
  let over = false; const end = ok => { if (over) return; over = true; if (ok) done(e.value.trim()); e.remove(); bar.sig = ''; bar(); wake(); };
  e.onblur = () => end(true); e.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Escape') end(false); if (ev.key === 'Enter' && !lines) end(true); }; document.body.append(e); e.focus({ preventScroll: true }); e.select?.(); return e;
}
function rename(s) { const [w, h] = room(s), S = scale(), [x, y] = toScreen(s.x - w / 2 + 20, s.y - h / 2 + 12); const e = field(x, y, (w - 40) * S, 46 * S, 'Fell', s.name, t => { if (t) s.name = t; }); e.style.textAlign = 'center'; }
function smallEdit(f, sx, sy) {
  const p = PAGES[f.pid], r = leafRect(f), k = r.w / 600, px = (sx - r.x) / k, py = (sy - r.y) / k, t = p.texts.find(t => py > t.y - 14 && py < t.y + textHeight(t) + 14);
  if (!t || LEAF_W * f.z * scale() < 200) return field(r.x + 6, r.y + r.w * .73 / 2 - 22, r.w - 12, Math.min(34, r.w * .16), 'Fell', p.name, v => { if (v) renamePage(p, v); }).style.textAlign = 'center';
  field(r.x + t.x * k - 6, r.y + t.y * k - 6, t.w * k + 12, (t.big ? 42 : 27) * k, 'Garamond', t.t, v => { if (v) t.t = v; else p.texts.splice(p.texts.indexOf(t), 1); }, Math.max(90, textHeight(t) * k + 40));
}
// a page that gets a new name keeps its links
function renamePage(p, name) { const old = p.name; p.name = name; if (old && name && old !== name) for (const q of Object.values(PAGES)) for (const t of q.texts) if (t.t) t.t = t.t.split(`[[${old}]]`).join(`[[${name}]]`); }
const plain = t => (t || '').replace(/\[\[|\]\]/g, '');
const textHeight = t => wrap(plain(t.t), t.w * 27 / (t.big ? 42 : 27)).length * (t.big ? 50 : 36);

// --- drawing ---
const jag = (seed, i, m = 1) => ((Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1) * m;
function rough(w, h, seed, m) {                     // a box drawn by hand
  const p = new Path2D(), x = w / 2, y = h / 2, c = [[-x, -y], [x, -y], [x, y], [-x, y]];
  c.forEach(([a, b], i) => { const [u, v] = c[(i + 1) % 4]; if (!i) p.moveTo(a + jag(seed, 0, m), b + jag(seed, 1, m)); for (const t of [.35, .7]) p.lineTo(mix(a, u, t) + jag(seed, i * 9 + t * 10, m), mix(b, v, t) + jag(seed, i * 7 + t * 20, m)); if (i < 3) p.lineTo(u + jag(seed, i * 5 + 3, m), v + jag(seed, i * 5 + 4, m)); });
  p.closePath(); return p;
}
const LEAVES = [1, 2, 3, 4, 5].map(i => [rough(LEAF_W, LEAF_H, i, 1.8), rough(LEAF_W + 22, 13, i + 20, 1.2), rough(LEAF_W + 22, 13, i + 40, 1.2)]);
function box(p, w) { g.fillStyle = INK['--bg']; g.fill(p); g.lineWidth = w; g.stroke(p); }
const fell = {}, wide = t => fell[t] ??= (g.font = '100px Fell, Georgia, serif', g.measureText(t).width / 100);
function name(t, x, y, w, size, most) {             // a name in one or two lines, never wider than its scroll
  let lines = [t]; const words = t.split(' ');
  if (words.length > 1 && wide(t) * size > w) { let b = null; for (let i = 1; i < words.length; i++) { const l = [words.slice(0, i).join(' '), words.slice(i).join(' ')], m = Math.max(...l.map(wide)); if (!b || m < b.m) b = { m, l }; } lines = b.l; }
  size = Math.min(size, w / Math.max(...lines.map(wide)), most / lines.length);
  g.font = `${size}px Fell, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, x, y + (i - (lines.length - 1) / 2) * size * .98 + size * .04));
}
const wraps = new Map();
function wrap(t, w) {
  const k = w + '|' + t; if (wraps.has(k)) return wraps.get(k);
  g.font = '27px Garamond, Georgia, serif'; const out = [];
  for (const para of t.split('\n')) { let l = ''; for (const word of para.split(' ')) { const n = l ? l + ' ' + word : word; if (l && g.measureText(n).width > w) { out.push(l); l = word; } else l = n; } out.push(l); }
  if (wraps.size > 400) wraps.clear(); wraps.set(k, out); return out;
}
function drawLeaf(f, S, alpha) {
  const p = PAGES[f.pid], z = f.z * (1 + .07 * f.lift), px = LEAF_W * z * S, [b, r1, r2] = LEAVES[f.seed % 5];
  if (Page.open && Page.open.pid === f.pid && Page.open.cid === f.s.id && Page.t > .5) return;
  g.save(); g.translate(f.x, f.y); g.rotate(jag(f.seed, 3, .045) * (1 - f.lift)); g.scale(z, z); g.globalAlpha = alpha * f.a;
  const lw = Math.min(1.7, .7 + px / 90) / S / z; g.strokeStyle = INK['--ink'];
  if (f.lift > .02) { g.save(); g.globalAlpha *= .3 * f.lift; g.translate(7, 10); g.lineWidth = lw; g.stroke(b); g.restore(); }
  const picked = choosing && f.s.id === focus && choosing.has(f.pid); if (picked) g.strokeStyle = INK['--red'];
  box(b, picked ? lw * 2.2 : lw); g.translate(0, -LEAF_H / 2); box(r1, lw); g.translate(0, LEAF_H); box(r2, lw); g.translate(0, -LEAF_H / 2);
  const near = soft(px, 128, 150), far = soft(px, 26, 38), A = g.globalAlpha, title = p.name || 'New';
  g.fillStyle = INK[p.name ? '--ink' : '--quiet'];
  if (near < 1 && far) { g.globalAlpha = A * far * soft(1 - near, .5, 1); name(title, 0, 0, LEAF_W - 14, Math.max(30, 13 / S / z), LEAF_H - 24); }
  if (near > .5) {
    g.globalAlpha = A * soft(near, .5, 1); g.save(); g.beginPath(); g.rect(-LEAF_W / 2, -LEAF_H / 2 + 6, LEAF_W, LEAF_H - 12); g.clip(); g.translate(-LEAF_W / 2, -LEAF_H / 2); g.scale(.25, .25);
    drawInk(g, p.ink); g.fillStyle = INK[p.name ? '--ink' : '--quiet']; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = '56px Fell, Georgia, serif'; g.fillText(title, 40, 78, 430);
    g.fillStyle = INK['--ink']; for (const t of p.texts) { if (t.img) { if (t.pic?.complete) g.drawImage(t.pic, t.x, t.y, t.w, t.h); continue; } if (t.sticky) { g.strokeStyle = INK['--ink']; g.lineWidth = 3; g.strokeRect(t.x, t.y, t.w, textHeight(t) + 32); } const big = t.big ? 42 : 27, lh = t.big ? 50 : 36, l = wrap(plain(t.t), (t.w - (t.sticky ? 36 : 0)) * 27 / big), ox = t.sticky ? 18 : 0; g.font = `${big}px Garamond, Georgia, serif`; l.forEach((s, i) => g.fillText(s, t.x + ox, t.y + ox * .9 + lh * i + lh * .73)); }
    g.restore();
  }
  g.restore();
}
let edge = null, edgeOf = '';
const rim = { a: 0, b: 0, base: 0, va: 0, vb: 0, vc: 0 };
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
  const [W, H] = room(s), o = s.o, up = held && held.subject === s ? held.lift : 0, shut = 1 - soft(o, 0, .22), wo = soft(o, 0, .62), ho = soft(o, .12, 1), over = held && held.over === s && held.from !== s;
  g.save(); g.translate(s.x, s.y); if (up) g.scale(1 + .05 * up, 1 + .05 * up);
  if (shut) {
    g.save(); g.rotate(tilt(s)); g.globalAlpha = shut; g.strokeStyle = INK[over || up > .1 || s === hover ? '--ink' : '--soft']; const lw = (over ? 3.2 : 1.9) / S;
    g.translate(-SHUT_W / 2 + 6, 0); box(rough(24, 46, s.i + 60, 2), lw); g.translate(SHUT_W - 12, 0); box(rough(24, 46, s.i + 70, 2), lw); g.translate(-SHUT_W / 2 + 6, 0);
    box(rough(SHUT_W - 34, SHUT_H, s.i + 80, 3), lw); g.fillStyle = INK[over || up > .1 || s === hover ? '--ink' : '--quiet']; name(s.name, 0, 0, SHUT_W - 56, Math.max(46, 17 / S), SHUT_H - 14); g.restore();
  }
  if (o > .001) {
    const w = mix(SHUT_W, W, wo), h = mix(SHUT_H * .5, H, ho), lw = (over ? 3.4 : 1.9) / S; g.save(); g.rotate(tilt(s) * (1 - wo)); g.globalAlpha = 1 - shut; g.strokeStyle = INK['--ink'];
    box(rough(w, h, s.i + 5, 3), lw); for (const k of [-1, 1]) { g.save(); g.translate(0, k * h / 2); box(rough(w + 26, 17, s.i + 30 + k, 2), lw); g.restore(); }
    const px = LEAF_W * grid(s).z * S, far = 1 - soft(px, 26, 38), a = g.globalAlpha * soft(o, .4, .8); g.fillStyle = INK['--ink'];
    g.globalAlpha = a * (1 - far); name(s.name, 0, -h / 2 + 44, w - 40, clamp(20 / S, 46, 62), 64);
    if (far) { g.globalAlpha = a * far; name(s.name, 0, 0, w - 60, 110, h - 60); }
    g.save(); g.beginPath(); g.rect(-w / 2 - 20, -h / 2, w + 40, h); if (o < 1) g.clip();
    const la = soft(o, .45, .95) * (1 - far * .8); if (la > 0) for (const pid of s.list) { const f = leaves.get(s.id + ':' + pid); if (f && !(held && held.leaf === f)) drawLeaf(f, S, la); }
    g.restore(); g.restore();
  }
  g.restore();
}
function draw() {
  const d = view.d, S = scale(); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, VW, VH); if (Page.t > .999 && Page.covers()) return;
  g.globalAlpha = 1 - .72 * Page.t; view.style.opacity = 1 - .7 * Page.t; g.globalAlpha = 1;
  g.lineJoin = g.lineCap = 'round'; g.translate(VW / 2, (VH + TOP - LOW) / 2); g.scale(S, S); g.translate(-cam.x, -cam.y);
  drawEdge(S); for (const s of subjects) if (!(held && held.subject === s)) drawSubject(s, S);
  if (held && held.subject) drawSubject(held.subject, S);
  if (held && held.leaf) { const f = held.leaf; g.save(); g.translate(f.s.x, f.s.y); drawLeaf(f, S, 1); g.restore(); }
}

// --- time ---
let last = 0, ticking = false;
function wake() { dirty = true; if (!ticking) { ticking = true; last = performance.now(); requestAnimationFrame(tick); } }
function tick(now) {
  const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; dirty = false; let m = false;
  if (!gesture.live) { const e = 1 / scale(); m = spring(cam, 'x', 'vx', cam.tx, 8, dt, .3 * e) | spring(cam, 'y', 'vy', cam.ty, 8, dt, .3 * e) | spring(cam, 'l', 'vl', cam.tl, 8, dt, .0008) || m; }
  m = spring(rim, 'a', 'va', plan.edge.a, 7, dt, .3) | spring(rim, 'b', 'vb', plan.edge.b, 7, dt, .3) | spring(rim, 'base', 'vc', plan.edge.base, 7, dt, .3) || m;
  for (const s of subjects) {
    m = spring(s, 'o', 'vo', s.open ? 1 : 0, 9, dt, .002) || m;
    if (!(held && held.subject === s)) { const [x, y] = plan[s.place]; m = spring(s, 'x', 'vx', x, 10, dt, .2) | spring(s, 'y', 'vy', y, 10, dt, .2) || m; }
  }
  for (const f of leaves.values()) {
    const up = held && held.leaf === f; if (!up) m = spring(f, 'x', 'vx', f.tx, 12, dt, .1) | spring(f, 'y', 'vy', f.ty, 12, dt, .1) || m;
    m = spring(f, 'z', 'vz', f.tz, 12, dt, .001) | spring(f, 'a', 'va', 1, 10, dt, .004) | spring(f, 'lift', 'vlift', up ? 1 : 0, 16, dt, .004) || m;
  }
  if (held && held.subject) m = spring(held, 'lift', 'vlift', 1, 16, dt, .004) || m;
  if (held) m = carry(dt) || m;
  m = Page.step(dt) || m; draw();
  if (m || dirty) requestAnimationFrame(tick); else ticking = false;
}

// --- fingers, mouse, Pencil on the table ---
const pts = new Map(), gesture = { live: false }; let press = null, hover = null;
function hit(sx, sy) {
  const [x, y] = toWorld(sx, sy), S = scale();
  for (const s of subjects) {
    const [W, H] = room(s), dx = x - s.x, dy = y - s.y;
    if (!s.open) { const c = Math.cos(tilt(s)), q = Math.sin(tilt(s)), u = dx * c + dy * q, v = dy * c - dx * q, pad = Math.max(0, 22 / S - SHUT_H / 2); if (Math.abs(u) < SHUT_W / 2 + 10 && Math.abs(v) < SHUT_H / 2 + 4 + pad) return { s }; continue; }
    if (Math.abs(dx) > W / 2 + 13 || Math.abs(dy) > H / 2 + 8) continue;
    for (const pid of s.list) { const f = leaves.get(s.id + ':' + pid); if (Math.abs(dx - f.x) < (LEAF_W / 2 + 10) * f.z && Math.abs(dy - f.y) < (LEAF_H / 2 + 7) * f.z) return { s, f }; }
    return { s, head: dy < -H / 2 + HEAD };
  }
  return {};
}
const leafRect = f => { const [x, y] = toScreen(f.s.x + f.x, f.s.y + f.y), k = scale() * f.z; return { x: x - LEAF_W / 2 * k, y: y - LEAF_H / 2 * k, w: LEAF_W * k }; };
function lift(p) {
  const h = p.hit; if (h.f && LEAF_W * h.f.z * scale() > 26) { held = { leaf: h.f, from: h.s, px: p.x, py: p.y, dx: h.f.x - (p.wx - h.s.x), dy: h.f.y - (p.wy - h.s.y) }; }
  else if (h.s && h.s.id !== 'now' && (!h.s.open || h.head)) held = { subject: h.s, from: h.s, lift: 0, vlift: 0, px: p.x, py: p.y, dx: h.s.x - p.wx, dy: h.s.y - p.wy };
  else return false;
  p.mode = 'carry'; view.className = 'held'; if (navigator.vibrate) navigator.vibrate(8); wake(); return true;
}
function carry(dt) {                                // the lifted thing stays under the finger; near the edge of the window the table moves along
  const E = 44, k = 520 * dt / scale(), ax = held.px < E ? -1 : held.px > VW - E ? 1 : 0, ay = held.py < TOP + E - 14 ? -1 : held.py > VH - E - 20 ? 1 : 0;
  if ((ax || ay) && !atHome()) { const e = plan.edge; cam.x = cam.tx = clamp(cam.x + ax * k, -e.a, e.a); cam.y = cam.ty = clamp(cam.y + ay * k, e.base - e.b, e.base); }
  const [x, y] = toWorld(held.px, held.py);
  if (held.leaf) { held.leaf.x = x + held.dx - held.from.x; held.leaf.y = y + held.dy - held.from.y; const o = hit(held.px, held.py).s; held.over = o || null; }
  else { held.subject.x = x + held.dx; held.subject.y = y + held.dy; let b = null; for (const s of subjects) if (s.id !== 'now' && s !== held.subject) { const [u, v] = plan[s.place], d = Math.hypot(u - held.subject.x, v - held.subject.y); if (d < 190 && (!b || d < b.d)) b = { d, s }; } held.over = b ? b.s : null; }
  return Boolean(ax || ay);
}
function drop() {
  const h = held; held = null; view.className = ''; if (!h) return;
  if (h.subject) { if (h.over) { const a = h.subject, b = h.over, p = a.place, swap = () => { [a.place, b.place] = [b.place, a.place]; }; swap(); undone.push(swap); tableTools(); if (focus) look(focus); } return wake(); }
  const f = h.leaf, from = h.from, to = h.over || from, was = subjects.map(s => [s, s.list.slice()]), homes = [], many = choosing && from.id === focus && choosing.has(f.pid) ? from.list.filter(id => choosing.has(id)) : [f.pid];
  let at = 0; { const q = grid(to), lx = f.x + from.x - to.x, ly = f.y + from.y - to.y; let b = 1e9; const n = to.list.length + (to === from ? 0 : 1); for (let j = 0; j < n; j++) { const [cx, cy] = cell(to, j, q), d = Math.hypot(cx - lx, cy - ly); if (d < b) { b = d; at = j; } } }
  if (to === from && many.length === 1 && at === from.list.indexOf(f.pid)) return wake();
  const spots = new Map(many.map(id => { const l = leaves.get(from.id + ':' + id); return [id, { x: l.x + from.x - to.x, y: l.y + from.y - to.y, z: l.z, lift: l.lift }]; }));
  const cut = (s, id) => { const j = s.list.indexOf(id); if (j >= 0) s.list.splice(j, 1); };
  for (const id of many) {                          // a page laid on "My pages now" also stays in its subject; everywhere else it moves
    if (to === from || to.id !== 'now') cut(from, id); cut(to, id);
    if (to !== from && to.id !== 'now') { homes.push([id, PAGES[id].home]); for (const s of subjects) if (s.id === PAGES[id].home && s !== to) cut(s, id); PAGES[id].home = to.id; }
  }
  to.list.splice(Math.min(at, to.list.length), 0, ...many); sync();
  for (const [id, o] of spots) Object.assign(leaves.get(to.id + ':' + id), o, { a: 1, va: 0, vx: 0, vy: 0 });
  undone.push(() => { for (const [s, l] of was) s.list.splice(0, 1e9, ...l); for (const [id, o] of homes) PAGES[id].home = o; });
  if (undone.length > 60) undone.shift(); if (choosing) choosing = null; row.sig = ''; keys(); tableTools();
}
function limits() { const h = home(); return [h.l - .7, Math.max(h.l + 1, Math.log(7))]; }
function place(x, y, l) { const e = plan.edge; cam.l = cam.tl = clamp(l, ...limits()); cam.x = cam.tx = clamp(x, -e.a, e.a); cam.y = cam.ty = clamp(y, e.base - e.b, e.base + 40); cam.vx = cam.vy = cam.vl = 0; }
function where() {                                  // which canvas is in front after a hand has moved the table
  const h = home(); let id = null; if (cam.tl > h.l + .3) for (const s of subjects) { const [W, H] = room(s); if (s.open && Math.abs(cam.tx - s.x) < W / 2 && Math.abs(cam.ty - s.y) < H / 2) id = s.id; } focus = id; Path.stay(); bar();
}
function startPinch() { const [a, b] = [...pts.values()]; gesture.two = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, l: cam.l, w: toWorld((a.x + b.x) / 2, (a.y + b.y) / 2) }; }
view.addEventListener('pointerdown', e => {
  if (e.button > 1 || Page.open) return; e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  try { view.setPointerCapture(e.pointerId); } catch {}
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); gesture.live = true; cam.vx = cam.vy = cam.vl = 0; cam.tx = cam.x; cam.ty = cam.y; cam.tl = cam.l;
  if (pts.size === 2) { if (held) drop(); if (press) { clearTimeout(press.timer); press = null; } startPinch(); return; }
  if (pts.size > 2) return;
  const [wx, wy] = toWorld(e.clientX, e.clientY); if (e.pointerType === 'pen' && !hit(e.clientX, e.clientY).f) { pts.delete(e.pointerId); gesture.live = false; return; }   // the Pencil works on pages and on the bars, never on the bare table
  press = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, wx, wy, cx: cam.x, cy: cam.y, hit: hit(e.clientX, e.clientY), type: e.pointerType, mode: 'wait', log: [] };
  const p = press; if (writes(p)) { p.mode = 'write'; const q = PAGES[p.hit.f.pid], old = q.ink.slice(); p.stroke = { tool: 'brush', c: 0, p: [onLeaf(p.hit.f, e)] }; q.ink.push(p.stroke); undone.push(() => { q.ink.splice(0, 1e9, ...old); }); return wake(); }
  if (p.type === 'pen') return; p.timer = setTimeout(() => { if (press === p && p.mode === 'wait') lift(p); }, p.hit.f ? 260 : 480);
});
view.addEventListener('pointermove', e => {
  const q = pts.get(e.pointerId);
  if (!q) { if (e.pointerType === 'mouse') { const h = hit(e.clientX, e.clientY), n = h.s && !h.s.open ? h.s : null; view.classList.toggle('press', Boolean(h.f || h.s)); if (n !== hover) { hover = n; wake(); } } return; }
  q.x = e.clientX; q.y = e.clientY;
  if (gesture.two && pts.size >= 2) { const [a, b] = [...pts.values()], t = gesture.two, l = clamp(t.l + Math.log((Math.hypot(a.x - b.x, a.y - b.y) || 1) / t.d), ...limits()), s = Math.exp(l), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; place(t.w[0] - (mx - VW / 2) / s, t.w[1] - (my - (VH + TOP - LOW) / 2) / s, l); return wake(); }
  const p = press; if (!p || p.id !== e.pointerId) return; p.x = e.clientX; p.y = e.clientY;
  if (p.mode === 'write') { for (const c of e.getCoalescedEvents?.() || [e]) p.stroke.p.push(onLeaf(p.hit.f, c)); return wake(); }
  if (p.type === 'pen') return;
  if (p.mode === 'wait' && Math.hypot(p.x - p.x0, p.y - p.y0) > (p.type === 'touch' ? 9 : 5)) { clearTimeout(p.timer); if (!(p.type !== 'touch' && p.hit.f && lift(p))) { p.mode = 'pan'; view.className = 'held'; } }
  if (p.mode === 'carry' && held) { held.px = p.x; held.py = p.y; wake(); }
  if (p.mode === 'pan') { const s = scale(); place(p.cx - (p.x - p.x0) / s, p.cy - (p.y - p.y0) / s, cam.l); p.log.push([e.timeStamp, p.x, p.y]); if (p.log.length > 8) p.log.shift(); wake(); }
});
// in one canvas the Pencil writes on a page at once, fingers move the pages
const writes = p => p.hit.f && focus === p.hit.s.id && LEAF_W * p.hit.f.z * scale() > 130 && p.type === 'pen';
const onLeaf = (f, e) => { const r = leafRect(f), k = r.w / 600; return [(e.clientX - r.x) / k, (e.clientY - r.y) / k, e.pressure || .5]; };
function up(e) {
  if (!pts.delete(e.pointerId)) return; const p = press && press.id === e.pointerId ? press : null;
  if (gesture.two) { if (pts.size < 2) { gesture.two = null; if (pts.size === 1) { const [id, q] = [...pts][0]; press = { id, x: q.x, y: q.y, x0: q.x, y0: q.y, cx: cam.x, cy: cam.y, hit: {}, type: 'touch', mode: 'pan', log: [] }; } zoomedIn(); } }
  if (!pts.size) gesture.live = false;
  if (p) {
    clearTimeout(p.timer); press = null;
    if (p.mode === 'write') tableTools();
    else if (p.mode === 'carry') drop();
    else if (p.mode === 'pan') { const l = p.log.filter(q => e.timeStamp - q[0] < 90), a = l[0], b = l[l.length - 1], s = scale(); if (a && b[0] - a[0] > 8) { const ed = plan.edge, f = 190 / (b[0] - a[0]) / s; cam.tx = clamp(cam.x - (b[1] - a[1]) * f, -ed.a, ed.a); cam.ty = clamp(cam.y - (b[2] - a[2]) * f, ed.base - ed.b, ed.base); } where(); }
    else if (p.mode === 'wait' && e.type === 'pointerup') tap(p.hit, p);
    view.className = '';
  }
  wake();
}
view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
function tap(h, p) { press1(h, p); Path.note(); }
function press1({ s, f, head }, p) { if (!s) return bar(); if (choosing && f && s.id === focus) { choosing.has(f.pid) ? choosing.delete(f.pid) : choosing.add(f.pid); return wake(); } if (editing && s.open && s.id === focus) { if (f) return smallEdit(f, p.x, p.y); if (head && s.id !== 'now') return rename(s); } if (!s.open) return toggle(s.id, true); if (f && LEAF_W * f.z * scale() > 44) return Page.show(f.pid, s.id); if (focus !== s.id) look(s.id); else if (f) Page.show(f.pid, s.id); }
function zoomedIn() {                               // a page pulled large with two fingers opens
  const h = hit(VW / 2, (VH + TOP - LOW) / 2); if (h.f && LEAF_W * h.f.z * scale() > Math.min(VW * .8, 560)) Page.show(h.f.pid, h.s.id, true); else where();
}
let wheel = { t: 0 }, wheelEnd;
function wheelKind(e) { if (e.timeStamp - wheel.t > 220) wheel.zoom = e.ctrlKey || e.metaKey || (!e.deltaX && (e.deltaMode || Math.abs(e.deltaY) >= 50)); wheel.t = e.timeStamp; return wheel.zoom || e.ctrlKey; }
view.addEventListener('wheel', e => {
  if (Page.open) return; const k = e.deltaMode ? 33 : 1;
  if (wheelKind(e)) { const [wx, wy] = [(e.clientX - VW / 2), (e.clientY - (VH + TOP - LOW) / 2)], s0 = Math.exp(cam.tl), l = clamp(cam.tl - e.deltaY * k * (e.ctrlKey && Math.abs(e.deltaY) < 50 ? .01 : .0022), ...limits()), s1 = Math.exp(l), ed = plan.edge; cam.tx = clamp(cam.tx + wx / s0 - wx / s1, -ed.a, ed.a); cam.ty = clamp(cam.ty + wy / s0 - wy / s1, ed.base - ed.b, ed.base); cam.tl = l; }
  else place(cam.x + e.deltaX * k / scale(), cam.y + e.deltaY * k / scale(), cam.l);
  wake(); clearTimeout(wheelEnd); wheelEnd = setTimeout(zoomedIn, 260);
}, { passive: false });

// the frame is locked: the browser itself never zooms or scrolls here
addEventListener('wheel', e => e.preventDefault(), { passive: false });
for (const t of ['gesturestart', 'gesturechange', 'contextmenu', 'dragstart']) addEventListener(t, e => e.preventDefault(), { passive: false });
addEventListener('scroll', () => scrollTo(0, 0));
