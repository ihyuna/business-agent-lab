# 짝꿍 노란 러버덕 (D166): 14x12 칸 손으로 찍은 그림. 실행하면 51-kb.js DUCK_FR에 넣는 압축 줄을 출력하고 /tmp/pd 에 확대 그림을 저장한다
from PIL import Image
rows=[
"......KKKK....",
".....KuqquK...",
"....KuquuuuK..",
"....KuuuKuuKKK",
"....KuuuupKooK",
".K..KuuuuuKrrK",
"KuK.KuuuuuuKK.",
"KuuKKuuuuuuuK.",
"KuuuuvvvvuuuK.",
".KuuuuuuuuuvK.",
".KvvvvvvvvvvK.",
"..KKKKKKKKKK..",
]
assert all(len(r)==14 for r in rows)
PAL={'K':'#1d2a30','u':'#ffd43b','v':'#f0a92a','q':'#fff3a3','o':'#ff8a3d','r':'#e0661f','p':'#ee9a9a'}
def rle(r):
    o='';i=0
    while i<len(r):
        j=i
        while j<len(r) and r[j]==r[i]: j+=1
        n=j-i;o+=(str(n) if n>1 else '')+r[i];i=j
    return o
print('/'.join(rle(r) for r in rows))
im=Image.new('RGBA',(14,12),(0,0,0,0))
for y,r in enumerate(rows):
    for x,c in enumerate(r):
        if c in PAL: im.putpixel((x,y),tuple(int(PAL[c][i:i+2],16) for i in (1,3,5))+(255,))
im.resize((280,240),Image.NEAREST).save('/tmp/duck-pet.png'); pass
