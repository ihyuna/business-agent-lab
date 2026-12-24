# GYMNOTE 케틀벨 픽셀 캐릭터 (앞·옆·뒤 + 동작). 34x34 칸, 층마다 테두리를 따로 그린다.
import json, sys
W = H = 34
OX, OY = 4, 5
PAL = {
 'O': '#0a3b40', 'T': '#0B7A80', 'S': '#08646a', 'L': '#3ea6ab', 'H': '#c8f2f2',
 'K': '#101418', 'W': '#ffffff', 'P': '#f59ab0', 'M': '#7a1f30',
 'R': '#ff6b6b', 'Y': '#ffc83d', 'B': '#5cc4ff', 'G': '#6fdc8c', 'V': '#b28cff', 'C': '#fff3c4', 'N': '#e8505b',
}

def ell(cx, cy, rx, ry):
    return {(x, y) for x in range(-4, W + 4) for y in range(-4, H + 4) if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1}
def rect(x0, y0, w, h): return {(x, y) for x in range(x0, x0 + w) for y in range(y0, y0 + h)}
def mirror(m, cx2): return {(cx2 - 1 - x, y) for (x, y) in m}

class Canvas:
    def __init__(s): s.px = {}
    def layer(s, mask, fill, outline=True):
        if outline:
            for (x, y) in mask:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q = (x + dx, y + dy)
                    if q not in mask: s.px[q] = 'O'
        for p in mask: s.px[p] = fill(p) if callable(fill) else fill
    def put(s, pts, c):
        for p in pts: s.px[p] = c
    def rows(s): return [''.join(s.px.get((x, y), '.') for x in range(W)) for y in range(H)]

CX = OX + 13  # 몸 가운데(칸 경계)
def body_mask(rx=9.3, dy=0, cx=CX):
    m = ell(cx, OY + 15 + dy, rx, 8.4)
    return {(x, y) for (x, y) in m if y <= OY + 21 + dy}
def body_fill(rx=9.3, dy=0, flip=False, cx=CX):
    cy = OY + 15 + dy
    def f(p):
        x, y = p
        u, v = (x + .5 - cx) / rx, (y + .5 - cy) / 8.4
        if y >= OY + 21 + dy: return 'S'
        if flip: u = -u
        d = (u + .5) ** 2 + (v + .62) ** 2
        if d < .025: return 'H'
        if d < .08: return 'L'
        if u + v > .98: return 'S'
        return 'T'
    return f
def handle_mask(rx_o=6.6, rx_i=4.0, dy=0, cx=CX):
    cy = OY + 7 + dy
    return {(x, y) for (x, y) in ell(cx, cy, rx_o, 6.6) - ell(cx, cy, rx_i, 4.2) if y <= OY + 9 + dy}
def handle_fill(p): return 'L' if p[1] <= OY + 2 else 'T'
def leg(c, x, dy=0, toe=0):
    y = OY + 21 + dy
    m = rect(x, y, 3, 3) | ({(x + 3, y + 2)} if toe > 0 else set()) | ({(x - 1, y + 2)} if toe < 0 else set())
    c.layer(m, lambda p: 'S' if p[1] == y + 2 else 'T')

# ---------- 얼굴 ----------
def eyes(c, xs, ey, kind):
    for ex in xs:
        if kind == 'open': c.put(rect(ex, ey, 2, 3), 'K'); c.put({(ex, ey)}, 'W')
        elif kind == 'shut': c.put({(ex - 1, ey + 2), (ex, ey + 2), (ex + 1, ey + 2), (ex + 2, ey + 2)} - {(ex - 1, ey + 2), (ex + 2, ey + 2)} | {(ex - 1, ey + 1), (ex + 2, ey + 1)}, 'K')
        elif kind == 'happy': c.put({(ex - 1, ey + 2), (ex, ey + 1), (ex + 1, ey + 1), (ex + 2, ey + 2)}, 'K')
