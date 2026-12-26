// The Table: what the hand does. One rule: outside a page fingers move things, inside a page the Apple Pencil writes.
// A press counts when the finger is lifted, a small slip of the finger (18 px, more when it is quick) is forgiven.

const SLIP = 18;
let held = null, stroke = null, penAt = 0;

function speedOf(tr) { const b = tr[tr.length - 1]; let a = b; for (const q of tr) if (b.t - q.t <= 90) { a = q; break; } const d = (b.t - a.t) / 1000; return d < .008 || performance.now() - b.t > 70 ? { x: 0, y: 0 } : { x: (b.x - a.x) / d, y: (b.y - a.y) / d }; }
const homeBox = s => { const p = V.back(standAt(s)), t = stand[s]; return p && { x: p.x, y: p.y - t.h * V.L.q / 2, w: t.w * V.L.q / 2, h: t.h * V.L.q / 2 }; };
const overHome = (s, p) => { const b = homeBox(s); return Math.abs(p.x - b.x) < b.w * .8 && Math.abs(p.y - b.y) < b.h * .85; };
const overCord = p => { const [x, y, s] = V.L.cord, w = art.cord[2] * s; return p.x > x + 130 && p.x < x + w + 60 && p.y > y - 40; };

// which small scroll is under the finger: they are long and lie at an angle, so the picture's corners do not count
function pick(e) {
  const p = { x: e.clientX, y: e.clientY }; let best = null;
  for (const el of document.elementsFromPoint(p.x, p.y)) {
    if (el.matches('.pg, .pg *')) break; if (!el.matches('.sm')) continue;
    const t = small[el.dataset.id], q = t.now(), a = (q.r || 0) + LEAN[t.j], x = p.x - q.x, y = p.y - q.y, k = q.s * V.k * V.L.top;
    const off = Math.abs(x * Math.cos(a) + y * Math.sin(a)) / Math.max(24, 105 * k), far = Math.abs(y * Math.cos(a) - x * Math.sin(a)) / (290 * k + 8);
    if (off < 1.15 && far < 1 && (!best || off < best.off - .25)) best = { el, off };
  }
  return best && best.el;
}
// the pictures of two tall scrolls can overlap at the edges: the nearest one is meant
function tallest(e) {
  let best = null; const top = e.target.closest('.st, .pg'); if (!top || top.matches('.pg')) return null;
  for (const s in stand) { const r = stand[s].el.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue; const d = Math.abs(e.clientX - (r.left + r.right) / 2); if (!best || d < best.d) best = { el: stand[s].el, d }; }
  return best && best.el;
}
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || $id('slip').open) return;
  if (e.pointerType !== 'pen' && performance.now() - penAt < 500) return;              // the palm, while the pencil writes
  closeMenu();
  const on = s => e.target.closest(s), sheet = on('.pg');
  if (sheet && !on('.signs') && (e.pointerType === 'pen' || fingerInk) && on('.sheet')) return startStroke(e, sheets[sheet.dataset.id]);
  if (held || on('.signs') || on('[contenteditable]')) return;
  const el = pick(e) || tallest(e) || on('.pg, #tassel'); if (!el) { if (document.activeElement) document.activeElement.blur(); return; }
  held = { el, t0: performance.now(), id: el.dataset.id, s: el.dataset.s, pid: e.pointerId, x: e.clientX, y: e.clientY, tr: [{ x: e.clientX, y: e.clientY, t: performance.now() }], target: e.target, moved: false };
  held.kind = el.id === 'tassel' ? 'tassel' : sheet ? 'page' : held.s ? 'stand' : 'small'; el.classList.add('press');
  try { stage.setPointerCapture(e.pointerId); } catch { }
});
stage.addEventListener('pointermove', e => {
  if (stroke && e.pointerId === stroke.pid) return moveStroke(e);
  const h = held; if (!h || e.pointerId !== h.pid) return;
  const dx = e.clientX - h.x, dy = e.clientY - h.y; h.tr.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (h.tr.length > 40) h.tr.shift();
  if (!h.moved) { if (Math.hypot(dx, dy) < SLIP) return; h.moved = true; h.el.classList.remove('press'); startDrag(h, dx, dy); }
  drag(h, e.clientX - h.x0, e.clientY - h.y0);
});
const lift = e => {
  if (stroke && e.pointerId === stroke.pid) return endStroke(e);
  const h = held; if (!h || e.pointerId !== h.pid) return; held = null; h.el.classList.remove('press'); stage.classList.remove('carry');
  if (e.type === 'pointercancel') { if (h.moved) { $id('glow').classList.remove('near'); draw(); } return; }
  const quickSlip = h.moved && h.kind !== 'tassel' && performance.now() - h.t0 < 260 && Math.hypot(e.clientX - h.x, e.clientY - h.y) < 30 && Math.hypot(...Object.values(speedOf(h.tr))) < 260;
  if (quickSlip && !h.tied) { for (const s in stand) stand[s].el.classList.remove('near'); $id('glow').classList.remove('near'); $id('cord').classList.remove('near'); if (small[h.id]) small[h.id].el.classList.remove('up'); if (sheets[h.id]) sheets[h.id].el.classList.remove('up'); draw(); return press(h, e); }
  h.moved ? drop(h) : press(h, e);
};
stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
// the signs, the menu and the search lines forgive a slipping finger too: the browser alone drops such a press
let sign0 = null;
addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('.sign, .signs button, #menu button, #slip button'); sign0 = b && e.isPrimary ? { b, x: e.clientX, y: e.clientY } : null; }, true);
addEventListener('click', () => { sign0 = null; }, true);
addEventListener('pointerup', e => { const q = sign0; if (!q || q.b.disabled || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 30) return; setTimeout(() => { if (sign0 === q) { sign0 = null; q.b.click(); } }, 60); }, true);
// keyboard and screen readers: a real click without a pointer
stage.addEventListener('click', e => { if (e.detail) return; const el = e.target.closest('.st, .sm, #tassel'); if (el) press({ kind: el.id ? 'tassel' : el.dataset.s ? 'stand' : 'small', s: el.dataset.s, id: el.dataset.id, target: el }, e); });

