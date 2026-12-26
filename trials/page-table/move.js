// How a page moves after the hand lets go. No drawing here, only numbers.
//
// Version A uses what the apple-design skill teaches, version B does not. Everything else is the same in both: the same pages,
// the same piles, the same spring without a push (response 0.64 s, the calm pace PRIYANSHU approved), and a page can be
// caught while it moves.

const RESPONSE = .64;

// Where a push would come to rest (skill, part 6). Speed in px per second.
// The skill names 0.998 (a long glide, like scrolling) to 0.99 (short), and a spring of 0.3 to 0.4 s. Chosen here: 0.996 and
// 1.0 s. Then a page never gets faster after the hand has left it, and nine tenths of the way take about 0.34 s. With the
// skill's own numbers it would speed up by itself and arrive too quickly for PRIYANSHU's taste.
const PUSHED = 1;
const glide = (speed, rate = .996) => speed / 1000 * rate / (1 - rate);

// Past the edge the page follows less and less (skill, part 9).
const soften = (over, room, c = .55) => over * room * c / (room + c * Math.abs(over));

function hold(v, min, max, soft) {
  const edge = Math.max(min, Math.min(max, v));
  return soft ? edge + soften(v - edge, max - min) : edge;
}

// letGo(place, speed) says where the page wants to go, how fast it starts and how it lands.
const VERSIONS = {
  A: { soft: true,
    letGo(at, v) {
      const speed = Math.hypot(v.x, v.y), k = speed > 2600 ? 2600 / speed : 1, w = { x: v.x * k, y: v.y * k };
      return { to: { x: at.x + glide(w.x), y: at.y + glide(w.y) }, v: w, damping: speed > 300 ? .8 : 1, response: PUSHED };
    } },
  B: { soft: false, letGo: at => ({ to: { x: at.x, y: at.y }, v: { x: 0, y: 0 }, damping: 1 }) }
};

// One spring, solved exactly: value and speed at any moment t (seconds). So a card can be caught at any time.
function spring(from, to, v0, damping = 1, response = RESPONSE) {
  const w = 2 * Math.PI / response, d = from - to;
  if (damping >= 1) {
    const b = v0 + w * d;
    return t => { const e = Math.exp(-w * t); return [to + (d + b * t) * e, (b - w * (d + b * t)) * e]; };
  }
  const q = w * Math.sqrt(1 - damping ** 2), a = damping * w, b = (v0 + a * d) / q;
  return t => {
    const e = Math.exp(-a * t), c = Math.cos(q * t), s = Math.sin(q * t);
    return [to + e * (d * c + b * s), e * ((b * q - a * d) * c - (d * q + a * b) * s)];
  };
}

// A whole flight: place, size and lean end together.
function flight(from, to, v, damping, response) {
  const x = spring(from.x, to.x, v.x, damping, response), y = spring(from.y, to.y, v.y, damping, response),
    s = spring(from.s, to.s, 0, 1, response), r = spring(from.r, to.r, 0, 1, response);
  let T = .1;
  for (let t = 0; t < 3; t += .02) if (Math.hypot(x(t)[0] - to.x, y(t)[0] - to.y) > .4 || Math.abs(s(t)[0] - to.s) > .003) T = t + .04;
  return { T, at: t => ({ x: x(t)[0], y: y(t)[0], s: s(t)[0], r: r(t)[0], vx: x(t)[1], vy: y(t)[1] }) };
}

if (typeof module !== 'undefined') module.exports = { VERSIONS, glide, soften, hold, spring, flight, RESPONSE };
