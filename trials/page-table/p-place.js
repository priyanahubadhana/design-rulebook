// Where everything lies and how large it is. Two views of a scroll: on the table (its own size, beside the others) and in front
// (it takes the whole window, so that nine or ten pages can be read at once). Only numbers, no drawing.
const SHUT_W = 230, SHUT_H = 92, GAP = 44, HEAD = 55, GY = 21, rodOf = S => Math.min(12, 5 + 5 / S);
const gap = u => clamp(u * .12, 7, 22);              // between two pages in a row
const BASE = { middle: [588, 530], other: [402, 384] };
const TILT = { left: -.21, right: .21, lowleft: -.12, lowright: .12, top: 0, middle: 0 }, tilt = s => TILT[s.place] ?? (s.x < 0 ? -.1 : .1);
const letters = S => clamp(16 * S, 13, 19);         // letters keep a readable size on the screen, near and far
const app = $('#app'), X = e => e.clientX - LEFT;                    // the stage lies right of the icons: everything on it is counted from its own left edge
let VW = 1, VH = 1, FULL = 1, LEFT = 0, TOP = 56, broad = 1, plan = null, focus = null;
const cam = { x: 0, y: 0, l: 0, vx: 0, vy: 0, vl: 0, tx: 0, ty: 0, tl: 0 }, rim = { a: 0, b: 0, base: 0 };
const fresh = s => ({ ...s, o: s.open ? 1 : 0, x: 0, y: 0, w: SHUT_W, h: SHUT_H / 2, kw: 1, kh: 1, pz: 1, whole: false, sizes: {}, list: s.list || LISTS[s.id] });
const subjects = SUBJECTS.map((s, i) => fresh({ ...s, i }));
const by = id => subjects.find(s => s.id === id), tabs = subjects.filter(s => s.open).map(s => s.id), leaves = new Map();
const scale = () => Math.exp(cam.l), toScreen = (x, y) => [(x - cam.x) * scale() + VW / 2, (y - cam.y) * scale() + (VH + TOP) / 2], toWorld = (x, y) => [(x - VW / 2) / scale() + cam.x, (y - (VH + TOP) / 2) / scale() + cam.y];

