// Version C: how a small scroll moves after the hand lets go. Only numbers, no drawing. Needs move.js.
//
// PRIYANSHU's verdict on A and B: B inside a canvas (stays where it is let go), A outside it (slides far), and a smooth
// transition between them. So there are two grounds: cloth inside a canvas, polished wood outside. The page follows the hand
// the same way everywhere; only what happens after letting go differs.
//
// Places are in desk units, speeds in screen px per second, `s` is the size of the view. A push therefore feels the same near and far.

const R = 310, CUT = R * Math.cos(Math.PI / 6);        // a canvas: a circle, cut straight below; the cut spans 60 degrees
const DESK = { w: 1900, h: 2080 };
const CANVASES = [{ id: 'castle', name: 'Memory', x: 520, y: 500 }, { id: 'mill', name: 'Ideas', x: 1390, y: 930 }, { id: 'hills', name: 'Books', x: 560, y: 1530 }];
const TUCK = 92, CLEAR = 112;                          // how far a whole scroll lies inside, or outside, of the edge
const WOOD = .249, CLOTH = .05, CALM = .64;            // seconds of the push that become way: A's glide, and a short soft stop
const GENTLE = 1100, STRONG = 1900, FASTEST = 2600;    // px per second: below GENTLE the edge always holds, above STRONG a throw is free
const FULL = 20;                                       // scrolls in one canvas at most

const mix = (a, b, k) => a + (b - a) * k, ease01 = k => (k = Math.max(0, Math.min(1, k))) * k * (3 - 2 * k);
const side = (c, p) => Math.max(Math.hypot(p.x - c.x, p.y - c.y) - R, p.y - c.y - CUT);   // below 0: inside
const canvasAt = p => CANVASES.find(c => side(c, p) <= 0);
const onDesk = p => ({ x: Math.max(120, Math.min(DESK.w - 120, p.x)), y: Math.max(100, Math.min(DESK.h - 100, p.y)) });

// the nearest place where the whole scroll lies inside
function tuck(c, p) {
  const y = Math.min(p.y - c.y, CUT - TUCK + 6), x = p.x - c.x, d = Math.hypot(x, y), k = d > R - TUCK ? (R - TUCK) / d : 1;
  return { x: c.x + x * k, y: c.y + y * k };
}
// the nearest place where it lies clearly outside
function clear(p) {
  for (const c of CANVASES) {
    const o = side(c, p); if (o >= CLEAR) continue;
    const x = p.x - c.x, y = p.y - c.y, d = Math.hypot(x, y) || 1;
    p = y - CUT > d - R ? { x: p.x, y: c.y + CUT + CLEAR - 12 } : { x: c.x + x / d * (R + CLEAR), y: c.y + y / d * (R + CLEAR) };
  }
  return onDesk(p);
}

// Where a scroll comes to rest, how it gets there, and in one word why. count(c) says how many scrolls a canvas holds.
function letGoC(at, push, s, count = () => 0) {
  const fast = Math.hypot(push.x, push.y), k = fast > FASTEST ? FASTEST / fast : 1, speed = fast * k;
  const v = { x: push.x * k / s, y: push.y * k / s }, go = t => ({ x: at.x + v.x * t, y: at.y + v.y * t });
  const from = canvasAt(at), wood = to => ({ to, v, damping: speed > 300 ? .8 : 1, response: 1 });
  if (from) {
    const free = ease01((speed - GENTLE) / (STRONG - GENTLE)), to = go(mix(CLOTH, WOOD, free));
    if (side(from, to) > 0 && free > .5) return caught(at, clear(to), v, count, from) || { ...wood(clear(to)), why: 'thrown' };
    const rest = tuck(from, to), held = Math.hypot(rest.x - to.x, rest.y - to.y) > 1;
    return { to: rest, v, damping: 1, response: held ? CALM : mix(.32, 1, free), why: held && speed > 120 ? 'held' : 'stays', canvas: from };
  }
  if (speed < 60) return { to: clear(at), v, damping: 1, response: CALM, why: 'lies' };
  const to = onDesk(go(WOOD));
  return caught(at, to, v, count) || { ...wood(clear(to)), why: 'slides' };
}
// a canvas on the way catches the scroll: the cloth takes its speed, a little inside the edge
function caught(at, to, v, count, not) {
  const L = Math.hypot(to.x - at.x, to.y - at.y), n = Math.ceil(L / 6);
  for (let i = 1; i <= n; i++) {
    const p = { x: mix(at.x, to.x, i / n), y: mix(at.y, to.y, i / n) }, c = CANVASES.find(c => c !== not && side(c, p) <= 40);
    if (!c) continue;
    if (count(c) >= FULL) return null;
    const left = 1 - i / n, q = { x: mix(p.x, to.x, left * .4), y: mix(p.y, to.y, left * .4) };
    if (Math.min(side(c, q), side(c, p)) > 0 && side(c, to) > 40) return null;                 // only brushed past it
    const rest = tuck(c, q), way = Math.hypot(rest.x - at.x, rest.y - at.y), sp = Math.hypot(v.x, v.y);
    return { to: rest, v, damping: 1, response: Math.max(.45, Math.min(1, 2 * Math.PI * way / (1.05 * sp))), why: 'caught', canvas: c };
  }
  return null;
}
if (typeof module !== 'undefined') module.exports = { letGoC, side, canvasAt, tuck, clear, CANVASES, R, CUT };
