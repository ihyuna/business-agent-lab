/* ---------- 디자인 B '진료기록부' 화면 구성 (2026-11-17, D85) ----------
   이현아님: "색깔만 바뀐다고 진료기록부 같아 보이는 건 아니다. 화면 구성이 진료기록부 같아야지."
   회원 화면 = 회원 진료기록부(회원 정보 칸 · 특이사항 · 인체도 · 경과기록 표),
   마무리 = PT 경과기록지(S 주관 · O 실시 · A 평가 · P 계획, 서명),
   회원에게 보여 주기 = PT 결과 안내서(결과표 · 인체도 · 발행 칸).
   숫자는 모두 같은 기록에서 가져오고, 버튼(data-act)은 디자인 A와 같은 것을 쓴다. */
const chartNo=m=>'PT-'+String(S.members.indexOf(m)+1).padStart(4,'0');
function docHead(title,m,right){return `<div class="f-title"><span class="f-tt">${title}</span><span class="sp"></span>${right||''}<span class="f-no">회원 번호 ${chartNo(m)}</span></div>`}
function idTable(cells,cols){/* cells: [라벨, 값, 칸 수?] */let h='',n=0,row='';
  for(const c of cells){const span=c[2]||1;row+=`<th>${c[0]}</th><td${span>1?` colspan="${span*2-1}"`:''}>${c[1]}</td>`;n+=span;if(n>=cols){h+=`<tr>${row}</tr>`;row='';n=0}}
  if(row)h+=`<tr>${row}</tr>`;return `<table class="f-id">${h}</table>`}
/* 일정 화면과 같은 칸 (D145, 2026-12-01 22:15 '기록부처럼 두 줄은 회원에게 보여 주는 화면이랑 회원 기록부 화면에만, 나머지는 일정 화면과 맞춰'):
   회색 바탕 위에 칸마다 위 띠 제목(일정의 '캘린더'·'PT 수업' 띠와 같은 모양)과 흰 몸. 왼쪽 이름칸·서식 번호·서명 줄 없음 */
function gp(title,body,o){o=o||{};return `<section class="gp${o.cls?' '+o.cls:''}"${o.attr||''}>${title!=null?`<div class="gp-hd"><span class="gp-t">${title}</span>${o.right?`<span class="sp"></span>${o.right}`:''}</div>`:''}<div class="gp-bd${o.flush?' flush':''}">${body}</div>${o.foot?`<div class="gp-ft">${o.foot}</div>`:''}</section>`}
const gpN=n=>` <span class="n">${n}</span>`;
function gpInfo(cells){return `<div class="gp-info">${cells.map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>`}
function fsec(label,body,cls){return `<div class="f-sec ${cls||''}"><div class="f-lb"><span>${label}</span></div><div class="f-bd">${body}</div></div>`}
const trainerName=()=>(S.profile&&S.profile.name)||'';
const signLine=(what,date)=>`<div class="f-sign"><span>${what}</span><span class="f-date">작성일 ${date}</span><span>담당 트레이너</span><i>${esc(trainerName())}</i><span class="faint">(서명)</span></div>`;
/* 세트 칸: 한 세트 = 한 칸 (무게 × 횟수, 워밍업·탑·백오프 등은 칸 안 회색 글자) */
function setCells(x){const a=x.sets.some(st=>st.aw!=null||st.ar!=null);const g=st=>a?[st.aw,st.ar]:[st.pw,st.pr];
  return x.sets.filter(st=>{const [w,r]=g(st);return w!=null||r!=null}).map(st=>{const [w,r]=g(st);const t=(w!=null?fw(w,x.exId):'')+(r!=null?(w!=null?' × ':'')+r:'');return `<span class="sc">${st.kind!=='working'?`<i>${KINDS[st.kind]}</i>`:''}${esc(t)}</span>`}).join('')}
function topLine(x){const t=topSet({...x,sets:x.sets.filter(st=>st.done||st.aw!=null)});return t?ftop(t,x.exId):''}
function cmpTop(a,b){if(!a||!b)return null;if(isNum(a.w)&&isNum(b.w)&&a.w!==b.w)return a.w>b.w?1:-1;const ar=+a.r||0,br=+b.r||0;return ar===br?0:ar>br?1:-1}
const arrowS=c=>c==null?'<span class="muted">−</span>':c>0?'<b class="up" aria-label="오름">▲</b>':c<0?'<b class="down" aria-label="내림">▼</b>':'<span class="muted" aria-label="같음">−</span>';
const arrow=c=>c==null?'<span class="faint">—</span>':c>0?'<b class="up">▲ 오름</b>':c<0?'<b class="down">▼ 내림</b>':'<span class="muted">= 같음</span>';