// How the pages of one scroll lie: always in rows. S is how large the table is seen, `big` the view in front.
// A page has a size of its own (c columns, r half rows) or is as long as its text (whole). If they need more, the scroll gets longer.
function layout(s, list, S, big) {
  const [bw, bh] = BASE[s.place === 'middle' ? 'middle' : 'other'], W = big ? VW - 38 : bw * broad * s.kw, H0 = big ? VH - TOP - 34 : bh * s.kh, n = Math.max(1, list.length), fs = letters(S), room = H0 - HEAD - 10;
  let best = null;
  for (let k = 1; k <= Math.min(n, 16); k++) {
    const u = Math.min((W - 14) / k, 640 / S); if (k > 1 && big && u < 162) break;
    const rows = Math.ceil(n / k); let v = Math.min(room / rows, u * 1.3); if (big) v = Math.max(v, VW < 500 ? 140 : 158);
    let read = 0; const seen = (u - gap(u)) * S >= 96 && (v - GY - rodOf(S)) * S >= 42; if (seen) for (const id of list) read += Math.min(1, (v - GY - rodOf(S)) * S / need(PAGES[id], (u - gap(u)) * S, fs)); read = list.length ? read / n : 1;
    const score = read - Math.abs(Math.log(u / v / 1.35)) * .16 - Math.max(0, rows * v / room - 1) * .22 - (rows * k - n) / n * .2 - Math.max(0, 1 - rows * v / room) * .25; if (!best || score > best.score) best = { score, k, u, v, seen };
  }
  let { k, u, v } = best; if (s.pz !== 1) { const z = clamp(Math.round(k / s.pz), 1, big ? Math.max(1, Math.floor((W - 14) / 120)) : 16); v *= s.pz; k = z; u = Math.min((W - 14) / k, 640 / S); }
  const half = v / 2, full = [], free = (r, c, a, b) => { for (let i = r; i < r + b; i++) for (let j = c; j < c + a; j++) if (full[i]?.[j]) return false; return true; }; let used = 0;
  const spots = list.map(id => {
    const z = s.sizes[id] || {}, a = clamp(z.c || 1, 1, k), long = best.seen && (z.whole || (s.whole && !z.r)), b = long ? Math.max(2, Math.ceil((need(PAGES[id], (u * a - gap(u)) * S, fs) / S + GY + rodOf(S)) / half)) : z.r || 2;
    let r = 0, c = 0; for (;; c++) { if (c > k - a) { c = 0; r++; } if (free(r, c, a, b)) break; }
    for (let i = r; i < r + b; i++) { full[i] ??= []; for (let j = c; j < c + a; j++) full[i][j] = 1; } used = Math.max(used, r + b);
    return { c, r, a, b };
  });
  const H = Math.max(H0, HEAD + used * half + 10);
  return { W, H, H0, k, u, half, spots: spots.map(q => ({ x: (q.c + q.a / 2 - k / 2) * u, y: -H / 2 + HEAD + (q.r + q.b / 2) * half, w: q.a * u - gap(u), h: q.b * half - GY })) };
}
// The places. Neighbours keep their side; when a scroll is made larger they only move out as far as it needs.
function places(wide, S) {
  const L = new Map(subjects.map(s => [s, layout(s, s.list, S)])), at = {}, spot = {}; for (const s of subjects) at[s.place] = { w: L.get(s).W, h: L.get(s).H };
  const m = at.middle, w = p => at[p]?.w || BASE.other[0] * broad, h = p => at[p]?.h || BASE.other[1], more = subjects.filter(s => s.place.startsWith('more')).map(s => +s.place.slice(4));
  if (wide) {
    const mh = Math.max(m.w, w('top')) / 2; spot.middle = [0, 0]; spot.top = [0, -(m.h + h('top')) / 2 - GAP];
    const out = {}; for (const [d, up, low] of [[-1, 'left', 'lowleft'], [1, 'right', 'lowright']]) { const c = Math.max(w(up), w(low)); spot[up] = [d * (mh + GAP + c / 2), -159 - h(up) / 2]; spot[low] = [d * (mh + GAP + c / 2), -119 + h(low) / 2]; out[d] = mh + GAP + c; }
    for (let j = 0; j <= Math.max(-1, ...more); j += 4) for (const d of [-1, 1]) { const o = j + (d > 0 ? 1 : 0), a = 'more' + o, b = 'more' + (o + 2), c = Math.max(w(a), w(b)); spot[a] = [d * (out[d] + GAP + c / 2), -119 + h(a) / 2]; spot[b] = [d * (out[d] + GAP + c / 2), -159 - h(b) / 2]; out[d] += GAP + c; }
  } else {
    const row = Math.max(h('left'), h('right')); spot.middle = [0, 0]; for (const [d, a, b] of [[-1, 'left', 'lowleft'], [1, 'right', 'lowright']]) { spot[a] = [d * (w(a) + GAP) / 2, -(m.h + h(a)) / 2 - GAP]; spot[b] = [d * (w(b) + GAP) / 2, (m.h + h(b)) / 2 + GAP]; }
    spot.top = [0, -m.h / 2 - GAP * 2 - row - h('top') / 2]; let y = m.h / 2 + GAP * 2 + Math.max(h('lowleft'), h('lowright')); for (let j = 0; j <= Math.max(-1, ...more); j += 2) { for (const d of [0, 1]) { const a = 'more' + (j + d); spot[a] = [(d ? 1 : -1) * (w(a) + GAP) / 2, y + h(a) / 2]; } y += GAP + Math.max(h('more' + j), h('more' + (j + 1))); }
  }
  // the edge of the table: a round top that holds every place, open or not
  const R = subjects.map(s => { const { W, H } = L.get(s), [x, y] = spot[s.place]; return [Math.abs(x) + W / 2, y - H / 2, y + H / 2]; }), base = Math.max(...R.map(r => r[2])) + 50, b = base - Math.min(...R.map(r => r[1])) + 62;
  const e = { base, b, a: Math.max(...R.map(([x, t]) => (x + 16) / (1 - ((base - t) / b) ** 4) ** .25)) };
  return { wide, L, spot, edge: e, S: Math.min((VW - 16) / (e.a * 2), (VH - TOP - 14) / (e.b + 34)) };
}
let usual = .7, lying = null;                                   // broad or upright: the window decides it, never what lies on the table
function planned() { const fit = w => { let p = places(w, .7); for (let i = 0; i < 2; i++) p = places(w, Math.max(p.S, usual)); return p; }; if (lying !== null) return fit(lying); const a = fit(true), b = fit(false); lying = a.S >= b.S * .9; return lying ? a : b; }
const home = () => { const e = plan.edge; return { x: 0, y: e.base + 17 - e.b / 2, l: Math.log(plan.S) }; };
const front = () => ({ x: Front.at[0], y: Front.at[1], l: 0 });       // the upper end of the scroll stands under the bars

