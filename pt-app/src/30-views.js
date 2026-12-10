/* ---------- 화면 조각 ---------- */
function attrs(d){if(!d)return'';return Object.entries(d).map(([k,v])=>` data-${k}="${esc(v)}"`).join('')}
function btn(label,act,data,cls,dis){return `<button class="btn ${cls||''}" data-act="${act}"${attrs(data)}${dis?' disabled':''}>${label}</button>`}
function chips(options,cur,act,data){return options.map(([v,l])=>`<button class="chip${String(cur)===String(v)?' on':''}" data-act="${act}" data-v="${esc(v)}"${attrs(data)}>${esc(l)}</button>`).join(' ')}
const dv=(key,def)=>UI.draft[key]??def;
function dIn(key,ph,o={}){return `<input data-d="${key}" data-k="${key}"${o.live?' data-live="1"':''} value="${esc(dv(key,o.v??''))}" placeholder="${esc(ph||'')}"${o.type?` type="${o.type}"`:''}${o.im?` inputmode="${o.im}"`:''} autocomplete="off" style="${o.w?`width:${o.w}px`:''}${o.grow?'flex:1;min-width:0':''}${o.full?'width:100%':''}">`}
function dSel(key,options,def,o={}){const cur=dv(key,def);return `<select data-d="${key}" data-k="${key}" style="${o.w?`width:${o.w}px`:''}">${options.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(cur)?' selected':''}>${esc(l)}</option>`).join('')}</select>`}
function bIn(on,val,data,o={}){const k=on+'-'+Object.values(data||{}).join('-');return `<input data-on="${on}" data-k="${k}"${attrs(data)} value="${esc(val??'')}" placeholder="${esc(o.ph||'')}"${o.type?` type="${o.type}"`:''}${o.im?` inputmode="${o.im}"`:''} class="${o.cls||''}" style="${o.w?`width:${o.w}px`:''}${o.grow?'flex:1;min-width:0':''}${o.full?'width:100%':''}">`}
function bArea(on,val,data,ph){const k=on+'-'+Object.values(data||{}).join('-');return `<textarea data-on="${on}" data-k="${k}"${attrs(data)} placeholder="${esc(ph||'')}">${esc(val??'')}</textarea>`}
function bSel(on,options,cur,data,o={}){const k=on+'-'+Object.values(data||{}).join('-');return `<select data-on="${on}" data-k="${k}"${attrs(data)} style="${o.w?`width:${o.w}px`:''}">${options.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(cur)?' selected':''}>${esc(l)}</option>`).join('')}</select>`}
const pairs=a=>a.map(v=>[v,v]);
function exOptions(cur){
  const parts={}; for(const [id,e] of Object.entries(S.exercises)) (parts[e.part||'기타']=parts[e.part||'기타']||[]).push([id,e.name]);
  return Object.entries(parts).map(([p,list])=>`<optgroup label="${esc(p)}">${list.map(([id,n])=>`<option value="${id}"${id===cur?' selected':''}>${esc(n)}</option>`).join('')}</optgroup>`).join('');
}
/* 위: 뒤로, 제목. 아래: 다음 화면으로 가는 큰 버튼 하나(오른쪽). 처음 화면 둘(오늘, 회원)에만 아래 탭 */
function topBar(title,sub,right,o={}){
  return `<div class="top">${o.noBack?'':btn('‹ 뒤로','back',null,'ghost')}<div class="grow"><h1>${title}</h1>${sub?`<div class="sub">${sub}</div>`:''}</div><div class="row" style="flex-wrap:nowrap">${right||''}</div></div>`;
}
function actBar(left,right){return `<div class="actbar">${left||''}<span class="sp"></span>${right||''}</div>`}
const NAV_IC={today:`<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>`,
 members:`<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.2 4.3 1.9 5 5.4"/></svg>`,
 search:`<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>`,
 settings:`<svg viewBox="0 0 24 24"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
 help:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.6-3 4.2"/><path d="M12 17.6h.01" stroke-width="2.4"/></svg>`,
 bell:`<svg viewBox="0 0 24 24"><path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.8 8.5 2.8 8.5H3.2S6 15 6 8.5"/><path d="M10.2 20.5a2 2 0 0 0 3.6 0"/></svg>`,
 msg:`<svg viewBox="0 0 24 24"><path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.4-4.5A8.4 8.4 0 1 1 20.5 11.6z"/></svg>`};
/* 맨 위 메뉴 (D141, 2026-12-01 15:43 이현아님 레퍼런스 '상단 탭'): 일정·회원·검색·설정을 아이콘만 있는 탭으로, 가운데에 작게.
   고른 탭 아래 진한 밑줄(.seg-thumb)이 앞에서 고른 탭에서 미끄러져 온다. 줄 전체 아래는 얇은 회색 선. 이름은 aria-label·title 로만 */
let SEG_LAST=null;
function tabBar(cur){const SEG=[['today','일정','tab','data-v="today"'],['members','회원','tab','data-v="members"'],['search','검색','go','data-to="search"'],['settings','설정','go','data-to="settings"']];
  const ci=SEG.findIndex(x=>x[0]===cur), from=SEG_LAST==null||ci<0?ci:SEG_LAST; SEG_LAST=ci<0?null:ci; UI.segDir=ci>=0&&from>=0?Math.sign(ci-from):0;
  return `<nav class="tabbar sidenav" aria-label="메뉴"><div class="logo">${kbIcon(26)}</div><div class="nav-seg" role="tablist" style="--n:${SEG.length};--i:${Math.max(0,from)}" data-i="${ci}">${ci<0?'':'<span class="seg-thumb" aria-hidden="true"></span>'}${SEG.map(([v,l,a,d])=>`<button role="tab" aria-selected="${cur===v}" aria-label="${l}" title="${l}" class="${cur===v?'on':''}" data-act="${a}" ${d}>${NAV_IC[v]}</button>`).join('')}</div><div class="nav-r">${typeof navExtra==='function'?navExtra():''}</div></nav>`}
/* 파스텔 꼬리표: 같은 글자는 늘 같은 색 */
function hueOf(t){let h=0;for(const c of String(t||''))h=(h*31+c.charCodeAt(0))>>>0;return 'c'+(h%6+1)}
const pill=(t,cls)=>`<span class="pill ${cls||hueOf(t)}">${esc(t)}</span>`;
const memberHue=m=>'c'+(S.members.indexOf(m)%6+1);
const EXAMPLE=t=>`<span class="ex-ex">${t||'예시'}</span>`;
function lab(arr,v){const f=arr.find(a=>a[0]===v);return f?f[1]:'—'}
const curBlock=m=>m.blocks[m.blocks.length-1];
const openCautions=m=>m.cautions.filter(c=>c.status==='open');
const checks=m=>m.notes.filter(n=>n.kind==='check'&&!n.done&&!n.due); // due가 있는 것은 그 수업의 '오늘 메모'
const statusLabel={planned:'예정',in_progress:'진행 중',completed:'완료',plan_only:'계획만',cancelled:'취소',no_show:'미출석'};
function exHistory(m,exId,beforeDate,n){
  const out=[]; for(const s of prevDone(m,beforeDate)){const x=s.exercises.find(e=>e.exId===exId&&e.status==='done'&&hasAct(e)); if(x) out.push({s,x}); if(out.length>=n) break}
  return out;
}
function blockText(b){if(!b)return '';return `${b.dir}${b.focus?' · '+esc(b.focus):''}${b.start?' · '+md(b.start)+'부터':''}`}
function condLine(c){if(!c)return '';return COND_ITEMS.map(([k,l])=>`${l} ${lab(k==='pain'?PAIN3:COND3,c[k])}`).join(' · ')}
function basisTag(s,x){
  if(!x.basis) return '';
  const t=x.edited?'고침':noD(x.basis.tag); const cls={'목표':'t-목표','규칙':'t-규칙','무게 찾기':'t-무게','고침':'t-고침'}[t]||'';
  return `<button class="tag ${cls}" style="border:0;cursor:pointer" data-act="basis" data-sid="${s.id}" data-uid="${x.uid}" title="근거 보기">${t}${x.basis.date&&!x.edited?' '+md(x.basis.date):''} !</button>`;
}
const fwr=(w,r,exId)=>`${w!=null&&w!==''?fw(w,exId):'?'+(EX(exId).unit||'')} × ${r??'—'}`;
/* 무게가 아직 없는 세트: 물음표는 흐리게, 칸은 점선으로 '아직 안 정함' (F40) */
const noW=st=>st.pw==null||st.pw==='';
function chipTxt(st,exId){if(!noW(st))return esc(fwr(st.pw,st.pr,exId));return `<i class="qw">?</i>${esc(EX(exId).unit||'')} × ${esc(st.pr??'—')}`}
function setNo(x,i){const st=x.sets[i];if(st.kind==='warmup')return '워밍업';if(st.kind==='test')return '시험';let n=0;for(let j=0;j<=i;j++)if(x.sets[j].kind!=='warmup'&&x.sets[j].kind!=='test')n++;return String(n)}
const lastSession=m=>completed(m.id).slice(-1)[0];
/* 접는 카드: 제목 줄을 누르면 펼친다. n은 제목 옆 개수 */
function foldCard(key,title,n,body){const o=UI.open[key];return `<div class="card fold"><button class="foldhead" data-act="toggle" data-t="${key}"><h2>${title}${n!=null?` <span class="cnt">${n}</span>`:''}</h2><span class="faint">${o?'접기 ▴':'펼치기 ▾'}</span></button>${o?body:''}</div>`}
const isEdit=(x,i)=>UI.edit&&UI.edit.uid===x.uid&&+UI.edit.i===i;

