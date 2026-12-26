// The Table: where everything lies. Only numbers, no drawing. Needs move.js and c-move.js (version C's movement).
//
// Two paintings: WIDE for computers and an iPad held sideways, TALL for phones and an upright iPad. All places below are in
// pixels of the painting; view() says how large the painting is on this screen. P(x, y) turns a place into screen pixels.
//
// A place on the table that must survive turning the iPad is kept as {u, v}: u from -1 (left) to 1, v from 0 (back) to 1 (front).

const WIDE = {
  name: 'wide', w: 2336, h: 1752, keep: 1610, q: 1, top: 1, page: { W: 900, H: 740 }, pageTwo: 690,
  back: 1010, front: 1500, mid: 1168, half: v => 830 + 210 * v, lamp: { x: 1414, y: 930 },                       // the free part of the table
  one: [[823, 905], [1513, 905], [1624, 1536], [712, 1536]],
  two: [[[420, 985], [1080, 985], [1112, 1532], [280, 1532]], [[1256, 985], [1916, 985], [2056, 1532], [1224, 1532]]],
  light: { x: 1168, y: 1240, rx: 560, ry: 300 },
  clothBox: [197, 975, 1946, 628], clothTop: .59, clothQuad: [[590, 985], [1735, 985], [2130, 1560], [215, 1560]],
  slots: [[615, 1217, 1], [877, 1252, 1], [1174, 1263, 1], [1471, 1251, 1], [1734, 1216, 1]],       // middle of each small scroll, and its size
  cord: [449, 1553, 1],
  slot: i => ({ x: 690 + 135 * i, y: 1642, s: .39 }),
  bundle: .86,
  sides: [[150, 1190], [2180, 1190], [330, 1050], [2005, 1050], [215, 1410], [2125, 1410], [590, 1100], [1770, 1100], [420, 1290], [1930, 1290]],
  aside: [[300, 1055, .42], [2040, 1055, .42], [118, 1190, .5], [2215, 1190, .5], [92, 1420, .56], [2240, 1420, .56], [60, 1300, .5], [2280, 1300, .5]],     // the same, while the cloth lies there
  size: y => .56 + .3 * (y - 1010) / 490
};
const TALL = {
  name: 'tall', w: 1530, h: 2720, keep: 0, q: 1.2, top: 1.2, page: { W: 640, H: 560 }, pageTwo: 830, stackH: 440, stand: 1340, gap: 300,
  back: 1470, front: 2230, mid: 765, half: v => 500 + 60 * v, lamp: { x: 1030, y: 1330 },
  one: [[340, 1400], [1190, 1400], [1312, 2170], [218, 2170]],
  two: [[[215, 1440], [735, 1440], [721, 2170], [130, 2170]], [[795, 1440], [1315, 1440], [1400, 2170], [809, 2170]]],
  stack: [[[401, 1290], [1129, 1290], [1182, 1700], [348, 1700]], [[320, 1690], [1210, 1690], [1294, 2180], [236, 2180]]],
  light: { x: 765, y: 1860, rx: 430, ry: 420 },
  clothBox: [106, 1387, 1321, 867], clothTop: .7, clothQuad: [[375, 1400], [1140, 1400], [1385, 2190], [150, 2190]],
  slots: [[440, 1980, 1.0], [470, 1570, .92], [765, 1560, .92], [1060, 1570, .92], [1090, 1980, 1.0]],
  cord: [250, 2268, .84],
  slot: i => ({ x: 520 + 165 * i, y: 2300, s: .44 }),
  bundle: 1.1, chapters: [[1200, 2240, .62], [980, 2240, .62], [760, 2240, .62]],
  sides: [[230, 1500], [1300, 1500], [220, 1730], [1310, 1730], [230, 1970], [1300, 1970], [430, 1450], [1100, 1450], [250, 2200], [1280, 2200]],
  aside: [[215, 1465, .42], [1320, 1465, .42], [190, 1660, .43], [1340, 1660, .43], [172, 1860, .44], [1358, 1860, .44], [165, 2065, .45], [1365, 2065, .45]],
  size: y => .62 + .3 * (y - 1470) / 760
};

function view(vw, vh) {
  const L = vw / vh >= 1 ? WIDE : TALL;
  let k = Math.max(vw / L.w, vh / L.h);
  if (L.keep && L.keep * k > vh) k = vh / L.keep;                                     // a very wide window: side-l and side-r go on beside it
  const ox = (vw - L.w * k) / 2, oy = L.keep ? vh - L.h * k : Math.max(vh - L.h * k, Math.min(0, vh - 78 - 2375 * k));      // upright: the front of the table may go, the window not
  return { L, k, ox, oy, vw, vh, P: (x, y) => ({ x: ox + x * k, y: oy + y * k }), back: p => ({ x: (p.x - ox) / k, y: (p.y - oy) / k }) };
}
const toUV = (L, p) => { const v = (p.y - L.back) / (L.front - L.back); return { u: (p.x - L.mid) / L.half(v), v }; };
const fromUV = (L, q) => ({ x: L.mid + q.u * L.half(q.v), y: L.back + q.v * (L.front - L.back) });
const onTable = q => ({ u: Math.max(-.93, Math.min(.93, q.u)), v: Math.max(0, Math.min(1, q.v)) });
const inLight = (L, p, more = 1) => ((p.x - L.light.x) / L.light.rx) ** 2 + ((p.y - L.light.y) / L.light.ry) ** 2 < more * more;

