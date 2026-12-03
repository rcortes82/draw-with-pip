"""Trace a tonal pencil drawing into Draw with Pip strokes.

Usage: python3 pencil.py <dir>   (reads <dir>/src.jpg and <dir>/cfg.json)

cfg.json:
  subject : list of polygons (source px) that make up the subject; everything else is ignored
  extra   : polygons that get shading but no lines (e.g. a ground shadow)
  parts   : [[name, polygon], ...] in priority order; a line goes to the first part holding its middle
  rest    : part name for lines in no polygon (default 'body')
  guides  : part names to fit a light helper oval round
  ink     : grey level below which a pixel counts as a drawn line (default 105)
  tones   : grey levels for the three shading layers (default [178, 140, 104])
Writes <dir>/out.json (canvas strokes per step) and <dir>/preview.png + preview_adv.png.
"""
import json, sys, os
import numpy as np, cv2
from skimage.morphology import skeletonize

D = sys.argv[1]
C = json.load(open(os.path.join(D, 'cfg.json')))
g0 = cv2.imread(os.path.join(D, 'src.jpg'), cv2.IMREAD_GRAYSCALE)
H, W = g0.shape
rng = np.random.default_rng(7)

def polymask(polys):
    m = np.zeros((H, W), np.uint8)
    for p in polys: cv2.fillPoly(m, [np.array(p, np.int32)], 1)
    return m

subj = polymask(C['subject'])
extra = polymask(C.get('extra', []))
area = subj | extra

# ---- map source px -> 400 canvas ----
ys, xs = np.nonzero(area)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
S = min(384 / (x1 - x0), 384 / (y1 - y0))
OX = 200 - (x0 + x1) / 2 * S; OY = 200 - (y0 + y1) / 2 * S
cv_ = lambda x, y: (round(float(x) * S + OX, 1), round(float(y) * S + OY, 1))
PX = 1 / S  # source px per canvas unit

# ---- drawn lines ----
from skimage.filters import apply_hysteresis_threshold
g = cv2.GaussianBlur(g0, (5, 5), 0)
INK = C.get('ink', 150)
LW = C.get('lw', 21)  # source px: features thinner than this count as lines, wider ones as tone
bh = cv2.morphologyEx(g, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (LW, LW))).astype(np.float32)
HI, LO = C.get('hyst', [55, 22])
lines = (apply_hysteresis_threshold(bh, LO, HI) & (g < INK) & (subj > 0)).astype(np.uint8)
lines = cv2.morphologyEx(lines, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
dark = ((g < C.get('massink', 135)) & (subj > 0)).astype(np.uint8)
dist = cv2.distanceTransform(dark, cv2.DIST_L2, 5)
HALF = C.get('half', 6.0)
core = (dist > HALF).astype(np.uint8)
mass = cv2.dilate(core, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(2 * HALF) + 3,) * 2)) & dark
ldist = cv2.distanceTransform(lines, cv2.DIST_L2, 5)

sk = skeletonize(lines > 0).astype(np.uint8)
K8 = np.ones((3, 3), np.float32)
def degree(m): return (cv2.filter2D(m, -1, K8, borderType=cv2.BORDER_CONSTANT) - m) * m
# prune short spurs twice
for _ in range(2):
    deg = degree(sk); jn = (deg >= 3) & (sk > 0)
    seg = sk.copy(); seg[cv2.dilate(jn.astype(np.uint8), K8.astype(np.uint8)) > 0] = 0
    n_, lab_ = cv2.connectedComponents(seg, connectivity=8)
    sizes = np.bincount(lab_.ravel())
    endm = (deg == 1)
    for i in np.unique(lab_[endm & (lab_ > 0)]):
        if sizes[i] < 10: sk[lab_ == i] = 0
    sk = skeletonize(sk > 0).astype(np.uint8)

