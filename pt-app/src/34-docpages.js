/* ---------- 디자인 B: 나머지 화면도 회원 진료기록부처럼 (2026-11-17 이현아님 요청, D94) ----------
   "회원별 화면 디자인 나쁘지 않은데 맞춰서 다른 페이지들도 고쳐줘".
   종이 서식 틀(제목 + 회원 번호 + 이중 줄) 안에 넣고, 카드 제목은 왼쪽 라벨 칸(fsec)처럼 보이게 한다.
   읽기만 하는 화면(회원 명부, 수업 기록 대장, 수업 기록지)은 표로 다시 짠다. 버튼(data-act)은 디자인 A와 같다. */
const DOC_TITLES={members:'회원 명부',history:'전체 수업 기록',detail:'수업 기록지',search:'기록 조회',prep:'수업 준비',briefing:'수업 준비',plan:'수업 준비',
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
  const n=sessNo(s);
  const info=gpInfo([['날짜',`${s.date} ${esc(s.time||'')}`],['회차',n?`${n} / ${pkgTotal(m)}`:''],['상태',`${statusLabel[s.status]}${s.tutEx?' '+EXAMPLE('예시 · 따라 하기용, 수첩 기록 그대로'):s.seeded?' <span class="muted small">수첩에서 옮김</span>':''}`],['오늘 목표',s.goal?esc(s.goal):'']]);
  const subj=[s.cond?`<div><span class="muted small">컨디션</span> ${condLine(s.cond)}</div>`:'',s.memo?`<div><span class="muted small">수업 메모</span> ${esc(s.memo)}</div>`:'',
    (s.observations||[]).length?`<div><span class="muted small">관찰</span> ${s.observations.map(o=>lab(OBS,o.kind)+(o.dir==='up'?' 좋아짐':' 나빠짐')).join(', ')}</div>`:''].join('');
  return gp('수업 정보',info,{flush:1})+gp('컨디션 · 메모',subj)+
    gp('운동'+gpN(s.exercises.length+'종목'),`<table class="f-prog"><tr><th style="width:30px">#</th><th style="width:170px">종목</th><th style="width:130px">계획</th><th style="width:150px">실제</th><th>메모 · 수첩 원문</th></tr>${rows}</table>`,
      {flush:1,foot:Object.keys(parts).length?`부위별 본세트 수: ${Object.entries(parts).map(([p,c])=>`${p} ${c}`).join(', ')} · 볼륨 ${sessionVolume(s).toLocaleString()}`:''})+
    (s.status==='completed'?gp('지난번과 비교',`<div class="gp-two"><div>${deltaChart(m,s)}</div><div>${muscleBlock([s],260,'이 수업')}</div></div>`):'')+
    (nt.length?gp('다음 목표',esc(nt.join(' / '))):'')}
