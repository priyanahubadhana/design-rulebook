"""Cuts the pictures of version C out of the approved Learning Notes paintings.
Run: python3 make-art.py <project files>/learning-notes-app/trial-drawn <folder for the result>"""
import sys, numpy as np, cv2
SRC, OUT = sys.argv[1], sys.argv[2]
rd = lambda f: cv2.imread(f'{SRC}/{f}').astype(np.float32)
def save(name, a, q=82): cv2.imwrite(f'{OUT}/{name}', np.clip(a, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY if name.endswith('webp') else cv2.IMWRITE_JPEG_QUALITY, q])
smooth = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))

# --- the small scroll: the two rollers and the torn sheet of the approved open page, made shorter
p = rd('samples-10-dragon-desk-seal/paintings/07-open-page.png')[220:1180, 20:755]
x0, x1, H = 8, 708, 560                       # both rollers, height of the small scroll
a = p[:H // 2, x0:x1]; b = p[:940, x0:x1][-78:]              # the upper half, and the lower roller
s = np.concatenate([a, a[::-1]]); s[-78:] = b                 # below the middle the same sheet, mirrored
k = smooth(np.linspace(0, 1, 14))[:, None, None]; s[-92:-78] = a[::-1][-92:-78] * (1 - k) + p[848:862, x0:x1] * k
h, w = s.shape[:2]
m = np.zeros((h, w), np.uint8)
def roller(y):                                # outline of one roller with its knobs
    q = np.array([[6, 20], [14, 15], [30, 16], [36, 22], [48, 20], [58, 10], [84, 6], [118, 9], [120, 12], [578, 12], [582, 8], [612, 6], [632, 10], [650, 14], [664, 22], [668, 16], [690, 16], [696, 24], [696, 48], [690, 56], [668, 58], [664, 52], [650, 64], [632, 68], [612, 76], [582, 74], [578, 72], [120, 72], [118, 76], [84, 74], [58, 72], [48, 60], [36, 56], [30, 60], [14, 58], [6, 50]])
    cv2.fillPoly(m, [q + [0, y]], 255, cv2.LINE_AA)
low = h - 78
cv2.fillPoly(m, [np.array([[58, 60], [642, 60], [640, 150], [638, h // 2], [641, h - 60], [58, h - 60], [61, h // 2], [59, 150]])], 255, cv2.LINE_AA)
roller(0); roller(low)
sheet = np.zeros((h, w), np.float32); sheet[78:low + 2, 64:636] = 1; sheet = cv2.GaussianBlur(sheet, (0, 0), 5)[..., None]
s = s * (1 + .12 * (1 - sheet)) + sheet * np.array([20, 19, 17])   # the sheet a little lighter, so that it stands out on the night
save('scroll.webp', np.dstack([s, m.astype(np.float32)]), 88)

# --- three canvases: a circle cut straight below; each one a piece of the night valley
sky = rd('samples-9-drawn-by-hand/paintings/s4.png')
val = rd('chosen/paintings/valley.png'); mill = rd('chosen/paintings/mill.png')
Wc, Hc = 774, 722
rng0 = np.random.default_rng(2)
def under(pic, y):                            # picture below, open night sky above
    k = cv2.resize(cv2.medianBlur(sky[0:380].astype(np.uint8), 21).astype(np.float32), (Wc, 390)); k += rng0.normal(0, 2.2, k.shape[:2] + (1,))   # the sky without its stars, the valley has its own
    o = np.zeros((Hc, Wc, 3), np.float32); o[y:] = pic[:Hc - y]
    o[:y] = k[:y]; n = 110
    d = pic[:40].mean((0, 1)) - k[:200].mean((0, 1)); o[:y] += d
    for i in range(n): t = smooth(i / n); o[y + i] = (k[y + i] + d) * (1 - t) + pic[i] * t
    return o
c1 = under(val[36:], 240); c2 = mill[52:774]; c3 = cv2.resize(sky[4:504, 110:646], (Wc, Hc), interpolation=cv2.INTER_CUBIC)
Y, X = np.mgrid[0:Hc, 0:Wc].astype(np.float32)
for n, c in (('castle', c1), ('mill', c2), ('hills', c3)):
    dim = .64 + .26 * smooth((Y / Hc - .35) / .5); rr = np.hypot(X - Wc / 2, Y - Wc / 2) / (Wc / 2); dim = dim * (1 - .3 * smooth((rr - .72) / .28))
    c = c * dim[..., None]
    save(f'{n}.webp', cv2.resize(c, (1160, round(1160 * Hc / Wc)), interpolation=cv2.INTER_CUBIC), 80)

# --- the desk seen from above: dark lacquer, its grain taken from the drawn wood of the roller and sewn together piece by piece
r = rd('samples-9-drawn-by-hand/paintings/h2.png')[236:282, 200:560]
g = cv2.cvtColor(r / 255, cv2.COLOR_BGR2GRAY); g = g - cv2.GaussianBlur(g, (0, 0), 30, sigmaY=.1); g -= g.mean(1, keepdims=True)
g = cv2.resize(g, None, fx=2.2, fy=2, interpolation=cv2.INTER_CUBIC)
rng = np.random.default_rng(5); N = 1500; bh, bw, ox, oy = 44, 300, 90, 16
out = np.zeros((N + bh, N + bw), np.float32); wt = np.zeros_like(out)
ramp = np.minimum(1, np.minimum(np.arange(bw) + 1, bw - np.arange(bw)) / ox)[None] * np.minimum(1, np.minimum(np.arange(bh) + 1, bh - np.arange(bh)) / oy)[:, None]
for y in range(0, N, bh - oy):
    for x in range(-int(rng.integers(0, 200)), N, bw - ox):
        best = None
        for _ in range(24):
            i, j = rng.integers(0, g.shape[0] - bh), rng.integers(0, g.shape[1] - bw); q = g[i:i + bh, j:j + bw]
            if rng.random() < .5: q = q[:, ::-1]
            X0 = max(0, x); have = wt[y:y + bh, X0:x + bw] > 0; t = q[:, X0 - x:]
            e = (((out[y:y + bh, X0:x + bw] / np.maximum(wt[y:y + bh, X0:x + bw], 1e-6)) - t)[have] ** 2).mean() if have.any() else 0
            if best is None or e < best[0]: best = (e, t, X0)
        _, t, X0 = best; R = ramp[:, X0 - x:]; out[y:y + bh, X0:x + bw] += t * R; wt[y:y + bh, X0:x + bw] += R
grain = (out / np.maximum(wt, 1e-6))[:N, :N]
cloud = cv2.resize(rng.random((7, 5)).astype(np.float32), (N, N), interpolation=cv2.INTER_CUBIC) - .5
base = np.array([44, 27, 19], np.float32)     # near-black indigo, as on the scholar's desk
desk = base * (1 + .5 * cloud[..., None]) + grain[..., None] * np.array([95, 78, 66])
save('desk.webp', desk, 72)
