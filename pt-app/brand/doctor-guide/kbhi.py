# 안내 케틀벨 잘게 (D167, 2026-12-08 23:25 이현아 '도트를 좀 더 쪼개봐 사이즈가 커진 만큼'):
# 예전 11x13 칸 14장(납작 → 오름 → 맨 위 → 내림 → 납작 → 쉼 4장)과 같은 높이·그림자 순서를 22x26 칸(두 배)으로 다시 찍는다.
# 모양: 흰 몸(X) + 진청록 테두리(A) + 손잡이 고리(가운데 뚫림) + 점 눈(K 2x2) + 작은 입(A), 오른쪽 아래 연한 그늘(y).
# 실행하면 51-kb.js 의 PET_FR 에 넣는 JSON 배열을 출력하고 /tmp/kbhi.png 에 14장을 늘어놓아 저장한다.
import json
W,H=22,26
# 예전 그림의 (아래 줄, 납작, 그림자 칸 수) 14장
OLD=[(12,1,0),(11,0,9),(10,0,7),(9,0,7),(8,0,5),(8,0,5),(9,0,7),(10,0,7),(11,0,9),(12,1,0),(12,0,0),(12,0,0),(12,0,0),(12,0,0)]
def E(cx,cy,rx,ry): return lambda x,y:((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1
def frame(b,sq,sw):
    bot=2*b+2  # 아래 테두리 바로 아래 줄
    if sq: body=E(11,bot-5.2,10.2,5.2); hc=bot-11.2; ho=E(11,hc,5.8,3.7); hi=E(11,hc,3.0,1.6); cy=bot-5.6
    else:  body=E(11,bot-6.8,8.7,6.8); hc=bot-14.2; ho=E(11,hc,5.2,4.4); hi=E(11,hc,2.7,2.2); cy=bot-7.2
    g=[['.']*W for _ in range(H)]; order={}
    for i,(n,f) in enumerate([('H',lambda x,y:ho(x,y) and not hi(x,y)),('B',body)]):
        for y in range(H):
            for x in range(W):
                if f(x,y): g[y][x]=n; order[(x,y)]=i
    at=lambda y,x:g[y][x] if 0<=y<H and 0<=x<W else '.'
    out=[['.']*W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            a=g[y][x]
            if a=='.': continue
            line=False
            for dy,dx in((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
                c=at(y+dy,x+dx)
                if c=='.' or (c!=a and order[(x,y)]<order.get((x+dx,y+dy),-1)): line=True;break
            out[y][x]='A' if line else 'X'
    # 몸 오른쪽 아래 연한 그늘: 테두리 안쪽 한 줄
    for y in range(H):
        for x in range(W):
            if out[y][x]=='X' and g[y][x]=='B' and (out[y][x+1] if x+1<W else '.')=='A' and y>cy or (out[y][x]=='X' and g[y][x]=='B' and (out[y+1][x] if y+1<H else '.')=='A'):
                out[y][x]='y'
    # 눈(2x2)과 입
    ey=int(round(cy))-1
    for ex in (6,14):
        for dx in (0,1):
            for dy in (0,1): out[ey+dy][ex+dx]='K'
    out[ey+3][10]='A'; out[ey+3][11]='A'
    # 그림자
    if sw:
        for x in range(W):
            if abs(x+.5-11)<=sw: out[H-1][x]='Z'
    return [''.join(r) for r in out]
def rle(r):
    o='';i=0
    while i<len(r):
        j=i
        while j<len(r) and r[j]==r[i]: j+=1
        n=j-i;o+=(str(n) if n>1 else '')+r[i];i=j
    return o
FR=[frame(*f) for f in OLD]
print(json.dumps(['/'.join(rle(r) for r in f) for f in FR]))
try:
    from PIL import Image
    PAL={'A':'#0b7a80','X':'#ffffff','K':'#1d2a30','y':'#e4ecee','Z':'#c9cfd2'}
    sheet=Image.new('RGB',(len(FR)*(W*8+8),H*8),'#8a9499')
    for i,f in enumerate(FR):
        for y,r in enumerate(f):
            for x,c in enumerate(r):
                if c in PAL:
                    for yy in range(8):
                        for xx in range(8): sheet.putpixel((i*(W*8+8)+x*8+xx,y*8+yy),tuple(int(PAL[c][k:k+2],16) for k in (1,3,5)))
    sheet.save('/tmp/kbhi.png')
except ImportError: pass
