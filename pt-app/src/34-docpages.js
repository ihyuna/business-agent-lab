/* ---------- 디자인 B: 나머지 화면도 회원 진료기록부처럼 (2026-11-17 이현아님 요청, D94) ----------
   "회원별 화면 디자인 나쁘지 않은데 맞춰서 다른 페이지들도 고쳐줘".
   종이 서식 틀(제목 + 회원 번호 + 이중 줄) 안에 넣고, 카드 제목은 왼쪽 라벨 칸(fsec)처럼 보이게 한다.
   읽기만 하는 화면(회원 명부, 수업 기록 대장, 수업 기록지)은 표로 다시 짠다. 버튼(data-act)은 디자인 A와 같다. */
const DOC_TITLES={members:'회원 명부',history:'전체 수업 기록',search:'기록 조회',prep:'수업 준비',briefing:'수업 준비',plan:'수업 준비',
  live:'수업 기록지',start:'수업 기록지',templates:'루틴 틀',nextplan:'다음 PT 계획서',memberEdit:'회원 정보 카드',settings:'설정'};
function docMember(r){try{if(r.mid)return M(r.mid);if(r.sid){const s=SES(r.sid);return s&&M(s.memberId)}}catch(e){}return null}
/* 화면 html에서 첫 '.scroll' 칸을 찾아 서식 틀로 감싼다 */
function docify(html,r){
  const i=html.indexOf('<div class="scroll');if(i<0)return html;
  const open=html.indexOf('>',i)+1;let depth=1,k=open;const re=/<div\b|<\/div>/g;re.lastIndex=open;let mm;
  while((mm=re.exec(html))){depth+=mm[0]==='</div>'?-1:1;if(!depth){k=mm.index;break}}
  if(depth)return html;
  /* 2026-12-01 15:43 이현아님 '기록부처럼 두 줄은 회원에게 보여 주는 화면이랑 회원 기록부 화면에만, 나머지는 일정 화면과 맞춰' (D141):
     여기 화면들은 서식 제목(큰 글자 + 이중 줄)과 왼쪽 이름칸(gdoc) 없이, 일정 화면처럼 흰 판 안에 위 띠 제목 카드로 둔다.
     제목은 맨 위 머리줄(topBar)에 이미 있다. 'Ⅰ.' 같은 서식 번호도 뺀다 */
  const tag=html.slice(i,open).replace('class="scroll','class="scroll chartdoc gplain r-'+r.name);
  const body=html.slice(open,k).replace(/(<div class="f-cap">)[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+\.\s*/g,'$1');
  return html.slice(0,i)+tag+`<div class="f-paper f-plain">`+body+'</div>'+html.slice(k)}

/* 회원 명부 */
function membersDoc(){
  const t=todayIso();
  const rows=S.members.map(m=>{const u=upcoming(m.id);const l=lastSession(m);const oc=openCautions(m).length;const g=m.goals.find(x=>!x.end);
    return `<tr class="click" data-act="go" data-to="member" data-mid="${m.id}"><td class="num nowrap">${chartNo(m)}</td><td><b>${esc(m.code)}</b></td>
      <td class="small">${g?esc(g.text):'<span class="faint">—</span>'}</td><td class="nowrap">${u?`${mdw(u.date)} ${pill(splitName(u))}`:''}</td>
      <td class="nowrap">${l?`${md(l.date)} <span class="muted small">(${daysBetween(l.date,t)}일 전)</span>`:''}</td><td class="num c">${completed(m.id).length}회</td>
      <td class="c">${oc?`<b class="bad">${oc}</b>`:'<span class="faint">0</span>'}</td></tr>`}).join('');
  return gp('회원'+gpN(S.members.length),`<table class="f-prog"><tr><th style="width:84px">회원 번호</th><th style="width:76px">회원</th><th>목표</th><th style="width:130px">다음 PT</th><th style="width:130px">지난 수업</th><th style="width:56px">총 수업</th><th style="width:56px">주의사항</th></tr>${rows}</table>`,{flush:1})+`
    ${WEBAPP?'':`<div class="f-cap">Ⅱ. 이 프로토타입</div>
    ${fsec('알림',`<ul class="small" style="margin:0 0 8px;padding-left:18px">
        <li>회원 기록은 트레이너 수첩의 실제 숫자이고, 이름은 성+00 코드로 바꿨어요.</li>
        <li>역할, 여유 횟수, 휴식 시간, 기구 눈금은 수첩에 없어서 ${EXAMPLE('예시')}나 기본값이에요.</li>
        <li>입력한 것은 이 브라우저에만 저장돼요.</li></ul>
      ${UI.confirmReset?`<div class="row"><span class="small">입력한 것을 모두 지우고 처음 상태로 되돌릴까요?</span>${btn('되돌리기','reset',null,'danger')}${btn('아니요','confirmReset',{v:0})}</div>`:btn('처음 상태로 되돌리기','confirmReset',{v:1},'small')}`)}`}`}

/* 수업 기록 대장 */
function historyDoc(m,list,f){
  const weekSum={};for(const s of list){const k=weekKey(s.date);weekSum[k]=weekSum[k]||{n:0,v:0};if(s.status==='completed'){weekSum[k].n++;weekSum[k].v+=sessionVolume(s)}}
  let rows='',wk=null;
  for(const s of list){const k=weekKey(s.date);if(k!==wk){wk=k;rows+=`<tr class="f-wk"><td colspan="5">${md(k)} 주 · 수업 ${weekSum[k].n}회 · 볼륨 ${weekSum[k].v.toLocaleString()}</td></tr>`}
    const v=sessionVolume(s);const ok=s.status==='completed';
    rows+=`<tr class="click" data-act="go" data-to="detail" data-sid="${s.id}"><td class="num nowrap">${s.date}</td><td>${pill(splitName(s))}</td>
      <td class="small">${s.exercises.filter(x=>x.status==='done'||!ok).map(x=>esc(EX(x.exId).name)).join(', ')||''}</td>
      <td class="c">${ok?'<span class="f-chk">✓</span> 완료':`<span class="tag${s.status==='planned'||s.status==='in_progress'?' good':''}">${statusLabel[s.status]}</span>`}</td><td class="num" style="text-align:right">${v?v.toLocaleString():''}</td></tr>`}
  const chips=m.templates.length>1?`<div class="ftabs">${[['all','전체'],...m.templates.map(t=>[t.id,t.name])].map(([v,l])=>`<button class="chip${f===v?' on':''}" data-act="pickHist" data-mid="${m.id}" data-v="${v}">${esc(l)}</button>`).join('')}<span class="fcount">${f==='all'?'전체':esc((m.templates.find(t=>t.id===f)||{}).name||'')} <b>${list.length}</b>건</span></div>`:'';
  return gp('수업 기록'+gpN(`완료 ${completed(m.id).length}회`),`${chips}<table class="f-prog"><tr><th style="width:96px">날짜</th><th style="width:84px">루틴</th><th>종목</th><th style="width:96px">상태</th><th style="width:80px">볼륨</th></tr>${rows||''}</table>`,{flush:1})}

/* 수업 기록지 (상세) */
function detailDoc(s,m,rows,nt,parts){
  /* D163 (2026-12-08): 수업 기록지도 회원 기록부 양식(종이 서식 · Ⅰ.Ⅱ. 칸 · 왼쪽 이름칸 · 서명 줄). 트레이너가 볼 것 전부:
     수업 정보 · 컨디션 · 메모 · 관찰, 계획과 실제(수첩 원문), 이 수업 한눈에(지난번 비교 · 다음 PT), 무게 변화 그래프, 다음 목표.
     인체 그림은 넣지 않는다(회원 기록부에서도 뺌) */
  const n=sessNo(s);const ok=s.status==='completed';const u=upcoming(m.id);
  const st=`${statusLabel[s.status]}${s.tutEx?' '+EXAMPLE('예시 · 따라 하기용, 수첩 기록 그대로'):s.seeded?' <span class="muted small">수첩에서 옮김</span>':''}`;
  const id=idTable([['회원',`<b class="f-name">${esc(m.code)}</b>`],['날짜',`${mdw(s.date)} ${esc(s.time||'')}`],['루틴',esc(splitName(s))+(s.tutEx?' '+EXAMPLE('예시 · 따라 하기용, 수첩 기록 그대로'):'')],['회차',n?`${n} / ${pkgTotal(m)||'−'}`:''],
    ['부위별 본세트',Object.entries(parts).map(([p,c])=>`${p} ${c}`).join(', '),4],
    ['오늘 목표',s.goal?esc(s.goal):'',4]],4)+condTags(s.cond);
  const obs=(s.observations||[]).length?s.observations.map(o=>lab(OBS,o.kind)+(o.dir==='up'?' 좋아짐':' 나빠짐')).join(', '):'';
  return `<div class="scroll chartdoc" data-sk="main"><div class="f-paper">
    ${docHead('PT 수업 기록지',m)}
    <div class="f-cap">Ⅰ. 수업 정보</div>${id}
    ${s.memo||obs?`<div class="f-cap">Ⅱ. 메모</div>${s.memo?fsec('수업 메모',`<div class="small">${esc(s.memo)}</div>`):''}${obs?fsec('관찰',`<div class="small">${esc(obs)}</div>`):''}`:''}
    <div class="f-cap">${s.memo||obs?'Ⅲ':'Ⅱ'}. 운동 기록</div>
    ${fsec('오늘 운동<br><small>계획 · 실제</small>',exSetTable(s,{copy:ok&&u&&u.id!==s.id?u:null}))}
    ${ok?fsec('지난 PT<br><small>비교</small>',setCmpTable(m,s,{off:1}),'lpsec'):''}
    ${ok?fsec('무게 변화<br><small>추이 · 반복 구간별</small>',roleTrend(m,860,250),'rtsec'):''}
    ${nt.length?`<div class="f-cap">${s.memo||obs?'Ⅳ':'Ⅲ'}. 다음 목표</div>${fsec('다음 목표',esc(nt.join(' / ')))}`:''}
    ${signLine('위 기록은 수업 중에 적은 것과 트레이너 수첩을 옮긴 것이에요.',s.date)}
  </div></div>`}

/* 수업 기록지 운동 표 (D163, 2026-12-08 11:01 '글씨가 애매하게 잘리거나 세트 등이 ","로 이루어져서 잘 안 보여 … 메모가 있으면 따로 메모 칸, 없으면 메모 칸은 없는 걸로'):
   세트마다 한 줄(세트 · 계획 · 실제). 종목 이름 칸은 그 종목 세트 줄을 묶는다. 세팅·메모·수첩 원문이 있는 종목이 하나라도 있을 때만 메모 칸 */
/* 다음 PT에 넣기 (사용자 피드백 29번 시안, 2026-12-10): PT 일지에 펼친 카드가 없어져서, 지난 종목 복사는 수업 기록지에서. o.copy = 다음 PT 수업 */
function exSetTable(s,o){const cp=o&&o.copy;
  const memoOf=x=>[x.setting?'세팅 '+esc(x.setting):'',x.note?esc(x.note):'',sugDiff(x),x.raw?`<span class="dimline">수첩: ${esc(x.raw)}</span>`:''].filter(Boolean).join('<br>');
  const hasMemo=s.exercises.some(x=>memoOf(x));
  const cell=(w,r,exId)=>w==null&&r==null?'<span class="muted">−</span>':esc([w!=null?fw(w,exId):'',r!=null?r+(w==null&&isNum(r)?'회':''):''].filter(Boolean).join(' × ').replace(/^(\d+)$/,'$1회'));
  const shown=s.exercises.filter(x=>!foldedIn(s,x));
  const rows=shown.map((x,i)=>{const off=x.status==='removed'||x.status==='swapped';
    if(off) return offRow(s,x,i,hasMemo?4:3);
    const sets=x.sets.length?x.sets:[mkSet('working')];const n=sets.length;
    const nm=`<td class="num" rowspan="${n}">${i+1}</td><td rowspan="${n}"><b class="${x.status==='removed'?'st-removed':x.status==='swapped'?'st-swapped':''}">${esc(EX(x.exId).name)}</b><div class="tiny muted">${exSub(s,x)}</div>${cp?`<button class="lnk es-cp" data-act="copyEx" data-sid="${s.id}" data-uid="${x.uid}">다음 PT에 넣기</button>`:''}</td>`;
    return sets.map((st,j)=>`<tr class="es-r${j?'':' es-first'}${off?' es-off':''}">${j?'':nm}<td class="c small muted">${st.kind==='working'?setNoOf({sets},j):esc(KINDS[st.kind]||'')}</td><td class="num">${cell(st.pw,st.pr,x.exId)}</td><td class="num">${off?'<span class="muted">—</span>':s.status==='plan_only'?'<span class="muted">−</span>':st.done||st.aw!=null||st.ar!=null?`<b>${cell(st.aw,st.ar,x.exId)}</b>`:'<span class="muted">−</span>'}</td>${hasMemo&&!j?`<td class="small" rowspan="${n}">${memoOf(x)}</td>`:''}</tr>`).join('')}).join('');
  return `${cp?`<div class="row es-cpa"><span class="sp"></span><button class="lnk" data-act="copyAll" data-sid="${s.id}">전체 다음 PT(${md(cp.date)})에 넣기 ›</button></div>`:''}<table class="f-prog es-tb"><tr><th style="width:30px">#</th><th style="width:190px">종목</th><th style="width:64px">세트</th><th>계획</th><th>실제</th>${hasMemo?'<th style="width:32%">메모</th>':''}</tr>${rows}</table>`}
/* 컨디션은 평소와 다른 것만 동그란 표로 (D163 12/08 16:19 '컨디션 부분 보기 불편 … 목표 아래 동그라미 안에, 변동 있으면') */
const condTags=c=>{if(!c)return '';const t=COND_ITEMS.map(([k,l])=>{const v=c[k];if(!v)return '';const ch=v!=='normal'&&v!=='none';const bad=v==='poor'||v==='notable'||v==='mild';
  return `<span class="lp-chip${ch?(bad?' warn':' good'):''}"><span>${l}</span><b>${lab(k==='pain'?PAIN3:COND3,v)}</b></span>`}).filter(Boolean).join('');return t?`<div class="lp-chips cd-tags">${t}</div>`:''};
/* 종목 줄 아래 작은 글씨: 역할 + 어떻게 들어왔는지(새로 넣음 / OO 대신 넣음) (D163 12/08 15:45 '어떤 걸 빼고 어떤 걸로 넣었는지, 그냥 뺀 건지 안 보인다') */
const swapFromOf=(s,y)=>s.exercises.find(z=>z!==y&&z.status==='swapped'&&(z.replacedBy?z.replacedBy===y.uid:z.to===y.exId));
const exSub=(s,x)=>{const z=x.origin==='swap'&&swapFromOf(s,x);return [x.role,x.origin==='added'?'새로 넣음':z?`${esc(EX(z.exId).name)} 대신 넣음`:x.origin==='swap'?'바꿔 넣음':''].filter(Boolean).join(' · ')};
/* 빼거나 바꾼 종목은 한 줄로: 무엇으로 바꿨는지, 그냥 뺐는지(+까닭) */
const offNote=(s,x)=>{const del=y=>`삭제 (사유: ${y.reason?esc(y.reason):'없음'})`;
  if(x.status==='swapped'){const y=s.exercises.find(e=>x.replacedBy?e.uid===x.replacedBy:e.exId===x.to&&e.origin==='swap');const to=y?y.exId:x.to;
    const ro=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c<0||c>11171||c%28===0||c%28===8?'로':'으로'};
    return [to?`${esc(EX(to).name)}${ro(EX(to).name)} 변경`:'변경',x.scope==='template'?'루틴 틀도 변경':'',y&&y.status==='removed'?del(y):''].filter(Boolean).join(' → ')}
  return del(x)};
