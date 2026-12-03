# 짐선생(안내 의사) + 케틀벨 펫 픽셀 그림 (D154). 의사 24x24 칸(몸 16칸 + 양옆 4칸), 펫 14x20 칸.
# python3 docgen.py  →  ../../src/51-kb.js  (sheet.py 가 한눈에 보는 그림을 만든다)
import json, os
PAL = {'K':'#1d2a30','s':'#f9d3b0','d':'#dba57f','p':'#ee9a9a','W':'#f6f9f9','w':'#bfcfd1',
 'T':'#0b7a80','g':'#55636b','G':'#a9b6bc','n':'#33424c','b':'#4a3326','h':'#2b2b33','j':'#45454f',
 'm':'#b7505a','M':'#7a1f30','R':'#ff6b6b','Y':'#ffc83d','B':'#5cc4ff','E':'#6fdc8c','V':'#b28cff',
 'O':'#074f53','A':'#0b7a80','L':'#3ea6ab','X':'#ffffff','Z':'#14232a33'}
HEAD = ["....KKKKKKK.....","...KhhhhhhhKK...","..KhhhhhhhhhhK..",".KhhhhhhhhhhhhK.",".KhhhhhhhhhhhjK.",
 ".KhsshhhhsssshK.",".KhssssssssssjK.",".KsssKssssKsssK.",".KsssKssssKsssK.",".KspsssssssspsK.",
 "..KssssmmssssK..","...KKssssssKK..."]
BODY = ["..KWWKddddKWWK..",".KWWWgTTTTgWWWK.",".KWWWgTTTTgWWwK.","KWWWWTgTTgTWWwWK","KWWWWTTggTTWWwWK",
 "KsWWWTTGGTTWWWsK","KsKWWWTTTTWWWKsK",".KKWWWKnnKWWWKK.","..KwwwKnnKwwwK..","....KnnK.KnnK...",
 "....KbbK.KbbK...","....KKKK.KKKK..."]
BHEAD = ["....KKKKKKK.....","...KhhhhhhhKK...","..KhhhhhhhhhhK..",".KhhhhhhhhhhhhK.",".KhhhhhhhhhhhjK.",
 ".KhhhhhhhhhhhjK.",".KhhhhhhhhhhhjK.",".KshhhhhhhhhjsK.",".KshhhhhhhhhjsK.",".KhhhhhhhhhhjjK.",
 "..KhhhhhhhhjjK..","...KKKssssKKK..."]
BBODY = ["..KWWWwwwwWWWK..",".KWWWWWWWWWWWWK.",".KWWWWWWWWWWWwK.","KWWWWWWWWWWWWwWK","KWWWWWWWWWWWWwWK",
 "KsWWWWWWWWWWWWsK","KsKWWWWWWWWWWKsK",".KKWWWWwwWWWWKK.","..KwwwwKKwwwwK..","....KnnK.KnnK...",
 "....KbbK.KbbK...","....KKKK.KKKK..."]
P = 4
def grid(head, body): return [list('.'*P + r + '.'*P) for r in head + body]
def put(g, x, y, block):
    for dy, row in enumerate(block):
        for dx, c in enumerate(row):
            if c != ' ' and 0 <= y+dy < 24 and 0 <= x+dx < 24: g[y+dy][x+dx] = c
def eyes(g, kind):
    for ex in (P+5, P+10):
        g[7][ex] = g[8][ex] = 's'
        if kind == 'open': g[7][ex] = g[8][ex] = 'K'
        elif kind == 'shut': g[8][ex-1] = g[8][ex] = 'K'
        elif kind == 'happy': g[7][ex] = 'K'; g[8][ex-1] = g[8][ex+1] = 'K'
def mouth(g, kind):
    for x in range(P+6, P+10): g[10][x] = 's'
    g[11][P+7] = g[11][P+8] = 's'
    if kind == 'smile': g[10][P+7] = g[10][P+8] = 'm'
    elif kind == 'open': g[10][P+7] = g[10][P+8] = 'M'; g[11][P+7] = g[11][P+8] = 'm'
# 손 흔드는 팔 (12/03 10:27 "팔을 든게 지금 되게 부자연스럽다 다시 해줘"): 어깨에서 비스듬히 위로, 소매 3칸 굵기. [(y, x, 글자)]
WAVE = ([(6,21,'KK'),(7,20,'KssK'),(8,20,'KssK'),(9,19,'KWWWK'),(10,18,'KWWWK'),(11,17,'KWWWK'),(12,17,'KWWWK'),(13,18,'WWK')],
        [(5,20,'KK'),(6,19,'KssK'),(7,19,'KssK'),(8,19,'KWWK'),(9,19,'KWWWK'),(10,18,'KWWWK'),(11,17,'KWWWK'),(12,17,'KWWWK'),(13,18,'WWK')])
def drop_side(g, mir):  # 든 팔 쪽 몸 옆에 남아 있던 내린 팔(소매·손)을 지운다 (12/03 10:30)
    X = (lambda x: 23 - x) if mir else (lambda x: x)
    for y in (15, 16, 17): g[y][X(P+15)] = '.'; g[y][X(P+14)] = 'K'
    g[18][X(P+15)] = '.'; g[18][X(P+14)] = '.'; g[19][X(P+14)] = '.'
def arm_r(g, tilt=0):
    drop_side(g, False)
    for y, x, s in WAVE[tilt]:
        for i, c in enumerate(s):
            if x + i < 24: g[y][x+i] = c