/* 세트 고치는 칸: 세트를 눌렀을 때만 열린다 */
function editorHTML(s,x,i,o={}){
  const st=x.sets[i]; const live=isLive(s); const e=EX(x.exId); const d={sid:s.id,uid:x.uid,i};
  const w=live?(st.aw??st.pw):st.pw, r=live?(st.ar??st.pr):st.pr;
  const range=live&&!st.done&&st.pr!=null&&!isNum(st.pr);
  const field=(f,val,unit,label)=>`<div class="row" style="gap:4px;flex-wrap:nowrap"><span class="small muted" style="width:32px">${label}</span>${btn('−','estep',{...d,f,dir:-1},'step')}<input class="val num" inputmode="decimal" data-on="ev" data-k="ev-${x.uid}-${i}-${f}"${attrs({...d,f})} value="${esc(val??'')}" placeholder="${f==='w'?'무게':'횟수'}">${btn('+','estep',{...d,f,dir:1},'step')}<span class="tiny muted">${unit}</span></div>`;
  const later=x.sets.some((t,j)=>j>i&&sameGroup(t,st)&&!(live&&t.done));
  return `<div class="editor"><div class="row" style="margin-bottom:8px"><b>${setNo(x,i)==='워밍업'?'워밍업 세트':setNo(x,i)+'세트'}</b>${live?`<span class="tiny muted">계획 ${esc(fwr(st.pw,st.pr,x.exId))}</span>`:''}${range?`<span class="tag warn">계획 횟수가 범위(${esc(st.pr)})라 한 횟수를 넣어요</span>`:''}<span class="sp"></span>${btn('닫기','closeEdit',null,'small')}</div>
    ${adjCls(st)?`<div class="row small" style="margin:-2px 0 8px"><button class="tag t-${st.adj.by} adjbtn" data-act="adj" data-sid="${s.id}" data-uid="${x.uid}" data-i="${i}">${ADJ_NAME[st.adj.by]} 때문에 바뀐 숫자 · 원래 ${esc(fwr(st.adj.from.w,st.adj.from.r,x.exId))} !</button></div>`:''}
    ${o.noFields?'':`<div class="row" style="gap:20px">${field('w',w,(e.unit||'')+(e.side?' 한쪽':''),'무게')}${field('r',r,S.settings.roles[x.role]?.rounds?'라운드':'회','횟수')}</div>`}
    <div class="row" style="margin-top:8px">${later?btn('아래 세트에도','below',d,'small'):''}${btn('세트 종류: '+KINDS[st.kind],'modal',{type:'kind',...d},'small')}${live?btn(st.pain?'통증 있음 ✓':'이 세트에서 통증','pain',d,'small'+(st.pain?' danger':'')):''}<span class="sp"></span>${btn('이 세트 빼기','delSet',d,'small danger')}</div></div>`;
}

/* ---------- 오늘 (첫 화면) ---------- */
const V={};
function sessionRow(s,o={}){
  const m=M(s.memberId); const l=prevDone(m,s.date)[0]; const cn=openCautions(m).length, ck=checks(m).length;
  const st=s.status==='in_progress'?'<span class="tag good">진행 중</span>':s.status==='completed'?'<span class="tag">완료</span>':s.status!=='planned'?`<span class="tag">${statusLabel[s.status]}</span>`:'';
  return `<div class="li click srow" data-act="openSession" data-sid="${s.id}">
    <div class="num" style="width:${o.date?110:70}px">${o.date?`<b>${mdw(s.date)}</b><div class="tiny muted">${esc(s.time||'시간 미정')}</div>`:(s.time?`<b>${esc(s.time)}</b>`:'<span class="faint">시간 미정</span>')}</div>
    <div style="flex:1;min-width:0"><div style="font-size:17px"><b>${esc(m.code)}</b> · ${esc(splitName(s))}</div>
      <div class="small muted">${s.goal?'오늘 목표: '+esc(s.goal)+' · ':''}${l?`마지막 수업 <b>${daysBetween(l.date,s.date)}일 전</b> (${md(l.date)} ${esc(splitName(l))})`:'첫 수업'}</div>
      ${todayMemos(m,s).map(n=>`<div class="small" style="color:var(--accent)">오늘 메모: ${esc(n.text)}</div>`).join('')}</div>
    ${cn?`<span class="tag warn">주의 ${cn}</span>`:''}${ck?`<span class="tag">확인 ${ck}</span>`:''}${st}
    ${s.status==='planned'?`<button class="btn ghost more" data-act="modal" data-type="sessMenu" data-sid="${s.id}" aria-label="수업 메뉴">…</button>`:'<span style="width:44px"></span>'}</div>`;
}
function miniCal(d){
  const x=UI.cur.calYM?pd(UI.cur.calYM+'-01'):pd(d); const y=x.getFullYear(), mo=x.getMonth(); const first=new Date(y,mo,1); const start=new Date(y,mo,1-first.getDay());
  const has=new Set(S.sessions.filter(s=>s.status!=='plan_only').map(s=>s.date));
  let rows='';for(let w=0;w<6;w++){rows+='<tr>';for(let k=0;k<7;k++){const c=new Date(start);c.setDate(start.getDate()+w*7+k);const ci=iso(c);
    rows+=`<td><button class="${c.getMonth()!==mo?'other ':''}${k===0?'sun ':''}${has.has(ci)?'has ':''}${ci===d?'today':''}" data-act="setDay" data-v="${ci}" aria-label="${md(ci)}">${c.getDate()}</button></td>`}rows+='</tr>'}
  return `<div class="mcal"><div class="hd"><button class="mnav" data-act="calMove" data-dir="-1" aria-label="전달">‹</button><span>${y}. ${mo+1}</span><button class="mnav" data-act="calMove" data-dir="1" aria-label="다음 달">›</button></div><table><tr>${DOW.map(w=>`<th>${w}</th>`).join('')}</tr>${rows}</table></div>`;
}
/* 회차 꼬리표: 18/30. 예정·진행 중이면 남은 횟수(이 수업 포함)로 색: 3 노랑 · 2 주황 · 1 빨강 */
function noBadge(s){const m=M(s.memberId);const n=sessNo(s);if(!n)return '';const T=pkgTotal(m);if(!T)return `<span class="nob">${n}회</span>`;/* 등록 횟수를 안 넣은 회원: '1/0 넘음' 대신 회차만 */const live=s.status==='planned'||s.status==='in_progress';
  const left=T-n+1;const c=live?leftCls(left):'';const ex=(m.packages||[]).some(p=>p.example);
  return `<span class="nob ${c}" title="${live?`이 수업 포함 남은 횟수 ${Math.max(left,0)}회`:''}${ex?' (등록 횟수는 예시)':''}">${n}/${T}${live&&left<=0?' 넘음':''}</span>`}
