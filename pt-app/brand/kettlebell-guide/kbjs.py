# kb.json → src/51-kb.js (케틀벨 픽셀 그림 자료 + 그리는 함수)
import json, re, sys
d = json.load(open(sys.argv[1])); out = sys.argv[2]
def rle(row):
    return re.sub(r'(.)\1+', lambda m: f'{len(m.group(0))}{m.group(1)}', row)
fr = {k: ['/'.join(rle(r) for r in f) for f in v] for k, v in d['fr'].items()}
js = f"""/* ---------- 케틀벨 안내 캐릭터 (D143, 2026-12-01 16:58 이현아 "앞, 옆, 뒤 이렇게 만들고 … 귀엽게 손과 다리 달아줘봐 픽셀 좀 더 작게") ----------
   34x34 칸 픽셀 그림. 앞(front)·옆(side, 3/4로 오른쪽을 봄)·뒤(back)와 동작 그림:
   hello 손 흔들기 2장 · walk 걸어 들어옴 2장 · talk 말하기 2장 · look 뒤돌아 화면 가리키기 2장 · idle 눈 깜빡 2장 · yay 만세 2장 · party 작은 폭죽 4장.
   한 동작의 그림들을 같은 자리에 겹쳐 두고 CSS(tut.css .kbs)가 차례로 보였다 숨겼다 한다(움직이는 것은 픽셀 그림이 바뀌는 것뿐).
   그림 자료는 pt-app/brand/kettlebell-guide/kbgen.py 로 만든다(한 줄 = 줄마다 '개수+글자' 압축). D132(다리 없음)는 이 결정으로 바뀌었다. 앱 아이콘은 그대로. */
const KB_PAL={json.dumps(d['pal'], ensure_ascii=False)};
const KB_FR={json.dumps(fr, ensure_ascii=False, separators=(',', ':'))};
const KB_N={d['W']};
const KB_SPR={{}};
function kbFrame(s){{let r='';s.split('/').forEach((row,y)=>{{const t=row.replace(/(\\d+)(.)/g,(m,n,c)=>c.repeat(+n));let x=0;
  while(x<t.length){{const c=t[x];let e=x+1;while(e<t.length&&t[e]===c)e++;if(c!=='.')r+=`<rect x="${{x}}" y="${{y}}" width="${{e-x}}" height="1.04" fill="${{KB_PAL[c]}}"/>`;x=e}}}});return r}}
/* 동작 하나 = 겹친 그림들. cls: 'still'(첫 장만) 등 */
function kbSprite(pose,cls){{const k=pose;if(!KB_SPR[k])KB_SPR[k]=KB_FR[pose].map((f,i)=>`<g class="f f${{i}}">${{kbFrame(f)}}</g>`).join('');
  return `<svg class="kbs kb-${{pose}} n${{KB_FR[pose].length}}${{cls?' '+cls:''}}" viewBox="0 0 ${{KB_N}} ${{KB_N}}" shape-rendering="crispEdges" aria-hidden="true">${{KB_SPR[k]}}</svg>`}}
"""
open(out, 'w').write(js); print(out, len(js))