/* 1. 회원 진료기록부 */
function memberDoc(o){
  const {m,u,done,last,d30,all,t,next,mt,notes}=o;
  const cx=msessions(m.id).filter(x=>x.status==='cancelled'&&x.date<=t).length, ns=msessions(m.id).filter(x=>x.status==='no_show'&&x.date<=t).length;
  const goals=m.goals.filter(g=>!g.end).map(g=>esc(g.text)).join(' / ')||'';
  const id=idTable([['회원',`<b class="f-name">${esc(m.code)}</b>`],['첫 수업',done[0]?done[0].date:''],['마지막 수업',last?`${last.date} <span class="muted">(${daysBetween(last.date,t)}일 전)</span>`:''],['다음 PT',u?`${mdw(u.date)} ${esc(splitName(u))}`:''],
    ['총 수업',`${done.length}회`],['최근 30일',`${d30}회`],['회차',`${usedCount(m)} / ${pkgTotal(m)}${(m.packages||[]).some(p=>p.example)?' '+EXAMPLE('예시'):''}`],['취소 · 미출석',`<span${cx?' class="bad"':''}>${cx}</span> · ${ns}`],
    ['목표',goals,3],['훈련 방향',blockText(curBlock(m))]],4);
  const prog=all.slice(0,14).map(s=>{const ok=s.status==='completed';
    /* PT 일지 줄 = 종목마다 한 줄, 세트마다 한 칸 (사용자 피드백 29번 시안 v2, 2026-12-10): 펼치지 않아도 세트가 다 보임 */
    const items=ok?s.exercises.filter(x=>x.status==='done').map(x=>`<div class="pg-ex"><span class="pg-n">${esc(EX(x.exId).name)}</span><span class="pg-ss">${setCells(x)}</span></div>`).join(''):`<span class="muted">${statusLabel[s.status]}${s.example?' (예시)':''}</span>`;
    const memo=[s.memo,...s.exercises.filter(x=>x.note).slice(0,2).map(x=>EX(x.exId).name+': '+x.note)].filter(Boolean).map(esc).join(' / ');
    return `<tr class="click" data-act="go" data-to="detail" data-sid="${s.id}"><td class="num nowrap">${s.date}</td><td>${pill(splitName(s))}${s.tutEx?' '+EXAMPLE('예시'):''}</td><td class="small">${items||''}</td><td class="small muted">${memo||''}</td><td class="c">${ok?'<span class="f-chk">✓</span>':s.status==='cancelled'||s.status==='no_show'?'<span class="bad">✕</span>':'○'}</td></tr>`}).join('')||'';
  const rg=UI.cur['mus-'+m.id]||'last';const ss=rg==='last'?(last?[last]:[]):done.filter(s=>daysBetween(s.date,t)>=0&&daysBetween(s.date,t)<30);
  return `<div class="scroll chartdoc" data-sk="main"><div class="f-paper">
    ${docHead('PT 회원 기록부',m,btn('PT 연장','modal',{type:'addPkg',mid:m.id},'small'))}
    <div class="f-cap">Ⅰ. 회원 정보</div>${id}
    <div class="f-cap">Ⅱ. 특이사항 · 목표</div>
    <div class="f-row3">${fsec('특이사항<br><small>(주의)</small>',cautionSec(m),'warnsec')}${fsec('확인할 것',checkSec(m))}${fsec('목표<br><small>훈련 방향</small>',goalSec(m))}</div>
    <div class="f-cap">Ⅲ. 운동 기록</div>
    ${fsec('지난 PT<br><small>한눈에</small>',last?`<div class="small muted" style="margin-bottom:6px">${mdw(last.date)} · ${esc(splitName(last))} ${btn('수업 상세','go',{to:'detail',sid:last.id},'ghost small')}</div>${lastPtBrief(m,last,u)}`:'','lpsec')}
    ${fsec('무게 변화<br><small>추이 · 반복 구간별</small>',roleTrend(m,860,250),'rtsec')}
    ${fsec('기대보다<br><small>덜 나온 세트</small>',devHistory(m,6))}
    <div class="f-cap">Ⅳ. 다음 PT 계획</div>${fsec('다음 PT',next)}
    <div class="f-cap">Ⅴ. PT 일지 <span class="muted" style="font-weight:500">최근 ${Math.min(all.length,14)}회</span><span class="sp"></span>${btn('전체 수업 기록','go',{to:'history',mid:m.id},'small ghost')}</div>
    <table class="f-prog"><tr><th style="width:92px">날짜</th><th style="width:76px">루틴</th><th>운동 (종목 · 세트)</th><th style="width:200px">메모</th><th style="width:40px">확인</th></tr>${prog}</table>
    <div class="f-cap">Ⅵ. 메모</div>
    ${fsec('메모',`${notes.map(n=>`<div class="li small">${pill(NOTE_KINDS[n.kind],'gray')}<div style="flex:1">${esc(n.text)}</div>${btn('지우기','delNote',{mid:m.id,id:n.id},'small ghost')}</div>`).join('')||''}<div class="row" style="margin-top:6px;flex-wrap:nowrap">${dSel('nKind-'+m.id,['general','lifestyle','diet','self_train','personality'].map(k=>[k,NOTE_KINDS[k]]),'general',{w:84})}${dIn('nText-'+m.id,'메모',{grow:1})}${btn('넣기','addNote',{mid:m.id},'small')}</div>`)}
    ${signLine('위 기록은 트레이너 수첩과 수업 기록을 옮긴 것이에요.',todayIso())}
  </div></div>`;
}