function tlBlock(s,top,h){
  const m=M(s.memberId); const l=prevDone(m,s.date)[0]; const cn=openCautions(m).length;
  const st=s.status==='in_progress'?pill('진행 중','green'):s.status==='completed'?'<span class="pill gray">✓ 완료</span>':s.status!=='planned'?pill(statusLabel[s.status],'gray'):'';
  const [hh,mm]=(s.time||'0:0').split(':').map(Number); const end=`${String(hh+1).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
  if(s.status==='cancelled'||s.status==='no_show'){const c=changes().filter(c=>c.sid===s.id&&c.kind===s.status).slice(-1)[0];
    return `<div class="blk cx" style="top:${top}px;height:${h}px"><div style="flex:1;min-width:0"><div class="bt">${esc(s.time)}-${end} ${s.status==='cancelled'?pill('취소','red'):pill('미출석','orange')}${s.deduct?' '+pill('차감','gray')+' '+noBadge(s):''}${s.example?' '+EXAMPLE('예시'):''}${c&&c.reason?' <span class="muted">'+esc(c.reason)+'</span>':''}</div>
      <div><span class="bn">${esc(m.code)}</span> <span class="bs">· ${esc(splitName(s))}</span></div><div class="bd">계획은 다음 같은 루틴 수업으로 넘어가요</div></div>${btn('되돌리기','markSession',{sid:s.id,v:'planned'},'small')}</div>`}
  const fin=s.status==='completed';
  return `<div class="blk srow ${fin?'fin':memberHue(m)}" style="top:${top}px;height:${h}px" data-act="openSession" data-sid="${s.id}">
    <div style="flex:1;min-width:0"><div class="bt">${esc(s.time)}-${end} ${WEBAPP?'':EXAMPLE('예시')}</div>
      <div><span class="bn">${esc(m.code)}</span> <span class="bs">· ${esc(splitName(s))}</span> ${noBadge(s)} ${cn?pill('주의 '+cn,'red'):''} ${st}</div>
      <div class="bd">${s.goal?'오늘 목표: '+esc(s.goal)+' · ':''}${l?`마지막 수업 <b>${daysBetween(l.date,s.date)}일 전</b> (${md(l.date)} ${esc(splitName(l))})`:'첫 수업'}</div>
      ${todayMemos(m,s).map(n=>`<div class="bd" style="color:var(--accent)">오늘 메모: ${esc(n.text)}</div>`).join('')}</div>
    ${s.status==='planned'?`<button class="btn ghost more" data-act="modal" data-type="sessMenu" data-sid="${s.id}" aria-label="수업 메뉴">…</button>`:''}</div>`;
}
V.today=()=>{
  const d=todayIso(); const dt=pd(d);
  const list=S.sessions.filter(s=>s.date===d&&s.status!=='plan_only').sort(byDate);
  const timed=list.filter(s=>/^\d{1,2}:\d{2}$/.test(s.time||'')), untimed=list.filter(s=>!timed.includes(s));
  const hs=timed.map(s=>Number(s.time.split(':')[0])); const h0=hs.length?Math.max(0,Math.min(...hs)-1):9, h1=hs.length?Math.min(23,Math.max(...hs)+2):18;
  const HH=78; let grid='';for(let h=h0;h<=h1;h++) grid+=`<div class="hr" style="top:${(h-h0)*HH}px"><span>${String(h).padStart(2,'0')}:00</span></div>`;
  const blocks=timed.map(s=>{const [hh,mm]=s.time.split(':').map(Number);return tlBlock(s,(hh-h0+mm/60)*HH+3,HH-6)}).join('');
  const up=S.sessions.filter(s=>s.date>d&&s.status==='planned').sort(byDate).slice(0,5);
  const tab=UI.cur.recentTab||'all';
  const evDone=S.sessions.filter(s=>s.date<=d&&s.status==='completed').map(s=>({k:'done',date:s.date,s}));
  const evCx=changes().filter(c=>c.kind!=='moved'&&c.date<=d&&SES(c.sid)&&SES(c.sid).status===c.kind).map(c=>({k:c.kind,date:c.date,s:SES(c.sid),c}));
  const evMv=changes().filter(c=>c.kind==='moved'&&SES(c.sid)).map(c=>({k:'moved',date:c.at,s:SES(c.sid),c}));
  const in30=e=>daysBetween(e.date,d)>=0&&daysBetween(e.date,d)<30;
  const n30={done:evDone.filter(in30).length,cx:evCx.filter(e=>e.k==='cancelled'&&in30(e)).length,ns:evCx.filter(e=>e.k==='no_show'&&in30(e)).length};
  const rate=n30.done+n30.cx+n30.ns?Math.round((n30.cx+n30.ns)/(n30.done+n30.cx+n30.ns)*100):0;
  const pool=tab==='done'?evDone:tab==='cx'?evCx:tab==='moved'?evMv:[...evDone,...evCx,...evMv];
  /* 피드백 18번 (2026-11-30): '최근 30일 수업 현황'(횟수)과 '최근 수업 기록'(목록)을 나누고, 목록은 10개만 + 전체 수업 기록 보기 */
  const allRec=pool.sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(a.k==='done')-(b.k==='done')); const recAll=!!UI.open.recentAll; const rec=recAll?allRec:allRec.slice(0,10);
  const pillOf=e=>e.k==='done'?'<span class="pill gray">✓ 완료</span>':e.k==='cancelled'?pill('취소','red'):e.k==='no_show'?pill('미출석','orange'):pill('옮김','blue');
  const sub=e=>e.k==='moved'?`${md(e.c.from)}${e.c.fromTime?' '+esc(e.c.fromTime):''} → ${md(e.s.date)}${e.s.time?' '+esc(e.s.time):''}`:e.c&&e.c.reason?esc(e.c.reason):esc(splitName(e.s));
  let lastD='';const recHTML=rec.map(e=>{const m=M(e.s.memberId);const hd=e.date!==lastD?`<div class="dhd">${mdw(e.date)}</div>`:'';lastD=e.date;const ago=daysBetween(e.date,d);
    return hd+`<div class="ri${e.k!=='done'?' alt':' fin'}" data-act="${e.k==='done'?'go':'go'}" data-to="${e.k==='done'?'detail':'member'}" data-sid="${e.s.id}" data-mid="${m.id}">${pillOf(e)}<b>${esc(m.code)}</b>${e.s.example?EXAMPLE('예시'):''}<span class="muted">${sub(e)}</span><span class="ago">${ago>0?ago+'일 전':ago===0?'오늘':-ago+'일 뒤'}</span></div>`}).join('')
    ;
  const tabs=[['all','전체'],['done','완료'],['cx','취소·미출석',evCx.length],['moved','옮김',evMv.length]].map(([v,l,n])=>`<button class="chip${tab===v?' on':''}" data-act="recentTab" data-v="${v}">${l}${n?` <b>${n}</b>`:''}</button>`).join('');
  const stat=`<div class="rstat"><div><span>완료</span><b>${n30.done}</b></div><div><span>취소</span><b class="r">${n30.cx}</b></div><div><span>미출석</span><b class="o">${n30.ns}</b></div><div><span>취소율</span><b>${rate}%</b></div></div>`;
  const legend=S.members.map(m=>{const xs=msessions(m.id).filter(x=>(x.status==='cancelled'||x.status==='no_show')&&x.date<=d);const nc=xs.length;return `<div><i class="${memberHue(m)}" style="background:currentColor"></i>${esc(m.code)}${nc?` <span class="pill red" style="margin-left:4px" title="취소·미출석 (오늘까지)">취소·미출석 ${nc}</span>${xs.every(x=>x.example)?' '+EXAMPLE('예시'):''}`:''}</div>`}).join('');
  const nav=WEBAPP?`${d!==realToday()?btn('오늘로','setDay',{v:realToday()},'small'):''}${btn('‹','shiftDay',{dir:-1},'small')}${btn('›','shiftDay',{dir:1},'small')}`:`<span class="tiny muted">시연용 날짜</span>${btn('‹','shiftDay',{dir:-1},'small')}${btn('›','shiftDay',{dir:1},'small')}`;
  return topBar(`일정 <span class="muted" style="font-weight:500;font-size:14px;margin-left:6px">${dt.getFullYear()}년 ${dt.getMonth()+1}월 ${dt.getDate()}일 ${DOW[dt.getDay()]}요일</span>`,'',nav,{noBack:true})+
   `<div class="planner" style="flex:1;min-height:0">
     <div class="pl-left"><div class="pl-colhd">캘린더</div>${miniCal(d)}
       <div class="pl-sec">회원 ${S.members.length}</div><div class="legend2">${legend}</div><div class="pl-key"><span><i class="k-todo"></i>남은 수업</span><span><i class="k-fin"></i>완료</span><span><i class="k-cx"></i>취소·미출석</span></div>
       ${up.length?`<div class="pl-sec">다가오는 수업</div>${up.map(s=>`<div class="li click srow small" data-act="openSession" data-sid="${s.id}" style="padding:6px 0"><div style="flex:1"><b>${md(s.date)}</b> ${esc(M(s.memberId).code)} <span class="muted">${esc(splitName(s))}</span></div><button class="btn ghost more" data-act="modal" data-type="sessMenu" data-sid="${s.id}" aria-label="수업 메뉴">…</button></div>`).join('')}`:''}
       ${WEBAPP?'':'<div class="tiny faint" style="margin-top:12px">시간은 예시예요. 다른 회원 기록은 수첩 날짜 그대로예요.</div>'}</div>
     <div class="pl-mid" data-sk="main"><div class="pl-colhd">PT 수업 <span class="n">${list.length}</span></div>
       ${untimed.length?`<div class="untimed">${untimed.map(s=>`<div class="li click srow ${s.status==='completed'?'fin':'todo'}" data-act="openSession" data-sid="${s.id}"><span class="pill gray">시간 미정</span><b>${esc(M(s.memberId).code)}</b> ${esc(splitName(s))}<span class="sp"></span>${s.status==='completed'?'<span class="pill gray">✓ 완료</span>':s.status==='planned'?'<span class="pill blue">남음</span>':''}${s.status==='planned'?`<button class="btn ghost more" data-act="modal" data-type="sessMenu" data-sid="${s.id}" aria-label="수업 메뉴">…</button>`:''}</div>`).join('')}</div>`:''}
       <div class="tl" style="height:${(h1-h0)*HH+10}px">${grid}${blocks}</div>
       ${list.length?'':''}</div>
     <div class="pl-right"><div class="pl-colhd">최근 30일 수업 현황</div>${stat}
       <div class="pl-sec recent-hd">최근 수업 기록</div><div class="recent-sec"><div class="ftabs-row">${tabs}</div><div class="fcount">${({all:'전체',done:'완료',cx:'취소·미출석',moved:'옮김'})[tab]} <b>${allRec.length}</b>건</div><div class="recent">${recHTML}</div>
       ${allRec.length>10?`<button class="btn small ghost recent-all" data-act="toggle" data-t="recentAll">${recAll?'접기 ▴':`전체 수업 기록 보기 · ${allRec.length}건 ▾`}</button>`:''}</div></div>
   </div>`+tabBar('today');
};

/* ---------- 회원 목록 ---------- */
V.members=()=>{
  const rows=S.members.map(m=>{const u=upcoming(m.id);const l=lastSession(m);return `<div class="li click" data-act="go" data-to="member" data-mid="${m.id}">
      <div style="flex:1;min-width:0"><b>${esc(m.code)}</b> <span class="muted small">${m.goals[0]?esc(m.goals[0].text):''}</span>
      <div class="tiny muted">${u?'다음 PT '+mdw(u.date)+' '+esc(splitName(u))+' · ':''}${l?'지난 수업 '+md(l.date)+' '+esc(splitName(l))+' · ':''}${completed(m.id).length?'기록 '+completed(m.id).length+'회':''}</div></div>${openCautions(m).length?`<span class="tag warn">주의 ${openCautions(m).length}</span>`:''}<span class="faint">›</span></div>`}).join('');
  if(chartLayout()) return topBar('회원',`${S.members.length}명${WEBAPP?'':' · 트레이너 수첩 기록으로 채운 프로토타입'}`,btn('+ 회원','newMember',null,'primary'),{noBack:true})+
   `<div class="scroll" data-sk="main">${membersDoc()}</div>`+tabBar('members');
  return topBar('회원',`${S.members.length}명${WEBAPP?'':' · 트레이너 수첩 기록으로 채운 프로토타입'}`,btn('+ 회원','newMember',null,'primary'),{noBack:true})+
   `<div class="scroll" data-sk="main"><div class="card"><div class="list">${rows}</div></div>
    ${WEBAPP?'':`<div class="card" style="margin-top:12px"><h2>이 프로토타입</h2>
      <ul class="small" style="margin:0 0 8px;padding-left:18px">
        <li>회원 기록은 트레이너 수첩의 실제 숫자이고, 이름은 성+00 코드로 바꿨어요.</li>
        <li>역할, 여유 횟수, 휴식 시간, 기구 눈금은 수첩에 없어서 ${EXAMPLE('예시')}나 기본값이에요.</li>
        <li>입력한 것은 이 브라우저에만 저장돼요.</li></ul>
      ${UI.confirmReset?`<div class="row"><span class="small">입력한 것을 모두 지우고 처음 상태로 되돌릴까요?</span>${btn('되돌리기','reset',null,'danger')}${btn('아니요','confirmReset',{v:0})}</div>`:btn('처음 상태로 되돌리기','confirmReset',{v:1},'small')}</div>`}</div>`+tabBar('members');
};

/* ---------- 회원 기록부 ---------- */
/* 주의사항 · 다음에 확인할 것 (사용자 피드백 1차 F31·F32·F46, 2026-11-30)
   - 체크하거나 '다 나았어요'를 누르면 줄이 바로 사라지지 않고 줄이 그어진 채 남는다. 다시 누르면 풀린다.
   - 확인한 줄은 다음 수업을 마치거나 7일이 지나면 '확인 완료 N개 ▾'로 접힌다 (피드백 45번 이름). 닫은 주의사항도 '닫은 주의사항 N개 ▾'.
   - 부위는 기본으로 고르지 않는다. 안 고르고 넣으면 글에서 부위 낱말을 찾고, 없으면 '기타'. 넣은 뒤 부위 꼬리를 눌러 바꾼다.
   - 수업 준비 맨 위에는 지금처럼 열린 것만 뜬다(checks, openCautions). */
const checksAll=m=>m.notes.filter(n=>n.kind==='check'&&!n.due);
function checkFresh(m,n){if(!n.done)return true;if(!n.doneAt)return false;const t=todayIso();if(daysBetween(n.doneAt,t)>7)return false;return !completed(m.id).some(s=>s.date>n.doneAt&&s.date<=t)}
function guessPart(t){t=String(t||'');for(const [k,p] of [['고관절','고관절'],['골반','고관절'],['손목','손목'],['발목','발목'],['어깨','어깨'],['무릎','무릎'],['허리','허리'],['목','목']])if(t.includes(k))return p;return '기타'}
const partSel=(m,w)=>dSel('cPart-'+m.id,[['','부위 고르기'],...pairs(CAUTION_PARTS)],'',{w:w||104});
function foldLine(key,label,n,body){if(!n)return '';const o=UI.open[key];return `<button class="foldln" data-act="toggle" data-t="${key}">${label} ${n}개 ${o?'▴':'▾'}</button>${o?body():''}`}
function cautionRows(m,o={}){
  const cls=o.tag?'tag warn cpart':'pill red cpart';
  const open=openCautions(m).map(c=>`<div class="li"><button class="${cls}" data-act="modal" data-type="cPart" data-mid="${m.id}" data-id="${c.id}" title="부위 바꾸기">${esc(c.part)}</button><div style="flex:1">${esc(c.text)}<div class="tiny muted">${c.since?md(c.since)+'부터':''}</div></div>${btn('다 나았어요','closeCaution',{mid:m.id,id:c.id},'small ghost')}</div>`).join('');
  const closed=m.cautions.filter(c=>c.status!=='open');
  return (open||'')+foldLine('cclosed-'+m.id,'닫은 주의사항',closed.length,()=>closed.slice().reverse().map(c=>`<div class="li done">${pill(c.part,'gray')}<div style="flex:1"><s>${esc(c.text)}</s><div class="tiny muted">${c.since?md(c.since)+'부터 · ':''}${c.closed?md(c.closed)+' 닫음':'닫음'}</div></div>${btn('다시 열기','reopenCaution',{mid:m.id,id:c.id},'small ghost')}</div>`).join(''));
}
function checkRows(m){
  const all=checksAll(m), show=all.filter(n=>checkFresh(m,n)), old=all.filter(n=>!checkFresh(m,n));
  const row=n=>`<div class="li${n.done?' done':''}"><label class="ckl"><input type="checkbox" data-act="noteDone" data-mid="${m.id}" data-id="${n.id}"${n.done?' checked':''}><span>확인</span></label><div style="flex:1">${n.done?`<s>${esc(n.text)}</s>`:esc(n.text)}<div class="tiny muted">${n.created?md(n.created)+'에 남김':''}${n.done&&n.doneAt?' · '+md(n.doneAt)+' 확인':''}</div></div></div>`;
  return ([...show.filter(n=>!n.done),...show.filter(n=>n.done)].map(row).join('')||'')+foldLine('ckdone-'+m.id,'확인 완료',old.length,()=>old.slice().reverse().map(row).join(''));
}
function cautionCard(m,n){
  return `<div class="card"><h2>${n?`<span class="n">${n}</span>`:''}주의사항</h2><div class="list">${cautionRows(m,{tag:1})}</div>
    <div class="row" style="margin-top:6px;flex-wrap:nowrap">${partSel(m)}${dIn('cText-'+m.id,'짧게 (예: 오른쪽 무릎 굽힐 때 불편)',{grow:1})}${btn('넣기','addCaution',{mid:m.id},'small')}</div></div>`;
}
function checkCard(m,n){
  return `<div class="card"><h2>${n?`<span class="n">${n}</span>`:''}다음에 확인할 것</h2><div class="list">${checkRows(m)}</div>
    <div class="row" style="margin-top:6px;flex-wrap:nowrap">${dIn('nCheck-'+m.id,'예: 핵스쿼트 무릎 각도 다시 보기',{grow:1})}${btn('넣기','addNote',{mid:m.id,kind:'check'},'small')}</div></div>`;
}
function notesCard(m,kinds,title,ro){
  const list=m.notes.filter(n=>kinds.includes(n.kind));
  const rows=list.map(n=>`<div class="li"><span class="tag">${NOTE_KINDS[n.kind]}</span><div style="flex:1" class="small">${esc(n.text)}</div>${ro?'':btn('지우기','delNote',{mid:m.id,id:n.id},'small ghost')}</div>`).join('')||'';
  return `<div class="card"><h2>${title}</h2><div class="list">${rows}</div>${ro?'':`<div class="row" style="margin-top:6px;flex-wrap:nowrap">${dSel('nKind-'+m.id,kinds.map(k=>[k,NOTE_KINDS[k]]),kinds[0],{w:110})}${dIn('nText-'+m.id,'메모',{grow:1})}${btn('넣기','addNote',{mid:m.id},'small')}</div>`}</div>`;
}
/* 훈련 방향 한 줄 (F30·F44): 목표 칸 안에서 방향도 정한다. 기록부 위 '훈련 방향 바꾸기' 버튼은 뺐다 */
function dirLine(m){const b=curBlock(m);return `<div class="row dirln"><span class="small">훈련 방향 <b>${blockText(b)}</b></span><span class="sp"></span>${btn(b?'바꾸기':'정하기','modal',{type:'block',mid:m.id},'small')}</div>
    ${m.blocks.length>1?`<div class="tiny muted">지난 방향: ${m.blocks.slice(0,-1).reverse().map(blockText).join(' / ')}</div>`:''}`}
/* 월별 수업 횟수 막대 (한 계열, 마지막 달만 강조, 막대마다 툴팁) */
function monthBars(m,W,H){
  const done=completed(m.id); if(!done.length) return '';
  const by={};for(const s of done){const k=s.date.slice(0,7);by[k]=(by[k]||0)+1}
  const a=done[0].date.slice(0,7), b=done[done.length-1].date.slice(0,7); const ks=[];let [y,mo]=a.split('-').map(Number);
  while(true){const k=`${y}-${String(mo).padStart(2,'0')}`;ks.push(k);if(k===b||ks.length>24)break;mo++;if(mo>12){mo=1;y++}}
  const padL=24,padR=4,padT=16,padB=20; const max=Math.max(...ks.map(k=>by[k]||0)); const ymax=Math.max(4,Math.ceil(max/4)*4);
  const bw=(W-padL-padR)/ks.length; const Y=v=>padT+(1-v/ymax)*(H-padT-padB);
  let g='';for(let v=0;v<=ymax;v+=ymax/4) g+=`<line class="axis" x1="${padL}" x2="${W-padR}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${padL-5}" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
  const bars=ks.map((k,i)=>{const v=by[k]||0;const gap=Math.max(2,bw*.2);const x=padL+i*bw+gap;const w=Math.max(4,bw-2*gap);const h=Y(0)-Y(v);
    const r=Math.min(4,w/2,h);const last=i===ks.length-1;
    const path=v?`M${x},${Y(0)} V${Y(v)+r} Q${x},${Y(v)} ${x+r},${Y(v)} H${x+w-r} Q${x+w},${Y(v)} ${x+w},${Y(v)+r} V${Y(0)} Z`:'';
    return `<g class="hov"><rect x="${padL+i*bw}" y="${padT}" width="${bw}" height="${H-padT-padB}" fill="transparent"/>${v?`<path class="bar${last?' last':''}" d="${path}"/>`:''}${(last||v===max)&&v?`<text class="lbl" x="${x+w/2}" y="${Y(v)-4}" text-anchor="middle">${v}</text>`:''}<text x="${x+w/2}" y="${H-5}" text-anchor="middle">${Number(k.slice(5))}</text><title>${k.slice(0,4)}년 ${Number(k.slice(5))}월 · 수업 ${v}회</title></g>`}).join('');
  return `<svg class="chart" width="100%" viewBox="0 0 ${W} ${H}" role="img" aria-label="월별 수업 횟수">${g}${bars}</svg>`;
}
function mainTrend(m,W,H){
  const cnt={};for(const s of completed(m.id))for(const x of s.exercises)if(x.status==='done'&&x.role==='메인'&&topSet(x))cnt[x.exId]=(cnt[x.exId]||0)+1;
  const ex=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]; if(!ex) return {ex:null,svg:''};
  const ser=trendSeries(m,ex).slice(-10); const pts=ser.map(o=>({date:o.s.date,v:o.t.w,label:`${md(o.s.date)} ${ftop(o.t,ex)}`}));
  return {ex,svg:chartSVG(pts,W,H,p=>fw(p.v,ex),null,{fewX:1}).replace(/data-act="trendPt"/g,'').replace(`<svg class="chart" width="${W}" height="${H}"`,`<svg class="chart" width="100%" viewBox="0 0 ${W} ${H}"`)};
}
function cautionSec(m){
  return `<div><h3>주의사항</h3>${cautionRows(m)}<div class="row" style="margin-top:6px">${dIn('cText-'+m.id,'짧게 적기 (예: 허리 아파함)',{grow:1})}</div><div class="row" style="margin-top:4px;flex-wrap:nowrap">${partSel(m,118)}<span class="sp"></span>${btn('넣기','addCaution',{mid:m.id},'small')}</div></div>`;
}
function checkSec(m){
  const left=checksAll(m).filter(n=>!n.done).length;
  return `<div><h3>다음에 확인할 것${left?` <span class="tiny muted" style="font-weight:500">${left}개 남음</span>`:''}</h3>${checkRows(m)}<div class="row" style="margin-top:6px">${dIn('nCheck-'+m.id,'예: 핵스쿼트 무릎 각도',{grow:1})}${btn('넣기','addNote',{mid:m.id,kind:'check'},'small')}</div></div>`;
}
function goalSec(m){
  const g=m.goals.filter(g=>!g.end);
  return `<div><h3>목표 · 훈련 방향</h3>${g.map(x=>`<div class="small">· ${esc(x.text)} <span class="tiny muted">${x.start?md(x.start)+'부터':''}</span></div>`).join('')||''}
    <div class="row" style="margin-top:6px">${dIn('gText-'+m.id,'예: 3개월 안에 5kg 감량',{grow:1})}${btn('넣기','addGoal',{mid:m.id},'small')}</div>${dirLine(m)}</div>`;
}
const IC_MEMO=`<svg viewBox="0 0 24 24" class="ic"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4v-1h6v1M8.5 10h7M8.5 14h7"/></svg>`;
const IC_PEN=`<svg viewBox="0 0 24 24" class="ic"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg>`;
const IC_EX=`<svg viewBox="0 0 24 24" class="ic"><path d="M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12"/></svg>`;
/* 내원이력처럼 펼친 수업 카드: 종목을 누르면 다음 PT에 복사 */
function visitCard(m,s,u){
  const t=todayIso(); const ago=daysBetween(s.date,t); const can=u&&u.id!==s.id;
  const exs=s.exercises.map(x=>{const off=x.status==='removed'||x.status==='swapped';const which=s.status==='completed'?'a':'p';const txt=fsets(x.sets,x.exId,which);
    const inner=`${IC_EX}<span class="en">${esc(EX(x.exId).name)}</span>${x.role==='메인'?'<span class="pill blue">메인</span>':''}<span class="es num">${off?(x.status==='removed'?'뺌':'바꿈'):esc(txt||'')}</span>`;
    return off?`<div class="vex off" title="${esc(x.raw||'')}">${inner}</div>`:`<button class="vex" data-act="copyEx" data-sid="${s.id}" data-uid="${x.uid}" title="${esc((x.raw?'수첩: '+x.raw+'\n':'')+(can?'눌러서 '+md(u.date)+' 수업에 복사':''))}">${inner}</button>`}).join('');
  const notes=[s.memo?`<div class="vl">${IC_MEMO}<div>${esc(s.memo)}</div></div>`:'',...s.exercises.filter(x=>x.note||x.setting).slice(0,4).map(x=>`<div class="vl">${IC_PEN}<div><b>${esc(EX(x.exId).name)}</b> ${esc([x.setting,x.note].filter(Boolean).join(' · '))}</div></div>`)].join('');
  return `<div class="visit"><div class="vh"><span class="vd">${s.date} <span class="vago">(${ago>0?ago+'일 전':ago===0?'오늘':-ago+'일 뒤'})</span></span>${s.status==='completed'?'<span class="vok">✓</span>':''}<span class="sp"></span>${btn('자세히','go',{to:s.status==='planned'||s.status==='in_progress'?'prep':'detail',sid:s.id},'ghost small')}</div>
    <div class="row" style="gap:5px;margin:6px 0 8px"><span class="pill gray" style="border:1px solid var(--line);background:var(--panel)">${esc(splitName(s))}</span>${s.status==='completed'?pill(s.seeded?'수첩 기록':'앱 기록','blue'):pill(statusLabel[s.status],'gray')}</div>
    ${s.status==='cancelled'||s.status==='no_show'?`<div class="row small" style="margin:2px 0 8px"><span class="muted">회차에서</span>${chips([['0','차감 안 함'],['1','차감']],s.deduct?'1':'0','setDeduct',{sid:s.id})}</div>`:''}
    ${notes}
    <div class="vsec"><span>종목 ${s.exercises.length}</span><span class="sp"></span>${can&&s.status==='completed'?`<button class="lnk" data-act="copyAll" data-sid="${s.id}">전체 복사</button>`:''}</div>
    ${exs||''}
    </div>`;
}
/* 수업 이력 위: 회차(받은 횟수/전체) + 완료·변동·차감 + 수업 추가 */
function pkgHead(m){const ss=msessions(m.id);const T=pkgTotal(m);const used=usedCount(m);const u=upcoming(m.id);
  const nx=u&&sessNo(u);const left=nx?T-nx+1:T-used;const c=u?leftCls(left):leftCls(T-used);
  const done=ss.filter(s=>s.status==='completed').length;const cx=ss.filter(s=>s.status==='cancelled'||s.status==='no_show');
  const mvN=new Set(changes().filter(c=>c.kind==='moved'&&c.mid===m.id).map(c=>c.sid)).size;const ded=cx.filter(s=>s.deduct).length;
  const ex=(m.packages||[]).some(p=>p.example);
  return `<div class="pkg"><div class="row" style="gap:8px"><span class="muted small">회차</span><b class="pkg-n ${c}" title="${u?`다음 수업 ${md(u.date)}이 ${nx}/${T}, 이 수업 포함 ${Math.max(left,0)}회 남음`:''}">${used}<span>/${T}</span></b>${ex?EXAMPLE('예시'):''}<span class="sp"></span>${btn('PT 연장','modal',{type:'addPkg',mid:m.id},'small')}</div>
    <div class="pkg-st"><div><span>완료</span><b>${done}</b></div><div><span>변동</span><b>${cx.length+mvN}</b></div><div><span>차감</span><b class="${ded?'r':''}">${ded}</b></div></div></div>`}