// ---------- a press ----------
function press(h, e) {
  if (h.kind === 'tassel') return tie();
  if (h.kind === 'stand') return spread(h.s);
  if (h.kind === 'small') { const b = S.tied.find(b => b.ids.includes(h.id)); if (b) return change({ tied: S.tied.filter(q => q !== b) }); if (S.cord.includes(h.id)) return change({ cord: S.cord.filter(i => i !== h.id) }); return open(h.id); }
  const sh = sheets[h.id]; if (!sh) return;
  if (V.L.stack && V.vw < 600 && S.open.length > 1 && S.top !== undefined && +sh.el.style.zIndex === 700 && !S.full) return change({ top: h.id });
  if (h.target.closest('h2')) write(sh, 'title', e); else if (h.target.closest('.words, .sheet')) write(sh, 'text', e);
}
// a subject's cloth: unroll it, or roll it up again. Open pages roll up and stay near as loose scrolls.
function spread(s) {
  if (S.cloth === s) return change({ cloth: null });
  const loose = { ...S.loose }; S.open.forEach((id, i) => { if (!loose[id]) loose[id] = { u: i ? .3 : -.3, v: .4 }; });
  change({ cloth: s, open: [], full: false, loose });
}
function open(id, side) {
  const from = S.cloth ? [] : S.open; let list;
  if (!from.length) list = [id];
  else { const x = shown[id] ? shown[id].x : V.L.mid + 1; if (side == null) side = x < V.L.mid ? 0 : 1; const keep = from.length > 1 ? from[1 - side] : from[0]; list = side ? [keep, id] : [id, keep]; }
  change({ open: list, cloth: null, full: false, top: id });
}
const putAway = id => change({ open: S.open.filter(i => i !== id), full: false });
function tie() {
  if (S.cord.length < 2) return;
  const loose = { ...S.loose }; S.cord.forEach((id, i) => { if (!loose[id]) loose[id] = { u: -.6 + .3 * i, v: .5 }; });
  const spots = V.L.name === 'wide' ? [{ u: 0, v: .72 }, { u: -.72, v: .5 }, { u: .72, v: .5 }] : [{ u: 0, v: .62 }, { u: 0, v: .2 }], side = [{ u: .84, v: .8 }, { u: -.84, v: .8 }, { u: .84, v: .3 }, { u: -.84, v: .3 }],
    others = Object.values(shown).filter(p => p.at !== 'cord').map(p => toUV(V.L, p)), room = q => Math.min(2, ...others.map(o => Math.hypot((o.u - q.u) * 1.5, o.v - q.v))),
    at = (S.open.length || S.cloth ? side : spots.concat(side)).reduce((a, q) => room(q) > room(a) + .1 ? q : a);      // the freest place
  change({ tied: [...S.tied, { id: 't' + Date.now(), ids: S.cord, at }], cord: [], loose });
}