/* 2. PT 경과기록지 (마무리) */
function summaryDoc(o){
  const {s,m,done,ch,longs,prs,cands,candRows,tplQ}=o;
  const c=s.cond||{};
  const condT=`<table class="f-cond"><tr><th></th>${['좋음/없음','평소/약간','나쁨/뚜렷'].map(h=>`<th>${h}</th>`).join('')}</tr>${COND_ITEMS.map(([k,l])=>{const opts=k==='pain'?PAIN3:COND3;return `<tr><th>${l}</th>${opts.map(([v])=>`<td class="c">${c[k]===v?'<span class="f-chk">✓</span>':'<span class="f-box"></span>'}</td>`).join('')}</tr>`}).join('')}</table>${c.painWhere?`<div class="small">통증 부위: ${esc(c.painWhere)}</div>`:''}${s.memo?`<div class="small" style="margin-top:4px">회원 말 · 메모: ${esc(s.memo)}</div>`:''}`;
  const res=done.map(x=>{const ls=lastSame(m,s,x.exId);const a=topSet({...x,sets:x.sets.filter(st=>st.done)});const b=ls&&topSet(ls.y);
    return `<tr class="click" data-act="backToEx" data-sid="${s.id}" data-uid="${x.uid}"><td><b>${esc(EX(x.exId).name)}</b></td><td class="small">${x.role}</td><td class="small">${esc(fsets(x.sets.filter(st=>st.done),x.exId,'a'))}</td><td class="small">${ls?`${md(ls.p.date)} · ${esc(fsets(ls.y.sets,x.exId,'a'))}`:'<span class="faint">처음</span>'}</td><td class="c small">${arrow(cmpTop(a,b))}</td></tr>`}).join('')||'';
  const li=a=>a.map(t=>`<div class="small">· ${esc(t)}</div>`).join('');
  return `<div class="scroll chartdoc gplain r-summary" data-sk="main"><div class="f-paper f-plain">
    ${gp('수업 전 컨디션',condT)}
    ${gp('오늘 한 것',`<table class="f-res"><tr><th>종목</th><th style="width:70px">역할</th><th>오늘</th><th>지난 같은 루틴</th><th style="width:74px">최고 세트</th></tr>${res}</table>`,{flush:1})}
    ${gp('돌아보기',`<div class="f-two"><div><div class="f-sub">계획과 다른 것 ${ch.length+longs.length}</div>${li(ch)}${longs.map(t=>`<div class="small" style="color:var(--warn)">· ${esc(t)}</div>`).join('')||(ch.length?'':'<div class="empty">계획대로 했어요.</div>')}</div><div><div class="f-sub">최고 기록 ${prs.length}</div>${li(prs)||''}</div></div><div class="f-sub" style="margin-top:10px">예상과 비교</div>${devBlock(m,s)}`)}
    ${gp('다음 계획',`<div class="f-sub">주의사항에 넣을 것</div>${cands.length?`<div class="list">${candRows}</div>`:''}${tplQ?`<div style="margin-top:8px">${tplQ}</div>`:''}`)}
  </div></div>`;
}

