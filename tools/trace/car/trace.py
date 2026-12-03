"""Turn a black-and-white line drawing into ordered pencil strokes for Draw with Pip.
Thin ink lines -> centre lines (skeleton). Thick black areas -> hatching inside the area.
Output: strokes.json (canvas coordinates, 400x400) and preview.svg."""
import json, sys
import numpy as np, cv2
from skimage.morphology import skeletonize

SRC = sys.argv[1] if len(sys.argv) > 1 else 'src.png'
UP = 3  # work at 3x for smoother centre lines
g = cv2.imread(SRC, cv2.IMREAD_GRAYSCALE)
H0, W0 = g.shape
g = cv2.resize(g, (W0 * UP, H0 * UP), interpolation=cv2.INTER_CUBIC)
g = cv2.GaussianBlur(g, (3, 3), 0)
INK = int(sys.argv[3]) if len(sys.argv) > 3 else 140
ink = (g < INK).astype(np.uint8)

# map image -> 400x400 canvas, keeping proportions, 8px margin
ys, xs = np.nonzero(ink)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
S = min(384 / (x1 - x0), 384 / (y1 - y0))
OX = 200 - (x0 + x1) / 2 * S
OY = 200 - (y0 + y1) / 2 * S
cv_ = lambda x, y: (round(x * S + OX, 1), round(y * S + OY, 1))
print('scale', S, 'canvas px per original px', S * UP)

dist = cv2.distanceTransform(ink, cv2.DIST_L2, 5)
HALF = float(sys.argv[2]) if len(sys.argv) > 2 else 4.2  # in original px: lines thicker than 2*HALF count as solid areas
core = (dist > HALF * UP).astype(np.uint8)
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(2 * HALF * UP) + 3,) * 2)
mass = cv2.dilate(core, k) & ink
lines = ink & (1 - mass)
lines = cv2.morphologyEx(lines, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))

# ---------- centre lines ----------
sk = skeletonize(lines > 0).astype(np.uint8)
nb = cv2.filter2D(sk, -1, np.ones((3, 3), np.float32), borderType=cv2.BORDER_CONSTANT) - sk
nb = nb * sk
junction = (nb >= 3) & (sk > 0)
seg = sk.copy(); seg[junction] = 0
n, lab = cv2.connectedComponents(seg, connectivity=8)

