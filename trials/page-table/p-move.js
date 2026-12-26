// How everything moves. Only PRIYANSHU's passed movements (26 December 2026), each at its own place. Needs move.js (its exact spring).
//
// A press plays by itself: even speed with a soft stop, 0.72 s there and 0.62 s back, letters dark within 0.14 s ("The page E is
// final. I liked it."). It finishes first; a second press meanwhile is kept and follows. Several parts start 0.085 s apart.
// A hand is followed exactly. After letting go, version C: on cloth (inside a canvas) a push stops short, on wood it slides far,
// and in between there is no sudden switch. Nothing bounces, because pages lie in rows here. At an end things simply stop.
const $ = q => document.querySelector(q), view = $('#view'), g = view.getContext('2d'), tools = $('#tools');
const UP = .72, BACK = .62, LETTERS = .14, APART = .085;
const even = (t, T) => { const a = .08 * T, d = .3 * T, v = 1 / (T - (a + d) / 2); return t <= 0 ? 0 : t < a ? v * t * t / (2 * a) : t < T - d ? v * (t - a / 2) : t < T ? 1 - v * (T - t) ** 2 / (2 * d) : 1; };
const WOOD = .249, CLOTH = .05, CALM = .64, GENTLE = 1100, STRONG = 1900, FASTEST = 2600;             // the numbers of c-move.js
const still = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const Move = {
  runs: new Set(), line: [],
  set(o, f, T, x) { this.stop(o, Object.keys(f)); if (T <= 0 || still.matches) { for (const k in f) o[k] = f[k](1e3); x.done?.(); } else this.runs.add({ o, f, T, t: -(x.delay || 0), press: x.press, done: x.done }); wake(); },
  play(o, to, T = UP, x = {}) { const f = {}; for (const k in to) { const a = o[k], b = to[k]; f[k] = t => a + (b - a) * even(t, T); } this.set(o, f, T, x); },
  // out of the hand: goes on with the speed v (per second) and comes to rest without a bounce
  fly(o, to, v = {}, response = CALM) { const f = {}; let T = .1; for (const k in to) { const s = spring(o[k], to[k], v[k] || 0, 1, response), e = Math.abs(to[k] - o[k]) * .002 + 1e-3; f[k] = t => t >= 3 ? to[k] : s(t)[0]; for (let t = T; t < 3; t += .03) if (Math.abs(s(t)[0] - to[k]) > e) T = t + .04; } const end = {}; for (const k in to) { const g = f[k]; end[k] = t => t >= T ? to[k] : g(t); } this.set(o, end, T, {}); },
  on(o) { for (const r of this.runs) if (r.o === o) return true; return false; },
  stop(o, keys) { for (const r of this.runs) if (r.o === o) { for (const k of keys || Object.keys(r.f)) delete r.f[k]; if (!Object.keys(r.f).length) { this.runs.delete(r); if (r.done) r.done(); } } },
  busy() { for (const r of this.runs) if (r.press) return true; return false; },
  first(go) { if (!this.busy()) return go(); if (this.line.length < 2) this.line.push(go); },         // what plays finishes, then this
  step(dt) {
    for (const r of [...this.runs]) { if (!this.runs.has(r)) continue; r.t += dt; if (r.t < 0) continue; for (const k in r.f) r.o[k] = r.f[k](r.t); if (r.t >= r.T) { this.runs.delete(r); r.done?.(); } }
    if (this.line.length && !this.busy()) this.line.shift()(); return this.runs.size > 0;
  }
};
// a soft follower for what the hand or the wheel still steers; true while it moves
function near(o, k, v, to, w, dt, eps) {
  const d = o[k] - to, c = o[v] + w * d, e = still.matches ? 0 : Math.exp(-w * dt);
  o[k] = to + (d + c * dt) * e; o[v] = still.matches ? 0 : (o[v] - w * c * dt) * e;
  if (Math.abs(o[k] - to) < eps && Math.abs(o[v]) < eps * 8) { o[k] = to; o[v] = 0; return false; }
  return true;
}
// speed of the hand in its last moment, in screen px per second; never faster than version C allows
function pushOf(log, now) { const l = log.filter(q => now - q[0] < 90), a = l[0], b = l[l.length - 1]; if (!a || b[0] - a[0] < 8) return { x: 0, y: 0, speed: 0 }; const t = (b[0] - a[0]) / 1000, x = (b[1] - a[1]) / t, y = (b[2] - a[2]) / t, s = Math.hypot(x, y), k = s > FASTEST ? FASTEST / s : 1; return { x: x * k, y: y * k, speed: s * k }; }
const slide = speed => mix(CLOTH, WOOD, soft(speed, GENTLE, STRONG));                                 // seconds of the push that become way

