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
 ".KhhhhhhhhhhhjK.",".KhhhhhhhhhhhjK.",".KshhhhhhhhhhsK.",".KshhhhhhhhhhsK.",".KhhhhhhhhhhhjK.",
 "..KhhhhhhhhhjK..","...KKddddddKK..."]
BBODY = ["..KWWWWWWWWWWK..",".KWWWWWWWWWWWWK.",".KWWWWWWWWWWWwK.","KWWWWWWwWWWWWwWK","KWWWWWWwWWWWWwWK",
 "KsWWWWWwWWWWWWsK","KsKWWWWwWWWWWKsK",".KKWWWWwWWWWWKK.","..KwwwwwwwwwwK..","....KnnK.KnnK...",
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
    if kind == 'smile': g[10][P+7] = g[10][P+8] = 'm'
    elif kind == 'open': g[10][P+6] = g[10][P+9] = 'K'; g[10][P+7] = g[10][P+8] = 'M'
ARM = ["   KK ","  KssK","  KssK","  KWWK","  KWWK","KKKWWK","WWWWWK","WWWWWK"," KKKKK"]
ARM_T = ["  KK  "," KssK "," KssK ","  KWWK","  KWWK","KKKWWK","WWWWWK","WWWWWK"," KKKKK"]
def arm_pts(tilt):
    out = []
    for dy, row in enumerate(ARM_T if tilt else ARM):
        for dx, c in enumerate(row):
            if c != ' ': out.append((P + 14 + dx, 6 + dy, c))
    return out
def arm_r(g, tilt=0):  # 오른손(보는 사람 기준 오른쪽)을 든다
    for y in (17, 18): g[y][P+14] = 'W'
    for x, y, c in arm_pts(tilt):
        if x < 24: g[y][x] = c
def arm_l(g, tilt=0):
    for y in (17, 18): g[y][P+1] = 'W'
    for x, y, c in arm_pts(tilt): g[y][23 - x] = c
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
g = grid(BHEAD, BBODY); FR['back'] = [S(g)]
FR['idle'] = [S(front()), S(front('shut'))]
FR['talk'] = [S(front(m='smile')), S(front(m='open'))]
a = front(m='open'); arm_r(a); b = front(m='open'); arm_r(b, 1); FR['hello'] = [S(a), S(b)]
a = front(); b = shift_up(front()); walk_legs(b); FR['walk'] = [S(a), S(b)]
a = grid(BHEAD, BBODY); arm_r(a); b = grid(BHEAD, BBODY); arm_r(b, 1); FR['look'] = [S(a), S(b)]
def yay(hop):
    g = front('happy', 'open'); arm_r(g); arm_l(g)
    return shift_up(g) if hop else g
FR['yay'] = [S(yay(0)), S(yay(1))]
FR['party'] = []
for k in range(4):
    g = yay(k % 2); confetti(g, k); FR['party'].append(S(g))
# 케틀벨 펫: 앱 아이콘 모양 그대로, 진청록 몸 (2026-12-03 이현아 "케틀벨은 우리 키색깔로 칠해줘")
PET_N = ["....OOOO....","...OAAAAO...","..OAO..OAO..","..OAO..OAO..",".OAAAAAAAAO.","OAALAAAAAAAO",
         "OAAXAAAAXAAO","OAAXAAAAXAAO","OAAAAAAAAAAO","OAAAAXXAAAAO",".OAAAAAAAAO.","..OOOOOOOO.."]
PET_S = [".....OOOO.....","....OAAAAO....","...OAO..OAO...","...OAO..OAO...",".OAAAAAAAAAO..","OAALAAAAAAAAO.",
         "OAAXAAAAAXAAO.","OAAAAXXXAAAAO.",".OAAAAAAAAAO..","..OOOOOOOOO..."]
def pet(rows, top, shadow):
    g = [list('.'*14) for _ in range(20)]
    for y, r in enumerate(rows):
        off = (14 - len(r)) // 2
        for x, c in enumerate(r):
            if c != '.': g[top+y][off+x] = c
    for x in range(7 - shadow, 7 + shadow): 
        if g[19][x] == '.': g[19][x] = 'Z'
    return S(g)
PET = [pet(PET_S, 9, 5), pet(PET_N, 5, 4), pet(PET_N, 1, 2), pet(PET_N, 5, 4)]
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