def mouth(c, mx, my, kind):
    if kind == 'smile': c.put({(mx, my + 1), (mx + 1, my + 1), (mx - 1, my), (mx + 2, my)}, 'K')
    elif kind == 'open':
        c.put(rect(mx, my, 2, 2), 'M'); c.put({(mx - 1, my), (mx + 2, my), (mx - 1, my + 1), (mx + 2, my + 1), (mx, my + 2), (mx + 1, my + 2)}, 'K')
    elif kind == 'big':
        c.put(rect(mx - 1, my, 4, 2), 'M'); c.put({(mx, my + 1), (mx + 1, my + 1)}, 'N')
        c.put({(mx - 2, my), (mx + 3, my), (mx - 1, my + 2), (mx, my + 2), (mx + 1, my + 2), (mx + 2, my + 2), (mx - 2, my + 1), (mx + 3, my + 1)}, 'K')
def cheeks(c, pts): c.put(pts, 'P')

def face_front(c, dy, e, m):
    ey = OY + 12 + dy
    eyes(c, (OX + 8, OX + 16), ey, e)
    mouth(c, OX + 12, OY + 16 + dy, m)
    cheeks(c, {(OX + 6, OY + 16 + dy), (OX + 7, OY + 16 + dy), (OX + 18, OY + 16 + dy), (OX + 19, OY + 16 + dy)})
def face_side(c, dy, e, m):  # 3/4 오른쪽 보기
    ey = OY + 12 + dy
    eyes(c, (OX + 12, OX + 19), ey, e)
    mouth(c, OX + 16, OY + 16 + dy, m)
    cheeks(c, {(OX + 10, OY + 16 + dy), (OX + 11, OY + 16 + dy), (OX + 21, OY + 16 + dy)})

# ---------- 팔 (왼쪽 기준, R 은 거울) ----------
ARM = {
 'down':  lambda dy: rect(OX + 0, OY + 15 + dy, 2, 2) | {(OX + 1, OY + 17 + dy)},
 'up':    lambda dy: rect(OX + 0, OY + 9 + dy, 2, 2) | rect(OX + 1, OY + 11 + dy, 2, 2) | {(OX + 2, OY + 13 + dy)},
 'up2':   lambda dy: rect(OX - 1, OY + 7 + dy, 2, 2) | rect(OX + 0, OY + 9 + dy, 2, 2) | rect(OX + 1, OY + 11 + dy, 2, 2),
 'wave1': lambda dy: rect(OX - 1, OY + 8 + dy, 2, 3) | rect(OX + 0, OY + 11 + dy, 2, 2) | {(OX + 1, OY + 13 + dy)},
 'wave2': lambda dy: rect(OX - 3, OY + 10 + dy, 2, 2) | rect(OX - 2, OY + 12 + dy, 2, 2) | rect(OX - 1, OY + 13 + dy, 2, 2),
 'hip':   lambda dy: rect(OX + 0, OY + 13 + dy, 2, 2) | rect(OX + 1, OY + 15 + dy, 2, 2),
}
def arm(c, side, kind, dy, cx2=2 * CX):
    m = ARM[kind](dy)
    c.layer(m if side == 'L' else mirror(m, cx2), 'T')

def front(e='open', m='smile', aL='down', aR='down', dy=0, spread=0, flip=False, extra=None, face=True):
    c = Canvas()
    leg(c, OX + 7 - spread, dy, -1 if spread else 0); leg(c, OX + 16 + spread, dy, 1 if spread else 0)
    c.layer(handle_mask(dy=dy), handle_fill)
    c.layer(body_mask(dy=dy), body_fill(dy=dy, flip=flip))
    if face: face_front(c, dy, e, m)
    arm(c, 'L', aL, dy); arm(c, 'R', aR, dy)
    if extra: extra(c)
    return c.rows()

def side(e='open', m='smile', a='down', walk=None, dy=0):
    c = Canvas(); cx = CX
    # 다리: 걸음
    if walk is None: leg(c, OX + 9, dy, 1); leg(c, OX + 15, dy, 1)
    elif walk == 0: leg(c, OX + 7, dy, 1); leg(c, OX + 16, dy, 1)
    else: leg(c, OX + 10, dy, 1); leg(c, OX + 13, dy, 1)
    # 뒤팔(왼쪽, 몸 뒤)
    c.layer(rect(OX + 1, OY + 15 + dy, 2, 2), 'S')
    c.layer(handle_mask(4.6, 2.2, dy, cx - 1), handle_fill)
    c.layer(body_mask(8.9, dy, cx), body_fill(8.9, dy, cx=cx))
    face_side(c, dy, e, m)
    fa = {
      'down':  rect(OX + 24, OY + 15 + dy, 2, 2) | {(OX + 24, OY + 17 + dy)},
      'talk0': rect(OX + 24, OY + 13 + dy, 2, 2) | rect(OX + 25, OY + 11 + dy, 2, 2),
      'talk1': rect(OX + 24, OY + 14 + dy, 2, 2) | rect(OX + 26, OY + 13 + dy, 2, 2),
      'swing': rect(OX + 24, OY + 14 + dy, 2, 2) | {(OX + 26, OY + 15 + dy)},
    }[a]
    c.layer(fa, 'T')
    return c.rows()

