# 그녀에게 보여 줄 케틀벨 그림판: 앞·옆·뒤 한 줄, 동작 한 줄씩
import json, sys
from PIL import Image, ImageDraw, ImageFont
d = json.load(open(sys.argv[1])); out = sys.argv[2]; S = 7
W, H, pal, fr = d['W'], d['H'], d['pal'], d['fr']
F = ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', 26)
F2 = ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', 19)
ROWS = [
 ('앞 · 옆 · 뒤', [('front', 0, '앞'), ('side', 0, '옆'), ('back', 0, '뒤')]),
 ('처음: 반갑게 인사', [('walk', 0, '걸어 들어옴 1'), ('walk', 1, '걸어 들어옴 2'), ('hello', 0, '손 흔들기 1'), ('hello', 1, '손 흔들기 2')]),
 ('중간: 설명하기', [('talk', 0, '말하기 1'), ('talk', 1, '말하기 2'), ('look', 0, '화면 가리키기 1'), ('look', 1, '화면 가리키기 2'), ('idle', 1, '눈 깜빡')]),
 ('한 단계 끝: 기뻐하기', [('yay', 0, '만세 1'), ('yay', 1, '만세 2 (폴짝)')]),
 ('다 끝: 작은 폭죽', [('party', 0, '폭죽 1'), ('party', 1, '폭죽 2'), ('party', 2, '폭죽 3'), ('party', 3, '폭죽 4')]),
]
cw = W * S + 28; ch = H * S + 46; lw = 250
img = Image.new('RGB', (lw + 5 * cw + 20, len(ROWS) * (ch + 18) + 24), '#f6f3ea')
dr = ImageDraw.Draw(img)
for ri, (title, cells) in enumerate(ROWS):
    y0 = 20 + ri * (ch + 18)
    dr.text((24, y0 + H * S // 2 - 14), title, fill='#0B5C61', font=F)
    for ci, (k, i, lab) in enumerate(cells):
        x0 = lw + ci * cw
        dr.rounded_rectangle([x0, y0, x0 + W * S + 12, y0 + H * S + 12], 14, fill='#ffffff')
        for y, row in enumerate(fr[k][i]):
            for x, c in enumerate(row):
                if c != '.': dr.rectangle([x0 + 6 + x * S, y0 + 6 + y * S, x0 + 6 + x * S + S - 1, y0 + 6 + y * S + S - 1], fill=pal[c])
        dr.text((x0 + 4, y0 + H * S + 18), lab, fill='#44535a', font=F2)
img.save(out); print(out, img.size)