const foldedIn=(s,y)=>y.status==='removed'&&y.origin==='swap'&&!!swapFromOf(s,y); /* 바꿔 넣고 곧 삭제한 종목은 바꾼 종목 줄에 흐름으로 */
const offRow=(s,x,i,span)=>`<tr class="es-r es-first es-off"><td class="num">${i+1}</td><td><b class="${x.status==='removed'?'st-removed':'st-swapped'}">${esc(EX(x.exId).name)}</b><div class="tiny muted">${exSub(s,x)}</div></td><td colspan="${span}" class="small">${offNote(s,x)}</td></tr>`;
/* 지난 PT와 세트별 비교 (D163, 12/08 14:31 '운동 한 건 다 넣어야지 세트도 다 같은 걸로 했어도 다 따로 … 같은 내용이면 같은 양식으로'):
   수업 기록지 운동 표와 같은 양식(# · 종목 · 세트 한 줄씩). 오늘 세트를 지난번 같은 루틴의 같은 종류 · 같은 순서 세트와 견준다.
   변동 = 기호만(▲/▼ 숫자, 같거나 지난번이 없으면 −). 뺀 · 바꾼 종목은 —. o.off=false면 뺀 · 바꾼 종목 줄을 넣지 않는다(회원 화면) */
const setCell=(w,r,exId)=>w==null&&(r==null||r==='')?'<span class="muted">−</span>':esc([w!=null?fw(w,exId):'',r!=null&&r!==''?r+(w==null&&isNum(r)?'회':''):''].filter(Boolean).join(' × ').replace(/^(\d+)$/,'$1회'));
const setLab=(x,sets,j)=>{const st=sets[j];if(st.kind!=='working')return esc(st.kind==='test'?'시험 세트':KINDS[st.kind]||'');let k=0;for(let i=0;i<=j;i++)if(sets[i].kind==='working')k++;return k+'세트'};
function setCmpTable(m,s,o){o=o||{};
  const did=st=>st.done||st.aw!=null||(st.ar!=null&&st.ar!=='');
  const ex=s.exercises.filter(x=>x.status==='done'?x.sets.some(did):o.off&&(x.status==='removed'||x.status==='swapped')&&!foldedIn(s,x));
  const prevOf=x=>{const l=lastSame(m,s,x.exId);return l?{d:l.p.date,sets:l.y.sets.filter(st=>st.aw!=null||(st.ar!=null&&st.ar!==''))}:null};
  const pv=new Map(ex.map(x=>[x,x.status==='done'?prevOf(x):null]));
  const ds=[...new Set([...pv.values()].filter(Boolean).map(p=>p.d))];const one=ds.length===1;
  const rows=ex.map((x,i)=>{if(x.status!=='done')return offRow(s,x,i,3);const sets=x.sets.filter(did);const n=sets.length;const p=pv.get(x);
    const nm=`<td class="num" rowspan="${n}">${i+1}</td><td rowspan="${n}"><b>${esc(EX(x.exId).name)}</b><div class="tiny muted">${exSub(s,x)}${p&&!one?' · '+md(p.d):''}</div></td>`;
    return sets.map((st,j)=>{
      const k=sets.slice(0,j).filter(t=>t.kind===st.kind).length;const b=p&&p.sets.filter(t=>t.kind===st.kind)[k];
      const A={w:st.aw,r:isNum(st.ar)?st.ar:firstNum(st.ar)},B=b&&{w:b.aw,r:isNum(b.ar)?b.ar:firstNum(b.ar)};
      return `<tr class="es-r${j?'':' es-first'}">${j?'':nm}<td class="c small muted">${setLab(x,sets,j)}</td><td class="num"><div class="sd-cell"><b>${setCell(st.aw,st.ar,x.exId)}</b>${(d=>/[▲▼]/.test(d)?`<span>${d}</span>`:'')(B?symDelta(A,B,x.exId):'')}</div></td><td class="num">${b?setCell(b.aw,b.ar,x.exId):'<span class="muted">−</span>'}</td></tr>`}).join('')}).join('');
  return `<table class="f-prog es-tb"><tr><th style="width:30px">#</th><th style="width:190px">종목</th><th style="width:64px">세트</th><th>오늘</th><th>지난번${one?` (${md(ds[0])})`:''}</th></tr>${rows}</table>`}
const setNoOf=(x,j)=>{let k=0;for(let i=0;i<=j;i++)if(x.sets[i].kind!=='warmup'&&x.sets[i].kind!=='test')k++;return k+'세트'};

/* D175: 앱이 처음 낸 제안과 트레이너가 확정한 계획이 다르면 기록지 메모에 한 줄 (최초 추천값 · 고친 계획 · 실제가 모두 남는다) */
function sugDiff(x){if(!x.sug||!x.edited)return '';const top=a=>{let b=null;for(const [k,w,r] of a){if(k==='warmup'||k==='test'||!isNum(w))continue;if(!b||w>b[0])b=[w,r]}return b};
  const a=top(x.sug), b=top(x.sets.map(st=>[st.kind,st.pw,st.pr]));if(!a||!b||(a[0]===b[0]&&String(a[1])===String(b[1])))return '';
  return `<span class="dimline">앱 제안 ${esc(fwr(a[0],a[1],x.exId))} → 트레이너 계획 ${esc(fwr(b[0],b[1],x.exId))}</span>`}
