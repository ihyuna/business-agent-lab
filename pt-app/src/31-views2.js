/* ---------- 수업: 맨 위 '시작' 한 장 (v3) ---------- */
/* D175: 지난 수업 뒤 (다음 날 일상 불편, 위험 신호). 앱은 숫자를 바꾸지 않는다(유지·감량·증량은 트레이너). 위험 신호는 CDC 안내대로 운동 중단 + 바로 진료 */
function afterCard(s){const f=s.cond.flags||[];
  return `<div class="card"><h2>지난 수업 뒤</h2><div class="row" style="margin-bottom:8px"><span style="width:110px">다음 날 일상 불편</span>${chips(AFTER3,s.cond.after,'condAfter',{sid:s.id})}</div>
   <div class="row"><span style="width:110px">위험 신호</span>${RED_FLAGS.map(([k,l])=>`<button class="chip${f.includes(k)?' on bad':''}" data-act="redFlag" data-sid="${s.id}" data-v="${k}">${l}</button>`).join('')}</div>
   ${f.length?`<div class="banner bad-banner" style="margin-top:8px">운동 중단 · 바로 진료 안내</div>`:''}</div>`}
function startSheet(s,m){
  if(!s.cond) s.cond={sleep:'normal',fatigue:'normal',soreness:'normal',pain:'none',painWhere:''};
  const last=prevDone(m,s.date).find(p=>p.cond);
  const cond=COND_ITEMS.map(([k,l])=>`<div class="row" style="margin-bottom:8px"><span style="width:64px">${l}</span>${chips(k==='pain'?PAIN3:COND3,s.cond[k],'cond',{sid:s.id,item:k})}<span class="tiny muted">${last?`지난번 ${lab(k==='pain'?PAIN3:COND3,last.cond[k])}`:''}</span></div>`).join('');
  const pain=s.cond.pain!=='none'?`<div class="row" style="flex-wrap:nowrap">${bIn('painWhere',s.cond.painWhere,{sid:s.id},{grow:1,ph:'어디가 어떻게 (예: 왼쪽 어깨 들 때)'})}${btn('주의사항에 추가','painToCaution',{sid:s.id},'small')}</div>${last&&last.cond.pain&&last.cond.pain!=='none'?`<div class="tiny" style="color:var(--bad);margin-top:4px">지난 수업(${esc(last.date)})에도 통증이 있었어요${last.cond.painWhere?': '+esc(last.cond.painWhere):''}. 이어지면 주의사항으로 옮길지 정해요.</div>`:''}`:'';
  const cs=openCautions(m).map(c=>`<div class="row" style="margin-bottom:6px"><span style="flex:1;min-width:0"><span class="tag warn">${esc(c.part)}</span> ${esc(c.text)}</span>${chips(CHECK4,s.cautionChecks[c.id],'ccheck',{sid:s.id,id:c.id})}</div>`).join('');
  const memo=todayMemos(m,s);
  const bad=condBadNames(s.cond); let nAdj=0;
  const exRows=liveEx(s).map(x=>{nAdj+=x.sets.filter(st=>adjCls(st)).length;return `<div class="draft-row"><span style="width:150px"><b class="small">${esc(EX(x.exId).name)}</b><div class="tiny muted">${x.role}</div></span><div class="pe-sets" style="flex:1">${x.sets.map((st,i)=>roChip(s,x,i)).join('')||''}</div></div>`}).join('');
  return topBar(esc(m.code)+' 수업 시작',`${mdw(s.date)} ${esc(s.time||'')} · ${esc(splitName(s))}`)+
   `<div class="scroll" data-sk="main"><div class="grid2"><div class="col">
     <div class="card"><h2>컨디션</h2>${cond}${pain}</div>
     ${prevDone(m,s.date).length?afterCard(s):''}
     <div class="card"><h2>주의사항 확인</h2>${cs||''}${cs?btn('모두 지난번과 같음','checkSame',{sid:s.id},'small'):''}</div>
     ${memo.length?`<div class="card"><h2>오늘 메모</h2>${memo.map(n=>`<div class="small">${esc(n.text)}</div>`).join('')}</div>`:''}</div>
    <div class="col"><div class="card"><h2>오늘 목표</h2>${bIn('sGoal',s.goal,{sid:s.id},{full:1,ph:'예: 핵스쿼트 60kg 도전'})}</div>
     <div class="card"><h2>오늘 무게·횟수 ${bad.length?`<span class="tag t-cond">${esc(bad.join('·'))} 나쁨 → ${nAdj}세트 바뀜</span>`:''}</h2>${exRows}<div style="margin-top:8px">${legendHTML()}</div></div></div></div></div>`+
   actBar(btn('‹ 수업 준비','go',{to:'prep',sid:s.id}),btn('시작','startSession',{sid:s.id},'primary'));
}