/* 3. PT 결과 안내서 (회원에게 보여 주기): 메모·주의사항·트레이너 판단은 넣지 않는다 */
function showDoc(o){
  /* D163 (2026-12-08 이현아님 '회원에게 보여주는 화면도 회원기록부처럼 … 양식 최대한 비슷하게, 공들인 그래프도 저걸로'):
     회원 기록부와 같은 종이 양식(큰 제목 · Ⅰ.Ⅱ. 칸 · 왼쪽 이름칸 · 서명 줄). 회원이 볼 것만: 메모·특이사항·트레이너 판단·예상 계산은 없다.
     변화는 세모와 색만(▲ 초록 · ▼ 빨강 · = 회색). 그래프는 회원 기록부의 '무게 변화(반복 구간별)'를 그대로, 점을 눌러도 기록지로 가지 않는다 */
  const {s,m,done}=o;const n=sessNo(s);const all=completed(m.id).filter(x=>x.date<=s.date);
  const id=idTable([['회원님',`<b class="f-name">${esc(m.code)}</b>`],['날짜',mdw(s.date)],['운동',esc(splitName(s))],['회차',n?`${n}회째`:''],
    ['함께한 수업',`${all.length}회`],['처음 만난 날',all[0]?all[0].date:''],['오늘 한 종목',`${done.length}개`],['오늘 본세트',`${done.reduce((a,x)=>a+x.sets.filter(st=>st.done&&st.kind!=='warmup').length,0)}세트`]],4);
  const lds=[...new Set(done.map(x=>{const l=lastSame(m,s,x.exId);return l&&topSet(l.y)?l.p.date:null}).filter(Boolean))];const oneD=lds.length===1;
  const rows=done.map(x=>{const a=topSet({...x,sets:x.sets.filter(st=>st.done)});const ls=lastSame(m,s,x.exId);const b=ls&&topSet(ls.y);const p=prFor(m,s,{...x,sets:x.sets.filter(st=>st.done)});
    const sets=x.sets.filter(st=>st.done&&st.kind!=='warmup').length;
    return `<tr><td><b>${esc(EX(x.exId).name)}</b><div class="tiny muted">${x.role}</div></td><td class="num big">${a?esc(ftop(a,x.exId)):(()=>{const r=Math.max(0,...x.sets.filter(st=>st.done&&isNum(st.ar)).map(st=>st.ar));return r?r+'회':'−'})()}</td><td class="c">${sets}세트</td><td class="small">${b?`${esc(ftop(b,x.exId))}${oneD?'':` <span class="faint">${md(ls.p.date)}</span>`}`:'<span class="muted">−</span>'}</td><td class="c">${arrowS(cmpTop(a,b))}</td></tr>`}).join('');
  const main=done.find(x=>x.role==='메인')||done[0];if(main&&UI.cur['rt-'+m.id]===undefined)UI.cur['rt-'+m.id]=main.exId;
  const st0=s.status;s.status='completed';let rt0;try{rt0=roleTrend(m,860,250)}finally{s.status=st0} // 오늘 수업(아직 끝내기 전)도 그래프에 넣는다
  const rt=rt0.replace(/ data-act="go" data-to="detail" data-sid="[^"]*"/g,'').replace(/ · 점을 누르면 그날 수업 상세/,'').replace(/ \(누르면 수업 상세\)/g,'');
  return `<div class="scroll chartdoc show" data-sk="main"><div class="f-paper">
    ${docHead('PT 운동 결과 안내서',m)}
    <div class="f-cap">Ⅰ. 회원 정보</div>${id}
    <div class="f-cap">Ⅱ. 오늘의 결과</div>
    ${setCmpTable(m,s,{off:0})}
    <div class="f-cap">Ⅲ. 운동 기록</div>
    ${fsec('무게 변화<br><small>추이 · 반복 구간별</small>',rt,'rtsec')}
    ${fsec('오늘 쓴<br>근육',muscleBlock([s],300,'오늘'))}
    <div class="f-issue"><span>${esc(m.code)} 회원님, 오늘 수고했어요.</span><span class="sp"></span><span>날짜 ${s.date}</span><span>담당 트레이너</span><i>${esc(trainerName())}</i><span class="faint">(서명)</span></div>
  </div></div>`;
}
