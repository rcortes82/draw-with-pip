"""Build the Advanced and Pro unicorn steps from the traced strokes. Writes uni_trace.js."""
import json, numpy as np, cv2
D = json.load(open('strokes_g.json'))
L, A = D['lines'], D['areas']

# ink mask on the 400 canvas, to keep extra shading in the white gaps between lines
g = cv2.imread('src.png', cv2.IMREAD_GRAYSCALE)
UP = 3; g = cv2.resize(g, (g.shape[1] * UP, g.shape[0] * UP), interpolation=cv2.INTER_CUBIC)
ink = (g < 140).astype(np.uint8)
ys, xs = np.nonzero(ink); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
S = min(384 / (x1 - x0), 384 / (y1 - y0)); OX = 200 - (x0 + x1) / 2 * S; OY = 200 - (y0 + y1) / 2 * S
M = 4  # canvas mask at 4 px per canvas unit
canvas = np.zeros((400 * M, 400 * M), np.uint8)
inkr = cv2.resize(ink * 255, (int(ink.shape[1] * S * M), int(ink.shape[0] * S * M)), interpolation=cv2.INTER_AREA)
ox, oy = int(OX * M), int(OY * M)
h, w = inkr.shape; canvas[max(0, oy):oy + h, max(0, ox):ox + w] = inkr[max(0, -oy):, max(0, -ox):][:400 * M - max(0, oy), :400 * M - max(0, ox)]
inkc = (canvas > 60).astype(np.uint8)
# inside of the unicorn: close small gaps in the outline, then flood the outside from a corner
closed = cv2.morphologyEx(inkc, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
ff = closed.copy(); mask = np.zeros((ff.shape[0] + 2, ff.shape[1] + 2), np.uint8); cv2.floodFill(ff, mask, (0, 0), 2)
interior = (ff != 2).astype(np.uint8)
interior = cv2.erode(interior, np.ones((7, 7), np.uint8))
canvas = cv2.dilate(inkc, np.ones((5, 5), np.uint8))  # keep a little gap from the ink
rng = np.random.default_rng(3)

def gap_hatch(poly, angle, gap, tone, minlen=2.5):
    """Parallel lines across a polygon, broken wherever they would touch an ink line."""
    pm = np.zeros(canvas.shape, np.float32); cv2.fillPoly(pm, [np.array(poly, np.int32) * M], 1.0)
    pm = cv2.GaussianBlur(pm, (0, 0), 7 * M)  # soft edges
    free = interior & (1 - canvas)
    t = np.deg2rad(angle); dx, dy = np.cos(t), np.sin(t); nx, ny = -dy, dx
    P = np.array(poly, float); proj = P @ [nx, ny]; along = P @ [dx, dy]
    out = []
    for o in np.arange(proj.min() - 10, proj.max() + 10, gap):
        ts = np.arange(along.min() - 14, along.max() + 14, .25)
        X = ((o * nx + ts * dx) * M).astype(int); Y = ((o * ny + ts * dy) * M).astype(int)
        ok = (X >= 0) & (Y >= 0) & (X < 400 * M) & (Y < 400 * M)
        th = .3 + rng.random() * .35  # each line stops at a slightly different place: ragged, pencil-like edge
        inside = np.zeros(len(ts), bool); inside[ok] = (free[Y[ok], X[ok]] > 0) & (pm[Y[ok], X[ok]] > th)
        j = 0
        while j < len(ts):
            if inside[j]:
                k = j
                while k + 1 < len(ts) and inside[k + 1]: k += 1
                if (k - j) * .25 >= minlen:
                    out.append({'d': 'M%.1f,%.1f L%.1f,%.1f' % (X[j] / M, Y[j] / M, X[k] / M, Y[k] / M), 'tone': tone})
                j = k + 1
            else: j += 1
    return out

def tone_of(s):
    return 'line' if s['w'] >= 2.6 else 'mid' if s['w'] >= 1.4 else 'fine'

def strokes(sel, order='y'):
    sel = sorted(sel, key=lambda s: (-s['len']) if order == 'len' else (s['c'][1], s['c'][0]))
    out = [{'d': s['d'], 'tone': tone_of(s)} for s in sel]
    if out: out[0]['arrow'] = 1
    return out

G = lambda *names: [s for s in L if s['g'] in names]
thick = lambda s: s['w'] >= 2.6
steps = {}
steps['outline'] = strokes([s for s in G('head') if thick(s)] + [s for s in G('nose') if thick(s) and s['len'] > 25], 'len')
steps['ears'] = strokes(G('ear1', 'ear2'))
steps['horn'] = strokes(G('horn'))
steps['face'] = strokes([s for s in G('eye', 'nose') if not (thick(s) and s['len'] > 25)] + [s for s in G('head') if not thick(s)])
steps['forelock'] = strokes(G('forelock'))
steps['maneOut'] = strokes([s for s in G('mane') if thick(s)], 'len')
steps['strandsAdv'] = strokes([s for s in G('mane') if not thick(s) and s['len'] >= 14], 'len')
steps['strandsPro'] = strokes([s for s in G('mane') if not thick(s)], 'len')
areas = sorted(A, key=lambda a: -a['area'])
steps['areaAdv'] = [{'d': a['outline'], 'tone': 'fine'} for a in areas] + [dict(h) for a in areas for h in a['h1']]
steps['areaPro'] = [dict(h) for a in areas for h in a['h2']]
for k in ('areaAdv', 'areaPro'):
    if steps[k]: steps[k][0]['arrow'] = 1

SH = json.load(open('shade.json'))
steps['shadeAdv'] = [h for p in SH['adv'] for h in gap_hatch(p['poly'], p['angle'], p['gap'], 'shade')]
steps['shadePro'] = [h for p in SH['pro'] for h in gap_hatch(p['poly'], p['angle'], p['gap'], p.get('tone', 'hair'))]
steps['maneTone'] = [h for p in SH['mane'] for h in gap_hatch(p['poly'], p['angle'], p['gap'], 'hair', 4)]
for k in ('shadeAdv', 'shadePro', 'maneTone'):
    if steps[k]: steps[k][0]['arrow'] = 1

js = '  const UT = ' + json.dumps(steps, separators=(',', ':')) + ';\n'
open('uni_trace.js', 'w').write(js)
print({k: len(v) for k, v in steps.items()}, len(js) // 1024, 'KB')