V.member=r=>{
  const m=M(r.mid); const u=upcoming(m.id); const done=completed(m.id); const t=todayIso(); const last=done[done.length-1];
  const d30=done.filter(s=>daysBetween(s.date,t)>=0&&daysBetween(s.date,t)<30).length;
  const cn=openCautions(m).length;
  const pbar=`<div class="pbar"><span class="chartno">회원 번호 PT-${String(S.members.indexOf(m)+1).padStart(4,'0')}</span><span class="nm">${esc(m.code)}</span>${pill('회원','blue')}${cn?pill('주의 '+cn,'red'):''}${m.goals.filter(g=>!g.end).length?pill('목표 있음','green'):''}
    <div class="vit"><span>총 수업 <b>${done.length}</b>회</span><span>최근 30일 <b>${d30}</b>회</span>${(()=>{const c=msessions(m.id).filter(x=>x.status==='cancelled'&&x.date<=t).length,n=msessions(m.id).filter(x=>x.status==='no_show'&&x.date<=t).length;return `<span>취소 <b style="color:${c?'var(--bad)':'inherit'}">${c}</b> · 미출석 <b style="color:${n?'var(--warn)':'inherit'}">${n}</b></span>`})()}<span>첫 수업 <b>${done[0]?md(done[0].date):''}</b></span><span>마지막 <b>${last?md(last.date):''}</b>${last?` (${daysBetween(last.date,t)}일 전)`:''}</span>${u?`<span>다음 PT <b>${mdw(u.date)}</b> ${esc(splitName(u))}</span>`:''}</div></div>`;
  const all=msessions(m.id).filter(s=>!(s.example&&s.date>t)).slice().sort((a,b)=>byDate(b,a));
  const open=UI.cur['hx-'+m.id]===undefined?(done[done.length-1]||{}).id:UI.cur['hx-'+m.id];
  const mv=changes().filter(c=>c.kind==='moved'&&c.mid===m.id&&SES(c.sid)).map(c=>({moved:1,date:c.from,time:c.fromTime||'',c,s:SES(c.sid)}));
  const rows=[...all,...mv].sort((a,b)=>byDate(b,a));
  const histRow=s=>{if(s.moved)return `<div class="hi moved" title="옮긴 일정"><div class="row" style="gap:6px"><span class="d">${mdw(s.date)}</span>${pill(splitName(s.s),'gray')}<span class="pill gray">옮김</span></div><div class="x">${s.c.reason?esc(s.c.reason):'날짜를 옮겼어요'}</div></div>`;
  const isNext=u&&s.id===u.id;const n=s.exercises.filter(x=>x.status==='done').length;
    const st=s.status==='completed'?'':s.status==='plan_only'?pill('계획만','gray'):pill(statusLabel[s.status],s.status==='planned'||s.status==='in_progress'?'blue':s.status==='cancelled'?'red':s.status==='no_show'?'orange':'gray')+(deducted(s)?' '+pill('차감','gray'):'')+(s.example?' '+EXAMPLE('예시'):'')+(s.tutEx?' '+EXAMPLE('예시'):'');
    const head=`<button class="hi${isNext?' next':''}${s.status==='cancelled'||s.status==='no_show'?' cx':''}${open===s.id?' open':''}" data-act="histOpen" data-mid="${m.id}" data-sid="${s.id}" aria-expanded="${open===s.id}"><div class="row" style="gap:6px"><span class="d">${mdw(s.date)}</span>${pill(splitName(s))}${st}<span class="sp"></span><span class="chev">${open===s.id?'⌃':'⌄'}</span></div>
      ${open===s.id?'':`<div class="x">${s.exercises.filter(x=>x.status==='done'||s.status!=='completed').slice(0,4).map(x=>EX(x.exId).name).join(', ')}${n>4?' 외':''}</div>`}</button>`;
    return head+(open===s.id?visitCard(m,s,u):'')};
  const hist=rows.map(histRow).join('')||'';
  let next;
  if(u){const ip=u.status==='in_progress';
    next=`<div class="row"><div style="flex:1"><div style="font-size:16px;font-weight:700">${mdw(u.date)} ${esc(u.time||'')}</div><div class="muted small">${esc(splitName(u))}${u.goal?' · 오늘 목표: '+esc(u.goal):''}</div></div>${ip?pill('진행 중','green'):''}
      ${ip?btn('이어서 하기','openSession',{sid:u.id},'primary'):btn('수업 준비','openSession',{sid:u.id},'primary')+`<button class="btn ghost more" data-act="modal" data-type="sessMenu" data-sid="${u.id}" aria-label="수업 메뉴">…</button>`}</div>`;
  } else next=`<div class="row"><span class="sp"></span>${btn('다음 PT 잡기','modal',{type:'schedule',mid:m.id},'primary'+(UI.flags.hiNext===m.id?' glow':''))}</div>`;
  const mainOf=s=>{const x=s.exercises.find(e=>e.status==='done'&&e.role==='메인')||s.exercises.find(e=>e.status==='done');const tt=x&&topSet(x);return x?`${esc(EX(x.exId).name)}${tt?` <b class="num">${ftop(tt,x.exId)}</b>`:''}`:''};
  const mt=null;
  const notes=m.notes.filter(n=>['general','lifestyle','diet','self_train','personality'].includes(n.kind));
  if(chartLayout()) return topBar(esc(m.code),'회원 기록부',
      btn('수업 기록','go',{to:'history',mid:m.id})+btn('루틴 틀','go',{to:'templates',mid:m.id})+btn('회원 정보','go',{to:'memberEdit',mid:m.id}))+memberDoc({m,u,done,last,d30,all,t,next,mt,notes});
  return topBar(esc(m.code),'회원 기록부',
      btn('수업 기록','go',{to:'history',mid:m.id})+btn('루틴 틀','go',{to:'templates',mid:m.id})+btn('회원 정보','go',{to:'memberEdit',mid:m.id}))+pbar+
    `<div class="chartlay">
      <div class="cl-left">${pkgHead(m)}<div class="pl-colhd">수업 이력 <span class="n">${all.length}</span></div><div class="hist">${hist}</div></div>
      <div class="cl-mid" data-sk="main">
        <div class="box"><div class="bh">다음 PT</div><div class="bb">${next}</div></div>
        ${last?`<div class="box"><div class="bh">지난 PT 한눈에 <span class="muted" style="font-weight:500">${mdw(last.date)} · ${esc(splitName(last))}</span><span class="sp"></span>${btn('수업 상세','go',{to:'detail',sid:last.id},'ghost small')}</div><div class="bb">${lastPtBrief(m,last,u)}</div></div>`:''}
        <div class="box"><div class="sec3">${cautionSec(m)}${checkSec(m)}${goalSec(m)}</div></div>
        <div class="box"><div class="bh">무게 변화 추이 <span class="muted" style="font-weight:500">반복 구간별</span></div><div class="bb">${roleTrend(m,470,220)}</div></div>
        <div class="box"><div class="bh">기대보다 덜 나온 세트</div><div class="bb">${devHistory(m,6)}</div></div>
        
      </div>
      <div class="cl-right">
        <h3>쓴 근육 <span class="sp"></span>${chips([['last','지난 PT'],['d30','최근 30일']],UI.cur['mus-'+m.id]||'last','musRange',{mid:m.id})}</h3>
        ${(()=>{const rg=UI.cur['mus-'+m.id]||'last';const ss=rg==='last'?(last?[last]:[]):done.filter(s=>daysBetween(s.date,t)>=0&&daysBetween(s.date,t)<30);return muscleBlock(ss,238,rg==='last'?'지난 PT':'최근 30일')})()}
        <h3>메모</h3>${notes.map(n=>`<div class="li small" style="align-items:flex-start">${pill(NOTE_KINDS[n.kind],'gray')}<div style="flex:1">${esc(n.text)}</div>${btn('지우기','delNote',{mid:m.id,id:n.id},'small ghost')}</div>`).join('')||''}
        <div class="row" style="margin-top:6px;flex-wrap:nowrap">${dSel('nKind-'+m.id,['general','lifestyle','diet','self_train','personality'].map(k=>[k,NOTE_KINDS[k]]),'general',{w:84})}${dIn('nText-'+m.id,'메모',{grow:1})}${btn('넣기','addNote',{mid:m.id},'small')}</div>
      </div></div>`;
};

