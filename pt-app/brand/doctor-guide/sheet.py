import json
from PIL import Image, ImageDraw, ImageFont
d = json.load(open('doc.json')); PAL = d['PAL']
def img(rows, s):
    w, h = len(rows[0]), len(rows); im = Image.new('RGBA', (w*s, h*s), (0,0,0,0)); px = im.load()
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c == '.': continue
            v = PAL[c]; col = tuple(int(v[i:i+2], 16) for i in (1,3,5)) + ((int(v[7:9],16),) if len(v) > 7 else (255,))
            for a in range(s):
                for b in range(s): px[x*s+a, y*s+b] = col
    return im
F = ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', 22)
names = {'front':'앞','back':'뒤','idle':'가만히(눈 깜빡)','talk':'말하기','hello':'인사(손 흔들기)','walk':'걸어 들어옴','look':'뒤돌아 가리키기','yay':'만세','party':'폭죽'}
S = 7; cell = 24*S + 20
rows = [(k, v) for k, v in d['FR'].items()]
W = 40 + 4*cell + 260; H = 40 + len(rows)*(cell+30) + cell + 60
sh = Image.new('RGB', (W, H), '#eef3f3'); dr = ImageDraw.Draw(sh)
y = 20
for k, frs in rows:
    dr.text((20, y + cell//2 - 12), names[k], fill='#14232a', font=F)
    for i, f in enumerate(frs):
        im = img(f, S); sh.paste(im, (260 + i*cell, y), im)
    y += cell + 30
dr.text((20, y + 60), '케틀벨 펫\n(뽀잉 4장면)', fill='#14232a', font=F)
for i, f in enumerate(d['PET']):
    im = img(f, S*2); sh.paste(im, (260 + i*cell, y), im)
sh.save('sheet.png')
