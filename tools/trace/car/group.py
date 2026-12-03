"""Group traced strokes into teaching steps and write a colour-coded check image."""
import json, math
D = json.load(open('strokes.json'))
L = D['lines']

def inpoly(x, y, P):
    c = False
    for i in range(len(P)):
        (x1, y1), (x2, y2) = P[i], P[i - 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c

R = json.load(open('regions.json'))
import re
def group(s):
    pts = [(float(a), float(b)) for a, b in re.findall(r'(-?\d+\.?\d*),(-?\d+\.?\d*)', s['d'])]
    best, frac = 'body', 0
    for name in R:
        k = sum(inpoly(x, y, R[name]) for x, y in pts) / len(pts)
        if k > frac: best, frac = name, k
    return best if frac >= .75 else 'body'
for s in L: s['g'] = group(s)

COL = {'spoiler': '#d33', 'glass': '#22c', 'lightL': '#0a0', 'lightR': '#0a0', 'wheelF': '#e80', 'wheelR': '#e80', 'bonnet': '#a3a', 'grille': '#0aa', 'body': '#555'}
svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="800" height="800"><rect width="400" height="400" fill="#fff"/><g fill="none" stroke-linecap="round">']
for s in L:
    svg.append('<path d="%s" stroke="%s" stroke-width="%.1f"/>' % (s['d'], COL[s['g']], 2.4 if s['w'] > 2.6 else 1.2))
for k, P in R.items():
    svg.append('<polygon points="%s" fill="none" stroke="#f0f" stroke-width=".5" stroke-dasharray="2 2"/>' % ' '.join('%d,%d' % tuple(p) for p in P))
svg.append('</g></svg>')
open('groups.svg', 'w').write('\n'.join(svg))
from collections import Counter
print(Counter(s['g'] for s in L))
json.dump(D, open('strokes_g.json', 'w'))