deg = degree(sk)
jn = ((deg >= 3) & (sk > 0)).astype(np.uint8)
jzone = cv2.dilate(jn, np.ones((3, 3), np.uint8))
seg = sk.copy(); seg[jzone > 0] = 0
n, lab = cv2.connectedComponents(seg, connectivity=8)
jn_n, jlab = cv2.connectedComponents(jzone, connectivity=8)

def order_pixels(pts):
    s = set(map(tuple, pts))
    def nbrs(p):
        y, x = p
        return [(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and (y + dy, x + dx) in s]
    ends = [p for p in s if len(nbrs(p)) <= 1]
    cur = ends[0] if ends else next(iter(s))
    path, seen = [cur], {cur}
    while True:
        nx = [q for q in nbrs(cur) if q not in seen]
        if not nx: break
        nx.sort(key=lambda q: abs(q[0] - cur[0]) + abs(q[1] - cur[1]))
        cur = nx[0]; seen.add(cur); path.append(cur)
    return path

segs = []
for i in range(1, n):
    pts = np.column_stack(np.nonzero(lab == i))
    if len(pts) < 2: continue
    p = np.array([[x, y] for (y, x) in order_pixels(pts)], float)
    segs.append(p)

def end_info(p, e):
    q = p if e == 1 else p[::-1]
    a = q[-1]; b = q[max(0, len(q) - 9)]
    d = a - b; nrm = np.linalg.norm(d)
    return a, (d / nrm if nrm else d)

ends = []  # (seg, end, point, dir, junction)
for si, p in enumerate(segs):
    for e in (0, 1):
        a, d = end_info(p, e)
        x, y = int(a[0]), int(a[1])
        jl = jlab[max(0, y - 2):y + 3, max(0, x - 2):x + 3]
        jl = jl[jl > 0]
        ends.append((si, e, a, d, int(jl[0]) if len(jl) else 0))

link = {}
def try_pair(cands, maxcos, maxdist=None):
    pairs = []
    for i in range(len(cands)):
        for j in range(i + 1, len(cands)):
            A, B = ends[cands[i]], ends[cands[j]]
            if A[0] == B[0]: continue
            c = float(A[3] @ B[3])
            if maxdist is not None:
                v = B[2] - A[2]; dd = np.linalg.norm(v)
                if dd > maxdist or dd < 1: continue
                v = v / dd
                if float(A[3] @ v) < .8 or float(B[3] @ -v) < .8: continue
            if c < maxcos: pairs.append((c, cands[i], cands[j]))
    for c, i, j in sorted(pairs):
        if i in link or j in link: continue
        link[i] = j; link[j] = i

from collections import defaultdict
byj = defaultdict(list)
for k, E in enumerate(ends):
    if E[4]: byj[E[4]].append(k)
for js in byj.values(): try_pair(js, -0.7)
# bridge small gaps between free ends that point at each other
free = [k for k, E in enumerate(ends) if k not in link]
P_ = np.array([ends[k][2] for k in free])
GAP = C.get('gap', 16)
for ii, k in enumerate(free):
    if k in link: continue
    dd = np.linalg.norm(P_ - P_[ii], axis=1)
    near = [free[j] for j in np.nonzero(dd < GAP)[0] if free[j] != k and free[j] not in link]
    if near: try_pair([k] + near, -0.6, GAP)

# chain segments through the links
used = [False] * len(segs)
chains = []
def walk(si, e_in):
    pts = []; cur, ein = si, e_in
    while True:
        used[cur] = True
        p = segs[cur] if ein == 0 else segs[cur][::-1]
        pts.extend(p.tolist())
        out_end = 1 - ein
        k = cur * 2 + out_end
        if k not in link: break
        nk = link[k]; ns, ne = ends[nk][0], ends[nk][1]
        if used[ns]: break
        cur, ein = ns, ne
    return np.array(pts)
for si in range(len(segs)):
    if used[si]: continue
    # start from an end with no link if possible
    if si * 2 not in link: chains.append(walk(si, 0))
    elif si * 2 + 1 not in link: chains.append(walk(si, 1))
for si in range(len(segs)):
    if not used[si]: chains.append(walk(si, 0))

def smooth(P):
    P = [cv_(x, y) for (x, y) in P]
    if len(P) == 2: return 'M%.1f,%.1f L%.1f,%.1f' % (*P[0], *P[1])
    d = 'M%.1f,%.1f' % P[0]
    for i in range(len(P) - 1):
        p0 = P[i - 1] if i else P[i]; p1 = P[i]; p2 = P[i + 1]; p3 = P[i + 2] if i + 2 < len(P) else P[i + 1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += ' C%.1f,%.1f %.1f,%.1f %.1f,%.1f' % (*c1, *c2, *p2)
    return d

MINLEN = C.get('minlen', 5.0)      # canvas units: shorter bits are pencil grain, dropped
DETAIL = C.get('detail', 10.0)     # canvas units: lines shorter than this are texture (Pro only)
parts = [(nm, np.array(p, np.int32)) for nm, p in C['parts']]
rest = C.get('rest', 'body')
L = []
for ch in chains:
    if len(ch) < 2: continue
    arr = ch.astype(np.float32).reshape(-1, 1, 2)
    ln = float(cv2.arcLength(arr, False)) * S
    if ln < MINLEN: continue
    simp = cv2.approxPolyDP(arr, 1.8, False).reshape(-1, 2)
    xi, yi = ch[:, 0].astype(int), ch[:, 1].astype(int)
    w = float(np.median(ldist[yi, xi])) * 2
    darkness = float(np.median(g[yi, xi]))
    mid = ch[len(ch) // 2]
    part = next((nm for nm, p in parts if cv2.pointPolygonTest(p, (float(mid[0]), float(mid[1])), False) >= 0), rest)
    tone = 'line' if darkness < C.get('tline', 85) else 'mid' if darkness < C.get('tmid', 125) else 'fine'
    L.append({'d': smooth(simp.tolist()), 'len': ln, 'part': part, 'tone': tone, 'y': float(mid[1]), 'x': float(mid[0]),
              'detail': ln < DETAIL and tone != 'line', 'pts': ch})

for part, tone, P in C.get('manual', []):  # faint lines in the source that the detector misses
    ch = np.array(P, float); arr = ch.astype(np.float32).reshape(-1, 1, 2)
    L.append({'d': smooth(ch.tolist()), 'len': float(cv2.arcLength(arr, False)) * S, 'part': part, 'tone': tone, 'y': ch[:, 1].mean(), 'x': ch[:, 0].mean(), 'detail': False, 'pts': ch})

# small solid dark shapes (pupils, spots, stripes) -> filled marks; big ones are left to the shading
FILLMAX = C.get('fillmax', 500.0)  # canvas units^2
nm_, mlab, stats, _ = cv2.connectedComponentsWithStats(mass, connectivity=8)
fills = []
for i in range(1, nm_):
    a = stats[i, cv2.CC_STAT_AREA] * S * S
    if a < 2.5 or a > FILLMAX: continue
    cs, _ = cv2.findContours((mlab == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)
    simp = cv2.approxPolyDP(c, 1.2, True).reshape(-1, 2)
    if len(simp) < 3: continue
    hull = cv2.convexHull(c); sol = cv2.contourArea(c) / max(1, cv2.contourArea(hull))
    if sol < .75:
        m2 = cv2.morphologyEx((mlab == i).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(3 * HALF),) * 2))
        cs, _ = cv2.findContours(m2, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        if not cs: continue
        c = max(cs, key=cv2.contourArea); hull = cv2.convexHull(c)
        if cv2.contourArea(c) * S * S < 2.5 or cv2.contourArea(c) / max(1, cv2.contourArea(hull)) < .75: continue
        simp = cv2.approxPolyDP(c, 1.2, True).reshape(-1, 2); a = cv2.contourArea(c) * S * S
    x, y, w, h = cv2.boundingRect(c); mx, my = x + w / 2, y + h / 2
    part = next((nm for nm, p in parts if cv2.pointPolygonTest(p, (float(mx), float(my)), False) >= 0), rest)
    fills.append({'d': 'M' + ' L'.join('%.1f,%.1f' % cv_(px, py) for px, py in simp) + ' Z', 'tone': 'fill', 'part': part, 'y': my, 'x': mx, 'a': a})

# ---- shading from the drawing's own tone ----
M = 4  # mask resolution: px per canvas unit
def to_canvas(img, interp=cv2.INTER_AREA):
    out = np.zeros((400 * M, 400 * M), img.dtype)
    A = np.float32([[S * M, 0, OX * M], [0, S * M, OY * M]])
    return cv2.warpAffine(img, A, (400 * M, 400 * M), flags=interp, borderValue=0)
lm = cv2.dilate(lines, np.ones((5, 5), np.uint8))
g_nl = g0.copy(); g_nl[lm > 0] = 255
wgt = cv2.GaussianBlur((1 - lm).astype(np.float32), (0, 0), C.get('blur', 5.0) / S)
tone_src = cv2.GaussianBlur((g0.astype(np.float32) * (1 - lm)), (0, 0), C.get('blur', 5.0) / S) / np.maximum(wgt, .05)  # smooth over ~2 canvas units
toneC = to_canvas(tone_src, cv2.INTER_LINEAR); toneC[to_canvas(area * 255) < 128] = 255
inkC = cv2.dilate((to_canvas((lines & (g < C.get('tstop', 105))).astype(np.uint8) * 255) > 60).astype(np.uint8), np.ones((5, 5), np.uint8))

def hatch(level, angle, gap, tone, minlen=4.0, wobble=6):
    t = np.deg2rad(angle); dx, dy = np.cos(t), np.sin(t); nx, ny = -dy, dx
    out = []; segs = []
    corners = np.array([[0, 0], [400, 0], [0, 400], [400, 400]], float)
    proj = corners @ [nx, ny]; along = corners @ [dx, dy]
    ts = np.arange(along.min(), along.max(), .25)
    for oi, o in enumerate(np.arange(proj.min(), proj.max(), gap)):
        X = ((o * nx + ts * dx) * M).astype(int); Y = ((o * ny + ts * dy) * M).astype(int)
        ok = (X >= 0) & (Y >= 0) & (X < 400 * M) & (Y < 400 * M)
        th = level + (rng.random() - .5) * wobble  # ragged, pencil-like edges
        inside = np.zeros(len(ts), bool)
        inside[ok] = (toneC[Y[ok], X[ok]] < th) & (inkC[Y[ok], X[ok]] == 0)
        j = 0
        while j < len(ts):
            if inside[j]:
                k = j
                while k + 1 < len(ts) and inside[k + 1]: k += 1
                if (k - j) * .25 >= minlen:
                    out.append({'d': 'M%.1f,%.1f L%.1f,%.1f' % (X[j] / M, Y[j] / M, X[k] / M, Y[k] / M), 'tone': tone})
                    segs.append((oi, j, k))
                j = k + 1
            else: j += 1
    META[tone + str(angle) + str(gap)] = {'angle': angle, 'gap': gap, 'o0': float(proj.min()), 'a0': float(along.min()), 'segs': segs}
    out and out[0].__setitem__('meta', tone + str(angle) + str(gap))
    return out
META = {}

inside_t = toneC[to_canvas(subj * 255) > 128]
T1, T2, T3 = C.get('tones') or [float(np.percentile(inside_t, q)) for q in C.get('pct', [50, 25, 10])]
print('tones', round(T1), round(T2), round(T3))
A = C.get('angle', -35)
shadeAdv = hatch(T1, A, 3.2, 'shade')
shadePro1 = hatch(T1, A, 2.4, 'hair')
shadePro2 = hatch(T2, A + 90 - 10, 2.4, 'hair')
shadePro3 = hatch(T3, A + 35, 2.0, 'shade')
darkAdv = hatch(T3, A + 90 - 10, 3.0, 'shade')

# ---- helper ovals ----
guides = []
for nm in C.get('guides', []):
    P = np.concatenate([s['pts'] for s in L if s['part'] == nm and not s['detail']] or [np.zeros((0, 2))])
    if len(P) < 5: continue
    hull = cv2.convexHull(P.astype(np.float32))
    (cx, cy), (a, b), ang = cv2.fitEllipse(hull)
    cx, cy = cv_(cx, cy); a, b = a * S / 2 * .92, b * S / 2 * .92
    guides.append({'cx': cx, 'cy': cy, 'rx': round(a, 1), 'ry': round(b, 1), 'rot': round(ang, 1), 'part': nm})

# ---- order strokes into steps ----
order = [nm for nm, _ in C['parts']] + [rest]
steps = {}
for nm in order:
    sel = [s for s in L if s['part'] == nm]
    main = sorted([s for s in sel if not s['detail']], key=lambda s: -s['len'])
    det = sorted([s for s in sel if s['detail']], key=lambda s: (round(s['y'] / 40), s['x']))
    steps[nm] = [{'d': s['d'], 'tone': s['tone']} for s in main]
    steps[nm + '_tex'] = [{'d': s['d'], 'tone': 'fine'} for s in det]
    fl = [f for f in fills if f['part'] == nm]
    steps[nm + '_big'] = [{'d': f['d'], 'tone': 'fill'} for f in sorted(fl, key=lambda f: -f['a']) if f['a'] >= 12]
    steps[nm + '_tex'] += [{'d': f['d'], 'tone': 'fill'} for f in sorted(fl, key=lambda f: (round(f['y'] / 40), f['x'])) if f['a'] < 12]
for k, v in [('shadeAdv', shadeAdv), ('darkAdv', darkAdv), ('pro1', shadePro1), ('pro2', shadePro2), ('pro3', shadePro3)]: steps[k] = v
for v in steps.values():
    if v: v[0]['arrow'] = 1
json.dump({'steps': steps, 'guides': guides, 'order': order, 'meta': META}, open(os.path.join(D, 'out.json'), 'w'), separators=(',', ':'))

# ---- previews ----
def render(keys, fn):
    Z = 3; img = np.full((400 * Z, 400 * Z), 253, np.uint8)
    W_ = {'line': 3, 'mid': 1.8, 'fine': 1.1, 'shade': 1.0, 'hair': .8, 'dark': 2}
    for k in keys:
        for s in steps.get(k, []):
            path = s['d']
            # sample cubic/line path coarsely
            toks = path.replace('M', ' M ').replace('C', ' C ').replace('L', ' L ').split()
            pts = []; cur = None; i = 0
            while i < len(toks):
                t = toks[i]
                if t in 'ML':
                    cur = tuple(map(float, toks[i + 1].split(','))); pts.append(cur); i += 2
                elif t == 'C':
                    c1, c2, p = [tuple(map(float, toks[i + j].split(','))) for j in (1, 2, 3)]
                    for u in np.linspace(.2, 1, 5):
                        pts.append(tuple((1 - u) ** 3 * np.array(cur) + 3 * (1 - u) ** 2 * u * np.array(c1) + 3 * (1 - u) * u * u * np.array(c2) + u ** 3 * np.array(p)))
                    cur = p; i += 4
                else: i += 1
            P = (np.array(pts) * Z).astype(np.int32)
            (cv2.fillPoly(img,[P],60) if s['tone']=='fill' else None); cv2.polylines(img, [P], False, 40 if s['tone'] in ('line', 'mid', 'dark') else 90, max(1, int(round(W_.get(s['tone'], 1) * Z * .6))), cv2.LINE_AA)
    cv2.imwrite(os.path.join(D, fn), img)
base = [k for nm in order for k in (nm, nm + '_big')]
render(base + ['shadeAdv', 'darkAdv'], 'preview_adv.png')
render(base + [nm + '_tex' for nm in order] + ['pro1', 'pro2', 'pro3'], 'preview.png')
cnt = {k: len(v) for k, v in steps.items() if v}
print(D, 'scale', round(S, 3), cnt, 'total', sum(cnt.values()))
