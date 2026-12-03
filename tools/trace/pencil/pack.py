"""Pack a traced drawing (out.json) into a compact string form for lessons.js.

Numbers are written as characters from A (64 symbols). Small steps take one character;
bigger ones are written as '~' followed by two characters.
  Lines:   tone letter, then the first point (x2) and each later point as a step from the one before (x2).
  Shading: per layer [tone, angle, gap, o0, a0, string]; each mark is: lines skipped, start along the line, length (all in half units).
The decoder is unpack() in lessons.js."""
import json, re, sys
A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
TC = {'line': 'l', 'mid': 'm', 'fine': 'f', 'fill': 'F', 'shade': 's', 'hair': 'h'}

def big(v):  # 0..4095
    assert 0 <= v < 4096, v
    return '~' + A[v // 64] + A[v % 64]
def sgn(v):  # small signed step, else escaped with an offset of 2048
    return A[v + 31] if -31 <= v <= 31 else big(v + 2048)
def uns(v):  # unsigned, one char below 63
    return A[v] if 0 <= v < 63 else big(v)

def pts(d):
    nums = [float(x) for x in re.findall(r'-?\d+\.?\d*', d)]
    if ' C' in d:
        P = [nums[0], nums[1]]; rest = nums[2:]
        for i in range(0, len(rest), 6): P += rest[i + 4:i + 6]
        return P
    return nums

def line(s):
    P = [round(x * 2) for x in pts(s['d'])]
    out = TC[s['tone']] + big(P[0] + 200) + big(P[1] + 200)
    for i in range(2, len(P), 2):
        out += sgn(P[i] - P[i - 2]) + sgn(P[i + 1] - P[i - 1])
    return out

def pack(k):
    D = json.load(open(f'{k}/out.json')); out = {}
    for sk, v in D['steps'].items():
        if not v: continue
        if 'meta' in v[0]:
            m = D['meta'][v[0]['meta']]; s = ''; prev = 0
            for oi, j, kk in m['segs']:
                s += uns(oi - prev) + big(round(j / 2)) + uns(round((kk - j) / 2)); prev = oi
            out[sk] = [TC[v[0]['tone']], m['angle'], m['gap'], round(m['o0'], 2), round(m['a0'], 2), s]
        else:
            out[sk] = [line(s) for s in v]
    return {'s': out, 'g': [[round(g['cx']), round(g['cy']), round(g['rx']), round(g['ry']), round(g['rot'])] for g in D['guides']]}

if __name__ == '__main__':
    tot = 0
    for k in sys.argv[1:]:
        js = json.dumps(pack(k), separators=(',', ':')); open(f'{k}/pack.json', 'w').write(js); tot += len(js); print(k, len(js) // 1024)
    print('total', tot // 1024)