def back(a='down', dy=0):
    c = Canvas()
    leg(c, OX + 7, dy); leg(c, OX + 16, dy)
    arm(c, 'L', 'down', dy)
    c.layer(handle_mask(dy=dy), handle_fill)
    c.layer(body_mask(dy=dy), body_fill(dy=dy, flip=True))
    if a == 'down': arm(c, 'R', 'down', dy)
    else:
        k = {'p0': lambda d: rect(OX - 1, OY + 7 + d, 2, 2) | rect(OX + 0, OY + 9 + d, 2, 2) | rect(OX + 1, OY + 11 + d, 2, 2),
             'p1': lambda d: rect(OX - 2, OY + 8 + d, 2, 2) | rect(OX + 0, OY + 9 + d, 2, 2) | rect(OX + 1, OY + 11 + d, 2, 2)}[a](dy)
        c.layer(mirror(k, 2 * CX), 'T')
    return c.rows()

def popper(c, burst):
    # 오른손 위 작은 폭죽 고깔(노랑·빨강 줄무늬), 끝에서 터진다
    cone = {(x, y + 3) for (x, y) in {(29, 10), (30, 9), (30, 10), (31, 8), (31, 9), (32, 7), (32, 8), (31, 7), (30, 8), (29, 9)}}
    c.layer(cone, lambda p: 'R' if (p[0] + p[1]) % 3 == 0 else 'Y')
    tx, ty = 31, 7
    sp = {
      1: {'C': [(0, 0), (1, 1), (-1, 1)], 'Y': [(0, -1)], 'R': [(-2, 0)], 'B': [(2, 0)]},
      2: {'R': [(-6, -1), (-3, -3), (1, -4), (2, 2)], 'Y': [(-1, -2), (-4, 2), (-7, -4), (0, 1)], 'B': [(-2, 0), (-5, -3), (1, -1)], 'G': [(-8, 0), (-3, -1)], 'V': [(-1, -4), (-6, 2)], 'C': [(-4, -1)]},
      3: {'R': [(-9, 4), (-5, 6), (-1, 5)], 'Y': [(-7, 7), (-3, 8), (-10, 1)], 'B': [(-11, 6), (-2, 2)], 'G': [(-6, 3), (0, 7)], 'V': [(-8, 9), (-4, 4)]},
    }.get(burst, {})
    for col, ps in sp.items():
        for (dx, dy) in ps:
            pts = [(tx + dx, ty + dy)]
            if burst == 2 and col in 'RYB': pts.append((tx + dx + 1, ty + dy))
            c.put([p for p in pts if 0 <= p[0] < W and 0 <= p[1] < H], col)

def party(burst):
    return front('happy', 'big', 'hip' if burst == 0 else 'up', 'up', extra=lambda c: popper(c, burst))

FR = {
 'front': [front()],
 'side':  [side()],
 'back':  [back()],
 'hello': [front('open', 'big', 'down', 'wave1'), front('open', 'big', 'down', 'wave2')],
 'idle':  [front(), front('shut')],
 'talk':  [side('open', 'smile', 'talk0'), side('open', 'open', 'talk1')],
 'walk':  [side(a='swing', walk=0), side(a='down', walk=1, dy=-1)],
 'look':  [back('p0'), back('p1')],
 'yay':   [front('happy', 'big', 'up', 'up'), front('happy', 'big', 'up2', 'up2', dy=-2, spread=1)],
 'party': [party(0), party(1), party(2), party(3)],
}
json.dump({'W': W, 'H': H, 'pal': PAL, 'fr': FR}, open(sys.argv[1], 'w'), ensure_ascii=False)
print('frames', {k: len(v) for k, v in FR.items()})