// Version C's rule on this table. In the light a soft push stops short and stays; only a strong throw leaves it. Outside, on the
// lacquer, a scroll slides on. `push` is in screen px per second.
function letGoT(V, at, push) {
  const L = V.L, fast = Math.hypot(push.x, push.y), c = fast > FASTEST ? FASTEST / fast : 1, speed = fast * c, v = { x: push.x * c, y: push.y * c };
  const inside = inLight(L, V.back(at)), free = ease01((speed - GENTLE) / (STRONG - GENTLE)), way = inside ? mix(CLOTH, WOOD, free) : WOOD;
  const wish = V.back({ x: at.x + v.x * way, y: at.y + v.y * way }), q = onTable(toUV(L, wish)), p = fromUV(L, q), to = V.P(p.x, p.y);
  return { uv: q, sheet: p, to, v, damping: !inside && speed > 300 ? .8 : 1, response: inside && free < .5 ? CALM : speed < 60 ? CALM : 1, lit: inLight(L, p, inside ? 1 : .86) };
}

// Loose scrolls make room: those that lie where something opens go to the nearest free place at the side, the others stay.
function makeRoom(L, list, taken, sides = L.sides) {
  const out = {}, busy = [], far = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.5);
  for (const [id, q] of list) { const p = fromUV(L, q); if (!taken(p)) { out[id] = p; busy.push(p); } }
  for (const [id, q] of list) if (!out[id]) {
    const p = fromUV(L, q), free = sides.map(([x, y, s]) => ({ x, y, s })).filter(s => !taken(s) && busy.every(b => far(b, s) > 150));
    const pick = free.sort((a, b) => far(a, p) - far(b, p))[0] || { x: sides[p.x < L.mid ? 0 : 1][0], y: sides[0][1] + 40 * busy.length, s: sides[0][2] };
    out[id] = pick; busy.push(pick);
  }
  return out;
}

// ---- an open page: a flat sheet laid into the perspective of the table ----
// A pose is a place of the top edge (x, y), its width s, its turn r (radians) and the shape: right-bottom and left-bottom corner
// measured in top-edge widths. So a page can fly, turn and grow without ever collapsing.
function poseOf(q) {
  const [a, b, c, d] = q, s = Math.hypot(b.x - a.x, b.y - a.y), r = Math.atan2(b.y - a.y, b.x - a.x), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
  const f = p => { const X = p.x - x, Y = p.y - y; return [(X * Math.cos(r) + Y * Math.sin(r)) / s, (Y * Math.cos(r) - X * Math.sin(r)) / s]; };
  return { x, y, s, r, c: [...f(c), ...f(d)] };
}
function cornersOf(p) {
  const C = Math.cos(p.r) * p.s, S = Math.sin(p.r) * p.s, g = (X, Y) => ({ x: p.x + X * C - Y * S, y: p.y + X * S + Y * C });
  return [g(-.5, 0), g(.5, 0), g(p.c[0], p.c[1]), g(p.c[2], p.c[3])];
}
// matrix3d that lays a W x H box onto four corners
function lay(W, H, [a, b, c, d]) {
  const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x, dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y, det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det, h = (dx1 * dy3 - dx3 * dy1) / det;
  const m = [b.x - a.x + g * b.x, b.y - a.y + g * b.y, g, d.x - a.x + h * d.x, d.y - a.y + h * d.y, h];
  const f = n => +n.toPrecision(7);
  return `matrix3d(${f(m[0] / W)},${f(m[1] / W)},0,${f(m[2] / W)},${f(m[3] / H)},${f(m[4] / H)},0,${f(m[5] / H)},0,0,1,0,${f(a.x)},${f(a.y)},0,1)`;
}
// from a screen point back to the sheet: for the pencil
function under(W, H, [a, b, c, d], p) {
  const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x, dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y, det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det, h = (dx1 * dy3 - dx3 * dy1) / det;
  const A = b.x - a.x + g * b.x, B = d.x - a.x + h * d.x, D = b.y - a.y + g * b.y, E = d.y - a.y + h * d.y;
  const m1 = A - g * p.x, m2 = B - h * p.x, m3 = p.x - a.x, m4 = D - g * p.y, m5 = E - h * p.y, m6 = p.y - a.y, q = m1 * m5 - m2 * m4;
  return { x: (m3 * m5 - m2 * m6) / q * W, y: (m1 * m6 - m3 * m4) / q * H };
}
if (typeof module !== 'undefined') module.exports = { WIDE, TALL, view, toUV, fromUV, onTable, inLight, makeRoom, poseOf, cornersOf, lay, under };