/* ---------- 회원 정보 ---------- */
/* D175 운동 시작 상태: 어떤 기준(기관 지침 참고 범위)을 보여 줄지만 정한다. 나이·키·체중이나 이 항목으로 kg을 계산하지 않는다 */
function startCard(m){const st=m.start||{};
  return `<div class="card"><h2>운동 시작 상태</h2><div class="row" style="margin-bottom:8px"><span style="width:80px">운동 경험</span>${chips(START_EXP,st.exp,'mStartExp',{mid:m.id})}</div>
   <div class="row" style="margin-bottom:8px"><span style="width:80px">쉰 이유</span>${bIn('mStartWhy',st.why,{mid:m.id},{grow:1})}</div>
   <div class="row"><span style="width:80px">기능 확인</span>${FUNC_CHECKS.map(([k,l])=>`<button class="chip${st[k]?' on':''}" data-act="mStartChk" data-mid="${m.id}" data-item="${k}">${l}</button>`).join('')}</div></div>`}
V.memberEdit=r=>{
  const m=M(r.mid); const mv=m.move||{};
  const goals=m.goals.map(g=>`<div class="li"><div style="flex:1">${esc(g.text)} <span class="tiny muted">${g.start?md(g.start)+'부터':''}${g.end?' · '+md(g.end)+' 끝냄':''}</span></div>${g.end?'':btn('끝냄','endGoal',{mid:m.id,id:g.id},'small ghost')}</div>`).join('')||'';
  const body=m.body.slice().reverse().map(b=>`<tr><td class="num">${md(b.date)}</td><td class="num">${b.height??''}</td><td class="num">${b.weight??''}</td><td class="num">${b.muscle??''}</td></tr>`).join('');
  return topBar(esc(m.code)+' 회원 정보','')+
   `<div class="scroll" data-sk="main"><div class="grid2"><div class="col">
     <div class="card"><h2>이름</h2><div class="row">${bIn('mCode',m.code,{mid:m.id},{w:200})}</div></div>
     <div class="card"><h2>목표</h2><div class="list">${goals}</div><div class="row" style="margin-top:6px;flex-wrap:nowrap">${dIn('gText-'+m.id,'예: 3~4개월 안으로 10kg 감량',{grow:1})}${dIn('gStart-'+m.id,'',{type:'date',w:150})}${btn('+ 목표','addGoal',{mid:m.id},'small')}</div><hr class="sep">${dirLine(m)}</div>
     ${cautionCard(m)}</div>
    <div class="col">
     <div class="card"><h2>몸 기록</h2><table><tr><th>날짜</th><th>키</th><th>체중</th><th>골격근량</th></tr>${body||''}</table>
       <div class="row" style="margin-top:6px;flex-wrap:nowrap">${dIn('bDate-'+m.id,'',{type:'date',w:140})}${dIn('bH-'+m.id,'키',{w:60,im:'decimal'})}${dIn('bW-'+m.id,'체중',{w:60,im:'decimal'})}${dIn('bM-'+m.id,'골격근',{w:66,im:'decimal'})}${btn('넣기','addBody',{mid:m.id},'small')}</div></div>
     <div class="card"><h2>몸 쓰는 감각 5항목</h2><div class="tiny muted" style="margin-bottom:6px">1 못 함·통증 · 3 보상 동작 있음 · 5 깔끔. 2·4는 그 사이.</div>
       ${MOVE_ITEMS.map(([k,l])=>`<div class="row" style="margin-bottom:6px"><span style="width:120px">${l}</span>${chips([[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']],mv[k],'move',{mid:m.id,item:k})}</div>`).join('')}
       <div class="row"><span style="width:120px">힘 쓰는 부위</span>${bIn('mForce',mv.force,{mid:m.id},{grow:1,ph:'예: 하체는 앞쪽 허벅지로 먼저 씀'})}</div></div>
     ${startCard(m)}
     ${notesCard(m,['lifestyle','diet','self_train','personality','general'],'생활·식단·개인 운동 메모')}</div></div></div>`+
   actBar('',btn('루틴 틀 ›','go',{to:'templates',mid:m.id},'primary'));
};

/* ---------- 루틴 틀 ----------
   루틴 = 하루 수업에 하는 종목 묶음(하체, 밀기…). 루틴이 모인 전체 구성이 분할법(3분할 등, D126) (사용자 피드백 1차 F34).
   종목은 검색되는 고르기 창(F42)으로 넣고 바꾼다. 루틴은 지울 수 있다(F35). */
/* 분할법 한 줄 (D126, 2026-11-30 이현아님 고름): 루틴이 모인 전체 구성(3분할 등)의 이름과 도는 순서. 루틴 데이터는 그대로이고 m.split={name} 만 더한다.
   다음 PT를 잡으면 이 순서대로 다음 루틴이 골라진다(nextTpl). */
function splitLine(m){const n=m.templates.length;
  const order=n?m.templates.map(t=>`<b>${esc(t.name)}</b>`).join(' → ')+(n>1?' → 다시 '+esc(m.templates[0].name):''):'';
  return `<div class="card split-ln"><div class="row" style="flex-wrap:nowrap"><span>분할법</span>${bIn('splitName',(m.split&&m.split.name)||'',{mid:m.id},{w:200,ph:'예: 3분할, 상·하체 2분할'})}${order?`<span class="small" style="min-width:0">${order}</span>`:''}</div>
    </div>`}
V.templates=r=>{
  const m=M(r.mid); let tid=UI.cur['tpl-'+m.id]; if(!tplOf(m,tid)) tid=m.templates[0]?.id; const t=tplOf(m,tid);
  const tabs=m.templates.map(x=>`<button class="chip${x.id===tid?' on':''}" data-act="pickTpl" data-mid="${m.id}" data-tid="${x.id}">${esc(x.name)}</button>`).join(' ');
  let body='';
  if(t){
    const rows=t.items.map((it,i)=>`<tr><td class="num">${i+1}</td><td><button class="btn small expick" data-act="modal" data-type="tplPick" data-mid="${m.id}" data-tid="${t.id}" data-i="${i}" title="다른 종목으로 바꾸기">${esc(EX(it.exId).name)} <span class="faint">▾</span></button></td>
      <td>${bSel('tplRole',pairs(ROLES),it.role,{mid:m.id,tid:t.id,i})}</td><td>${bSel('tplStruct',pairs(STRUCTS),it.structure,{mid:m.id,tid:t.id,i})}</td>
      <td style="white-space:nowrap">${btn('↑','tplMove',{mid:m.id,tid:t.id,i,dir:-1},'small',i===0)}${btn('↓','tplMove',{mid:m.id,tid:t.id,i,dir:1},'small',i===t.items.length-1)}${btn('✕','tplDel',{mid:m.id,tid:t.id,i},'small ghost')}</td></tr>`).join('');
    const ti=m.templates.indexOf(t), nT=m.templates.length;
    body=`<div class="row" style="margin-bottom:8px"><span>루틴 이름</span>${bIn('tplName',t.name,{mid:m.id,tid:t.id},{w:180,ph:'예: 하체'})}${nT>1?`<span class="sp"></span><span class="tiny muted">도는 순서 ${ti+1}번째</span>${btn('‹ 앞으로','tplOrder',{mid:m.id,tid:t.id,dir:-1},'small',ti===0)}${btn('뒤로 ›','tplOrder',{mid:m.id,tid:t.id,dir:1},'small',ti===nT-1)}`:''}</div>
      ${t.items.length?`<table><tr><th>#</th><th>종목</th><th>역할</th><th>세트 구성</th><th></th></tr>${rows}</table>`:''}
      <div class="row" style="margin-top:8px">${btn('+ 종목','modal',{type:'tplPick',mid:m.id,tid:t.id},'small')}
      </div>
      <hr class="sep"><div class="small"><b>바뀐 날</b></div>
      ${t.versions.slice().reverse().map(v=>`<div class="tiny muted">· ${v.date?md(v.date):'처음'} ${esc(v.note)}</div>`).join('')}
      <div class="row" style="margin-top:10px">${btn('이 루틴 지우기','modal',{type:'tplRemove',mid:m.id,tid:t.id},'small ghost danger')}</div>`;
  }
  return topBar(esc(m.code)+' 루틴 틀','',btn('+ 루틴','tplNew',{mid:m.id},'primary'))+
    `<div class="scroll" data-sk="main">${splitLine(m)}<div class="row" style="margin-bottom:10px">${tabs}</div><div class="card">${body}</div>
     </div>`;
};

/* ---------- 수업 준비 (v3: 브리핑 + 예정 루틴 한 장) ---------- */
const adjCls=st=>st&&st.adj&&(st.adj.by==='cond'||st.adj.by==='live')?'a-'+st.adj.by:'';
const ADJ_NAME={cond:'컨디션',live:'수업 중'};
function legendHTML(){return `<div class="legend"><span><i style="background:var(--cond)"></i>컨디션 때문에 바뀐 숫자</span><span><i style="background:var(--live)"></i>앞 세트 결과로 바뀐 숫자</span></div>`}
function setChip(s,x,i){
  const st=x.sets[i]; const k=st.kind==='working'?'':`<span class="k">${KINDS[st.kind]}</span>`; const a=adjCls(st);
  if(isEdit(x,i)&&s.status==='planned'){const d={sid:s.id,uid:x.uid,i};const e=EX(x.exId);const later=x.sets.some((t,j)=>j>i&&sameGroup(t,st));
    const inp=(f,v)=>`<input class="ci" inputmode="${f==='w'?'decimal':'text'}" data-on="ev" data-k="ev-${x.uid}-${i}-${f}"${attrs({...d,f})} value="${esc(v??'')}" placeholder="${f==='w'?'무게':'횟수'}" aria-label="${f==='w'?'무게':'횟수'}">`;
    return `<span class="chipedit" data-uid="${x.uid}" data-i="${i}">${k}${inp('w',st.pw)}<span class="tiny muted">${esc(e.unit||'')}${e.side?' 한쪽':''} ×</span>${inp('r',st.pr)}${later?btn('아래 세트에도','below',d,'small'):''}${btn('종류','modal',{type:'kind',...d},'small ghost')}${btn('빼기','delSet',d,'small ghost danger')}${btn('✓','closeEdit',null,'small primary')}</span>`}
  return `<button class="setchip${isEdit(x,i)?' sel':''}${a?' '+a:''}${noW(st)?' nowt':''}" data-act="${a&&s.status!=='planned'?'adj':'edit'}" data-sid="${s.id}" data-uid="${x.uid}" data-i="${i}"${noW(st)?' title="무게는 아직 안 정함"':''}>${k}${chipTxt(st,x.exId)}</button>`;
}
function roChip(s,x,i){const st=x.sets[i];const a=adjCls(st);return `<button class="setchip ro${a?' '+a:''}${noW(st)?' nowt':''}"${a?` data-act="adj" data-sid="${s.id}" data-uid="${x.uid}" data-i="${i}" style="cursor:pointer"`:''}>${st.kind==='working'?'':`<span class="k">${KINDS[st.kind]}</span>`}${chipTxt(st,x.exId)}</button>`}
/* D175 시작 상태 한 줄 (회원 정보에서 고른 것). kg 계산에는 쓰지 않는다 */
function startLine(m){const st=m.start||{};const bits=[st.exp?lab(START_EXP,st.exp):'',...FUNC_CHECKS.filter(([k])=>st[k]).map(([,l])=>l)].filter(Boolean);
  return bits.length||st.why?`<div class="small" style="margin-top:4px"><span class="tag">시작 상태</span> ${esc(bits.join(' · '))}${st.why?` <span class="tiny muted">쉰 이유: ${esc(st.why)}</span>`:''}</div>`:''}
function prepStrip(s,m){
  const prev=prevDone(m,s.date); const last=prev[0]; const lastCond=prev.find(p=>p.cond); const lastSameS=prev.find(p=>p.templateId===s.templateId);
  const gap=last?daysBetween(last.date,s.date):null; const gapSame=lastSameS?daysBetween(lastSameS.date,s.date):null;
  const skipped=msessions(m.id).filter(p=>p.status==='plan_only'&&p.templateId===s.templateId&&p.date<s.date&&(!lastSameS||p.date>lastSameS.date));
  const lastChecks=last?last.cautionChecks||{}:{};
  const none='';
  const memo=todayMemos(m,s), ck=checks(m).filter(n=>n.due!==s.id);
  const a=`<div class="card"><h2>주의사항 · 다음에 확인할 것</h2>${openCautions(m).map(c=>`<div class="small"><span class="tag warn">${esc(c.part)}</span> ${esc(c.text)}${lastChecks[c.id]?` <span class="tiny muted">지난번 ${lab(CHECK4,lastChecks[c.id])}</span>`:''}</div>`).join('')}
    ${ck.map(c=>`<div class="small">· ${esc(c.text)} <span class="tiny muted">${c.created?md(c.created):''}</span></div>`).join('')}${!openCautions(m).length&&!ck.length?none:''}
    ${memo.length?`<div class="note-box" style="margin-top:4px"><b class="tiny">오늘 메모</b> ${memo.map(n=>esc(n.text)).join(' / ')}</div>`:''}</div>`;
  const b=`<div class="card"><h2>목표 · 훈련 방향</h2>${s.goal?`<div class="small">오늘 목표 <b>${esc(s.goal)}</b></div>`:''}${m.goals.filter(g=>!g.end).map(g=>`<div class="small">· ${esc(g.text)}</div>`).join('')||(s.goal?'':none)}${curBlock(m)?`<div class="tiny muted">방향: ${blockText(curBlock(m))}</div>`:''}</div>`;
  const c=`<div class="card"><h2>지난 수업</h2>${last?`<div class="small"><b>${gap}일 전</b> ${mdw(last.date)} ${esc(splitName(last))}${lastSameS&&lastSameS.id!==last.id?` · 지난 ${esc(splitName(s))} <b>${gapSame}일 전</b>`:''}</div>
    ${skipped.map(p=>`<div class="tiny muted">${md(p.date)} ${esc(splitName(p))} 칸은 계획만 있어 건너뜀</div>`).join('')}
    <div class="tiny muted">${lastCond?`${md(lastCond.date)} 컨디션: ${condLine(lastCond.cond)}`:''}</div>
    ${startLine(m)}
    ${[...new Set([...prev.slice(0,2),lastSameS].filter(Boolean))].filter(p=>p.memo).map(p=>`<div class="tiny">${md(p.date)} ${esc(splitName(p))} 메모: ${esc(p.memo)}</div>`).join('')}
    ${m.notes.filter(n=>['self_train','diet','lifestyle'].includes(n.kind)).map(n=>`<div class="tiny"><span class="tag">${NOTE_KINDS[n.kind]}</span> ${esc(n.text)}</div>`).join('')}`:`<div class="small">첫 수업이에요.</div>${startLine(m)}`}</div>`;
  return `<div class="strip">${a}${b}${c}</div>`; /* 오래 쉰 날 띠는 접어도 보이도록 briefHTML 쪽에 한 번만 둔다 */
}
/* v4 (2026-11-05, D78), 2026-11-30 이름 '수업 준비'로 맞춤(F48). 종목마다 지난번 → 판단(올림·유지·내림) → 오늘 무게·횟수 → 근거 한 줄. 맨 위 '수업 전에 볼 것'은 펼쳐 두고 접을 수 있다(F26) */
function planTop(x){let b=null,n=0;for(const st of x.sets){if(st.kind==='warmup'||st.kind==='test')continue;n++;if(!isNum(st.pw))continue;const r=isNum(st.pr)?st.pr:firstNum(st.pr)||0;if(!b||st.pw>b.w||(st.pw===b.w&&r>b.r))b={w:st.pw,r}}return b?{...b,n}:{w:null,r:null,n}}
function actTop(x){const t=topSet(x);const n=x.sets.filter(st=>st.kind!=='warmup'&&st.kind!=='test'&&(st.aw!=null||st.ar!=null)).length;return t?{...t,n}:null}
function judge(x,sm){
  const p=planTop(x); if(p.w==null) return ['무게 찾기','j-find'];
  const l=sm&&actTop(sm.x); if(!l) return ['처음','j-new'];
  if(p.w>l.w) return ['무게 ↑','j-up']; if(p.w<l.w) return ['무게 ↓','j-down'];
  if(p.r>l.r) return ['횟수 ↑','j-up']; if(p.r<l.r) return ['횟수 ↓','j-down'];
  if(p.n>l.n) return ['세트 ↑','j-up']; if(p.n<l.n) return ['세트 ↓','j-down'];
  return ['유지','j-keep'];
}
function whyShort(s,x){
  const B=x.basis; if(!B) return '';
  if(x.edited) return '트레이너가 고친 숫자';
  const R=S.settings.roles[x.role]||S.settings.roles['보조'];
  const tg=B.tag||''; const pre=tg.includes('앞 종목')?' · 앞 종목이 더 많아 여유 1개 더':'';
  if(tg.startsWith('역할 바뀜')) return `${md(B.date)}엔 다른 역할이라 오늘 역할(${x.role}) 기준으로 다시 계산${pre}`;
  if(B.mode==='target') return `${md(B.date)} 수업 끝에 정한 다음 목표`;
  if(B.mode==='same') return `지난 같은 루틴(${md(B.date)}) 실제값${pre?pre:' 그대로'}${B.tag==='무게 찾기'?', 무게 기록 없음':''}`;
  if(B.mode==='recent') return `최근 수업(${md(B.date)}) 실제값${pre?pre:' 그대로'}`;
  if(B.e1) return `추정 1RM ${Math.round(B.e1.e*10)/10} → ${R.target}회·여유 ${R.rir}회 무게${pre}`;
  if(tg==='시작 무게'){const w=(x.sets.find(st=>st.kind!=='warmup'&&isNum(st.pw))||{}).pw;return `처음 하는 종목이라 시작 무게${w!=null?' '+fw(w,x.exId):''}, 역할(${x.role}) 기준 ${R.target}회`} // 따라 하기 (D142)
  return `기록이 없어 역할(${x.role}) 기준 ${R.target}회, 무게는 수업 중 찾기`;
}
function briefLine(s,m){
  const prev=prevDone(m,s.date); const last=prev[0]; const gap=last?daysBetween(last.date,s.date):null;
  const nC=openCautions(m).length, nK=checks(m).filter(n=>n.due!==s.id).length, nM=todayMemos(m,s).length;
  const open=!UI.open['briefc-'+s.id]; /* F26 (2026-11-30): 처음부터 펼쳐 두고, 접을 수 있게 */
  const bits=[gap!=null?`지난 수업 <b>${gap}일 전</b>`:'첫 수업',`주의사항 <b>${nC}</b>`,`확인할 것 <b>${nK}</b>`,nM?`오늘 메모 <b>${nM}</b>`:'',s.goal?`오늘 목표 <b>${esc(s.goal)}</b>`:''].filter(Boolean).join(' · ');
  return `<div class="brief"><span class="small">${bits}</span><span class="sp"></span><button class="btn ghost small" data-act="toggle" data-t="briefc-${s.id}">${open?'접기 ▴':'펼치기 ▾'}</button></div>${gap!=null&&gap>=14?`<div class="banner row" style="margin-bottom:8px"><span>${gap}일 만의 수업 · 쉰 이유와 지금 증상 확인</span><span class="sp"></span>${WEBAPP&&s.status==='planned'&&liveEx(s).some(x=>x.status==='planned'&&!x.sets.some(st=>st.kind==='test'))?btn('시험 세트 넣기','addTests',{sid:s.id},'small'):''}</div>`:''}${open?prepStrip(s,m):''}`;
}
V.prep=r=>{
  const s=SES(r.sid), m=M(s.memberId); const ro=s.status!=='planned'; let n=0;
  const rows=s.exercises.map(x=>{
    const wrap=(h,off)=>ro?h:`<div class="dd-row${off?' off':''}${!off&&UI.ddOpen&&UI.ddOpen.startsWith(x.uid+':')?' open-'+UI.ddOpen.slice(-1):''}" data-uid="${x.uid}">${off?'':`<button class="dd-del l" data-act="removeNow" data-sid="${s.id}" data-uid="${x.uid}" aria-label="${esc(EX(x.exId).name)} 빼기">−</button><button class="dd-del r" data-act="removeNow" data-sid="${s.id}" data-uid="${x.uid}" aria-label="${esc(EX(x.exId).name)} 빼기">−</button>`}<div class="dd-slide">${h}</div></div>`;
    if(x.status==='removed') return wrap(`<div class="plan-ex off"><span class="pe-n"></span><div><span class="st-removed">${esc(EX(x.exId).name)}</span> <span class="tiny muted">뺌${x.reason?' ('+esc(x.reason)+')':''}</span></div><span class="sp"></span>${ro?'':btn('되살리기','restoreEx',{sid:s.id,uid:x.uid},'small')}</div>`,1);
    if(x.status==='swapped'){const to=s.exercises.find(e=>e.uid===x.replacedBy);return wrap(`<div class="plan-ex off"><span class="pe-n"></span><div><span class="st-swapped">${esc(EX(x.exId).name)}</span> <span class="tiny muted">→ ${to?esc(EX(to.exId).name):''} (${x.scope==='template'?'루틴 틀에도':'오늘만'}${x.reason?', '+esc(x.reason):''})</span></div></div>`,1);}
    n++; const ed=UI.edit&&UI.edit.uid===x.uid&&x.sets[+UI.edit.i];
    const h=exHistory(m,x.exId,s.date,4); const sm=h.find(o=>o.s.templateId===s.templateId)||h[0]; const memo=m.exMemos[x.exId];
    const key='br-'+x.uid; const open=UI.open[key]; const [jt,jc]=judge(x,sm);
    const lastTxt=sm?`<span class="tiny muted">${md(sm.s.date)}${sm.s.templateId!==s.templateId?' '+esc(splitName(sm.s)):''}</span><br>${esc(fsets(sm.x.sets,x.exId,'a'))}`:'';
    return wrap(`<div class="plan-ex"><div class="prep-row"><span class="pe-n">${ro?'':'<span class="dd-grip" aria-label="끌어서 순서 바꾸기" title="끌어서 순서 바꾸기">⠿</span>'}${n}</span><div><b>${esc(EX(x.exId).name)}</b><div class="tiny muted">${x.role}${x.structure!=='스트레이트'?' · '+x.structure:''}</div></div>
      ${sm?`<button class="btn ghost small lastbtn" data-act="toggle" data-t="${key}" title="지난 기록 펼치기"><span class="small">${lastTxt}</span> <span class="faint">${open?'▴':'▾'}</span></button>`:'<span class="lastbtn first small faint">처음 하는 종목</span>'}
      <button class="judge ${jc}" data-act="basis" data-sid="${s.id}" data-uid="${x.uid}" title="근거 보기">${jt}</button><div class="pe-sets">${x.sets.map((st,i)=>ro?roChip(s,x,i):setChip(s,x,i)).join('')||''}${ro?'':btn('+','addSet',{sid:s.id,uid:x.uid},'small ghost')}</div>
      ${ro?'':`<button class="btn ghost more" data-act="modal" data-type="exMenu" data-sid="${s.id}" data-uid="${x.uid}" aria-label="종목 메뉴">…</button>`}</div>
      <div class="pe-why"><span class="tag${x.edited?' good':''}">${x.edited?'트레이너 계획':'제안'}</span> <span class="small">${esc(whyShort(s,x))}</span> <button class="linkbtn" data-act="basis" data-sid="${s.id}" data-uid="${x.uid}">근거 보기 ›</button></div>
      ${open?`<div class="prep-hist">${h.slice().reverse().map(o=>`<div>${mdw(o.s.date)} ${esc(splitName(o.s))} · <b>${esc(fsets(o.x.sets,x.exId,'a'))}</b>${o.x.setting?` <span class="tiny muted">세팅 ${esc(o.x.setting)}</span>`:''}${o.x.raw?`<div class="dimline">수첩: ${esc(o.x.raw)}</div>`:''}</div>`).join('')}${memo&&memo.memo?`<div class="tiny muted">종목 메모 ${memo.date?md(memo.date):''}: ${esc(memo.memo)}</div>`:''}</div>`:''}
      </div>`)}).join('');
  const pm=planMinutes(s); const pk=planParts(s); const po=UI.open['pm-'+s.id]&&pk.n; const noWt=pk.n&&liveEx(s).every(x=>x.sets.every(noW)); /* 피드백 54번: 종목이 없으면 시간을 안 보이고, 무게가 하나도 없으면 '기본 세트 수 기준'이라고 밝힌다 */
  return topBar(esc(m.code)+' 수업 준비',`${mdw(s.date)} ${esc(s.time||'')} · ${esc(splitName(s))}${ro?' · 수업이 시작돼 고칠 수 없어요':''}`,ro?'':btn('+ 종목','modal',{type:'addEx',sid:s.id},'small'))+
   `<div class="scroll" data-sk="main">${briefLine(s,m)}
    <div class="card" style="padding:4px 12px"><div class="prep-row prep-head"><span></span><span>종목</span><span>지난 수업 기록</span><span>→ 오늘은</span><span>→ 오늘 할 세트 (무게 × 횟수)</span><span></span></div>${ro?rows:`<div class="dd-list pe-list" data-sid="${s.id}">${rows}</div>`}</div>
    ${ro?`<div style="margin-top:8px">${legendHTML()}</div>`:''}</div>`+
   (po?`<div class="pmx"><b>예상 시간 풀이</b> 시작 준비 ${pk.start}분 + 세트 ${pk.sets}개 하는 시간 ${pk.setT}분 + 휴식 시간 ${pk.rest}분 + 종목 옮기기 ${pk.sw}분 + 마무리 ${pk.wrap}분</div>`:'')+
   actBar(pk.n?`<button class="pmbtn" data-act="toggle" data-t="pm-${s.id}" title="어떻게 나온 시간인지"><span class="small">예상 약 <b class="${pm>classMin()-SPARE_MIN?'a-cond':''}">${pm}분</b> / 수업 ${classMin()}분</span> <span class="tiny muted">${pk.n}종목 · ${pk.sets}세트${noWt?' (기본 세트 수 기준)':''} · 휴식 시간 포함 ${po?'▴':'▾'}</span></button>`:'<span></span>',ro?btn('수업 화면으로','openSession',{sid:s.id},'primary'):btn('수업 시작 ›','go',{to:'live',sid:s.id},'primary'));
};
V.briefing=V.prep; V.plan=V.prep;