// ---------- carrying ----------
function startDrag(h, dx, dy) {
  h.x0 = h.x + dx * .5; h.y0 = h.y + dy * .5; h.slip = { x: dx * .5, y: dy * .5 };                            // no jump when the forgiving distance ends
  stage.classList.add('carry');
  if (h.kind === 'stand') { h.row = row; if (V.L.name === 'wide' || V.vw / V.k > 1400) h.kind = 'none'; return; }
  if (h.kind === 'tassel') return;
  if (h.kind === 'small') {
    const b = S.tied.find(b => b.ids.includes(h.id)); h.all = b ? b.ids : [h.id]; h.tied = b; h.from = {};
    for (const id of h.all) { const t = small[id]; t.stop(); h.from[id] = t.p; t.el.style.zIndex = +t.el.style.zIndex + 1500; t.el.classList.add('up'); }
    if (b && ties[b.id]) { const t = ties[b.id]; t.stop(); h.tieFrom = t.p; t.el.style.zIndex = +t.el.style.zIndex + 1500; }
  } else { const sh = sheets[h.id]; if (sh.el.classList.contains('big')) { h.kind = 'none'; return; } sh.stop(); h.from = sh.p; sh.el.style.zIndex = 1800; sh.el.classList.add('up'); }
}
function drag(h, dx, dy) {
  if (h.kind === 'none') return;
  if (h.kind === 'stand') { const n = SUBJECTS.length - 1; row = h.row - dx / (V.L.gap * V.k); row = row < 1 ? 1 + soften(row - 1, 2) : row > n - 1 ? n - 1 + soften(row - n + 1, 2) : row; layStand({ quick: true }); return; }
  if (h.kind === 'tassel') { h.pull = Math.max(0, Math.min(1, Math.hypot(dx, dy) / 46)); $id('tassel').style.transform = `translate(${soften(dx, 90)}px,${soften(dy, 60)}px)`; return; }
  let mid;
  if (h.kind === 'page') { const f = h.from; sheets[h.id].put({ ...f, x: f.x + dx, y: f.y + dy }); mid = V.back({ x: f.x + dx, y: f.y + dy + f.s * f.c[1] / 2 }); }
  else {
    for (const id of h.all) { const f = h.from[id], y = V.back({ x: 0, y: f.y + dy }).y, s = h.tied ? f.s : Math.max(f.s * .9, Math.min(f.s * 1.25, V.L.size(Math.min(y, V.L.front)) / V.L.top * 1.06)); small[id].put({ ...f, x: f.x + dx, y: f.y + dy, s }); }
    if (h.tieFrom) ties[h.tied.id].put({ ...h.tieFrom, x: h.tieFrom.x + dx, y: h.tieFrom.y + dy });
    const f = h.from[h.id]; mid = V.back({ x: f.x + dx, y: f.y + dy });
  }
  h.mid = mid; const own = !h.tied && overHome(subject(h.id), mid), cord = !h.tied && !own && overCord(mid);
  $id('glow').classList.toggle('near', !h.tied && !own && !cord && inLight(V.L, mid)); $id('cord').classList.toggle('near', cord);
  stand[subject(h.id)].el.classList.toggle('near', own);
}
function drop(h) {
  $id('glow').classList.remove('near'); $id('cord').classList.remove('near'); for (const s in stand) stand[s].el.classList.remove('near');
  if (h.kind === 'none') return;
  const v = still.matches ? { x: 0, y: 0 } : speedOf(h.tr);
  if (h.kind === 'stand') { const n = SUBJECTS.length - 1; row = Math.max(1, Math.min(n - 1, Math.round((row - v.x * .16 / (V.L.gap * V.k)) * 2) / 2)); layStand({ response: .9, v: { x: v.x, y: 0 } }); return; }
  if (h.kind === 'tassel') { const t = $id('tassel'), go = h.pull > .5; const was = t.style.transform; t.style.transform = ''; if (!still.matches) t.animate([{ transform: was }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.1,.2,1)' }); if (go) tie(); return; }
  if (h.kind === 'small') for (const id of h.all) small[id].el.classList.remove('up'); else sheets[h.id].el.classList.remove('up');
  const at = V.P(h.mid.x, h.mid.y), id = h.id, s = subject(id), slow = Math.hypot(v.x, v.y) < 700;
  if (h.tied) { const r = letGoT(V, at, v); return change({ tied: S.tied.map(b => b === h.tied ? { ...b, at: r.uv } : b) }); }
  const clean = { open: S.open.filter(i => i !== id), cord: S.cord.filter(i => i !== id), full: false };
  if (overHome(s, h.mid) && slow) return change({ ...clean, loose: without(S.loose, id) });
  if (overCord(h.mid) && slow) { if (clean.cord.length >= 5) return draw(); const x = clean.cord.findIndex((_, i) => V.L.slot(i).x > h.mid.x), c = [...clean.cord]; c.splice(x < 0 ? c.length : x, 0, id); return change({ ...clean, cord: c, loose: S.loose[id] ? S.loose : S.loose }); }
  const r = letGoT(V, at, v), push = { id, v: r.v, damping: r.damping, response: r.response };
  if (r.lit && !S.cloth) {                                                             // it comes to rest in the light: it opens
    const others = clean.open; let list = [id]; if (others.length) { const left = r.sheet.x < V.L.mid; const keep = others.length > 1 ? others[left ? 1 : 0] : others[0]; list = left ? [id, keep] : [keep, id]; }
    return change({ ...clean, open: list, top: id }, h.kind === 'page' ? { push } : {});
  }
  if (S.cloth === s && h.kind === 'small' && inQuad(V.L.clothQuad, r.sheet, -20)) return change({ ...clean, loose: without(S.loose, id) });
  change({ ...clean, loose: { ...without(S.loose, id), [id]: r.uv } }, { push });
}

// ---------- writing with the pencil ----------
function startStroke(e, sh) {
  if (held || !sh) return; e.preventDefault(); if (document.activeElement) document.activeElement.blur();
  penAt = performance.now(); stroke = { pid: e.pointerId, sh, s: [] }; try { stage.setPointerCapture(e.pointerId); } catch { } addPoint(e);
}
function addPoint(e) {
  const { sh, s } = stroke, [x, y] = sh.spot(e), last = s[s.length - 1]; if (last && Math.hypot(x - last[0], y - last[1]) < .0012) return;
  const p = e.pointerType === 'mouse' || !e.pressure ? .45 : e.pressure, want = (.0022 + .0062 * p ** 1.4) * (WIDE.page.W / sh.W) ** .5, w = last ? last[2] + (want - last[2]) * .35 : want * .6;   // a brush: thin where it touches down
  s.push([+x.toFixed(4), +y.toFixed(4), +w.toFixed(5)]); if (s.length > 1) sh.line(s, s.length - 1);
}
function moveStroke(e) { penAt = performance.now(); for (const q of e.getCoalescedEvents ? (e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) : [e]) addPoint(q); }
function endStroke(e) {
  const { sh, s } = stroke; stroke = null; penAt = performance.now();
  if (e.type === 'pointercancel' || !s.length) { sh.redraw(); return; }
  if (s.length === 1) s.push([s[0][0] + .0006, s[0][1] + .0006, s[0][2] * 1.5]); s.done = true;
  const g = page(sh.id); change({ pages: { ...S.pages, [sh.id]: { ...g, ink: [...g.ink, s] } } });
}
// keeps iPad from turning the pencil's strokes into typed words, and the page from scrolling
stage.addEventListener('touchmove', e => { if (e.cancelable && !e.target.closest('[contenteditable]')) e.preventDefault(); }, { passive: false });
stage.addEventListener('dragstart', e => e.preventDefault()); stage.addEventListener('contextmenu', e => e.preventDefault());

// ---------- typed words ----------
let writeAt = 0;
document.addEventListener('mousedown', e => { if (performance.now() - writeAt < 600 && !e.target.closest('[contenteditable]')) e.preventDefault(); });      // a touch also sends a late mouse press, which would end the writing
function write(sh, what, e) {
  writeAt = performance.now();
  const el = what === 'title' ? sh.title : sh.words; if (el.isContentEditable) return;
  if (V.vw < 600 && !S.full) { change({ full: true, open: [sh.id, ...S.open.filter(i => i !== sh.id)], top: sh.id }); e = null; }      // on a phone the keyboard needs the lower half
  el.contentEditable = 'plaintext-only'; if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true'; el.focus({ preventScroll: true });
  const sel = getSelection(), r = e && e.clientX && document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null;
  if (r && el.contains(r.startContainer) && el.textContent) { sel.removeAllRanges(); sel.addRange(r); } else { sel.selectAllChildren(el); if (el.textContent) sel.collapseToEnd(); }
  const key = k => { if (k.key === 'Escape' || (k.key === 'Enter' && what === 'title')) { k.preventDefault(); k.stopPropagation(); el.blur(); if (what === 'title' && k.key === 'Enter' && !page(sh.id).text) write(sh, 'text'); } };
  el.addEventListener('keydown', key);
  el.addEventListener('blur', () => {
    el.removeEventListener('keydown', key); el.removeAttribute('contenteditable'); const g = page(sh.id); if (!g) return;
    const text = (what === 'title' ? el.textContent : el.innerText).replace(/\u00a0/g, ' ').trim(); if (text === g[what]) { el.textContent = g[what]; return; }
    const more = { [what]: text }; if (what === 'title') more.name = shortName(text); el.textContent = text; change({ pages: { ...S.pages, [sh.id]: { ...g, ...more } } });
  }, { once: true });
}
// the band has room for one word
const shortName = t => { const w = t.split(/\s+/).filter(q => q.length > 3 && !/^(the|and|with|from|that|this|about|what|where|when)$/i.test(q))[0] || t.split(/\s+/)[0] || 'New'; return w.length > 9 ? w.slice(0, 8) + '…' : w; };
