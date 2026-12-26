// A page as it lies on the table: its name and its real text, in letters that stay readable. Larger pages show more text,
// not only larger letters; from about 350 px on, if all of it fits, the page is shown exactly as it is written.
const fell = {}, wide = t => fell[t] ??= (g.font = '100px Fell, Georgia, serif', g.measureText(t).width / 100);
const plain = t => (t || '').replace(/\[\[|\]\]/g, '');
const wraps = new Map();
function wrap(t, w) {                               // measured with letters of 27 px
  w = Math.round(w); const k = w + '|' + t; if (wraps.has(k)) return wraps.get(k);
  g.save(); g.font = '27px Garamond, Georgia, serif'; const out = [];
  for (const para of t.split('\n')) { let l = ''; for (const word of para.split(' ')) { const n = l ? l + ' ' + word : word; if (l && g.measureText(n).width > w) { out.push(l); l = word; } else l = n; } out.push(l); }
  g.restore(); if (wraps.size > 4000) wraps.clear(); wraps.set(k, out); return out;
}
const textHeight = t => wrap(plain(t.t), t.w * 27 / (t.big ? 42 : 27)).length * (t.big ? 50 : 36);
function bounds(p) { const n = p.ink.length + ':' + p.ink.reduce((a, k) => a + k.p.length + k.p[0][0], 0); if (p.boxed?.n === n) return p.boxed.b; let b = null; for (const k of p.ink) for (const [x, y] of k.p) { b ??= [x, y, x, y]; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } p.boxed = { n, b }; return b; }
// from where to where a page is written: the column of 600, more if something was drawn or typed beside it
function span(p) { const b = bounds(p); let x = 0, r = 600; if (b) { x = Math.min(x, b[0] - 24); r = Math.max(r, b[2] + 24); } for (const t of p.texts) { x = Math.min(x, t.x - 24); r = Math.max(r, t.x + (t.x > 560 && !t.img && !t.sticky ? Math.min(t.w, Math.max(...wrap(plain(t.t), t.w * 27 / (t.big ? 42 : 27)).map(l => l.length)) * (t.big ? 21 : 13.5)) : t.w) + 24); } return { x, w: r - x }; }
const inOrder = p => p.texts.slice().sort((a, b) => a.y - b.y);
const flow = (w, fs) => ({ pad: Math.max(w < 150 ? 4.5 : 6, w * .04), name: Math.max(15, fs * 1.28), lh: fs * 1.19, fs });
// how high a page must be to show everything on it
function need(p, w, fs) {
  const m = span(p).w; if (27 * w / m >= fs) { let y = 110; for (const t of p.texts) y = Math.max(y, t.y + (t.img ? t.h : textHeight(t))); const b = bounds(p); return (Math.max(y, b ? b[3] : 0) + 26) * w / m; }
  const q = flow(w, fs); let y = q.pad + q.name * 1.2; for (const t of p.texts) y += t.img ? Math.min(t.h * w / 600, w * .6) : wrap(plain(t.t), (w - 2 * q.pad) * 27 / fs).length * q.lh + 3; const b = bounds(p); if (b) y += Math.min(70, (b[3] - b[1]) * w / 600) + 6; return y + q.pad;
}
// The face of a page for a size in screen px. Made once for the size it will have, so that words never jump about on the way.
function makeFace(p, w, h, S) {
  const real = 27 * w / span(p).w, fits = real >= letters(S) && need(p, w, letters(S)) <= h + 8, fs = Math.max(letters(S), Math.min(real, 21)), F = { w, h, S, items: [] }, put = (t, x, y, size, font, c) => F.items.push({ t, x, y, size, font, c });
  if (w < 96 || h < 42) { F.kind = 'name'; return F; }
  if (fits) { F.kind = 'page'; return F; }
  F.kind = 'flow'; const q = flow(w, fs), inner = w - 2 * q.pad, title = p.name || 'New page', ts = Math.max(q.name * .72, Math.min(q.name, inner / wide(title))); let y = q.pad; put(title, q.pad, y + q.name * .86, ts, 'Fell', p.name ? '--ink' : '--quiet'); y += q.name * 1.2; F.head = y; F.at = [];
  const low = h - q.pad * .7;
  for (const t of inOrder(p)) {
    if (t.img) { const k = Math.min(inner / t.w, w * .6 / t.h, (low - y) / t.h); if (k * t.h > 18) { F.items.push({ img: t, x: q.pad, y, w: t.w * k, h: t.h * k }); y += t.h * k + 4; } else F.more = true; continue; }
    const y0 = y; for (const l of wrap(plain(t.t), inner * 27 / fs)) { if (y + q.lh > low + 1) { F.more = true; break; } put(l, q.pad, y + fs * .94, fs, 'Garamond', '--ink'); y += q.lh; } y += 3; F.at.push([y0, y, t]); if (F.more) break;
  }
  if (F.more) { const l = F.items[F.items.length - 1]; if (l.t && l.font === 'Garamond') { const over = t => (g.font = `${fs}px Garamond, Georgia, serif`, g.measureText(t).width > inner); let t = l.t.replace(/[\s.,;:]*$/, ''); while (over(t + ' …') && t.includes(' ')) t = t.slice(0, t.lastIndexOf(' ')); l.t = t + ' …'; } }
  const b = bounds(p); if (b && !F.more) { const bw = Math.max(1, b[2] - b[0]), bh = Math.max(1, b[3] - b[1]), k = Math.min(inner / bw, (low - y - 4) / bh, w / 600 * 1.25); if (k * bh > 34) F.ink = { k, x: q.pad - b[0] * k, y: low - bh * k - b[1] * k }; }
  return F;
}
const written = p => p.name + p.texts.map(t => (t.t || '') + (t.big ? 1 : 0) + Math.round(t.y) + (t.img ? 'i' : '')).join('|') + p.ink.length;
function face(f, w, h, S, T) {                      // letters change over quickly, by time, not along the way
  const p = PAGES[f.pid], W = w * S, H = (h - rodOf(S)) * S, sig = [Math.round(W / 3), Math.round(H / 3), written(p)].join(); if (f.sig === sig) return; f.sig = sig; const old = f.face; f.face = makeFace(p, W, H, S);
  if (old && T) { f.old = old; f.turn = 0; Move.play(f, { turn: 1 }, LETTERS, { done: () => { f.old = null; f.turn = 1; } }); } else { f.old = null; f.turn = 1; }
}