def order_pixels(pts):
    """Walk a thin component from one end to the other."""
    s = set(map(tuple, pts))
    def nbrs(p):
        y, x = p
        return [(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and (y + dy, x + dx) in s]
    ends = [p for p in s if len(nbrs(p)) <= 1]
    start = ends[0] if ends else next(iter(s))
    path, seen, cur = [start], {start}, start
    while True:
        nx = [q for q in nbrs(cur) if q not in seen]
        if not nx: break
        # prefer 4-neighbours first for a smoother walk
        nx.sort(key=lambda q: abs(q[0] - cur[0]) + abs(q[1] - cur[1]))
        cur = nx[0]; seen.add(cur); path.append(cur)
    return path

def smooth_path(P):
    """Catmull-Rom through simplified points -> cubic Bezier path in canvas coords."""
    P = [cv_(x, y) for (x, y) in P]
    if len(P) == 2:
        return 'M%.1f,%.1f L%.1f,%.1f' % (*P[0], *P[1])
    d = 'M%.1f,%.1f' % P[0]
    for i in range(len(P) - 1):
        p0 = P[i - 1] if i else P[i]; p1 = P[i]; p2 = P[i + 1]; p3 = P[i + 2] if i + 2 < len(P) else P[i + 1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += ' C%.1f,%.1f %.1f,%.1f %.1f,%.1f' % (*c1, *c2, *p2)
    return d

strokes = []
for i in range(1, n):
    pts = np.column_stack(np.nonzero(lab == i))
    if len(pts) < 4 * UP: continue
    path = order_pixels(pts)
    arr = np.array([[x, y] for (y, x) in path], np.float32).reshape(-1, 1, 2)
    simp = cv2.approxPolyDP(arr, 1.2 * UP, False).reshape(-1, 2)
    width = float(np.median([dist[y, x] for (y, x) in path])) * 2 * S  # ink width in canvas px
    L = float(cv2.arcLength(arr, False)) * S
    if L < 3: continue
    cx, cy = cv_(*arr.reshape(-1, 2).mean(0))
    bx0, by0 = cv_(*arr.reshape(-1, 2).min(0)); bx1, by1 = cv_(*arr.reshape(-1, 2).max(0))
    strokes.append({'kind': 'line', 'd': smooth_path(simp.tolist()), 'w': round(width, 2), 'len': round(L, 1), 'c': [cx, cy], 'box': [bx0, by0, bx1, by1]})

# ---------- solid areas -> hatching ----------
nm, mlab, stats, cents = cv2.connectedComponentsWithStats(mass, connectivity=8)
areas = []
for i in range(1, nm):
    if stats[i, cv2.CC_STAT_AREA] < (3 * UP) ** 2 * 4: continue
    m = (mlab == i).astype(np.uint8)
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)
    simp = cv2.approxPolyDP(c, 1.0 * UP, True).reshape(-1, 2)
    outline = 'M' + ' L'.join('%.1f,%.1f' % cv_(x, y) for x, y in simp) + ' Z'
    # hatching: parallel lines at 45 degrees, spacing in canvas px
    def hatch(angle, gap, tone):
        out = []
        t = np.deg2rad(angle); dx, dy = np.cos(t), np.sin(t); nx, ny = -dy, dx
        ys_, xs_ = np.nonzero(m)
        proj = xs_ * nx + ys_ * ny
        for o in np.arange(proj.min(), proj.max(), gap / S):
            # sample along the line
            along = xs_ * dx + ys_ * dy
            a0, a1 = along.min() - 2, along.max() + 2
            ts = np.arange(a0, a1, 1.0)
            X = (o * nx + ts * dx).round().astype(int); Y = (o * ny + ts * dy).round().astype(int)
            ok = (X >= 0) & (Y >= 0) & (X < m.shape[1]) & (Y < m.shape[0])
            inside = np.zeros(len(ts), bool); inside[ok] = m[Y[ok], X[ok]] > 0
            # runs of inside
            j = 0
            while j < len(inside):
                if inside[j]:
                    k2 = j
                    while k2 + 1 < len(inside) and inside[k2 + 1]: k2 += 1
                    if (k2 - j) * S > 1.5:
                        p, q = cv_(X[j], Y[j]), cv_(X[k2], Y[k2])
                        out.append({'d': 'M%.1f,%.1f L%.1f,%.1f' % (*p, *q), 'tone': tone})
                    j = k2 + 1
                else:
                    j += 1
        return out
    cx, cy = cv_(*cents[i])
    x, y, w, h = stats[i, :4]
    bx0, by0 = cv_(x, y); bx1, by1 = cv_(x + w, y + h)
    areas.append({'kind': 'area', 'outline': outline, 'c': [cx, cy], 'box': [bx0, by0, bx1, by1], 'area': round(float(stats[i, cv2.CC_STAT_AREA]) * (S) ** 2, 1),
                  'h1': hatch(-35, 1.6, 'fine'), 'h2': hatch(55, 2.2, 'hair')})

json.dump({'lines': strokes, 'areas': areas}, open('strokes.json', 'w'))
# preview
svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800"><rect width="400" height="400" fill="#fffdf8"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">']
for s in strokes:
    svg.append('<path d="%s" stroke="#34343a" stroke-width="%.1f"/>' % (s['d'], 3 if s['w'] > 2.2 else 1.6 if s['w'] > 1.3 else 1.1))
for a in areas:
    svg.append('<path d="%s" stroke="#3a3a42" stroke-width="1"/>' % a['outline'])
    for h in a['h1'] + a['h2']:
        svg.append('<path d="%s" stroke="#3a3a42" stroke-width="%s" opacity=".85"/>' % (h['d'], 1.2 if h['tone'] == 'fine' else .9))
svg.append('</g></svg>')
open('preview.svg', 'w').write('\n'.join(svg))
print('lines', len(strokes), 'areas', len(areas), 'hatch', sum(len(a['h1']) + len(a['h2']) for a in areas))
print('widths', np.percentile([s['w'] for s in strokes], [10, 50, 90]))