def arm_l(g, tilt=0):
    drop_side(g, True)
    for y, x, s in WAVE[tilt]:
        for i, c in enumerate(s):
            if x + i < 24: g[y][23-(x+i)] = c
def shift_up(g, n=1):
    body = g[:21]; legs = g[21:]
    g2 = body[n:] + [list('.'*24) for _ in range(n)]
    return g2[:21-0] + legs if False else body[n:21] + [r[:] for r in g[21-n:21]] + legs
def walk_legs(g):
    g[21] = list('.'*P + "....KnnK.KnnK..." + '.'*P); g[22] = list('.'*P + "....KbbK.KnnK..." + '.'*P)
    g[23] = list('.'*P + "....KKKK.KbbK..." + '.'*P)
def front(e='open', m='smile'):
    g = grid(HEAD, BODY); eyes(g, e); mouth(g, m); return g
def confetti(g, k):
    spots = [[(2,3,'R'),(20,2,'Y'),(1,10,'B'),(22,9,'E'),(4,1,'V')],[(3,5,'Y'),(21,4,'R'),(2,12,'V'),(21,11,'B'),(6,0,'E')],
             [(1,7,'E'),(22,6,'V'),(3,14,'R'),(20,13,'Y'),(17,0,'B')],[(2,9,'V'),(20,8,'B'),(1,16,'Y'),(22,15,'R'),(8,1,'R')]][k]
    for x, y, c in spots:
        if g[y][x] == '.': g[y][x] = c
S = lambda g: [''.join(r) for r in g]
FR = {}
FR['front'] = [S(front())]
FR['idle'] = [S(front()), S(front('shut'))]
FR['talk'] = [S(front(m='smile')), S(front(m='open'))]
a = front(m='open'); arm_r(a); b = front(m='open'); arm_r(b, 1); FR['hello'] = [S(a), S(b)]
a = front(); b = shift_up(front()); walk_legs(b); FR['walk'] = [S(a), S(b)]
def yay(hop):  # 만세: 두 팔을 같은 소매로 비스듬히 위로 (12/03 10:28 "만세도 넣어줘 그냥")
    g = front('open', 'open'); arm_r(g, hop); arm_l(g, hop)
    return g
FR['yay'] = [S(yay(0)), S(yay(1))]
# 케틀벨 펫: 앱 아이콘 모양·색 그대로(흰 몸, 진청록 테두리·입). 12/03 09:56 "케틀벨 기존 흰색으로 돌려놔줘"
# 펫 픽셀 한 칸 = 짐선생 픽셀 한 칸 (12/03 10:32 "픽셀 크기가 둘이 비슷했으면 해 크기는 최대한 두고"). 9x9 칸, 캔버스 11x14
PET_N = ["...AAA...","..AXXXA..",".AXAAAXA.",".AXAAAXA.","AXXXXXXXA","AXKXXXKXA","AXXXAXXXA",".AXXXXXA.","..AAAAA.."]
PET_S = ["....AAA....","...AXXXA...","..AXAAAXA..",".AXXXXXXXA.","AXXKXXXKXXA","AXXXXAXXXXA",".AAAAAAAAA."]
# 뛰는 장면 14장 (D158, 12/03 11:06 "쉬었을 때 너무 땅과 떨어져있는 것 같아 … 의사랑 움직이는 분할 맞춰줄래?"):
# 캔버스 11x13, 맨 아래 줄이 땅. 쉴 때·납작할 때는 땅에 붙고, 뛸 때는 1칸씩 올라갔다 내려온다(짐선생처럼 한 장에 1픽셀).
# 납작 → 1 → 2 → 3 → 4 → 4 → 3 → 2 → 1 → 납작 → 쉼 ×4 (한 장 0.15초 = 짐선생 걷기와 같음)
PH = 13
def pet(rows, h):
    g = [list('.'*11) for _ in range(PH)]
    top = PH - len(rows) - h
    for y, r in enumerate(rows):
        off = (11 - len(r)) // 2
        for x, c in enumerate(r):
            if c != '.': g[top+y][off+x] = c
    if h >= 1:
        w = max(1, 4 - h // 2)
        for x in range(5 - w, 6 + w):
            if g[PH-1][x] == '.': g[PH-1][x] = 'Z'
    return S(g)
PET_SEQ = ['s', 1, 2, 3, 4, 4, 3, 2, 1, 's', 0, 0, 0, 0]
PET = [pet(PET_S, 0) if h == 's' else pet(PET_N, h) for h in PET_SEQ]
def pack(rows):
    out = []
    for r in rows:
        s, i = '', 0
        while i < len(r):
            j = i
            while j < len(r) and r[j] == r[i]: j += 1
            s += (str(j-i) if j-i > 1 else '') + r[i]; i = j
        out.append(s)
    return '/'.join(out)
if __name__ == '__main__':
    json.dump({'FR': FR, 'PET': PET, 'PAL': PAL}, open('doc.json', 'w'), ensure_ascii=False)
    fr = {k: [pack(f) for f in v] for k, v in FR.items()}
    js = open('head.js', encoding='utf-8').read()
    js += 'const KB_PAL=' + json.dumps(PAL) + ';\nconst KB_N=24;\nconst KB_FR=' + json.dumps(fr) + ';\n'
    js += 'const PET_FR=' + json.dumps([pack(f) for f in PET]) + ';\n' + open('tail.js', encoding='utf-8').read()
    open(os.path.join(os.path.dirname(__file__) or '.', '../../src/51-kb.js'), 'w', encoding='utf-8').write(js)