/* ---------- 수업 진행: 남은 시간 띠 + 지금 종목 카드 하나 + 다음 종목 한 줄 ---------- */
function rirIndex(x){if(x.role!=='메인')return -1;let k=-1;x.sets.forEach((st,i)=>{if(st.kind!=='warmup')k=i});return k}
function curEx(s){
  const lives=liveEx(s); let x=lives.find(e=>e.uid===UI.cur[s.id]);
  if(!x) x=lives.find(e=>!e.sets.length||e.sets.some(st=>!st.done))||lives[0];
  if(x) UI.cur[s.id]=x.uid; return x;
}
function numBtn(s,x,i,f,label,cls){return `<button class="numbtn ${cls||''}" data-act="edit" data-sid="${s.id}" data-uid="${x.uid}" data-i="${i}" data-f="${f}">${label}</button>`}
/* v4.2 (2026-11-05): 숫자는 세트 줄 안에서 바로 고친다. 칸을 누르면 그 자리에서 입력, 다른 곳을 누르면 저장 */
function numIn(s,x,i,f,val,unit,cls){return `<span class="numwrap"><input class="numin ${cls||''}" inputmode="${f==='w'?'decimal':'text'}" data-on="ev" data-k="ev-${x.uid}-${i}-${f}" data-sid="${s.id}" data-uid="${x.uid}" data-i="${i}" data-f="${f}" value="${esc(val??'')}" placeholder="${f==='w'?'무게':'횟수'}" aria-label="${f==='w'?'무게':'횟수'}"><span class="unit">${unit}</span></span>`}
function adjTag(s,x,i){const st=x.sets[i];if(!adjCls(st))return '';return `<button class="tag t-${st.adj.by} adjbtn" data-act="adj" data-sid="${s.id}" data-uid="${x.uid}" data-i="${i}" title="바뀐 까닭">${ADJ_NAME[st.adj.by]} · 원래 ${esc(fwr(st.adj.from.w,st.adj.from.r,x.exId))} !</button>`}
function mmss(ms){const t=Math.max(0,Math.floor(ms/1000));return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`}
function elapsedText(s){return WEBAPP&&s.startedAt?mmss(Date.now()-Date.parse(s.startedAt)):mmss((s.clock??START_MIN)*60000)}
function timeBar(s){
  if(WEBAPP&&UI.open['tbOff-'+s.id]) return ''; // X로 닫은 배너는 이 수업 동안 안 나온다
  const T=timeState(s);
  // D161: 위 시간 줄 = 배너 (둥근 연한 판 + 동그란 아이콘 + 진한 색 글). 빠듯하면 빨간 판 + ! 아이콘 ('시간 빠듯' 글자는 12/03 16:20 뺌)
  const ic=T.tight?'<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="currentColor"/><path d="M10 5.2v6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="10" cy="14.6" r="1.3" fill="#fff"/></svg>':'<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="currentColor"/><path d="M10 5.4V10l3 2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // 12/03 16:24: 기기 시계·'지금'·'끝까지' 빼고, 왼쪽 = PT 시작부터 흐른 시간(분:초, 1초마다), 오른쪽 끝 = 남은 예상 + 마무리
  const st0=WEBAPP&&s.startedAt?Date.parse(s.startedAt):'';
  return `<div class="timebar tbn${T.tight?' tight':''}" role="status"><span class="tb-ic">${ic}</span><b class="tb-el" data-t0="${st0}" aria-label="수업 시작부터 흐른 시간">${elapsedText(s)}</b><span class="sp"></span><span>남은 예상 <b>${Math.round(T.proj)}분</b> + 마무리 ${WRAP_MIN}분</span>${WEBAPP?'':`<button class="btn small" data-act="plusFive" data-sid="${s.id}" title="시연용: 휴식 시간을 5분 더 쓴 것으로 시계를 옮겨요">시연 시계 +5분</button>`}${WEBAPP?`<button class="tb-x" data-act="tbClose" data-sid="${s.id}" aria-label="시간 배너 닫기"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`:''}</div>`;
}
V.live=r=>{
  const s=SES(r.sid), m=M(s.memberId);
  if(s.status==='planned') return startSheet(s,m);
  const lives=liveEx(s); const x=curEx(s);
  let main='<div class="card"></div>';
  let nextLine='';
  if(x){
    const e=EX(x.exId); const h=exHistory(m,x.exId,s.date,4); const ls=h.find(o=>o.s.templateId===s.templateId)||h[0]; const memo=m.exMemos[x.exId];
    const ri=rirIndex(x);
    const nx=x.sets.findIndex(t=>!t.done); // D151: 채운 '그대로'는 다음에 할 세트 하나만
    const rows=x.sets.map((st,i)=>{
      const w=st.done?st.aw:st.pw, rp=st.done?st.ar:st.pr; const a=st.done?'':adjCls(st);
      const aw=a&&st.adj.from.w!==st.pw?a:'', ar=a&&String(st.adj.from.r)!==String(st.pr)?a:'';
      const changed=st.done&&(st.aw!==st.pw||String(st.ar)!==String(st.pr));
      const longRest=st.restMin!=null&&st.restMin>2*((x.rest||60)/60);
      const info=st.done?[changed?`계획 ${esc(fwr(st.pw,st.pr,x.exId))}`:'계획대로',st.restMin!=null?`<span${longRest?' style="color:var(--warn);font-weight:600"':''}>쉼 ${restText(st.restMin)}</span>`:''].filter(Boolean).join(' · '):'';
      // D159: 세트도 종목처럼 줄을 옆으로 밀면 빨간 '−'(빼기)
      const sk=x.uid+'.'+i, op=UI.ddOpen&&UI.ddOpen.startsWith(sk+':')?' open-'+UI.ddOpen.slice(-1):'';
      const dl=`data-act="removeSetNow" data-sid="${s.id}" data-uid="${x.uid}" data-i="${i}" aria-label="${esc(setLabel(x,i))} 빼기"`;
      return `<div class="dd-row sr-row${op}" data-uid="${sk}"><button class="dd-del l" ${dl}>−</button><button class="dd-del r" ${dl}>−</button><div class="dd-slide"><div class="set-row${st.done?' done':''}${isEdit(x,i)?' sel':''}"><div class="small"><b>${setNo(x,i)}</b>${st.added?' <span class="tiny muted">추가</span>':''}</div>
        <div>${numIn(s,x,i,'w',w,(e.unit||'')+(e.side?' 한쪽':''),(st.done?'':'plan ')+aw)}</div>
        <div><span class="tiny muted">×</span> ${numIn(s,x,i,'r',rp,S.settings.roles[x.role]?.rounds?'라운드':'회',(st.done?'':'plan ')+ar)}</div>
        <div class="tiny muted">${info}${st.pain?' · <span style="color:var(--bad)">통증</span>':''} ${adjTag(s,x,i)}${!st.done&&(x.basis||adjCls(st))?`<button class="sbasis" data-act="setBasis" data-sid="${s.id}" data-uid="${x.uid}" data-i="${i}">근거 보기 ›</button>`:''}</div>
        <div class="setcell" style="text-align:right;white-space:nowrap">${st.done?btn(st.src==='confirmed'?'✓ 그대로':'✓ 고침','undoSet',{sid:s.id,uid:x.uid,i},'small'):btn('그대로','same',{sid:s.id,uid:x.uid,i},i===nx?'primary':'quiet',st.pw==null&&st.pr==null)}<button class="btn ghost small setmore" data-act="edit" data-sid="${s.id}" data-uid="${x.uid}" data-i="${i}" aria-label="세트 더보기" aria-expanded="${isEdit(x,i)}">⋯</button>${isEdit(x,i)?setMenuHTML(s,x,i):''}</div></div></div></div>
        ${i===ri||st.kind==='test'?`<div class="row small" style="padding:6px 0 4px 8px"><span class="muted">여유 횟수${st.kind==='test'?'':' (선택)'}</span>${chips([[0,'0'],[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5+']],st.rir,'rir',{sid:s.id,uid:x.uid,i})}</div>`:''}`}).join('');
    const nxt=lives[lives.indexOf(x)+1]; const allDone=x.sets.length&&x.sets.every(st=>st.done);
    const drop=canDrop(s,x);
    main=`<div class="card excard"><div class="row"><b style="font-size:21px">${esc(e.name)}</b><span class="tag">${x.role}</span>${x.structure!=='스트레이트'?`<span class="tag">${x.structure}</span>`:''}${basisTag(s,x)}${drop?`<span class="tag bad">뺄 수 있음</span>`:''}
        <span class="sp"></span><button class="btn ghost more" data-act="modal" data-type="exMenu" data-sid="${s.id}" data-uid="${x.uid}" aria-label="종목 메뉴">…</button></div>
      <div class="row small" style="margin:6px 0 2px">${ls?`<span class="muted">지난번</span><span>${md(ls.s.date)} <b>${esc(fsets(ls.x.sets,x.exId,'a'))}</b></span>`:''}${x.setting?`<span class="muted" style="margin-left:8px">세팅</span><span>${esc(x.setting)}</span>`:''}</div>
      ${memo&&memo.memo?`<div class="note-box" style="margin:4px 0">종목 메모 (${memo.date?md(memo.date):''}): ${esc(memo.memo)}</div>`:''}
      <div class="sets"><div class="dd-list sr-list" data-sid="${s.id}">${rows||''}</div></div>
      ${x.testInfo?`<div class="note-box test-info" style="margin-top:6px">${x.testInfo.map(l=>esc(l)).join('<br>')}</div>`:''}
      <div class="splitbar">${btn('+ 세트','addSet',{sid:s.id,uid:x.uid})}${btn(UI.open['exx-'+x.uid]?'종목 메모 접기 ▴':'종목 메모 ▾','toggle',{t:'exx-'+x.uid})}</div>
      ${UI.open['exx-'+x.uid]?`<div class="row small" style="margin-top:6px"><span class="muted">세팅</span>${bIn('exSetting',x.setting,{sid:s.id,uid:x.uid},{w:190,ph:'예: 발판:1, 밴드o'})}${bIn('exNote',x.note,{sid:s.id,uid:x.uid},{grow:1,ph:'종목 메모 (다음 수업 준비에 다시 떠요)'})}</div>`:''}
      ${x.sets.some(st=>adjCls(st))?`<div style="margin-top:8px">${legendHTML()}</div>`:''}</div>`;
    nextLine=nxt?`<div class="next${allDone?' ready':''}" data-act="pickEx" data-sid="${s.id}" data-uid="${nxt.uid}"><span class="muted">다음</span> <b>${esc(EX(nxt.exId).name)}</b> <span class="small muted">${esc(fsets(nxt.sets,nxt.exId,'p'))}</span>${canDrop(s,nxt)?' <span class="tag bad">뺄 수 있음</span>':''}<span class="sp"></span>${allDone?'<span class="btn primary">다음 종목: '+esc(EX(nxt.exId).name)+' ›</span>':'<span class="faint">›</span>'}</div>`
      :`<div class="next"><span class="muted">마지막 종목이에요.</span></div>`;
  }
  const idx=x?lives.indexOf(x)+1:0;
  const obs=OBS.map(([k,l])=>{const o=(s.observations||[]).find(v=>v.kind===k);return `<span class="row" style="gap:4px;margin-right:10px"><span class="small">${l}</span><button class="chip${o&&o.dir==='up'?' on':''}" data-act="obs" data-sid="${s.id}" data-item="${k}" data-v="up">좋아짐</button><button class="chip${o&&o.dir==='down'?' on':''}" data-act="obs" data-sid="${s.id}" data-item="${k}" data-v="down">나빠짐</button></span>`}).join('');
  const timer=S.settings.restTimer&&UI.timer?`<div class="timer">휴식 시간 <span id="timer-text">${timerText()}</span><span class="sp"></span>${btn('끄기','timerOff',null,'small')}</div>`:'';
  const bad=condBadNames(s.cond);
  return topBar(`${esc(m.code)} · ${esc(splitName(s))}`,(s.goal?'목표 '+esc(s.goal):'수업 중')+(bad.length?` · 컨디션 ${esc(bad.join('·'))} 나쁨`:''),`<span class="dd-wrap"><button class="btn${UI.exDrop===s.id?' on':''}" data-act="exDrop" data-sid="${s.id}" aria-expanded="${UI.exDrop===s.id}">${idx}/${lives.length} 종목 ${UI.exDrop===s.id?'▴':'▾'}</button>${UI.exDrop===s.id?exDropHTML(s):''}</span>`+btn('마무리','go',{to:'summary',sid:s.id},'primary'),{noBack:true})+timeBar(s)+timer+
   `<div class="scroll" data-sk="main">${main}${nextLine}
     <div class="card" style="margin-top:12px"><h2>수업 메모</h2>${bArea('sMemo',s.memo,{sid:s.id},'예: 휴식 시간이 너무 필요하다.')}
       <div style="margin-top:6px">${btn(UI.open['obs']?'관찰 접기':'특이사항 남기기 ▾','toggle',{t:'obs'},'small ghost')}</div>${UI.open['obs']?`<div class="row" style="margin-top:6px">${obs}</div>`:''}</div></div>`+swHTML();
};
/* ---------- 수업 중 종목 목록 (D142, 2026-12-01 15:43 '아래 화살표 버튼이면 그에 맞춰서'): '종목 ▾'를 누르면 새 창이 아니라 바로 아래로 펼쳐진다.
   줄 왼쪽 ⠿ 를 잡고 끌면 순서가 바뀌고, 줄을 왼쪽·오른쪽으로 밀면 빨간 '−'(빼기)가 나온다. 맨 아래 '+ 종목 넣기' ---------- */
function exDropHTML(s){const cur=UI.cur[s.id];
  const rows=s.exercises.map(e=>{const dn=e.sets.filter(st=>st.done).length;const off=e.status==='removed'||e.status==='swapped';const d=`data-sid="${s.id}" data-uid="${e.uid}"`;
    const sub=e.status==='removed'?'뺌'+(e.reason?' · '+esc(e.reason):''):e.status==='swapped'?'바꿈':`${dn}/${e.sets.length}세트`;
    const op=!off&&UI.ddOpen&&UI.ddOpen.startsWith(e.uid+':')?' open-'+UI.ddOpen.slice(-1):'';
    return `<div class="dd-row${off?' off':''}${e.uid===cur?' cur':''}${op}" data-uid="${e.uid}">${off?'':`<button class="dd-del l" data-act="removeNow" ${d} aria-label="${esc(EX(e.exId).name)} 빼기">−</button><button class="dd-del r" data-act="removeNow" ${d} aria-label="${esc(EX(e.exId).name)} 빼기">−</button>`}
      <div class="dd-slide">${off?'<span class="dd-grip off"></span>':'<span class="dd-grip" aria-label="끌어서 순서 바꾸기" title="끌어서 순서 바꾸기">⠿</span>'}<button class="dd-main" ${off?'tabindex="-1"':`data-act="pickEx" ${d}`}><span class="${e.status==='removed'?'st-removed':e.status==='swapped'?'st-swapped':dn&&dn>=e.sets.length?'st-done':''}">${esc(EX(e.exId).name)}</span><small>${sub}${e.origin==='swap'?' · 바꿔 넣음':e.origin==='added'?' · 새로 넣음':''}</small></button>${e.status==='removed'?btn('되살리기','restoreEx',{sid:s.id,uid:e.uid},'small ghost'):''}</div></div>`}).join('');
  return `<div class="exdrop" role="menu"><div class="dd-list" data-sid="${s.id}">${rows}</div><button class="dd-add" data-act="modal" data-type="addEx" data-sid="${s.id}">+ 종목 넣기</button></div>`}
/* 밀기(빼기)와 끌기(순서): 마우스·손가락 모두. 수업 중 '종목 ▾' 목록과 수업 준비 종목 줄에 같이 쓴다 (D145). 수업 중 세트 줄도 밀기만 같이 쓴다 (D159) */
function ddPointer(e){
  if(e.button>0) return;
  const grip=e.target.closest&&e.target.closest('.dd-list .dd-grip:not(.off)'); if(grip) return ddDrag(e,grip.closest('.dd-row'));
  const sl=e.target.closest&&e.target.closest('.dd-list .dd-row:not(.off) .dd-slide'); if(!sl||e.target.closest('input,textarea,select,.setmenu')) return;
  const row=sl.closest('.dd-row'); const x0=e.clientX,y0=e.clientY; const base=row.classList.contains('open-l')?72:row.classList.contains('open-r')?-72:0; let dx=0,moving=false;
  const mv=ev=>{dx=ev.clientX-x0;const dy=ev.clientY-y0;if(!moving&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){moving=true;row.classList.add('swiping')}
    if(moving){ev.preventDefault();sl.style.transform=`translateX(${Math.max(-96,Math.min(96,base+dx))}px)`}};
  const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);
    if(!moving) return; UI.edit=null; const v=base+dx; row.classList.remove('swiping','open-l','open-r'); sl.style.transform='';
    row.parentElement.querySelectorAll('.dd-row').forEach(r=>{if(r!==row)r.classList.remove('open-l','open-r')});
    if(v<-40)row.classList.add('open-r');else if(v>40)row.classList.add('open-l'); row.dataset.swiped='1';
    // 연 줄은 상태로 남긴다: 다시 그려도 열린 채로, 따라 하기는 나온 − 를 짚는다
    UI.ddOpen=v<-40?row.dataset.uid+':r':v>40?row.dataset.uid+':l':null; setTimeout(()=>{delete row.dataset.swiped;render({noSave:true})},80)};
  document.addEventListener('pointermove',mv,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)}
function ddDrag(e,row){
  e.preventDefault(); const list=row.parentElement; const sid=list.dataset.sid; let y0=e.clientY, moved=false; row.classList.add('lift');
  const mv=ev=>{ev.preventDefault();moved=true;row.style.transform=`translateY(${ev.clientY-y0}px)`;
    const me=row.getBoundingClientRect(),mid=me.top+me.height/2,nx=row.nextElementSibling,pv=row.previousElementSibling;
    if(nx&&mid>nx.getBoundingClientRect().top+nx.offsetHeight/2){const h=nx.offsetHeight;list.insertBefore(nx,row);y0+=h;row.style.transform=`translateY(${ev.clientY-y0}px)`}
    else if(pv&&mid<pv.getBoundingClientRect().top+pv.offsetHeight/2){const h=pv.offsetHeight;list.insertBefore(row,pv);y0-=h;row.style.transform=`translateY(${ev.clientY-y0}px)`}};
  const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);
    row.classList.remove('lift');row.style.transform=''; if(!moved) return;
    const s=SES(sid); if(!s) return; const order=[...list.querySelectorAll('.dd-row')].map(r=>r.dataset.uid);
    const before=s.exercises.map(x=>x.uid).join(); s.exercises.sort((a,b)=>order.indexOf(a.uid)-order.indexOf(b.uid));
    if(s.exercises.map(x=>x.uid).join()!==before){refillOrder(s);save()} render()};
  document.addEventListener('pointermove',mv,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)}
/* 세트 ⋯ (D142 → D145, 22:15 '저거 누르면 저렇게 나오는거 왜 있는지 모르겠어 저거 좀 디자인이나 이런거 좀 수정해보고'):
   ⋯ 바로 밑 작은 메뉴: 같은 숫자 · 세트 종류 · 통증 켜고 끄기. 선 아이콘, 설명 줄 없음.
   D159 (12/03 '세트 빼는것도 왼쪽으로 밀어서 하게 해줘 종목이랑 같이'): 세트 빼기는 메뉴에서 빠지고 종목처럼 줄을 밀어서 */
const SM_IC={below:'<path d="M12 4v10M7.5 9.5 12 14l4.5-4.5M5 19h14"/>',kind:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/>',pain:'<path d="M12 3.5 21 19.5H3z"/><path d="M12 10v4.5M12 17.3v.2"/>',del:'<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12h7.6"/>'};
const smIc=k=>`<svg class="sm-ic" viewBox="0 0 24 24" aria-hidden="true">${SM_IC[k]}</svg>`;
function setMenuHTML(s,x,i){const st=x.sets[i];const d=attrs({sid:s.id,uid:x.uid,i});const later=x.sets.some((t,j)=>j>i&&sameGroup(t,st)&&!t.done);
  return `<div class="setmenu" role="menu"><div class="sm-hd">${setNo(x,i)==='워밍업'?'워밍업 세트':setNo(x,i)+'세트'} · 계획 ${esc(fwr(st.pw,st.pr,x.exId))}</div>
    <div class="sm-grp">${later?`<button role="menuitem" data-act="below"${d}>${smIc('below')}<span>아래 세트도 같은 숫자로</span></button>`:''}
    <button role="menuitem" data-act="modal" data-type="kind"${d}>${smIc('kind')}<span>세트 종류</span><span class="sm-v">${KINDS[st.kind]}<i>›</i></span></button>
    <button role="menuitemcheckbox" aria-checked="${st.pain?'true':'false'}" class="${st.pain?'on':''}" data-act="pain"${d}>${smIc('pain')}<span>통증</span><span class="sm-sw" aria-hidden="true"></span></button></div></div>`}
const setLabel=(x,i)=>/^\d/.test(setNo(x,i))?setNo(x,i)+'세트':setNo(x,i)+' 세트';

const SW={on:false,t0:0,acc:0,lapAcc:0,laps:[],fold:false};
const swNow=()=>SW.acc+(SW.on?Date.now()-SW.t0:0);
function swFmt(ms){const cs=Math.floor(ms/10)%100,sec=Math.floor(ms/1000)%60,min=Math.floor(ms/60000);return `${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}.${String(cs).padStart(2,'0')}`}
function swHTML(){
  const t=swNow(), cur=t-SW.lapAcc, n=SW.laps.length, started=t>0;
  const left=SW.on?`<button class="swb lap" data-act="swLap">랩</button>`:`<button class="swb lap" data-act="swReset"${started?'':' disabled'}>재설정</button>`;
  const right=SW.on?`<button class="swb stop" data-act="swStop">중단</button>`:`<button class="swb go" data-act="swStart">시작</button>`;
  let min=-1,max=-1; if(n>=2){min=SW.laps.indexOf(Math.min(...SW.laps));max=SW.laps.indexOf(Math.max(...SW.laps))}
  const rows=(started?`<div class="swl"><span>랩 ${n+1}</span><span id="sw-cur">${swFmt(cur)}</span></div>`:'')+
    SW.laps.map((v,i)=>[v,i]).reverse().map(([v,i])=>`<div class="swl${i===min?' fast':i===max?' slow':''}"><span>랩 ${i+1}</span><span>${swFmt(v)}</span></div>`).join('');
  return `<div class="sw"><div class="sw-l"><span class="sw-lbl">스톱워치</span><span id="sw-time" class="sw-time">${swFmt(t)}</span><div class="sw-btns">${left}${right}</div></div>
    <div class="sw-r"><div class="sw-rh"><span>랩</span><span class="muted">${n?n+'개':''}</span></div><div class="sw-laps" data-sk="laps">${rows||''}</div></div></div>`;
}
function swTick(){if(SW.on){const a=document.getElementById('sw-time'),b=document.getElementById('sw-cur');const t=swNow();if(a)a.textContent=swFmt(t);if(b)b.textContent=swFmt(t-SW.lapAcc)}requestAnimationFrame(swTick)}
requestAnimationFrame(swTick);
V.start=V.live;
function timerText(){if(!UI.timer)return '';const left=Math.max(0,Math.round((UI.timer.end-Date.now())/1000));return left?`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} · ${esc(UI.timer.name)}`:`끝 · ${esc(UI.timer.name)}`}

/* ---------- 마무리 (v3: 다음 같은 분할 초안) ---------- */
function topDone(x){return topSet({...x,sets:x.sets.filter(st=>st.done)})}
V.summary=r=>{
  const s=SES(r.sid), m=M(s.memberId); const nx=ensureNext(s);
  const done=s.exercises.filter(x=>x.status==='done'&&x.sets.some(st=>st.done));
  const none=s.exercises.filter(x=>x.status==='planned'&&!x.sets.some(st=>st.done));
  const res=done.map(x=>{const ls=lastSame(m,s,x.exId);return `<tr class="click" data-act="backToEx" data-sid="${s.id}" data-uid="${x.uid}"><td><b>${esc(EX(x.exId).name)}</b><div class="tiny muted">${x.role}</div></td><td class="small">${esc(fsets(x.sets.filter(st=>st.done),x.exId,'a'))}</td><td class="small">${ls?`${md(ls.p.date)} · ${esc(fsets(ls.y.sets,x.exId,'a'))}`:'<span class="faint">처음</span>'}</td></tr>`}).join('');
  const ch=sessionChanges({...s,exercises:s.exercises.filter(x=>x.status!=='planned')}).concat(none.map(x=>`${EX(x.exId).name} 기록 안 함`));
  const nAdj={cond:0,live:0}; for(const x of done) for(const st of x.sets) if(st.done&&st.adj&&nAdj[st.adj.by]!=null) nAdj[st.adj.by]++;
  if(nAdj.cond) ch.push(`컨디션 때문에 바꾼 숫자로 한 세트 ${nAdj.cond}개`); if(nAdj.live) ch.push(`앞 세트 결과로 바꾼 숫자로 한 세트 ${nAdj.live}개`);
  const longs=[]; for(const x of done) x.sets.forEach((st,i)=>{if(st.restMin!=null&&st.restMin>2*((x.rest||60)/60)) longs.push(`${EX(x.exId).name} ${setNo(x,i)}세트 앞 쉼 약 ${restText(st.restMin)} (계획 ${restText((x.rest||60)/60)})`)});
  const prs=done.map(x=>{const p=prFor(m,s,{...x,sets:x.sets.filter(st=>st.done)});if(!p)return null;const n=EX(x.exId).name;
    return p.first?`${n} 처음 기록 ${ftop(p.today,x.exId)}`:`${n} 지난 최고 ${ftop(p.best,x.exId)} (${md(p.bestDate)}) → 오늘 ${ftop(p.today,x.exId)}`}).filter(Boolean);
  const draft=done.map(x=>{const t=nx.targets[x.exId]||{};const top=topDone(x);const d={sid:s.id,ex:x.exId};const hit=reachedTop(x);
    const raised=t.raised&&(t.w!=null||t.r!=null);
    return `<div class="draft-row" style="display:grid;grid-template-columns:118px 150px minmax(0,1fr);gap:8px"><span><b class="small">${esc(EX(x.exId).name)}</b><div class="tiny muted">${x.role}</div></span>
      <span class="small">오늘 ${top?esc(ftop(top,x.exId)):'—'}${hit?'<br><span class="tag good" title="모든 본세트가 계획 횟수 위 끝 이상">목표 넘음</span>':''}</span>
      <span class="row" style="justify-content:flex-end;flex-wrap:nowrap">${raised?`<span class="small">다음</span>${bIn('nt',t.w,{...d,f:'w'},{w:64,im:'decimal',ph:'무게'})}<span class="small">×</span>${bIn('nt',t.r,{...d,f:'r'},{w:52,ph:'횟수'})}${btn('그대로','keepNext',d,'small ghost')}`
        :`<span class="tiny muted">다음엔 오늘 무게·횟수로</span>${top&&isNum(top.w)?btn(`올리기 +${EX(x.exId).inc||2.5}`,'raiseNext',d,'small'+(hit?' primary':'')):''}`}</span></div>`}).join('');
  const back=s.exercises.filter(x=>x.status==='removed'&&SOFT_REASONS.includes(x.reason)).map(x=>`<div class="tiny muted">${esc(EX(x.exId).name)}: 오늘만 뺌 (${esc(x.reason)})</div>`).join('');
  const free=done.map(x=>{const t=nx.targets[x.exId]||{};return `<div class="row" style="margin-bottom:6px;flex-wrap:nowrap"><span style="width:140px" class="small">${esc(EX(x.exId).name)}</span>${bIn('nt',t.text,{sid:s.id,ex:x.exId,f:'text'},{grow:1,ph:'예: 3세트 모두 12회'})}</div>`}).join('');
  const cands=[];
  for(const x of s.exercises) x.sets.forEach((st,i)=>{if(st.pain) cands.push(`${EX(x.exId).name} ${setNo(x,i)}세트에서 통증`)});
  if(s.cond&&s.cond.pain&&s.cond.pain!=='none') cands.push(`수업 전 통증 ${lab(PAIN3,s.cond.pain)}${s.cond.painWhere?': '+s.cond.painWhere:''}`);
  for(const x of s.exercises) if(x.note) cands.push(`${EX(x.exId).name}: ${x.note}`);
  if(s.memo) cands.push(s.memo);
  const promoted=s.promoted||[];
  const candRows=cands.map(c=>`<div class="li"><span style="flex:1" class="small">${esc(c)}</span>${promoted.includes(c)?'<span class="tag good">올림</span>':btn('주의사항으로','promote',{sid:s.id,text:c},'small')}</div>`).join('');
  const differs=differsFromTemplate(s);
  const tplQ=WEBAPP?tplCardWeb(s):s.tplAnswer?`<div class="card"><h2>루틴 틀</h2><div class="small">${s.tplAnswer==='yes'?'루틴 틀을 오늘 종목·순서로 고쳤어요. 바뀐 날이 남았어요.':'루틴 틀은 그대로 둬요.'}</div></div>`
    :differs?`<div class="card ask"><h2>루틴 틀도 고칠까요?</h2><div class="small" style="margin-bottom:6px">오늘 종목이나 순서가 ${esc(splitName(s))} 루틴 틀과 달라요. 고치면 다음 ${esc(splitName(s))}부터 오늘 것으로 채워요.</div><div class="row">${btn('예, 오늘 것으로','tplAnswer',{sid:s.id,v:'yes'},'small')}${btn('아니요','tplAnswer',{sid:s.id,v:'no'},'small')}</div></div>`:'';
  const np=nx.np; const part=UI.route.name;
  /* v4.3 (2026-11-05): 마무리를 셋으로 나눈다. 마무리 = 트레이너 기록 확인, show = 회원에게 보여 주는 화면, nextplan = 다음 PT 계획 */
  if(part==='nextplan') return topBar(esc(m.code)+' 다음 PT 계획',`${mdw(s.date)} ${tplOf(m,s.templateId)?esc(splitName(s)):'수업'}`,'',{noBack:true})+
   `<div class="scroll" data-sk="main"><div class="grid2"><div class="col">
     <div class="card"><h2><span class="n">1</span>다음 ${tplOf(m,s.templateId)?esc(splitName(s)):'수업'} 무게·횟수</h2>${draft||''}${back}
       
       <div style="margin-top:4px">${btn(UI.open['freeT']?'글 접기':'메모 남기기 ▾','toggle',{t:'freeT'},'small ghost')}</div>${UI.open['freeT']?free:''}</div></div>
    <div class="col">
     <div class="card"><h2><span class="n">2</span>다음 PT 날짜</h2><div class="row" style="margin-bottom:6px">${chips([['1','잡기'],['0','나중에']],np.on?'1':'0','npOn',{sid:s.id})}</div>
       ${np.on?`<div class="row">${bIn('np',np.date,{sid:s.id,f:'date'},{type:'date',w:160})}${bIn('np',np.time,{sid:s.id,f:'time'},{type:'time',w:120})}${m.templates.length?bSel('np',m.templates.map(t=>[t.id,t.name]),np.tid,{sid:s.id,f:'tid'},{w:120}):''}</div>`:''}</div>
     ${checkCard(m,3)}</div></div></div>`+
   actBar(btn('‹ 마무리로','go',{to:'summary',sid:s.id}),btn('끝내기','finish',{sid:s.id},'primary'));
  if(chartLayout()) return topBar(esc(m.code)+' 마무리',`${mdw(s.date)} · ${esc(splitName(s))}${sessNo(s)?` · ${sessNo(s)}/${pkgTotal(m)}회`:''}`,'',{noBack:true})+summaryDoc({s,m,done,ch,longs,prs,cands,candRows,tplQ})+
   actBar(btn('‹ 수업으로','go',{to:'live',sid:s.id}),btn('회원에게 보여 주기','go',{to:'show',sid:s.id})+btn('다음 PT 계획 ›','go',{to:'nextplan',sid:s.id},'primary'));
  return topBar(esc(m.code)+' 마무리',`${mdw(s.date)} · ${esc(splitName(s))}`,'',{noBack:true})+
   `<div class="scroll" data-sk="main"><div class="grid2"><div class="col">
     <div class="card"><h2><span class="n">1</span>오늘 결과</h2><table><tr><th>종목</th><th>오늘</th><th>지난 같은 루틴</th></tr>${res||''}</table></div>
     ${tplQ}</div>
    <div class="col">
     ${foldCard('sum2-'+s.id,'<span class="n">2</span>계획과 다른 것',ch.length+longs.length,ch.map(c=>`<div class="small">· ${esc(c)}</div>`).join('')+longs.map(c=>`<div class="small" style="color:var(--warn)">· ${esc(c)}</div>`).join('')||'<div class="empty">계획대로 했어요.</div>')}
     <div class="card"><h2>예상과 비교</h2>${devBlock(m,s)}</div>
     ${foldCard('sum3-'+s.id,'<span class="n">3</span>최고 기록',prs.length,prs.map(p=>`<div class="small">· ${esc(p)}</div>`).join('')||'')}
     ${cands.length?foldCard('sum7-'+s.id,'<span class="n">4</span>주의사항에 넣을 것',cands.length,`<div class="list">${candRows}</div>`):''}
    </div></div></div>`+
   actBar(btn('‹ 수업으로','go',{to:'live',sid:s.id}),btn('회원에게 보여 주기','go',{to:'show',sid:s.id})+btn('다음 PT 계획 ›','go',{to:'nextplan',sid:s.id},'primary'));
};
V.nextplan=V.summary;

/* 회원에게 보여 주는 화면: 쉬운 말, 큰 숫자, 메모·주의사항·트레이너 판단은 안 보인다 */
V.show=r=>{
  const s=SES(r.sid), m=M(s.memberId);
  const done=s.exercises.filter(x=>x.status==='done'&&x.sets.some(st=>st.done));
  const today=done.map(x=>{const t=topDone(x);const n=x.sets.filter(st=>st.done&&st.kind!=='warmup').length;return `<div class="show-ex"><b>${esc(EX(x.exId).name)}</b><span class="num">${t?esc(ftop(t,x.exId)):'—'}</span><span class="tiny muted">${n}세트</span></div>`}).join('');
  const prs=done.map(x=>{const p=prFor(m,s,{...x,sets:x.sets.filter(st=>st.done)});if(!p||p.first)return null;return `<div class="show-pr">🎉 <b>${esc(EX(x.exId).name)}</b> 최고 기록 ${esc(ftop(p.best,x.exId))} → <b>${esc(ftop(p.today,x.exId))}</b></div>`}).filter(Boolean).join('');
  const main=done.find(x=>x.role==='메인')||done[0];
  let ex=UI.cur['show-'+s.id]; if(!done.some(x=>x.exId===ex)) ex=main&&main.exId;
  let chart='';
  if(ex){const ser=trendSeries(m,ex).filter(o=>o.s.date<s.date&&o.s.id!==s.id);const x=done.find(y=>y.exId===ex);const t=topDone(x);
    const pts=ser.slice(-9).map(o=>({date:o.s.date,v:o.t.w,label:`${md(o.s.date)} ${ftop(o.t,ex)}`})); if(t&&isNum(t.w)) pts.push({date:s.date,v:t.w,label:`오늘 ${ftop(t,ex)}`});
    const W=UI.orient==='land'?560:700; chart=pts.length&&pts.every(p=>isNum(p.v))?chartSVG(pts,W,220,p=>fw(p.v,ex),pts.length-1,{fewX:1}).replace(/data-act="trendPt"/g,'').replace(`<svg class="chart" width="${W}" height="220"`,`<svg class="chart" width="100%" viewBox="0 0 ${W} 220"`):'<div class="empty">무게 기록이 없는 종목이에요.</div>'}
  const pick=done.filter(x=>{const t=topDone(x);return t&&isNum(t.w)}).map(x=>`<button class="chip${x.exId===ex?' on':''}" data-act="pickShow" data-sid="${s.id}" data-v="${x.exId}">${esc(EX(x.exId).name)}</button>`).join(' ');
  if(chartLayout()) return topBar(`${esc(m.code)} 회원님 결과 안내`,`${mdw(s.date)} · ${esc(splitName(s))}`,'',{noBack:true})+showDoc({s,m,done,chart,pick})+
   actBar(btn('‹ 마무리로','go',{to:'summary',sid:s.id}),btn('다음 PT 계획 ›','go',{to:'nextplan',sid:s.id},'primary'));
  return topBar(`${esc(m.code)} 회원님, 오늘 수고했어요`,`${mdw(s.date)} · ${esc(splitName(s))}`,'',{noBack:true})+
   `<div class="scroll show" data-sk="main"><div class="grid2"><div class="col">
     <div class="card"><h2>오늘 한 운동 <span class="tiny muted">가장 무거운 세트</span></h2>${today||''}${prs?`<div style="margin-top:8px">${prs}</div>`:''}</div>
     <div class="card"><h2>지난번보다</h2>${deltaChart(m,s)}</div></div>
    <div class="col">
     <div class="card"><h2>무게 흐름</h2><div class="row" style="margin-bottom:6px">${pick}</div>${chart}</div>
     <div class="card"><h2>오늘 쓴 근육</h2>${muscleBlock([s],220,'오늘')}</div></div></div></div>`+
   actBar(btn('‹ 마무리로','go',{to:'summary',sid:s.id}),btn('다음 PT 계획 ›','go',{to:'nextplan',sid:s.id},'primary'));
};

/* ---------- 10단계 추이 ---------- */
function trendSeries(m,exId){return completed(m.id).map(s=>{const x=s.exercises.find(e=>e.exId===exId&&e.status==='done');const t=x&&topSet(x);return t?{s,x,t}:null}).filter(Boolean)}
function chartSVG(pts,W,Hh,fmt,sel,o={}){
  if(!pts.length) return '';
  const padL=44,padR=16,padT=14,padB=28; const xs=pts.map(p=>pd(p.date).getTime()); const x0=Math.min(...xs),x1=Math.max(...xs);
  const ymax=Math.max(...pts.map(p=>p.v))*1.15||1; const X=t=>x1===x0?padL+(W-padL-padR)/2:padL+(t-x0)/(x1-x0)*(W-padL-padR); const Y=v=>padT+(1-v/ymax)*(Hh-padT-padB);
  const step=ymax>100?50:ymax>40?10:ymax>15?5:1; let grid='';
  for(let v=0;v<=ymax;v+=step) grid+=`<line x1="${padL}" x2="${W-padR}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${padL-6}" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
  const path=pts.map((p,i)=>`${i?'L':'M'}${X(xs[i]).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ');
  const dots=pts.map((p,i)=>`<g data-act="trendPt" data-i="${i}" style="cursor:pointer"><circle cx="${X(xs[i])}" cy="${Y(p.v)}" r="14" fill="transparent"/><circle cx="${X(xs[i])}" cy="${Y(p.v)}" r="${sel===i?6:4.5}" fill="var(--accent)" stroke="var(--panel)" stroke-width="2"/><title>${esc(p.label)}</title></g>`).join('');
  const xl=pts.map((p,i)=>o.fewX&&i&&i<pts.length-1?'':`<text x="${X(xs[i])}" y="${Hh-8}" text-anchor="middle">${md(p.date)}</text>`).join('');
  const lastI=pts.length-1;
  return `<svg class="chart" width="${W}" height="${Hh}" role="img" aria-label="최고 무게 추이">${grid}<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2"/>${dots}${xl}<text x="${X(xs[lastI])}" y="${Y(pts[lastI].v)-12}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${esc(fmt(pts[lastI]))}</text></svg>`;
}
/* V.trend(추이 화면, 종목별 최고 무게)는 2026-11-17 이현아님 요청으로 뺐다: 파워리프팅이 아니면 최대 무게 흐름은 필요 없음 (D93) */

/* ---------- 11단계 수업 기록·상세 ---------- */
function weekKey(d){const x=pd(d);const k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return iso(x)}
V.history=r=>{
  const m=M(r.mid); const f=UI.cur['hist-'+m.id]||'all';
  const list=msessions(m.id).filter(s=>f==='all'||s.templateId===f).reverse();
  let html='',wk=null;
  const weekSum={}; for(const s of list){const k=weekKey(s.date);weekSum[k]=weekSum[k]||{n:0,v:0};if(s.status==='completed'){weekSum[k].n++;weekSum[k].v+=sessionVolume(s)}}
  for(const s of list){const k=weekKey(s.date); if(k!==wk){wk=k;html+=`<div class="small muted" style="padding:10px 4px 2px;font-weight:600">${md(k)} 주 · 수업 ${weekSum[k].n}회 · 볼륨 ${weekSum[k].v.toLocaleString()}</div>`}
    const v=sessionVolume(s);
    html+=`<div class="li click" data-act="go" data-to="detail" data-sid="${s.id}"><div style="width:80px" class="num">${mdw(s.date)}</div><div style="width:80px"><b>${esc(splitName(s))}</b></div><div style="flex:1;min-width:0" class="tiny muted">${s.exercises.filter(x=>x.status==='done'||s.status!=='completed').map(x=>EX(x.exId).name).join(', ')}</div>${s.status!=='completed'?`<span class="tag${s.status==='planned'||s.status==='in_progress'?' good':''}">${statusLabel[s.status]}</span>`:''}<span class="num small" style="width:90px;text-align:right">${v?'볼륨 '+v.toLocaleString():''}</span><span class="faint">›</span></div>`}
  if(chartLayout()) return topBar(esc(m.code)+' 수업 기록','',btn('찾기','go',{to:'search',mid:m.id}))+`<div class="scroll" data-sk="main">${historyDoc(m,list,f)}</div>`;
  return topBar(esc(m.code)+' 수업 기록','볼륨 = 무게 × 횟수 합 (워밍업 제외, 한쪽 무게는 두 배) · 단위가 섞여 있어 참고용',btn('찾기','go',{to:'search',mid:m.id}))+
   `<div class="scroll" data-sk="main">${m.templates.length>1?`<div class="row" style="margin-bottom:6px"><span class="small muted">루틴별로 보기</span>${[['all','전체'],...m.templates.map(t=>[t.id,t.name])].map(([v,l])=>`<button class="chip${f===v?' on':''}" data-act="pickHist" data-mid="${m.id}" data-v="${v}">${esc(l)}</button>`).join(' ')}</div>`:''}<div class="card"><div class="list">${html||''}</div></div></div>`;
};
V.detail=r=>{
  const s=SES(r.sid), m=M(s.memberId);
  const parts={}; for(const x of s.exercises){if(x.status!=='done')continue;const p=EX(x.exId).part||'기타';parts[p]=(parts[p]||0)+x.sets.filter(st=>st.kind!=='warmup'&&(st.done||(s.seeded&&(st.aw!=null||st.ar!=null)))).length}
  const rows=s.exercises.map((x,i)=>`<tr><td class="num">${i+1}</td><td><b class="${x.status==='removed'?'st-removed':x.status==='swapped'?'st-swapped':''}">${esc(EX(x.exId).name)}</b><div class="tiny muted">${x.role}${x.status==='removed'?' · 뺌'+(x.reason?' ('+esc(x.reason)+')':''):x.status==='swapped'?' · 바꿈':''}${x.origin==='added'?' · 새로 넣음':x.origin==='swap'?' · 바꿔 넣음':''}</div></td>
     <td class="small">${esc(fsets(x.sets,x.exId,'p'))||'—'}</td><td class="small">${s.status==='plan_only'?'<span class="faint">했는지 모름</span>':esc(fsets(x.sets,x.exId,'a'))||'—'}${x.sets.some(st=>isNum(st.rir))?`<div class="tiny muted">여유 횟수 ${x.sets.filter(st=>isNum(st.rir)).map(st=>st.rir).join(', ')}</div>`:''}</td>
     <td class="small">${x.setting?'세팅 '+esc(x.setting)+'<br>':''}${x.note?esc(x.note)+'<br>':''}${x.raw?`<span class="dimline">수첩: ${esc(x.raw)}</span>`:''}</td></tr>`).join('');
  const nt=Object.entries(s.nextTargets||{}).map(([k,t])=>`${EX(k).name} ${t.w!=null?fw(t.w,k):''}${t.r!=null?' × '+t.r:''}${t.text?' '+t.text:''}`);
  if(chartLayout()) return topBar(esc(m.code)+` ${mdw(s.date)} ${esc(splitName(s))}`,`${statusLabel[s.status]} · 수업 기록지`,s.status==='planned'||s.status==='in_progress'?btn('수업으로','openSession',{sid:s.id},'primary'):'')+
   detailDoc(s,m,rows,nt,parts);
  return topBar(esc(m.code)+` ${mdw(s.date)} ${esc(splitName(s))}`,`${statusLabel[s.status]}${s.tutEx?' · 예시(따라 하기용, 수첩 기록 그대로)':s.seeded?' · 수첩에서 옮긴 기록':''} · 수업 상세`,s.status==='planned'||s.status==='in_progress'?btn('수업으로','openSession',{sid:s.id},'primary'):'')+
   `<div class="scroll" data-sk="main">
    ${s.cond||s.goal||s.memo||nt.length?`<div class="card" style="margin-bottom:10px"><dl class="kv">${s.goal?`<dt>오늘 목표</dt><dd>${esc(s.goal)}</dd>`:''}${s.cond?`<dt>컨디션</dt><dd>${condLine(s.cond)}</dd>`:''}${s.memo?`<dt>수업 메모</dt><dd>${esc(s.memo)}</dd>`:''}${(s.observations||[]).length?`<dt>관찰</dt><dd>${s.observations.map(o=>lab(OBS,o.kind)+(o.dir==='up'?' 좋아짐':' 나빠짐')).join(', ')}</dd>`:''}${nt.length?`<dt>다음 목표</dt><dd>${esc(nt.join(' / '))}</dd>`:''}</dl></div>`:''}
    <div class="card"><table><tr><th>#</th><th>종목</th><th>계획</th><th>실제</th><th>메모 · 수첩 원문</th></tr>${rows}</table>
    ${s.status==='completed'?`<div class="sumviz" style="margin-top:10px;border-top:1px solid var(--line);padding-top:10px"><div><div class="small" style="font-weight:700;margin-bottom:6px">지난번과 비교</div>${deltaChart(m,s)}</div><div><div class="small" style="font-weight:700;margin-bottom:6px">쓴 근육</div>${muscleBlock([s],190,'이 수업')}</div></div>`:''}
    ${Object.keys(parts).length?`<div class="tiny muted" style="margin-top:6px">부위별 본세트 수: ${Object.entries(parts).map(([p,n])=>`${p} ${n}`).join(', ')} · 볼륨 ${sessionVolume(s).toLocaleString()}</div>`:''}</div></div>`;
};

/* ---------- 12단계 기록 찾기 (D129, 2026-11-30) ----------
   문장으로 찾는다. 예: '김서연 지난달 벤치프레스'. 먼저 기기 안 규칙으로 회원·기간·종목·낱말을 읽고(searchParse),
   웹앱에서 클라우드 계정이면 AI가 같은 문장을 '찾기 조건'으로 바꾼다(50-web searchAI). AI에는 기록을 보내지 않고,
   회원 이름은 검색마다 새로 매긴 '회원1' 같은 표시로 바꿔 보낸다(이현아님 13:36). 결과는 늘 저장된 기록 그대로(searchRun).
   cond = {mids, from, to, days:[날짜], parts:[부위], last, exact:[종목 id], similar:[종목 id], words:[낱말], how:'rule'|'ai', said}
   2026-12-02 피드백 예시 점검으로 더함: 두 날짜('9/15랑 9/22'), 부위('하체'), '지난번·저번·마지막'(가장 최근 한 번), '비교' 같은 말은 낱말에서 뺌 */
const S_STOP=new Set(['찾아줘','찾아','줘','보여줘','보여','알려줘','기록','기록들','수업','회원','운동','종목','내용','관련','것','거','좀','전부','모두','다','했던','진행','진행한','한','했어','했나','했는지','언제','마지막','마지막으로','최근','무게','횟수','세트','날','날짜','때','중','중에','에서','의','비교','비교해','같이','나란히','어떻게','얼마','몇','봐줘','줘봐','주세요','해줘']);
const S_JOSA=/(으로|에서|이랑|하고|까지|부터|에게|한테|은|는|이|가|을|를|의|에|도|만|랑|과|와)$/;
const S_PARTS=['하체','가슴','등','어깨','팔','복근','전신'];
/* 회원을 부르는 말: 이름 그대로 + 세 글자·네 글자 한글 이름이면 성을 뺀 이름(김서연 → 서연). 긴 것부터 */
function searchNameKeys(){const out=[];for(const m of S.members){if(!m.code)continue;out.push([m.code,m]);if(/^[가-힣]{3,4}$/.test(m.code))out.push([m.code.slice(1),m])}
  return out.sort((a,b)=>b[0].length-a[0].length)}
function searchParse(q,fixedMid){
  const today=todayIso(); const d=pd(today); const y=d.getFullYear(), mo=d.getMonth(); let rest=' '+String(q||'')+' ';
  const mids=[]; for(const [k,m] of searchNameKeys()){if(rest.includes(k)){if(!mids.includes(m.id))mids.push(m.id);rest=rest.split(k).join(' ')}}
  if(fixedMid&&!mids.length) mids.push(fixedMid);
  let from='',to=''; const mon=(yy,mm)=>[iso(new Date(yy,mm,1)),iso(new Date(yy,mm+1,0))];
  const wk=off=>{const k=(d.getDay()+6)%7;return [iso(new Date(y,mo,d.getDate()-k+off*7)),iso(new Date(y,mo,d.getDate()-k+off*7+6))]};
  const dayOf=(mm,dd)=>{let yy=y;if(mm>mo||(mm===mo&&dd>d.getDate()))yy--;return iso(new Date(yy,mm,dd))};
  /* 날짜 하나하나(9/15, 9월 15일). 둘 이상이면 그 날들만(비교), 하나면 그날 하루 */
  const days=[]; rest=rest.replace(/(\d{1,2})\s*월\s*(\d{1,2})\s*일|(\d{1,2})\s*\/\s*(\d{1,2})/g,(t,a,b,c,e)=>{const mm=+(a||c),dd=+(b||e);if(mm>=1&&mm<=12&&dd>=1&&dd<=31){const v=dayOf(mm-1,dd);if(!days.includes(v))days.push(v)}return ' '});
  if(days.length===1){from=to=days[0];days.length=0}
  const R=[[/(지난|저번)\s*달/,()=>mon(y,mo-1)],[/이번\s*달/,()=>mon(y,mo)],[/(지난|저번)\s*주/,()=>wk(-1)],[/이번\s*주/,()=>wk(0)],
    [/최근\s*(\d+)\s*(일|주|개월|달)/,t=>{const n=+t[1];const k=t[2]==='일'?n:t[2]==='주'?n*7:n*30;return [addDays(today,-k+1),today]}],
    [/(\d{1,2})\s*월/,t=>{const mm=+t[1]-1;return mon(mm>mo?y-1:y,mm)}],[/그저께|그제/,()=>[addDays(today,-2),addDays(today,-2)]],[/어제/,()=>[addDays(today,-1),addDays(today,-1)]],[/오늘/,()=>[today,today]]];
  if(!from&&!days.length)for(const [re,f] of R){const t=rest.match(re);if(t){[from,to]=f(t);rest=rest.replace(t[0],' ');break}}
  /* '지난번', '저번', '마지막' = 가장 최근 한 번 */
  let last=false; rest=rest.replace(/지난\s*번|저번|마지막(으로)?|가장\s*최근/g,()=>{last=true;return ' '});
  const names=[];for(const [id,e] of Object.entries(S.exercises))for(const nm of [e.name,...(e.alias||[]),e.en])if(exNorm(nm).length>=2)names.push([exNorm(nm),id]);
  names.sort((a,b)=>b[0].length-a[0].length);
  const exact=[]; let nr=exNorm(rest); const hitN=[];
  for(const [n,id] of names){if(nr.includes(n)){if(!exact.includes(id))exact.push(id);hitN.push(n);nr=nr.split(n).join('|')}}
  const toks=rest.split(/[\s,.?!·~]+/).map(w=>w.replace(S_JOSA,'')).filter(w=>w&&!S_STOP.has(w)&&!/^\d+$/.test(w)&&!hitN.some(n=>n.includes(exNorm(w))));
  const parts=[];const words=[];for(const w of toks){if(S_PARTS.includes(w)){if(!parts.includes(w))parts.push(w)}else words.push(w)}
  return {mids,from,to,days,parts,last,exact,similar:[],words:[...new Set(words)],how:'rule'};
}
function searchRun(c){
  const res=[]; const days=c.days||[], parts=c.parts||[];
  const inR=s=>days.length?days.includes(s.date):(!c.from||s.date>=c.from)&&(!c.to||s.date<=c.to);
  const low=t=>String(t||'').toLowerCase(); const hit=t=>t&&c.words.every(w=>low(t).includes(low(w)));
  const byEx=c.exact.length||c.similar.length, byPart=!byEx&&parts.length;
  for(const m of S.members){ if(c.mids.length&&!c.mids.includes(m.id)) continue;
    for(const s of msessions(m.id)){ if(s.status==='planned'||s.status==='in_progress'||!inR(s)) continue;
      if(byEx||byPart){for(const x of s.exercises){const k=byPart?((parts.includes(EX(x.exId).part)||parts.includes(EX(x.exId).part2))&&x.status!=='skipped'?'exact':''):c.exact.includes(x.exId)?'exact':c.similar.includes(x.exId)?'similar':'';
        if(k&&(!c.words.length||hit([EX(x.exId).name,x.raw,x.note,x.setting].filter(Boolean).join(' · '))))res.push({m,s,x,k})}}
      else if(c.words.length){ if(hit(s.memo)) res.push({m,s,k:'word',what:'수업 메모',t:s.memo});
        for(const x of s.exercises){const line=[EX(x.exId).name,x.raw,x.note,x.setting].filter(Boolean).join(' · ');if(hit(line))res.push({m,s,x,k:'word'})}}
      else if(c.mids.length||c.from||days.length||c.last) res.push({m,s,k:'session'});
    }
    if(!byEx&&!byPart&&c.words.length&&!c.from&&!days.length&&!c.last){
      for(const n of m.notes) if(hit(n.text)) res.push({m,k:'word',what:NOTE_KINDS[n.kind],t:n.text});
      for(const cc of m.cautions) if(hit(cc.part+' '+cc.text)) res.push({m,k:'word',what:'주의사항',t:cc.part+' '+cc.text});
      for(const [k,v] of Object.entries(m.exMemos)) if(hit(EX(k).name+' '+v.setting+' '+v.memo)) res.push({m,k:'word',what:'종목 메모',t:`${EX(k).name} ${v.setting} ${v.memo}`});
    }
  }
  let out=res;
  /* 가장 최근 한 번: 회원마다 찾은 것 가운데 가장 늦은 날짜만 (같은 종목 이름·다른 이름 묶음은 따로 센다) */
  if(c.last){const top={};for(const o of res)if(o.s){const k=o.m.id+'|'+(o.k==='similar'?'s':'e');if(!top[k]||o.s.date>top[k])top[k]=o.s.date}
    out=res.filter(o=>o.s&&o.s.date===top[o.m.id+'|'+(o.k==='similar'?'s':'e')])}
  return out.sort((a,b)=>((b.s&&b.s.date)||'').localeCompare((a.s&&a.s.date)||''));
}
function condChips(c){
  const out=[];
  if(c.mids.length) out.push(['회원',c.mids.map(id=>M(id)?.code||'').join(', ')]);
  if((c.days||[]).length) out.push(['날짜',c.days.slice().sort().map(mdw).join(', ')]);
  else if(c.from) out.push(['기간',c.from===c.to?mdw(c.from):`${md(c.from)} ~ ${md(c.to)}`]);
  if(c.last) out.push(['','가장 최근 한 번']);
  if((c.parts||[]).length&&!c.exact.length&&!c.similar.length) out.push(['부위',c.parts.join(', ')]);
  if(c.exact.length) out.push(['종목',c.exact.map(id=>EX(id).name).join(', ')]);
  {const al=c.exact.flatMap(id=>EX(id).alias||[]);if(al.length) out.push(['다른 이름도 같이',al.join(', ')])}
  if(c.similar.length) out.push(['다른 이름일 수 있는 종목',c.similar.map(id=>EX(id).name).join(', ')]);
  if(c.words.length) out.push(['낱말',c.words.join(', ')]);
  return out.map(([k,v])=>`<span class="sq">${k?`<i>${k}</i>`:''}${esc(v)}</span>`).join('');
}
V.search=r=>{
  const q=UI.search.trim(); const sr=UI.sr&&UI.sr.q===q?UI.sr:null; const c=q?(sr?sr.cond:searchParse(q,r.mid)):null;
  const words=c?c.words:[];
  const mark=t=>{let h=esc(t);for(const w of words){h=h.replace(new RegExp(esc(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),x=>`<mark>${x}</mark>`)}return h};
  const res=c?searchRun(c):[];
  const row=o=>{const sub=o.s?`${mdw(o.s.date)} ${esc(splitName(o.s))}`:'';
    let body;
    if(o.x){const nm=EX(o.x.exId).name;const act=hasAct(o.x)?fsets(o.x.sets,o.x.exId,'a'):fsets(o.x.sets,o.x.exId,'p');
      body=`<div class="small"><b>${mark(nm)}</b> ${act?`<span class="num">${esc(act)}</span>`:''}</div>${o.x.raw?`<div class="tiny muted">수첩에 적힌 대로: ${mark(o.x.raw)}</div>`:''}${o.x.note?`<div class="tiny muted">${mark(o.x.note)}</div>`:''}`}
    else if(o.k==='session'){/* 회원·날짜로 찾은 수업: 종목마다 그날 세트까지 (피드백 40번 예시 표처럼 '50kg × 10회') */
      const xs=o.s.exercises.filter(x=>x.status==='done'||o.s.status!=='completed');
      body=`<div class="small">${xs.map(x=>{const t=hasAct(x)?fsets(x.sets,x.exId,'a'):fsets(x.sets,x.exId,'p');return `<b>${esc(EX(x.exId).name)}</b>${t?` <span class="num">${esc(t)}</span>`:''}`}).join('<span class="faint"> · </span>')||esc(o.s.status==='completed'?'':statusLabel[o.s.status]||'')}</div>`}
    else body=`<div class="tiny muted">${esc(o.what)}</div><div class="small">${mark(o.t)}</div>`;
    return `<div class="li${o.s?' click':''}"${o.s?` data-act="go" data-to="detail" data-sid="${o.s.id}"`:''}><div style="width:130px" class="small"><b>${esc(o.m.code)}</b><div class="tiny muted">${sub}</div></div><div style="flex:1;min-width:0">${body}</div>${o.s?'<span class="faint">›</span>':''}</div>`};
  const ex=res.filter(o=>o.k!=='similar'), sim=res.filter(o=>o.k==='similar');
  /* 날짜 두 개 이상(비교): 회원마다 종목을 줄로, 날짜를 칸으로 나란히. 숫자는 저장된 기록 그대로, 좋아졌다·나빠졌다는 말은 하지 않는다 (D58) */
  const cmp=(()=>{if(!c||(c.days||[]).length<2)return '';const days=c.days.slice().sort();const by={};
    for(const o of res){if(!o.s)continue;(by[o.m.id]=by[o.m.id]||{m:o.m,ss:{}}).ss[o.s.date]=o.s}
    const blocks=Object.values(by).map(({m,ss})=>{const order=[];for(const dd of days){const s0=ss[dd];if(s0)for(const x of s0.exercises)if(!order.includes(x.exId)&&(!c.exact.length||c.exact.includes(x.exId)||c.similar.includes(x.exId)))order.push(x.exId)}
      const cell=(dd,id)=>{const s0=ss[dd];if(!s0)return '';const x=s0.exercises.find(e=>e.exId===id);if(!x)return '';const t=hasAct(x)?fsets(x.sets,x.exId,'a'):fsets(x.sets,x.exId,'p');return t?`<span class="num">${esc(t)}</span>`:x.raw?`<span class="tiny muted">${esc(x.raw)}</span>`:''};
      return `<div class="card" style="margin-bottom:10px"><div class="small" style="font-weight:700;margin-bottom:6px">${esc(m.code)}</div><table><tr><th>종목</th>${days.map(dd=>`<th>${ss[dd]?`<button class="sx-w" data-act="go" data-to="detail" data-sid="${ss[dd].id}">${mdw(dd)}</button>`:mdw(dd)}</th>`).join('')}</tr>${order.filter(id=>days.some(dd=>cell(dd,id))).map(id=>`<tr><td>${esc(EX(id).name)}</td>${days.map(dd=>`<td>${cell(dd,id)}</td>`).join('')}</tr>`).join('')}</table></div>`}).join('');
    return blocks?`<div class="small" style="margin:4px 2px 6px"><b>나란히 보기</b></div>${blocks}`:''})();
  const m=r.mid?M(r.mid):null;
  const how=!c?'':sr&&sr.busy?'<span class="tiny muted">AI가 문장을 읽는 중이에요…</span>':c.how==='ai'?`<span class="tiny muted">AI가 문장을 찾기 조건으로 바꿨어요${c.said?': '+esc(c.said):''}. 회원 이름과 기록은 AI에 보내지 않았어요.</span>`:`<span class="tiny muted">${sr&&sr.aiFail?'AI에 닿지 않아 ':''}기기 안에서 문장을 읽었어요.</span>`;
  /* D152 (디자인 규칙 1): 제목과 검색창을 가운데 세로로 묶고(최대 540, 높이 52), 바로 아래 추천어는 밑줄 글자 버튼(누르면 바로 찾기).
     추천어는 실제 기록에서만 고른다: 가장 최근 수업 회원, 그 회원 + 지난달, 가장 많이 한 종목, 열린 주의사항 부위 */
  const sugg=(()=>{const done=S.sessions.filter(x=>x.status==='completed'&&(!m||x.memberId===m.id)).sort((a,b)=>a.date<b.date?1:-1);const out=[];
    const lm=done[0]?M(done[0].memberId):null;if(lm&&!m){out.push(lm.code);out.push(lm.code+' 지난달')}else if(m)out.push('지난달');
    const cnt={};for(const x of done)for(const e of x.exercises)if(e.status==='done')cnt[e.exId]=(cnt[e.exId]||0)+1;
    const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(top)out.push(EX(top[0]).name);
    const cp=(m?[m]:S.members).flatMap(mm=>openCautions(mm).map(cc=>cc.part)).find(Boolean);if(cp)out.push(cp);
    return [...new Set(out)].slice(0,4)})();
  const box=`<div class="sx-box"><input data-on="search" data-k="search" value="${esc(UI.search)}" placeholder="회원, 기간, 종목, 메모로 찾기" aria-label="검색어">${btn('찾기','doSearch',null,'primary')}</div>`;
  const suggHTML=sugg.length?`<div class="sx-sugg"><span>추천</span>${sugg.map(w=>`<button class="sx-w" data-act="searchWord" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div>`:'';
  return topBar((m?esc(m.code)+' ':'')+'검색','')+
   `<div class="scroll" data-sk="main"><div class="sx-head${c?' on':''}">${c?'':`<h1 class="sx-t">${m?esc(m.code)+' 기록 검색':'기록 검색'}</h1>`}${box}${suggHTML}</div>
    ${c?`<div class="sq-row"><span class="small" style="font-weight:700">알아들은 조건</span>${condChips(c)||'<span class="tiny muted">회원·기간·종목을 찾지 못했어요</span>'}</div><div style="margin:2px 0 8px">${how}</div>
    <div class="fcount">${res.length?`검색 결과 <b>${ex.length}</b>건${sim.length?` · 다른 이름으로 적힌 비슷한 종목 ${sim.length}건`:''}`:''}</div>
    ${cmp||(ex.length?`<div class="card"><div class="list">${ex.slice(0,80).map(row).join('')}</div></div>`:'')}
    ${sim.length?`<div class="small" style="margin:12px 2px 4px"><b>다른 이름으로 적힌 비슷한 종목</b></div><div class="card"><div class="list">${sim.slice(0,80).map(row).join('')}</div></div>`:''}
    ${!res.length&&!(sr&&sr.busy)?'<div class="empty">찾은 기록이 없어요. 회원 이름, 기간, 종목 이름을 바꿔서 다시 찾아보세요.</div>':''}
    ${res.length>5?'<button class="sx-back" data-act="searchBack">검색으로 돌아가기 ↑</button>':''}`
    :''}</div>`;
};

/* ---------- 설정 ---------- */
/* ---------- 설정: 아이패드 설정 앱처럼 왼쪽 목록 + 오른쪽 내용 (2026-11-23) ----------
   왼쪽에서 묶음을 고르면 오른쪽에 그 묶음만 보인다. 기록부·애플 디자인 둘 다 같은 구성이고 모양만 다르다. */
/* 아이콘 (2026-11-23 다시): 알록달록한 색 타일 대신 한 가지 색 선 아이콘. 24칸 격자, 선 굵기 1.6, 둥근 끝.
   평소에는 차분한 연한 바탕 + 강조색 선, 지우기처럼 되돌릴 수 없는 것만 빨강 */
const ST_ICON={
  user:'<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1.3-3.2 3.9-4.9 7-4.9s5.7 1.7 7 4.9"/>',
  display:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M10.5 18h3"/>',
  guide:'<path d="M12 3.5l1.6 4.9 4.9 1.6-4.9 1.6L12 16.5l-1.6-4.9L5.5 10l4.9-1.6z"/><path d="M18 16.5l.6 1.9 1.9.6-1.9.6-.6 1.9-.6-1.9-1.9-.6 1.9-.6z"/>',
  timer:'<circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.5l2.2 1.6M10 3.5h4M18.2 6.8l1.3-1.3"/>',
  sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  dumbbell:'<rect x="5" y="7" width="3" height="10" rx="1"/><rect x="16" y="7" width="3" height="10" rx="1"/><path d="M2.5 10v4M21.5 10v4M8 12h8"/>',
  archive:'<rect x="3.5" y="4.5" width="17" height="4.5" rx="1.2"/><path d="M5 9v9.5c0 .6.4 1 1 1h12c.6 0 1-.4 1-1V9M10 13h4"/>',
  download:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
  upload:'<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19.5h14"/>',
  cloud:'<path d="M7 18.5a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.6-1.3A4.5 4.5 0 0 1 17 18.5z"/>',
  info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor"/>',
  trash:'<path d="M4.5 7h15M9.5 7V4.8c0-.4.3-.8.8-.8h3.4c.5 0 .8.4.8.8V7M6.5 7l.9 12.2c0 .5.5.8 1 .8h7.2c.5 0 1-.3 1-.8L17.5 7M10 11v5.5M14 11v5.5"/>',
  out:'<path d="M14 4.5h3.5c.8 0 1.5.7 1.5 1.5v12c0 .8-.7 1.5-1.5 1.5H14M10 8l-4 4 4 4M6 12h10"/>',
  eye:'<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  play:'<path d="M8 5.5v13l10.5-6.5z"/>'};
function stIcon(k,tone){return `<span class="st-ic${tone?' '+tone:''}"><svg viewBox="0 0 24 24" aria-hidden="true">${ST_ICON[k]||''}</svg></span>`}
function stSwitch(on,act,extra){return `<button class="st-sw${on?' on':''}" role="switch" aria-checked="${on?'true':'false'}" data-act="${act}" data-v="${on?'0':'1'}"${extra||''}><i></i></button>`}
function stSeg(opts,cur,act){return `<div class="st-seg" role="radiogroup">${opts.map(([v,l])=>`<button class="${v===cur?'on':''}" role="radio" aria-checked="${v===cur}" data-act="${act}" data-v="${v}">${l}</button>`).join('')}</div>`}
function stItem(ic,title,desc,ctrl,cls){return `<div class="st-item ${cls||''}">${ic||''}<div class="st-tx"><b>${title}</b>${desc?`<span>${desc}</span>`:''}</div>${ctrl?`<div class="st-ctl">${ctrl}</div>`:''}</div>`}
function stGroup(head,body,foot){return `${head?`<div class="st-gh">${head}</div>`:''}<div class="st-group">${body}</div>${foot?`<div class="st-gf">${foot}</div>`:''}`}
/* 화면 미리보기 그림: 글자 대신 모양으로 고르게 */
function lookPreview(k){return k==='chart'
  ?`<span class="lp-pv pv-chart"><i class="pv-t"></i><i class="pv-r"></i><i class="pv-r"></i><i class="pv-r s"></i></span>`
  :`<span class="lp-pv pv-apple"><i class="pv-c"></i><i class="pv-c"></i><i class="pv-c w"></i></span>`}
function themePreview(k){return `<span class="th-pv th-${k}"><i></i><i></i><i class="s"></i></span>`}
const THEMES=[['light','라이트'],['dark','다크'],['auto','자동']];
/* 키 색상 (D165 시안, 2026-12-08): 기본은 회색 6(#868e96). 나머지는 회색 6과 같은 밝기(OKLCH L .643)·같은 연한 채도(C .07)로 맞춘 색. [키, 이름, 색, 연한 바탕, 진한 글자색, 다크 모드 색] */
const ACCENTS=[["gray", "회색", "#868e96", "#eef0f2", "#4a5158", "#a4acb4"], ["teal", "청록", "#559a9e", "#e3f4f5", "#0a5b5f", "#73b9bc"], ["blue", "파랑", "#708fb7", "#e8f1fc", "#355176", "#8dadd7"], ["violet", "보라", "#9384b2", "#f2eefb", "#564771", "#b1a1d1"], ["pink", "분홍", "#b07b8f", "#fbecf1", "#6e3f52", "#cf99ad"], ["orange", "주황", "#af8264", "#faede5", "#6d4528", "#cea081"], ["green", "초록", "#6e9977", "#e8f4ea", "#325b3b", "#8cb894"]];
const accentKey=()=>ACCENTS.some(a=>a[0]===UI.accent)?UI.accent:'gray';
function settingsSections(){
  const R=S.settings.roles;
  const roleRows=ROLES.map(k=>{const v=R[k];const f=(n,w)=>bIn('roleVal',v[n],{role:k,f:n},{w:w||52,im:'numeric',cls:'num'});return `<tr><td>${k}</td><td>${f('rmin')}~${f('rmax')}</td><td>${f('target')}</td><td>${f('rir')}</td><td>${f('sets')}</td><td>${f('rest',60)}</td></tr>`}).join('');
  const exRows=Object.entries(S.exercises).map(([id,e])=>`<tr><td>${bIn('exName',e.name,{id},{w:190})}</td><td>${bIn('exEn',e.en||'',{id},{w:170})}</td><td>${bSel('exPart',pairs(['하체','가슴','등','어깨','팔','복근','전신','기타']),e.part,{id},{w:80})}</td><td>${bSel('exPart2',[['','—'],...pairs(['하체','가슴','등','어깨','팔','복근','전신'])],e.part2||'',{id},{w:80})}</td><td>${bSel('exUnit',[['','—'],['kg','kg'],['lb','lb']],e.unit,{id},{w:80})}</td><td>${bIn('exInc',e.inc,{id},{w:56,im:'decimal',cls:'num'})}</td><td><input type="checkbox" data-act="exSide" data-id="${id}"${e.side?' checked':''} aria-label="한쪽 무게"></td><td>${bIn('exAlias',(e.alias||[]).join(', '),{id},{w:180,ph:'예: 플랫 벤치 프레스'})}</td></tr>`).join('');
  const sec={};
  sec.display={ic:['display'],t:'화면',sub:'키 색상 · 디자인 · 다크 모드',body:()=>
    stGroup('디자인',`<div class="st-item st-full">${stSeg(LOOKS,UI.look,'setLook')}</div>`)+
    stGroup('모양',stItem('','키 색상','',`<div class="ac-dots" role="radiogroup">${ACCENTS.map(([k,n,c,soft])=>`<button class="ac-dot${accentKey()===k?' on':''}" role="radio" aria-checked="${accentKey()===k}" aria-label="${n}" title="${n}" data-act="setAccent" data-v="${k}" style="--c:${c};--cs:${soft}"><i></i></button>`).join('')}</div>`)+
      stItem('','화면 모드','',stSeg(THEMES,UI.theme||'light','setTheme')))};
  sec.class={ic:['timer'],t:'수업',sub:'수업 길이 · 휴식 시간 · 무게·횟수 채우기',body:()=>
    stGroup('',stItem(stIcon('timer'),'수업 길이','PT 잡기의 끝나는 시각과 수업 중 남은 시간을 이 길이로 계산해요.',stSeg([['30','30분'],['50','50분'],['60','60분'],['90','90분']],String(classMin()),'setClassMin'),'col')+stItem(stIcon('timer'),'휴식 시간 타이머','켜면 세트를 끝낼 때 계획한 휴식 시간으로 돌아요. 트레이너 답이 오기 전이라 기본은 꺼 둬요.',stSwitch(!!S.settings.restTimer,'setTimer')))+
    stGroup('지난 실제값 기준',stItem('','다음 목표가 없을 때 채울 숫자','같은 루틴에 없는 종목은 가장 최근으로 채워요. 바꾸면 앞으로 만드는 수업 준비부터 적용돼요.',stSeg([['same','같은 루틴'],['recent','가장 최근']],S.settings.basis,'setBasis'),'col'))};
  sec.roles={ic:['sliders'],t:'세트 기준',sub:'횟수 · 여유 횟수 · 세트 · 휴식(초)',body:()=>
    stGroup(`세트 기준 <span class="tag warn">기본값</span>`,`<div class="st-pad"><table><tr><th>역할</th><th>횟수 범위</th><th>목표 횟수</th><th>여유 횟수</th><th>세트</th><th>휴식(초)</th></tr>${roleRows}</table></div>`,'트레이너 기준이 있으면 바꿔요. 유산소성 순환은 횟수 칸을 라운드로 써요.')};
  sec.exercises={ic:['dumbbell'],t:'운동 종목',sub:`${Object.keys(S.exercises).length}개 · 부위 · 단위 · 눈금`,body:()=>
    stGroup(`운동 종목`,`<div class="st-pad"><table><tr><th>이름</th><th>영어 이름</th><th>부위</th><th>함께 부위</th><th>단위</th><th>눈금</th><th>한쪽</th><th>다른 이름</th></tr>${exRows}</table></div>`,'눈금은 +/− 한 칸과 계산한 무게를 내릴 때 써요. \'한쪽\'은 40/40kg처럼 한쪽 무게로 적는 기구예요. \'다른 이름\'은 쉼표로 나눠 적고, 검색과 종목 고르기에서 같이 찾아요.')+
    stGroup('새 종목',`<div class="st-pad"><div class="row" style="flex-wrap:nowrap">${dIn('newExName','새 종목 이름',{grow:1})}${dSel('newExPart',pairs(['하체','가슴','등','어깨','팔','복근','전신','기타']),'하체',{w:80})}${dSel('newExUnit',[['kg','kg'],['lb','lb'],['','—']],'kg',{w:80})}${dIn('newExInc','눈금',{w:56,im:'decimal',v:'2.5'})}${btn('+ 종목','newEx',null,'small primary')}</div></div>`)};
  if(!WEBAPP) sec.demo={ic:['play'],t:'시연',sub:'예시 · 처음 상태로',body:()=>
    stGroup('',stItem(stIcon('eye'),'예시 취소·미출석 보이기',`수첩에는 취소·미출석 기록이 없어요. 화면을 보여 주려고 넣은 예시 ${EXAMPLE_CX.length}건이고, 운동 기록은 없어요.`,stSwitch(S.settings.exampleCx!==false,'setExampleCx')))+
    stGroup('',stItem(stIcon('out'),'로그아웃','입력한 기록은 그대로 두고 로그인 화면으로 돌아가요.',btn('로그아웃','logout',null,'small'))+
      stItem(stIcon('trash','bad'),'처음 상태로 되돌리기','입력한 것을 모두 지워요.',UI.confirmReset?`${btn('되돌리기','reset',null,'small danger')}${btn('아니요','confirmReset',{v:0},'small')}`:btn('되돌리기','confirmReset',{v:1},'small danger')))};
  return WEBAPP?Object.assign(webSettingsSections(),sec):sec;
}
V.settings=()=>{
  const sec=settingsSections(); const order=WEBAPP?WEB_SETTINGS_ORDER:['display','class','roles','exercises','demo'];
  let cur=UI.cur.setSec; if(!sec[cur]) cur=order.find(k=>sec[k]&&!sec[k].head)||order[0];
  const row=k=>{const x=sec[k];if(x.head) return x.head(cur===k);return `<button class="st-row${cur===k?' on':''}" data-act="setSec" data-v="${k}">${stIcon(x.ic[0],x.ic[1])}<span class="st-tx"><b>${x.t}</b><span>${x.sub||''}</span></span><span class="st-chev">›</span></button>`};
  const groups=[]; let g=[]; order.forEach(k=>{if(k==='|'){if(g.length)groups.push(g);g=[]}else if(sec[k])g.push(k)}); if(g.length)groups.push(g);
  const x=sec[cur];
  return topBar('설정',WEBAPP?'':'무게·횟수 채우기 기준과 운동 종목','',{noBack:true})+
   `<div class="scroll" data-sk="main"><div class="st-split">
     <nav class="st-side" aria-label="설정 목록">${groups.map(g=>`<div class="st-list">${g.map(row).join('')}</div>`).join('')}</nav>
     <section class="st-pane" data-sk="pane"><h2 class="st-title">${stIcon(x.ic[0],x.ic[1])}${x.t}</h2>${x.body()}</section></div></div>`+tabBar('settings');
};

/* ---------- 창 ---------- */
const MOD={};
/* 세트 빼는 이유 (D142 → D159 → 12/09): 종목 빼기와 같은 아래 막대, 같은 이유 4개(시간·컨디션·통증·기타). 안 골라도 됨 */
const SET_DEL_REASONS=REMOVE_REASONS;
/* 종목 고르기 (사용자 피드백 1차 F42): 맨 위 검색칸(이름과 다른 이름으로 찾음) → '이 회원이 최근 한 종목' 한 줄 → 부위 탭.
   처음엔 바꾸는 종목과 같은 부위만 펼친다. 종목 바꾸기 · + 종목 · 루틴 틀 종목 고르기에 같이 쓴다 */
const exNorm=t=>String(t||'').toLowerCase().replace(/\s+/g,'');
function exMatch(e,q){const n=exNorm(q);return !n||[e.name,...(e.alias||[]),e.en].some(x=>exNorm(x).includes(n))}
function recentEx(m,n){const out=[];if(!m)return out;for(const s of completed(m.id).slice().reverse()){for(const x of s.exercises)if(x.status==='done'&&!out.includes(x.exId))out.push(x.exId);if(out.length>=n)break}return out.slice(0,n)}
function exPicker(part,selected,act,skip=[],m){
  const q=(UI.draft.exq||'').trim(); const all=Object.entries(S.exercises).filter(([id])=>!skip.includes(id));
  const chip=id=>`<button class="chip${id===selected?' on':''}" data-act="${act}" data-v="${id}">${esc(EX(id).name)}</button>`;
  const parts=[...new Set(Object.values(S.exercises).map(e=>e.part||'기타'))].sort((a,b)=>(EX_PARTS.indexOf(a)+99)%99-(EX_PARTS.indexOf(b)+99)%99);
  const tab=UI.cur.exPart&&parts.includes(UI.cur.exPart)?UI.cur.exPart:parts.includes(part)?part:parts[0];
  const search=`<div class="exsearch">${dIn('exq','종목 이름으로 찾기',{grow:1,live:1})}${q?btn('지우기','exqClear',null,'small ghost'):''}</div>`;
  if(q){const hits=all.filter(([,e])=>exMatch(e,q));
    return search+(hits.length?`<div class="row expick-list">${hits.map(([id])=>chip(id)).join(' ')}</div>`:`<div class="tiny muted">'${esc(q)}' 종목은 설정 › 운동 종목에서 새로 만들어요.</div>`)}
  const rec=recentEx(m,8).filter(id=>S.exercises[id]&&!skip.includes(id));
  return search+(rec.length?`<div class="tiny muted" style="margin:8px 0 4px">이 회원이 최근 한 종목</div><div class="row">${rec.map(chip).join(' ')}</div>`:'')+
    `<div class="extabs">${parts.map(p=>`<button class="chip${p===tab?' on':''}" data-act="exPart" data-v="${esc(p)}">${esc(p)}${p===part?' · 같은 부위':''}</button>`).join('')}</div>
     <div class="row expick-list">${all.filter(([,e])=>(e.part||'기타')===tab||e.part2===tab).map(([id])=>chip(id)).join(' ')||''}</div>`;
}
/* 수업 길이만큼 끝나는 시각 (F53) */
function endTime(t){if(!/^\d{1,2}:\d{2}$/.test(t||''))return '';const [h,mm]=t.split(':').map(Number);const x=h*60+mm+classMin();return `${String(Math.floor(x/60)%24).padStart(2,'0')}:${String(x%60).padStart(2,'0')}`}
/* 지금 시각을 10분 단위로 (따라 하기 ②에서 지금 시간으로 PT를 잡을 때) */
function nowSlot(){const d=new Date();return `${String(d.getHours()).padStart(2,'0')}:${String(Math.floor(d.getMinutes()/10)*10).padStart(2,'0')}`}
const endText=t=>endTime(t)?`${t} ~ ${endTime(t)} (${classMin()}분)`:'';
MOD.schedule=o=>{
  const m=M(o.mid); const s=o.sid?SES(o.sid):null; const ss=msessions(m.id); const last=ss.slice(-1)[0];
  const lastT=ss.slice().reverse().find(x=>/^\d{1,2}:\d{2}$/.test(x.time||''));
  const tt=S.profile&&S.profile.tut, tutNow=!s&&tt&&typeof tt==='object'&&tt.step===1&&tt.mid===m.id; // 따라 하기 ②: 지금 시간으로 바로 (D134)
  const defDate=tutNow?(typeof realToday==='function'?realToday():todayIso()):s?s.date:(last?addDays(last.date,7):iso(new Date())); const defTime=tutNow?nowSlot():s?s.time:(lastT?lastT.time:'');
  const tid=dv('sc-s',last?nextTpl(m,last):m.templates[0]?.id); const tn=tplOf(m,tid)?.name||'';
  return `<h3>${s?'수업 옮기기':'다음 PT 잡기'}</h3><div class="row" style="margin-bottom:10px">${dIn('sc-d','',{type:'date',v:defDate,w:160})}${dIn('sc-t','',{type:'time',v:defTime,w:120})}<span class="small muted sc-end">${esc(endText(dv('sc-t',defTime)))}</span>${s?`<span class="small muted">${esc(splitName(s))}</span>`:m.templates.length?dSel('sc-s',m.templates.map(t=>[t.id,t.name]),tid,{w:130}):''}</div>
   ${!s&&!m.templates.length&&!tutNow?(()=>{const b=dv('sc-base','');return `<div class="field" style="margin-bottom:8px"><label>루틴</label><div class="row">${chips([['','루틴 없이'],...Object.entries(BASE_ROUTINES).map(([k,r])=>[k,r.name])],b,'draftSet',{key:'sc-base'})}</div>
     ${b?`<div class="small" style="margin-top:6px">${BASE_ROUTINES[b].items.map(([id,r])=>esc((S.exercises[id]||EXERCISES[id]||NEW_EX[id]||{}).name||id)+(r==='메인'?' <span class="tiny muted">메인</span>':'')).join(' → ')}</div><div class="tiny muted" style="margin-top:2px">${esc(BASE_ROUTINES[b].from)}. 잡으면 이 회원 루틴 틀에 들어가고, 무게·횟수는 수업 준비에서 채워요.</div>`:''}</div>`})():''}
   <div class="tiny muted" style="margin-bottom:10px">${s?'옮기면 날짜만 바뀌고 계획은 그대로예요. 옮긴 일정은 일정 화면 오른쪽 옮김에 남아요.':!m.templates.length&&dv('sc-base','')?'':m.templates.length?`잡으면 '${esc(tn)}' 루틴의 종목이 이 날 수업 준비에 미리 들어가요.`:'루틴 없이 잡아요. 종목은 수업 준비나 수업 중에 넣어요. 자주 하는 종목 묶음은 회원 기록부 위 루틴 틀에서 루틴으로 만들어 두면 저절로 들어가요.'}</div>
   <div class="row" style="justify-content:flex-end">${btn('닫기','closeModal')}${btn(s?'옮기기':'잡기','saveSchedule',null,'primary')}</div>`;
};
/* 근거 창 (F41): 제목 '무게·횟수 근거', 결정 번호는 빼고(F43), 앞에 메인 종목이 없으면 '앞 종목' 줄은 안 보인다. 고를 기준이 하나뿐이면 '다른 기준으로 채워 보기'를 숨긴다 */
const showLine=l=>!(/^앞 종목: 오늘은 이 종목 앞에 메인 0개/.test(l)&&!/엔 메인 [1-9]/.test(l));
/* D199 마무리 '루틴 틀' 칸 (웹앱): 오늘 바뀐 종목은 끝낼 때 루틴 틀에 맞춘다. 루틴이 없던 수업은 오늘 한 종목으로 루틴을 만든다.
   '그대로 두기'를 누르면 안 맞추고, 다시 누르면 되돌린다 */
function tplCardWeb(s){const p=tplPlan(s);const no=s.tplAnswer==='no';
  if(s.tplAnswer==='yes')return `<div class="card"><h2>루틴 틀</h2><div class="small">루틴 틀을 오늘 종목·순서로 고쳤어요. 바뀐 날이 남았어요.</div></div>`;
  if(!p)return '';
  if(p.kind==='fix')return `<div class="card ask"><h2>루틴 틀 맞추기</h2><div class="small" style="margin-bottom:6px">${no?`${esc(p.t.name)} 루틴 틀은 그대로 둬요.`:`끝내면 ${esc(p.t.name)} 루틴 틀을 오늘 종목·순서로 맞춰요. 다음 ${esc(p.t.name)}부터 이대로 채워요.`}</div>
    ${no?'':`<div class="small" style="margin-bottom:6px">${p.diff.map(esc).join(' · ')}</div><div class="tiny muted" style="margin-bottom:6px">'오늘만' 바꾼 종목과 시간·컨디션·통증으로 뺀 종목은 루틴 틀에 넣지 않아요.</div>`}
    <div class="row">${no?btn('맞추기','tplAnswer',{sid:s.id,v:''},'small'):btn('그대로 두기','tplAnswer',{sid:s.id,v:'no'},'small')}</div></div>`;
  return `<div class="card ask"><h2>루틴 틀 만들기</h2><div class="small" style="margin-bottom:6px">${no?'루틴을 만들지 않아요.':`끝내면 오늘 한 종목으로 <b>${esc(p.name)}</b> 루틴을 만들어요. 다음 PT부터 이 루틴으로 종목과 무게·횟수가 채워져요.`}</div>
    ${no?'':`<div class="small" style="margin-bottom:6px">${p.xs.map(x=>esc(EX(x.exId).name)).join(' → ')}</div>`}
    <div class="row">${no?btn('만들기','tplAnswer',{sid:s.id,v:''},'small'):btn('만들지 않기','tplAnswer',{sid:s.id,v:'no'},'small')}</div></div>`}
MOD.basis=o=>{
  const s=SES(o.sid), x=s.exercises.find(e=>e.uid===o.uid); const B=x.basis||{lines:[],options:[]}; const ro=s.status!=='planned';
  const names={target:'다음 목표',same:'같은 루틴 실제값',recent:'가장 최근 실제값',rule:'규칙'};
  return `<h3>${esc(EX(x.exId).name)} 무게·횟수 근거</h3><div class="small" style="margin-bottom:6px">지금 기준: <b>${names[B.mode]||'—'}</b>${x.edited?' · 직접 고친 숫자가 있어요':''}</div>
   <ul class="small" style="padding-left:18px;margin:0 0 10px">${B.lines.filter(showLine).map(l=>`<li>${esc(noD(l))}</li>`).join('')}</ul>
   ${ro?'<div class="tiny muted">수업이 시작돼 기준을 바꿀 수 없어요.</div>':(B.options||[]).length>1?`<div class="small muted" style="margin-bottom:4px">다른 기준으로 채워 보기${x.edited?' (직접 고친 숫자는 덮어써요)':''}</div><div class="row">${B.options.map(k=>`<button class="chip${k===B.mode?' on':''}" data-act="rebasis" data-sid="${s.id}" data-uid="${x.uid}" data-v="${k}">${names[k]}</button>`).join(' ')}</div>`:''}
   <div class="row" style="justify-content:flex-end;margin-top:12px">${btn('닫기','closeModal')}</div>`;
};
MOD.kind=o=>{const s=SES(o.sid),x=s.exercises.find(e=>e.uid===o.uid),st=x.sets[+o.i];
  return `<h3>${+o.i+1}세트 종류</h3><div class="row">${chips(Object.entries(KINDS),st.kind,'setKindPick',{sid:s.id,uid:x.uid,i:o.i})}</div><div class="row" style="justify-content:space-between;margin-top:12px">${WEBAPP?'<span></span>':btn('이 세트 지우기','delSet',{sid:s.id,uid:x.uid,i:o.i},'small danger')}${btn('닫기','closeModal')}</div>`};
MOD.swap=o=>{const s=SES(o.sid),x=s.exercises.find(e=>e.uid===o.uid);const to=UI.modal.to;const scope=UI.modal.scope||'today';
  return `<h3>${esc(EX(x.exId).name)} 다른 종목으로 바꾸기</h3>${exPicker(EX(x.exId).part,to,'pickSwap',liveEx(s).map(e=>e.exId),M(s.memberId))}
   
   <div class="row" style="justify-content:flex-end;margin-top:8px">${btn('닫기','closeModal')}${btn('루틴 틀에도 바꾸기','doSwap',{v:'template'},'',!to||to===x.exId)}${btn('오늘만 바꾸기','doSwap',{v:'today'},'primary',!to||to===x.exId)}</div>`};
MOD.adj=o=>{const s=SES(o.sid),x=s.exercises.find(e=>e.uid===o.uid),st=x.sets[+o.i];const A=st.adj||{lines:[]};const by=A.by;
  const fromTest=by==='live'&&x.sets[A.src]&&x.sets[A.src].kind==='test';
  const title=by==='cond'?'컨디션 때문에 바뀐 숫자':fromTest?'시험 세트 결과로 채운 숫자':by==='live'?'앞 세트 결과로 바뀐 숫자':'원래 숫자로 되돌린 세트';
  return `<h3>${esc(EX(x.exId).name)} ${esc(setLabel(x,+o.i))} · ${title}</h3>
   ${A.from?`<div class="row" style="margin-bottom:8px"><span class="setchip ro">원래 ${esc(fwr(A.from.w,A.from.r,x.exId))}</span><span>→</span><span class="setchip ro ${by==='cond'||by==='live'?'a-'+by:''}">지금 ${esc(fwr(st.pw,st.pr,x.exId))}</span></div>`:''}
   <ul class="small" style="padding-left:18px;margin:0 0 10px">${A.lines.map(l=>`<li>${esc(noD(l))}</li>`).join('')}</ul>
   ${A.cond?`<div class="small muted">그 전에 컨디션으로 바뀐 까닭</div><ul class="small" style="padding-left:18px;margin:0 0 10px">${A.cond.map(l=>`<li>${esc(noD(l))}</li>`).join('')}</ul>`:''}
   
   <div class="row" style="justify-content:flex-end;margin-top:12px">${!st.done&&A.from&&(by==='cond'||by==='live')?btn('원래 숫자로','undoAdj',{sid:s.id,uid:x.uid,i:o.i}):''}${btn('닫기','closeModal')}</div>`};
MOD.remove=o=>{const s=SES(o.sid),x=s.exercises.find(e=>e.uid===o.uid);
  return `<h3>${esc(EX(x.exId).name)} 빼기</h3><div class="row">${REMOVE_REASONS.map(r=>`<button class="chip" data-act="doRemove" data-v="${r}">${r}</button>`).join(' ')}</div><div class="row" style="justify-content:flex-end;margin-top:12px">${btn('닫기','closeModal')}</div>`};
MOD.addEx=o=>{const to=UI.modal.to;const s=o.sid&&SES(o.sid);
  return `<h3>종목 넣기</h3>${exPicker('',to,'pickSwap',s?liveEx(s).map(e=>e.exId):[],s&&M(s.memberId))}<div class="row" style="margin-top:12px"><span class="small">역할</span>${dSel('addRole',pairs(ROLES),s&&!liveEx(s).some(e=>e.role==='메인')?'메인':'보조',{w:130})}${s&&!liveEx(s).some(e=>e.role==='메인')?'<span class="tiny muted">오늘 첫 메인 종목이라 메인으로 골라 뒀어요</span>':''}</div>
   <div class="row" style="justify-content:flex-end;margin-top:12px">${btn('닫기','closeModal')}${btn('넣기','doAddEx',null,'primary',!to)}</div>`};
/* 훈련 방향 창 (사용자 피드백 1차 F23): 설명 붙은 네 카드에서 고르고, '어디를?'은 골라도 되고 안 골라도 된다.
   방향은 기록부와 수업 준비에 글로 보일 뿐 무게·횟수 계산에는 쓰지 않는다(D19, 2차 피드백 때 다시 물음) */
/* 피드백 31~33번 (2026-11-30): 방향을 고르면 그 방향에 맞는 질문과 고를 것이 나온다. 저장은 '발전 · 근육량 증가' 처럼 */
const DIR_INFO={발전:['무게·횟수를 올려 가는 때','근육량 늘리기, 스쿼트 무게 올리기',['근육량 증가','근력 향상','운동 수행 능력'],'어떤 능력을 발전시키고 싶나요?','예: 하체 근육량 증가'],
  유지:['지금 몸과 기록을 지키는 때','체중 유지, 골격근량 유지',['체중 유지','골격근량 유지','지금 수행 수준'],'어떤 상태를 유지하고 싶나요?','예: 대회 뒤 체중 유지'],
  조절:['운동 강도나 생활을 맞추는 때','체중 감량, 운동량 줄이기',['체중 감량','운동 강도','운동량','생활 습관','식이 조절'],'어떤 부분을 조절하고 싶나요?','예: 야근 기간 운동량 줄이기'],
  집중:['한 부위나 종목을 더 하는 때','하체, 엉덩이, 스쿼트',['하체','상체','가슴','등','어깨','팔','엉덩이','복부'],'어떤 부위나 운동에 집중하고 싶나요?','예: 스쿼트, 오른쪽 둔근']};
MOD.block=o=>{const m=M(o.mid);const b=curBlock(m);const dir=UI.modal.dir||b?.dir||'';const D=DIR_INFO[dir];const f=dv('bl-f',dir===b?.dir?(b?.focus||''):'');
  return `<h3>훈련 방향</h3><div class="small" style="margin-bottom:8px">지금 이 회원은 어느 쪽으로 운동하고 있나요? 하나를 골라요.</div>
   <div class="dircards">${DIRS.map(k=>`<button class="dircard${k===dir?' on':''}" data-act="pickDir" data-v="${k}"><b>${k}</b><span>${DIR_INFO[k][0]}</span><i>예: ${DIR_INFO[k][1]}</i></button>`).join('')}</div>
   ${D?`<div class="small" style="margin:12px 0 4px"><b>${D[3]}</b> <span class="tiny muted">(하나 고르거나 직접 적어요. 안 적어도 돼요)</span></div><div class="row">${D[2].map(v=>`<button class="chip${f===v?' on':''}" data-act="draftSet" data-key="bl-f" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>
   <div class="row" style="margin-top:8px;flex-wrap:nowrap">${dIn('bl-f','직접 적기 ('+D[4]+')',{grow:1,v:f})}<span class="small muted">언제부터</span>${dIn('bl-s','',{type:'date',w:150,v:todayIso()})}</div>
   <div class="small muted" style="margin-top:6px">이렇게 남아요: <b>${esc(dir)}${f?' · '+esc(f):''}</b></div>`:''}
   <div class="small" style="margin-top:12px">정한 방향은 회원 기록부와 수업 준비 맨 위에 보여서, 다음 PT 계획을 세울 때 참고할 수 있어요. 회원의 목표가 바뀌면 언제든 다시 정해요.</div>
   
   <div class="row" style="justify-content:flex-end;margin-top:12px">${btn('닫기','closeModal')}${btn('정하기','saveBlock',null,'primary',!dir)}</div>`};
/* PT 연장 (F25): 등록 횟수를 늘린다. 고르면 바뀌는 회차를 미리 보여 준다 */
MOD.addPkg=o=>{const m=M(o.mid);const k='pkn-'+m.id;const typed=parseInt(UI.draft['pk-'+m.id]||'',10);const pick=typed>0?'':(UI.draft[k]||'');const n=typed>0?typed:(parseInt(pick,10)||0);
  const used=usedCount(m),T=pkgTotal(m);
  const list=(m.packages||[]).map(p=>`<div class="li small"><span class="num">${p.date?md(p.date):''}</span><b>${p.n}회</b>${p.example?EXAMPLE('예시 · 수첩에 등록 횟수가 없어 30회 단위로 넣음'):''}<span class="sp"></span>${btn('지우기','delPkg',{mid:m.id,id:p.id},'small ghost')}</div>`).join('');
  return `<h3>${esc(m.code)} PT 연장</h3><div class="small" style="margin-bottom:8px">등록 횟수를 늘려요.</div>
   <div class="field"><label>늘릴 횟수</label><div class="row">${['10','20','30'].map(v=>`<button class="chip${pick===v?' on':''}" data-act="pkPick" data-mid="${m.id}" data-v="${v}">${v}회</button>`).join('')}${dIn('pk-'+m.id,'직접 (예: 12)',{w:110,im:'numeric',live:1})}</div></div>
   <div class="pkprev">${n?`넣으면 회차 <b>${used} / ${T}</b> → <b>${used} / ${T+n}</b>`:'횟수를 고르면 바뀌는 회차가 여기 보여요.'} <span class="tiny muted">회차 = 받은 수업 / 등록한 수업</span></div>
   
   <div class="field" style="margin-top:10px"><label>등록 내역 · 전체 ${T}회 · 받은 수업 ${used}회</label>${list||''}</div>
   <div class="row" style="justify-content:flex-end;margin-top:12px">${btn('닫기','closeModal')}${btn('넣기','addPkg',{mid:m.id},'primary',!n)}</div>`};
MOD.sessMenu=o=>{const s=SES(o.sid),m=M(s.memberId);
  return `<h3>${esc(m.code)} · ${mdw(s.date)} ${esc(splitName(s))}</h3><div class="col" style="gap:8px">
   <div class="field"><label>오늘 메모 (카톡에서 들은 말 등, 수업 준비와 수업 시작에 다시 떠요)</label><div class="row" style="flex-wrap:nowrap">${dIn('tm-'+s.id,'예: 2주 만이라 살살 해 주세요',{grow:1})}${btn('넣기','todayMemo',{sid:s.id},'small')}</div>
     ${todayMemos(m,s).map(n=>`<div class="tiny muted">· ${esc(n.text)}</div>`).join('')}</div>
   <div class="row">${btn('옮기기','modal',{type:'schedule',mid:m.id,sid:s.id})}${btn('회원 기록부','go',{to:'member',mid:m.id})}</div>
   <div class="field" style="border-top:1px solid var(--line);padding-top:10px"><label>못 하게 됐을 때</label>
     <div class="row">${CX_REASONS.map(r=>`<button class="chip${(UI.draft['cx-'+s.id]||'')===r?' on':''}" data-act="draftSet" data-key="cx-${s.id}" data-v="${r}">${r}</button>`).join('')}</div>
     <div class="row" style="margin-top:6px"><span class="small muted">회차에서</span>${[['0','차감 안 함'],['1','차감']].map(([v,l])=>`<button class="chip${(UI.draft['cxd-'+s.id]||'0')===v?' on':''}" data-act="draftSet" data-key="cxd-${s.id}" data-v="${v}">${l}</button>`).join('')}</div>
     <div class="row" style="margin-top:4px">${btn('취소','markSession',{sid:s.id,v:'cancelled'},'danger')}${btn('미출석','markSession',{sid:s.id,v:'no_show'},'danger')}</div></div></div>
   <div class="row" style="justify-content:flex-end;margin-top:12px">${btn('닫기','closeModal')}</div>`};
MOD.exMenu=o=>{const s=SES(o.sid),x=s.exercises.find(e=>e.uid===o.uid);const d={sid:s.id,uid:x.uid};
  /* 피드백 52번: '…'은 이 종목으로 할 수 있는 것. 웹앱은 D142(15:43)부터 근거 보기는 세트마다 '근거 보기 ›', 빼기는 종목 목록에서 밀어서, 순서는 끌어서 */
  return `<h3>${esc(EX(x.exId).name)}</h3><div class="col" style="gap:8px">
   ${WEBAPP?'':btn('제안 근거 보기','basis',d)}${btn('다른 종목으로 바꾸기','modal',{type:'swap',...d})}${WEBAPP?'':btn('오늘 계획에서 빼기','removeNow',d)+btn('순서 위로','moveEx',{...d,dir:-1})+btn('순서 아래로','moveEx',{...d,dir:1})}${btn('역할 바꾸기 (지금 '+x.role+')','modal',{type:'role',...d})}</div>
   <div class="row" style="justify-content:flex-end;margin-top:12px">${btn('닫기','closeModal')}</div>`};
MOD.role=o=>{const s=SES(o.sid),x=s.exercises.find(e=>e.uid===o.uid);
  return `<h3>${esc(EX(x.exId).name)} 역할</h3><div class="row">${chips(pairs(ROLES),x.role,'pickRole',{sid:s.id,uid:x.uid})}</div><div class="tiny muted" style="margin-top:8px">${x.edited?'직접 고친 숫자는 그대로 두고 역할만 바꿔요.':'바꾸면 그 역할 기준으로 숫자를 다시 채워요.'}</div><div class="row" style="justify-content:flex-end;margin-top:12px">${btn('닫기','closeModal')}</div>`};
MOD.exList=o=>{const s=SES(o.sid);const cur=UI.cur[s.id];
  const rows=s.exercises.map((e,i)=>{const dn=e.sets.filter(st=>st.done).length;const off=e.status==='removed'||e.status==='swapped';
    return `<div class="li${off?'':' click'}${e.uid===cur?' cur':''}"${off?'':` data-act="pickEx" data-sid="${s.id}" data-uid="${e.uid}"`}><div style="flex:1"><span class="${e.status==='removed'?'st-removed':e.status==='swapped'?'st-swapped':dn&&dn>=e.sets.length?'st-done':''}">${esc(EX(e.exId).name)}</span> <span class="tiny muted">${e.status==='removed'?'뺌'+(e.reason?' · '+esc(e.reason):''):e.status==='swapped'?'바꿈':`${dn}/${e.sets.length}세트`}${e.origin==='swap'?' · 바꿔 넣음':e.origin==='added'?' · 새로 넣음':''}</span></div>${e.status==='removed'?btn('되살리기','restoreEx',{sid:s.id,uid:e.uid},'small ghost'):''}</div>`}).join('');
  return `<h3>오늘 종목</h3><div class="list">${rows}</div><div class="row" style="justify-content:space-between;margin-top:12px">${btn('+ 종목 넣기','modal',{type:'addEx',sid:s.id},'small')}${btn('닫기','closeModal')}</div>`};

/* 회원 넣기 창 (사용자 피드백 1차 F29): '+ 회원'을 눌러도 바로 회원을 만들지 않는다. 이름만 적으면 되고, 닫으면 아무것도 안 생긴다.
   넣으면 그 회원 기록부로 가고, 뒤로 가기는 회원 명부 하나다 */
/* D199 회원 넣기 창: 회원 유형(선택)을 고르면 분할법을 하나 골라 두고, 넣을 때 기본 루틴 틀을 만든다. 따라 하기 중에는 안 보인다(D134 그대로) */
function nmTypeBlock(){const tt=S.profile&&S.profile.tut;if(tt&&typeof tt==='object')return '';
  const ty=UI.draft['nm-type']||'';const sp=UI.draft['nm-split']||TYPE_SPLIT[ty]||'';const plan=SPLIT_PLANS.find(x=>x[0]===sp);
  return `<div class="field" style="margin-top:10px"><label>회원 유형 (선택)</label><div class="row">${chips(MEMBER_TYPES,ty,'nmType')}</div>
   ${ty==='older'?`<div class="row" style="margin-top:6px"><span class="tiny muted">해당하면 눌러요</span>${FUNC_CHECKS.map(([k,l])=>`<button class="chip${UI.draft['nm-'+k]?' on':''}" data-act="nmChk" data-v="${k}">${l}</button>`).join('')}</div>`:''}</div>
   ${ty?`<div class="field nm-base" style="margin-top:10px"><label>기본 루틴 틀</label><div class="row">${chips(SPLIT_PLANS.map(([id,n])=>[id,n+(id===TYPE_SPLIT[ty]?' · 추천':'')]),sp,'nmSplit')}</div>
    ${plan?`<div class="nm-prev">${plan[2].map(k=>`<div><b>${esc(BASE_ROUTINES[k].name)}</b> <span class="small">${BASE_ROUTINES[k].items.map(([id,r])=>esc((S.exercises[id]||EXERCISES[id]||NEW_EX[id]||{}).name||id)+(r==='메인'?' <span class="tiny muted">메인</span>':'')).join(' → ')}</span></div>`).join('')}</div>
    <div class="tiny muted" style="margin-top:4px">${esc(SPLIT_NOTE[sp]||'')}. 종목은 상체·하체 밀기·당기기 묶음마다 흔한 것 하나예요 [ACSM 2026]. 무게는 비워 두고 첫 수업 시험 세트로 정해요. ${esc(TYPE_PLAN[ty]?(TYPE_PLAN[ty].src||TYPE_PLAN[ty].note):'세트·횟수는 역할 기본값')}. 넣은 뒤 루틴 틀에서 바꿀 수 있어요.</div>`:''}</div>`:''}`}
MOD.newMember=()=>{const nm=(UI.draft['nm-name']||'').trim();
  return `<h3>회원 넣기</h3>
   <div class="field"><label>이름 <span class="bad">(필수)</span></label>${dIn('nm-name','예: 김서연',{full:1})}</div>
   <div class="field" style="margin-top:8px"><label>특이사항 (선택)</label><div class="row" style="flex-wrap:nowrap">${dSel('nm-part',[['','부위 고르기'],...pairs(CAUTION_PARTS)],'',{w:110})}${dIn('nm-caution','예: 오른쪽 무릎 굽힐 때 불편',{grow:1})}</div></div>
   <div class="field" style="margin-top:8px"><label>목표 (선택)</label>${dIn('nm-goal','예: 3개월 안에 5kg 감량',{full:1})}</div>
   ${nmTypeBlock()}
   <div class="row" style="justify-content:flex-end;margin-top:14px">${btn('닫기','closeModal')}<button class="btn primary" data-act="addMember" id="nm-go"${nm?'':' disabled'}>넣기</button></div>`};
/* 주의사항 부위 바꾸기 (F46) */
MOD.cPart=o=>{const c=M(o.mid).cautions.find(c=>c.id===o.id);if(!c)return `<h3>찾을 수 없는 주의사항</h3>${btn('닫기','closeModal')}`;
  return `<h3>부위 바꾸기</h3><div class="small muted" style="margin-bottom:8px">${esc(c.text)}</div><div class="row">${chips(pairs(CAUTION_PARTS),c.part,'setCPart',{mid:o.mid,id:o.id})}</div><div class="row" style="justify-content:flex-end;margin-top:12px">${btn('닫기','closeModal')}</div>`};
/* 루틴 틀 종목 고르기 (F42): 넣기와 바꾸기에 같은 창 */
MOD.tplPick=o=>{const m=M(o.mid),t=tplOf(m,o.tid);const ch=o.i!=null&&o.i!=='';const cur=ch?t.items[+o.i].exId:null;const to=UI.modal.to;
  return `<h3>${ch?`${esc(EX(cur).name)} 다른 종목으로 바꾸기`:`${esc(t.name)} 루틴에 종목 넣기`}</h3>${exPicker(ch?EX(cur).part:'',to,'pickSwap',t.items.map(it=>it.exId),m)}
   ${ch?'':`<div class="row" style="margin-top:12px"><span class="small">역할</span>${dSel('tplAddRole-'+t.id,pairs(ROLES),'보조',{w:130})}</div>`}
   <div class="row" style="justify-content:flex-end;margin-top:12px">${btn('닫기','closeModal')}${btn(ch?'바꾸기':'넣기','tplPickDo',null,'primary',!to)}</div>`};
/* 루틴 지우기 (F35) */
MOD.tplRemove=o=>{const m=M(o.mid),t=tplOf(m,o.tid);if(!t)return `<h3>찾을 수 없는 루틴</h3>${btn('닫기','closeModal')}`;
  return `<h3>${esc(t.name)} 루틴을 지울까요?</h3><div class="small" style="margin-bottom:12px">이미 한 수업 기록은 그대로 남아요. 잡혀 있는 다음 수업도 종목이 그대로 남아요.</div>
   <div class="row" style="justify-content:flex-end">${btn('닫기','closeModal')}${btn('지우기','tplRemove',{mid:m.id,tid:t.id},'danger')}</div>`};

/* ---------- 0. 처음 화면(랜딩·로그인) ---------- 2026-11-11 지도교수님 "웹사이트에 들어왔을 때 첫 페이지가 있어야", D82 */
/* 랜딩 (D83, 2026-11-17 다시): 경쟁 앱(Trainerize·TrueCoach·Everfit) 첫 화면처럼 짧은 제목 + 제품 화면 미리보기 + 숫자 띠 + 한 칸짜리 로그인.
   미리보기 숫자는 실제 수첩 기록(이00_3 핵스쿼트)에서 그때그때 읽고, 새로 만들지 않는다 */
function landingPreview(){
  const m=M('m3'); const ser=m?trendSeries(m,'hacksq'):[]; if(!ser.length) return '';
  const pts=ser.slice(-6), W=440,H=120,pl=26,pr=26,pt=22,pb=18; const ws=pts.map(o=>o.t.w),lo=Math.min(...ws)*0.85,hi=Math.max(...ws)*1.08;
  const X=i=>pl+(pts.length<2?0.5:i/(pts.length-1))*(W-pl-pr), Y=v=>pt+(1-(v-lo)/(hi-lo||1))*(H-pt-pb);
  const path=pts.map((o,i)=>`${i?'L':'M'}${X(i).toFixed(1)},${Y(o.t.w).toFixed(1)}`).join(' ');
  const dots=pts.map((o,i)=>`<circle cx="${X(i)}" cy="${Y(o.t.w)}" r="${i===pts.length-1?4.5:3}" fill="${i===pts.length-1?'var(--accent)':'var(--panel)'}" stroke="var(--accent)" stroke-width="2"/>${o.t.r?`<text x="${X(i)}" y="${Y(o.t.w)-8}" text-anchor="middle">${o.t.r}회</text>`:''}<text x="${X(i)}" y="${H-3}" text-anchor="middle" class="d">${md(o.s.date)}</text>`).join('');
  const a=pts[pts.length-2],b=pts[pts.length-1];
  return `<div class="ld-mock" aria-hidden="true">
    <div class="ld-mock-hd"><span class="ld-mock-t">PT 회원 기록부</span><span class="ld-mock-no">PT-0001</span></div>
    <div class="ld-mock-id"><span>회원 <b>${esc(m.code)}</b></span><span>루틴 <b>하체</b></span><span>종목 <b>핵스쿼트</b></span></div>
    <svg class="ld-mock-svg" viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet"><path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2"/>${dots}</svg>
    ${a?`<div class="ld-mock-row"><span>${md(a.s.date)} ${esc(ftop(a.t,'hacksq'))}</span><span class="ar">→</span><span><b>${md(b.s.date)} ${esc(ftop(b.t,'hacksq'))}</b></span><span class="ld-up">▲ 최고 기록</span></div>`:''}
    <div class="ld-mock-why"><span class="ld-mock-lb">근거</span>지난 같은 루틴 실제값 · 앞 종목 · 컨디션 '보통' 기준</div>
  </div>`;
}
/* 시작 화면 (2026-11-18 이현아님: 카카오톡으로 로그인 같은 페이지가 더 좋겠다, D97).
   소셜 로그인 버튼은 모양만 있는 시연용이다. 실제로 카카오·네이버·애플에 연결하지 않고, 아무것도 보내거나 저장하지 않는다. */
const BUBBLE='<svg width="12" height="12" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 2.2C4.6 2.2 1.2 4.9 1.2 8.3c0 2.2 1.4 4.1 3.6 5.2l-.8 3 3.4-2.2c.5.1 1 .1 1.6.1 4.4 0 7.8-2.7 7.8-6.1S13.4 2.2 9 2.2z" fill="#191919"/></svg>';
V.landing=()=>`<div class="lg">
  <div class="lg-col">
    <div class="lg-logo">${kbIcon(44)}<span>짐노트</span></div>
    <div class="lg-sub">PT 트레이너 전용 회원 기록</div>
    <label class="lg-f ld-f"><span>이메일</span><input type="email" autocomplete="off" placeholder="trainer@example.com" aria-label="이메일"></label>
    <label class="lg-f ld-f"><span>비밀번호</span><input type="password" autocomplete="off" placeholder="비밀번호" aria-label="비밀번호"></label>
    <div class="lg-opt"><label><input type="checkbox"> 아이디 저장</label><button class="linkbtn" data-act="enter" data-via="find">비밀번호 찾기</button></div>
    <button class="lg-b lg-go" data-act="enter" data-via="mail">로그인</button>
    <div class="lg-or"><span>다음으로 로그인하기</span></div>
    <div class="lg-btns">
      <button class="lg-b lg-out" data-act="enter" data-via="kakao"><i class="lg-k">${BUBBLE}</i><span>카카오로 계속하기</span></button>
      <button class="lg-b lg-out" data-act="enter" data-via="naver"><i class="lg-nv">N</i><span>네이버로 계속하기</span></button>
      <button class="lg-b lg-out" data-act="enter" data-via="apple"><span>애플로 계속하기</span></button>
    </div>
    <div class="lg-links">계정이 없으신가요? <button class="linkbtn lg-acc" data-act="enter" data-via="join">계정 만들기</button></div>
    <button class="linkbtn lg-guest" data-act="enter" data-guest="1">로그인 없이 둘러보기 ›</button>
    <div class="lg-note">시연판이에요. 입력한 이메일·비밀번호는 확인하지도, 저장하거나 보내지도 않아요. 어느 버튼이든 같은 트레이너 기록으로 들어가요.</div>
  </div>
  <div class="lg-foot">회원 이름은 성+00 코드로 바꿨어요 · 아이패드 9세대 기준</div>
</div>`;