const jag = (seed, i, m = 1) => ((Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1) * m;
function rough(w, h, seed, m) {                     // a box drawn by hand
  const p = new Path2D(), x = w / 2, y = h / 2, c = [[-x, -y], [x, -y], [x, y], [-x, y]];
  c.forEach(([a, b], i) => { const [u, v] = c[(i + 1) % 4]; if (!i) p.moveTo(a + jag(seed, 0, m), b + jag(seed, 1, m)); for (const t of [.35, .7]) p.lineTo(mix(a, u, t) + jag(seed, i * 9 + t * 10, m), mix(b, v, t) + jag(seed, i * 7 + t * 20, m)); if (i < 3) p.lineTo(u + jag(seed, i * 5 + 3, m), v + jag(seed, i * 5 + 4, m)); });
  p.closePath(); return p;
}
function box(p, w) { g.fillStyle = INK['--bg']; g.fill(p); g.lineWidth = w; g.stroke(p); }
function name(t, x, y, w, size, most) {             // a name in one or two lines, never wider than its scroll
  let lines = [t]; const words = t.split(' ');
  if (words.length > 1 && wide(t) * size > w) { let b = null; for (let i = 1; i < words.length; i++) { const l = [words.slice(0, i).join(' '), words.slice(i).join(' ')], m = Math.max(...l.map(wide)); if (!b || m < b.m) b = { m, l }; } lines = b.l; }
  size = Math.min(size, w / Math.max(...lines.map(wide)), most / lines.length);
  g.font = `${size}px Fell, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, x, y + (i - (lines.length - 1) / 2) * size * .98 + size * .04));
}
function drawFace(F, p, w, h, S) {                  // in the middle of a page that is w by h
  g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip();
  if (F.kind === 'name') { g.fillStyle = INK[p.name ? '--ink' : '--quiet']; name(p.name || 'New', 0, 0, w - 10, Math.max(26, 15 / S), h - 12); g.restore(); return; }
  g.translate(-w / 2, -h / 2); const k = w / F.w; g.scale(k, k); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  if (F.kind === 'page') {
    const m = span(p), z = F.w / m.w; g.scale(z, z); g.translate(-m.x, 0); drawInk(g, p.ink); g.fillStyle = INK[p.name ? '--ink' : '--quiet']; g.font = '56px Fell, Georgia, serif'; g.fillText(p.name || 'New page', 40, 78, 430); g.fillStyle = INK['--ink'];
    for (const t of p.texts) { if (t.img) { if (t.pic?.complete) g.drawImage(t.pic, t.x, t.y, t.w, t.h); continue; } if (t.sticky) { g.strokeStyle = INK['--ink']; g.lineWidth = 3; g.strokeRect(t.x, t.y, t.w, textHeight(t) + 32); } const big = t.big ? 42 : 27, lh = t.big ? 50 : 36, l = wrap(plain(t.t), (t.w - (t.sticky ? 36 : 0)) * 27 / big), ox = t.sticky ? 18 : 0; g.font = `${big}px Garamond, Georgia, serif`; l.forEach((s, i) => g.fillText(s, t.x + ox, t.y + ox * .9 + lh * i + lh * .73)); }
  } else {
    for (const i of F.items) { if (i.img) { if (i.img.pic?.complete) g.drawImage(i.img.pic, i.x, i.y, i.w, i.h); continue; } g.fillStyle = INK[i.c]; g.font = `${i.size}px ${i.font}, Georgia, serif`; g.fillText(i.t, i.x, i.y); }
    if (F.ink) { g.translate(F.ink.x, F.ink.y); g.scale(F.ink.k, F.ink.k); drawInk(g, p.ink); }
  }
  g.restore();
}
function drawLeaf(f, S, alpha) {
  const p = PAGES[f.pid], { w, h } = f, px = w * S; if (!p || f.a <= 0) return;
  if (Page.open && Page.open.pid === f.pid && Page.open.cid === f.s.id && Page.t > .2) return;
  g.save(); g.translate(f.x, f.y + f.rise * 26); const up = 1 + .04 * f.lift; g.scale(up, up); g.rotate(jag(f.seed, 3, .016) * (1 - f.lift)); g.globalAlpha = alpha * f.a;
  const lw = Math.min(1.7, .7 + px / 110) / S, sheet = rough(w, h, f.seed % 5, 1.6), rod = rodOf(S), A = g.globalAlpha; g.strokeStyle = INK['--ink'];
  if (f.lift > .02) { g.save(); g.globalAlpha *= .3 * f.lift; g.translate(7, 10); g.lineWidth = lw; g.stroke(sheet); g.restore(); }
  const picked = (choosing && f.s.id === focus && choosing.has(f.pid)) || (sizing && marked === f.key); if (picked) g.strokeStyle = INK['--red'];
  box(sheet, picked ? lw * 2.2 : lw); for (const k of [-1, 1]) { g.save(); g.translate(0, k * h / 2); box(rough(w + Math.min(14, w * .1), rod, f.seed % 5 + 30 + k, 1.2), lw); g.restore(); }
  const far = soft(px, 20, 28); if (far && f.face) { if (f.old && f.turn < 1) { g.globalAlpha = A * far * (1 - f.turn); drawFace(f.old, p, w, h - rod, S); } g.globalAlpha = A * far * (f.old ? f.turn : 1); drawFace(f.face, p, w, h - rod, S); }
  if (f.s.id === focus && px > 110) corner(w / 2, h / 2 - rod / 2, S, sizing, A);
  g.restore();
}
function corner(x, y, S, strong, A) {               // the mark to pull: three short strokes in the lower right corner
  g.globalAlpha = A; g.strokeStyle = INK[strong ? '--red' : '--soft']; g.lineWidth = (strong ? 2.6 : 1.7) / S; g.beginPath(); for (const k of strong ? [8, 14, 20] : [7, 12]) { g.moveTo(x - 4 / S - k / S, y - 4 / S); g.lineTo(x - 4 / S, y - 4 / S - k / S); } g.stroke();
}
// the same mark for a whole scroll lies outside its corner, so that it never covers a page
function outside(x, y, S, strong, A) { const a = 5 / S, l = (strong ? 17 : 11) / S; g.globalAlpha = A; g.strokeStyle = INK[strong ? '--red' : '--soft']; g.lineWidth = (strong ? 3 : 2) / S; g.beginPath(); g.moveTo(x + a, y + a - l); g.lineTo(x + a, y + a); g.lineTo(x + a - l, y + a); g.stroke(); }