// Bring everything to its place. T: how long it takes, 0 is at once. What a hand holds is left alone.
function settle(o, to, T) { const same = o.to && Object.keys(to).every(k => Math.abs(o.to[k] - to[k]) < .01 && (Move.on(o) || Math.abs(o[k] - to[k]) < .01)); if (same) return; o.to = to; T ? Move.play(o, to, T) : (Move.stop(o), Object.assign(o, to)); }
function arrange(T = 0, going) {
  plan = planned(); const S0 = going ? (focus ? 1 : plan.S) : Math.exp(cam.tl);
  for (const s of subjects) {
    const big = focus === s.id; if (big && (going || !Front.at)) Front.at = plan.spot[s.place]; const [x, y0] = big ? Front.at : plan.spot[s.place];      // while it is in front it stays there, whatever the table does behind it
    s.L = big ? layout(s, s.list, 1, true) : plan.L.get(s);
    const y = big ? y0 + (s.L.H - s.L.H0) / 2 : y0; if (!(held && held.subject === s)) settle(s, s.open ? { x, y, w: s.L.W, h: s.L.H } : { x, y, w: SHUT_W, h: SHUT_H / 2 }, T);
    if (s.open) s.full = { w: s.L.W, h: s.L.H }; if (!s.open && T) continue;                       // a closing scroll takes its pages along as they lie
    const seen = new Set(s.list); for (const [k, f] of leaves) if (f.s === s && !seen.has(f.pid)) leaves.delete(k);
    s.list.forEach((pid, i) => {
      const key = s.id + ':' + pid, q = s.L.spots[i]; let f = leaves.get(key);
      if (!f) { leaves.set(key, f = { key, pid, s, ...q, to: q, a: 1, rise: 0, lift: 0, vlift: 0, seed: [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) }); if (T) { f.a = 0; Move.play(f, { a: 1 }, LETTERS); } }
      else if (!(held && held.leaf === f)) settle(f, q, T);
      if (!focus || big || !f.face) face(f, q.w, q.h, S0, T);      // the others step back with the words they have
    });
  }
  settle(rim, { a: plan.edge.a, b: plan.edge.b, base: plan.edge.base }, T); wake();
}
const sync = () => arrange(BACK);
// on a wide window the scrolls lie broader, as long as the table does not get smaller by it
function widen() { broad = 1; const s = planned(); for (let b = 1.05; b < 1.62; b += .05) { broad = b; if (planned().S < s.S * .985) { broad = b - .05; break; } } }
function measure() {
  VW = app.clientWidth; VH = app.clientHeight; FULL = innerHeight; LEFT = app.offsetLeft; TOP = $('header').offsetHeight; const d = Math.min(devicePixelRatio || 1, 3); view.width = VW * d; view.height = VH * d; view.d = d; const keep = subjects.map(s => [s, s.kw, s.kh, s.pz, s.whole, s.sizes]); for (const s of subjects) Object.assign(s, { kw: 1, kh: 1, pz: 1, whole: false, sizes: {} }); lying = null; usual = .1; widen(); usual = planned().S; for (const [s, kw, kh, pz, whole, sizes] of keep) Object.assign(s, { kw, kh, pz, whole, sizes });
  look(focus, true);
}
function look(id, now) {                            // the eye goes to one scroll, which then fills the window, or back to the whole table
  const s = id && by(id); focus = s ? id : null;
  arrange(now ? 0 : s ? UP : BACK, true); if (s) Front.s = s; now ? (Move.stop(Front), Front.t = s ? 1 : 0, Front.s = s || null) : Move.play(Front, { t: s ? 1 : 0 }, s ? UP : BACK, { done: () => { if (!focus) Front.s = null; } }); const to = s ? front(s) : home(); Object.assign(cam, { tx: to.x, ty: to.y, tl: to.l, vx: 0, vy: 0, vl: 0 }); now ? (Move.stop(cam), Object.assign(cam, to)) : Move.play(cam, to, s ? UP : BACK, { press: true }); bar(); wake();
}
const atHome = () => { const h = home(); return !focus && Math.abs(cam.tl - h.l) < .05 && Math.hypot(cam.tx - h.x, cam.ty - h.y) * plan.S < 24; };
function within(x, y, l) {                          // how far the eye may go: one scroll ends at its ends, the table at its edge
  const s = focus && by(focus), S = Math.exp(l), e = plan.edge; if (!s) return [clamp(x, -e.a, e.a), clamp(y, e.base - e.b, e.base + 40)];
  const side = (v, m, size, see) => size + 34 / S <= see ? m : clamp(v, m - size / 2 - 17 / S + see / 2, m + size / 2 + 17 / S - see / 2); return [side(x, s.to.x, s.L.W, VW / S), side(y, s.to.y, s.L.H, (VH - TOP) / S)];
}
function place(x, y, l) { Move.stop(cam); cam.l = cam.tl = clamp(l, ...limits()); [cam.x, cam.y] = within(x, y, cam.l); cam.tx = cam.x; cam.ty = cam.y; cam.vx = cam.vy = cam.vl = 0; }
function limits() { const h = plan.S; return [Math.log(h) - .7, Math.max(Math.log(h) + 1, Math.log(7))]; }

function toggle(id, open = !by(id).open, stay) {
  const s = by(id); if (s.open === open || (id === 'now' && !open)) return open && !stay ? look(id) : undefined; closePanels();
  s.open = open; const i = tabs.indexOf(id); if (open && i < 0) tabs.push(id); if (!open && i >= 0) tabs.splice(i, 1);
  Move.play(s, { o: open ? 1 : 0 }, open ? UP : BACK, { press: true });
  if (open) { for (const [k, f] of leaves) if (f.s === s) leaves.delete(k); }
  if (open && !stay) look(id); else if (focus === id) look(null); else { arrange(open ? UP : BACK); bar(); }
  if (open) { const l = s.list.map(pid => leaves.get(id + ':' + pid)), apart = Math.min(APART, .7 / l.length); l.forEach((f, j) => { f.a = 0; f.rise = 1; Move.play(f, { a: 1 }, LETTERS, { delay: .2 + j * apart }); Move.play(f, { rise: 0 }, UP, { delay: .2 + j * apart }); }); }
}
