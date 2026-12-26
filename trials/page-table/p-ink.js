// Ink: one stroke is { tool, c, w, p: [[x, y, pressure], ...] } in the page's own measure (600 wide).
const COLOURS = ['--ink', '--red', '--green'];
let INK = {};
function readColours() {
  const probe = document.createElement('i'); document.body.append(probe);
  for (const c of ['--bg', '--ink', '--soft', '--quiet', '--red', '--green']) { probe.style.color = `var(${c})`; INK[c] = getComputedStyle(probe).color; }
  probe.remove();
}
const THICK = { brush: [.55, 1, 2], marker: [13, 24, 40] };      // thin, middle, thick
const brushWidth = (pr, k) => (1.6 + 5.2 * pr) * THICK.brush[k.w ?? 1];

// The outline of a brush line, thick where it was pressed. Kept until the stroke changes.
function shape(k) {
  if (k.path && k.n === k.p.length) return k.path;
  const p = k.p, path = new Path2D(), dots = new Path2D(), L = [], R = [];
  if (k.tool === 'marker') {
    path.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) path.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    const e = p[p.length - 1]; path.lineTo(e[0] + .01, e[1]);
  } else {
    const dot = (q, r) => { dots.moveTo(q[0] + r, q[1]); dots.arc(q[0], q[1], r, 0, 7); };
    p.forEach((q, i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, r = brushWidth(q[2], k) / 2;
      L.push([q[0] - dy / d * r, q[1] + dx / d * r]); R.push([q[0] + dy / d * r, q[1] - dx / d * r]);
      const c = p[i + 1], turn = i && c ? ((q[0] - a[0]) * (c[0] - q[0]) + (q[1] - a[1]) * (c[1] - q[1])) / ((Math.hypot(q[0] - a[0], q[1] - a[1]) * Math.hypot(c[0] - q[0], c[1] - q[1])) || 1) : -1;
      if (turn < .8) dot(q, r);
    });
    [...L, ...R.reverse()].forEach((q, i) => i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1])); path.closePath();
  }
  k.path = path; k.dots = dots; k.n = p.length;
  return path;
}
function drawInk(g, strokes) {
  for (const k of strokes) {
    const path = shape(k), c = INK[COLOURS[k.c]];
    if (k.tool === 'marker') { g.save(); g.globalAlpha *= .28; g.strokeStyle = c; g.lineWidth = THICK.marker[k.w ?? 1]; g.lineCap = g.lineJoin = 'round'; g.stroke(path); g.restore(); }
    else { g.fillStyle = c; g.fill(path); g.fill(k.dots); }
  }
}
