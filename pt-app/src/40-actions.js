/* ---------- 그리기 ---------- */
const routeKey=()=>UI.route.name+':'+(UI.route.sid||UI.route.mid||'');
UI.scrolls={};
function saveScroll(){const app=document.getElementById('app');if(!UI.rk)return;app.querySelectorAll('[data-sk]').forEach(el=>{UI.scrolls[UI.rk+'|'+el.dataset.sk]=el.scrollTop})}
const NO_NAV=['landing','auth','onboard'];
const NAV_TABS=['today','members','search','settings'];
function navCur(r){if(NAV_TABS.includes(r.name))return r.name;return ['member','memberEdit','templates','history','detail'].includes(r.name)?'members':'today'}
function render(o={}){
  const app=document.getElementById('app');
  if(!o.noSave) saveScroll();
  const ae=document.activeElement; const fk=ae&&app.contains(ae)?ae.dataset.k:null; let sel=null; try{if(fk&&ae.selectionStart!=null)sel=[ae.selectionStart,ae.selectionEnd]}catch(e){}
  const r=UI.route; let html;
  try{html=(V[r.name]||V.today)(r);if(chartLayout()&&DOC_TITLES[r.name])html=docify(html,r)}catch(err){console.error(err);html=topBar('화면을 그리지 못했어요',esc(err.message),'',{noBack:true})+`<div class="scroll">${btn('처음 화면으로','home',null,'primary')}</div>`}
  /* 맨 위 메뉴는 모든 화면에 (2026-11-30 이현아: 기록부 안에서 다 하고 나면 뒤로 가기밖에 없어 돌아가기 힘듦) */
  if(!NO_NAV.includes(r.name)&&!html.includes('class="tabbar')) html+=tabBar(navCur(r));
  if(typeof tutStrip==='function') html+=tutStrip(); // 따라 하기 진행 줄: 맨 아래 한 곳 (D142)
  if(UI.modal&&MOD[UI.modal.type]){let mh;try{mh=MOD[UI.modal.type](UI.modal)}catch(err){console.error(err);mh=`<h3>창을 열 수 없음</h3>${btn('닫기','closeModal')}`}const mc=UI.modal.type==='ntDrawer'?' drawer':'';html+=`<div class="overlay${mc}" data-act="overlay"><div class="modal${mc}" role="dialog" aria-modal="true">${mh}</div></div>`}
  if(UI.ask) html+=askHTML();
  if(UI.toast) html+=`<div class="toast${UI.toastAct?' snack':''}" role="status">${esc(UI.toast)}${UI.toastAct?` <button class="toast-b" data-act="${UI.toastAct.act}">${esc(UI.toastAct.label)}</button>`:''}</div>`;
  const prevOv=app.querySelector(':scope>.overlay'), hadToast=!!app.querySelector(':scope>.toast');
  /* 화면이 바뀌면 앞 화면도 같이 보여 준다 (D141, 2026-12-01 15:43 '화면이 넘어간지 몰랐어'): 앞 화면을 떼어 낸 판(.rt-ghost)에 담아
     왼쪽으로 밀어내고, 새 화면은 오른쪽에서 붙어 들어온다. 뒤로 가거나 왼쪽 탭으로 가면 반대로. 위 메뉴·창·안내는 그대로 */
  const prevRk=UI.rk, nk=routeKey(); let ghost=null;
  const moving=WEBAPP&&prevRk&&prevRk!==nk&&!NO_NAV.includes(prevRk.split(':')[0])&&!NO_NAV.includes(r.name)&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(moving){const old=[...app.children].filter(n=>!n.matches('.tabbar,.tt-strip,.overlay,.toast,.tt,.cm,.nt-toast,.rt-ghost,.askbar'));
    if(old.length){const sk=[];old.forEach(n=>{if(n.matches('[data-sk]'))sk.push(n);sk.push(...n.querySelectorAll('[data-sk]'))});const tops=sk.map(e=>e.scrollTop);
      ghost=document.createElement('div');ghost.className='rt-ghost';ghost.setAttribute('aria-hidden','true');old.forEach(n=>ghost.appendChild(n));ghost._sk=[sk,tops];
      /* 떼어 낸 앞 화면은 그림일 뿐: 눌림·스크롤 저장·입력 칸 찾기에 걸리지 않게 표시를 지운다 */
      ghost.querySelectorAll('[data-act],[data-sk],[data-k],[id]').forEach(e=>{e.removeAttribute('data-act');e.removeAttribute('data-sk');e.removeAttribute('data-k');e.removeAttribute('id')})}}
  app.innerHTML=html; UI.rk=nk;
  if(ghost){const back=UI.navBack||UI.segDir<0;ghost.classList.add(back?'back':'fwd');if(!app.querySelector(':scope>.tabbar'))ghost.classList.add('nonav');app.appendChild(ghost);ghost._sk[0].forEach((e,i)=>e.scrollTop=ghost._sk[1][i]);
    app.style.setProperty('--rt-d','0ms');app.classList.remove('rt-in','rt-back');void app.offsetWidth;app.classList.add(back?'rt-back':'rt-in');UI.rtBusy=true;UI.rtGhost=ghost;UI.rtStart=performance.now();clearTimeout(UI.rtT);
    UI.rtT=setTimeout(()=>{app.classList.remove('rt-in','rt-back');app.querySelectorAll(':scope>.rt-ghost').forEach(g=>g.remove());UI.rtBusy=false;UI.rtGhost=null;if(typeof guideAfter==='function')guideAfter()},380)}
  else if(UI.rtBusy&&UI.rtGhost){/* 미는 도중에 다시 그리면 그 자리부터 이어서 */const g=UI.rtGhost;app.appendChild(g);g._sk[0].forEach((e,i)=>e.scrollTop=g._sk[1][i]);app.style.setProperty('--rt-d',-Math.round(performance.now()-UI.rtStart)+'ms')}
  UI.segDir=0;
  {const sg=app.querySelector(':scope>nav .nav-seg');if(sg&&+sg.dataset.i>=0&&sg.style.getPropertyValue('--i')!==sg.dataset.i){void sg.offsetWidth;requestAnimationFrame(()=>sg.style.setProperty('--i',sg.dataset.i))}} // 세그먼트 흰 칸 미끄러짐
  sheetMotion(app,prevOv,hadToast);
  UI.navBack=false;
  app.querySelectorAll('[data-sk]').forEach(el=>{const v=UI.scrolls[UI.rk+'|'+el.dataset.sk];if(v!=null)el.scrollTop=v});
  // 세트 ⋯ 메뉴가 화면 아래로 잘리면 위로 펼친다 (D142)
  app.querySelectorAll('.setmenu').forEach(m=>{const sc=m.closest('.scroll,[data-sk]');if(sc&&m.getBoundingClientRect().bottom>sc.getBoundingClientRect().bottom-4)m.classList.add('up')});
  if(fk){const el=app.querySelector(`[data-k="${CSS.escape(fk)}"]`);if(el){el.focus({preventScroll:true});if(sel)try{el.setSelectionRange(sel[0],sel[1])}catch(e){}}}
  applyAccent();document.getElementById('device').classList.toggle('chart',chartLayout());document.getElementById('device').classList.toggle('apple',UI.look==='emr');document.getElementById('device').classList.toggle('dark',isDark());
  document.getElementById('b-look').textContent=UI.look==='chart'?'디자인: 기록부':'디자인: 애플';
  document.getElementById('b-orient').textContent=UI.orient==='land'?'세로로 보기':'가로로 보기';
  document.getElementById('b-fit').textContent=UI.fit?'실제 크기':'창에 맞추기';
  if(WEBAPP&&!!UI._lw!==(r.name==='landing')) fit();
  if(typeof lwAfter==='function') lwAfter(app);
  if(typeof guideAfter==='function') guideAfter();
}
/* 창(시트)과 알림의 나타남·사라짐: 새로 열릴 때만 움직이고(다시 그릴 때마다 깜빡이지 않게),
   누른 곳에서 커지며 나오고 닫힐 때 같은 곳으로 돌아간다 (apple-design §7). 모양은 CSS(.apple)가 정한다 */
function sheetMotion(app,prevOv,hadToast){
  const ov=app.querySelector(':scope>.overlay');
  if(ov&&!prevOv){ov.classList.add('enter');const m=ov.querySelector('.modal');
    if(m&&UI.pt){const r=m.getBoundingClientRect(),k=r.width/m.offsetWidth||1;m.style.transformOrigin=`${Math.round((UI.pt[0]-r.left)/k)}px ${Math.round((UI.pt[1]-r.top)/k)}px`}}
  if(!ov&&prevOv){prevOv.classList.remove('enter');prevOv.classList.add('leave');prevOv.querySelectorAll('[data-act]').forEach(e=>e.removeAttribute('data-act'));prevOv.removeAttribute('data-act');app.appendChild(prevOv);setTimeout(()=>prevOv.remove(),240)}
  const t=app.querySelector(':scope>.toast'); if(t&&!hadToast) t.classList.add('enter');
}
/* 다크 모드: 두 디자인 모두. '자동'은 기기 설정(라이트·다크)을 따른다 */
const darkMQ=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
function isDark(){return (UI.theme==='dark'||(UI.theme==='auto'&&!!darkMQ&&darkMQ.matches))}
let toastT=null;
/* 알림. act={label,act}을 주면 알림 안에 버튼(예: 되돌리기)이 붙고, ms 동안 떠 있다 */
function toast(msg,act,ms){UI.toast=msg;UI.toastAct=act||null;render();clearTimeout(toastT);toastT=setTimeout(()=>{UI.toast=null;UI.toastAct=null;document.querySelector('#app .toast')?.remove()},ms||2600)}
function go(name,params){
  saveScroll();
  if(params&&params.sid){const s=SES(params.sid); if(s){
    if(name==='start') name='live';
    if(name==='briefing'||name==='plan') name='prep';
    if((name==='live'||name==='start'||name==='summary'||name==='show'||name==='nextplan')&&s.status!=='planned'&&s.status!=='in_progress') name='detail';}}
  UI.stack.push(UI.route); if(UI.stack.length>60) UI.stack.shift();
  UI.route={name,...(params||{})}; UI.modal=null; UI.edit=null; UI.ask=null; UI.confirmReset=false; render({noSave:true});
}
function back(){saveScroll();UI.navBack=true;UI.route=UI.stack.pop()||{name:'today'};UI.modal=null;UI.edit=null;UI.confirmReset=false;render({noSave:true})}
function home(name){UI.stack=[];UI.route={name:name||'today'};UI.modal=null;UI.edit=null;render({noSave:true})}
function fv(key){if(UI.draft[key]!=null)return UI.draft[key];const el=document.querySelector(`#app [data-k="${CSS.escape(key)}"]`);return el?el.value:''}
function clearDraft(...keys){for(const k of keys) delete UI.draft[k]}
function gx(d){const s=SES(d.sid);const x=s&&s.exercises.find(e=>e.uid===d.uid);return {s,x,st:x&&d.i!=null?x.sets[+d.i]:null,m:s&&M(s.memberId)}}
function startTimer(x){if(!S.settings.restTimer)return;UI.timer={end:Date.now()+(x.rest||60)*1000,name:EX(x.exId).name}}
function openSessionRoute(s){return s.status==='in_progress'?'live':s.status==='planned'?'prep':'detail'}
/* 바꾸기·빼기 바로 뒤 이유 칩: 다른 버튼을 누르거나 화면을 옮길 때까지 떠 있다 (2026-11-05 이현아님). 안 누르면 미리 고른 이유(남은 시간이 모자라면 '시간')나 '이유 없음' */
let askT=null;
function showAsk(o){UI.ask=o;clearTimeout(askT);render()}
function askHTML(){const a=UI.ask;const {x}=gx(a);if(!x)return '';
  // D159: 세트 빼기도 종목 빼기와 같은 막대 (이름 · 뺐어요 · 이유 칩 · 안 누르면 · 되돌리기)
  const set=a.kind==='removeSet', ds=set&&x.dropSets&&x.dropSets[a.k]; if(set&&!ds) return '';
  const cur=set?ds.reason:x.reason, rs=set?SET_DEL_REASONS:REMOVE_REASONS;
  return `<div class="askbar" role="status"><span class="small"><b>${esc(EX(x.exId).name)}${set?' '+esc(a.label):''}</b> ${a.kind==='swap'?'바꿨어요':'뺐어요'}. 이유</span>${rs.map(r=>`<button class="chip${cur===r?' on':''}" data-act="askPick" data-v="${r}">${r}</button>`).join('')}<span class="tiny muted">안 누르면 '${esc(cur||'이유 없음')}'으로 남아요</span>${a.kind!=='swap'?btn('되돌리기','askUndo',null,'small ghost'):''}</div>`}
function resetAll(){if(WEBAPP)return webWipe();try{localStorage.removeItem(KEY)}catch(e){}S=buildSeed();save();clearTimeout(askT);Object.assign(UI,{ask:null,stack:[],route:{name:'today'},modal:null,draft:{},cur:{},open:{},search:'',timer:null,confirmReset:false,scrolls:{},edit:null,flags:{}})}
const ACT={
  back:()=>back(),
  home:()=>home(),
  tab:d=>home(d.v),
  histOpen:d=>{const k='hx-'+d.mid;const cur=UI.cur[k]===undefined?(completed(d.mid).slice(-1)[0]||{}).id:UI.cur[k];UI.cur[k]=cur===d.sid?null:d.sid;render()},
  copyEx:d=>{const src=SES(d.sid);const x=src.exercises.find(e=>e.uid===d.uid);const r=copyToNext(src,[x]);if(r)toast(`${EX(x.exId).name}을(를) ${md(r.date)} 수업에 복사했어요`)},
  copyAll:d=>{const src=SES(d.sid);const xs=src.exercises.filter(e=>e.status!=='removed'&&e.status!=='swapped');const r=copyToNext(src,xs);if(r)toast(`종목 ${xs.length}개를 ${md(r.date)} 수업에 복사했어요`)},
  calMove:d=>{const x=UI.cur.calYM?pd(UI.cur.calYM+'-01'):pd(todayIso());const n=new Date(x.getFullYear(),x.getMonth()+(+d.dir),1);UI.cur.calYM=iso(n).slice(0,7);render()},
  setDay:d=>{UI.cur.calYM=null;S.today=d.v;seedOthers(S.today);save();render()},
  shiftDay:d=>{UI.cur.calYM=null;S.today=addDays(todayIso(),+d.dir);seedOthers(S.today);save();render()},
  noop:()=>{},
  go:d=>{const p={};if(d.mid)p.mid=d.mid;if(d.sid)p.sid=d.sid;go(d.to,p)},
  openSession:d=>{const s=SES(d.sid);go(openSessionRoute(s),{sid:s.id})},
  /* '+ 회원' = 회원 넣기 창 (사용자 피드백 1차 F29). 예전에는 누르자마자 '새 회원'을 만들고 뒤로 가기 길에 기록부를 끼워 넣었다 */
  nmType:d=>{UI.draft['nm-type']=UI.draft['nm-type']===d.v?'':d.v;delete UI.draft['nm-split'];render()},
  nmSplit:d=>{UI.draft['nm-split']=d.v;render()},
  nmChk:d=>{UI.draft['nm-'+d.v]=!UI.draft['nm-'+d.v];render()},
  newMember:()=>{clearDraft('nm-name','nm-goal','nm-part','nm-caution','nm-type','nm-split',...FUNC_CHECKS.map(([k])=>'nm-'+k));UI.modal={type:'newMember'};UI.edit=null;render();document.querySelector('#app [data-k="nm-name"]')?.focus()},
  addMember:()=>{const name=fv('nm-name').trim();if(!name)return toast('이름을 적어 주세요');
    const m={id:uid('m'),code:name,goals:[],cautions:[],notes:[],body:[],movement:[],blocks:[],exMemos:{},templates:[],packages:[]}; // packages:[] 이 없으면 다시 열 때 예시 30회가 붙었다
    const g=fv('nm-goal').trim();if(g)m.goals.push({id:uid('g'),text:g,start:todayIso()});
    const ct=fv('nm-caution').trim();if(ct)m.cautions.push({id:uid('c'),part:fv('nm-part')||guessPart(ct),text:ct,since:todayIso(),status:'open'});
    /* D199 회원 유형 → 운동 시작 상태(D175)와 기본 루틴 틀 */
    const ty=UI.draft['nm-type'];if(ty){m.start={type:ty};if(TYPE_EXP[ty])m.start.exp=TYPE_EXP[ty];for(const [k] of FUNC_CHECKS)if(ty==='older'&&UI.draft['nm-'+k])m.start[k]=true;
      applySplitPlan(m,UI.draft['nm-split']||TYPE_SPLIT[ty])}
    S.members.push(m);clearDraft('nm-name','nm-goal','nm-part','nm-caution','nm-type','nm-split',...FUNC_CHECKS.map(([k])=>'nm-'+k));save();saveScroll();
    UI.modal=null;UI.stack=[{name:'members'}];UI.route={name:'member',mid:m.id};UI.flags.hiNext=m.id;
    toast(`${name} 회원을 넣었어요. 다음 PT를 잡아 볼까요?`,null,4000)},
  confirmReset:d=>{UI.confirmReset=d.v==='1';render()},
  reset:()=>{resetAll();toast('처음 상태로 되돌렸어요')},
  modal:d=>{const o={...d};delete o.act;UI.modal=o;UI.edit=null;delete UI.draft.exq;delete UI.cur.exPart;render()},
  exPart:d=>{UI.cur.exPart=d.v;render()},
  exqClear:()=>{delete UI.draft.exq;render();document.querySelector('#app [data-k="exq"]')?.focus()},
  closeModal:()=>{UI.modal=null;render()},
  overlay:(d,el,ev)=>{if(ev.target===el){UI.modal=null;render()}},
  toggle:d=>{UI.open[d.t]=!UI.open[d.t];render()},
  draftSet:d=>{UI.draft[d.key]=d.v;render()},
  // 회원
  /* 부위를 안 고르면 글에서 부위 낱말을 찾고, 없으면 '기타' (F46) */
  addCaution:d=>{const m=M(d.mid);const text=fv('cText-'+m.id).trim();if(!text)return toast('주의사항 내용을 적어 주세요');m.cautions.push({id:uid('c'),part:fv('cPart-'+m.id)||guessPart(text),text,since:todayIso(),status:'open'});clearDraft('cText-'+m.id,'cPart-'+m.id);save();render()},
  closeCaution:d=>{const c=M(d.mid).cautions.find(c=>c.id===d.id);c.status='closed';c.closed=todayIso();save();toast('다 나았다고 남겼어요. 아래 \'닫은 주의사항\'에서 다시 열 수 있어요.')},
  reopenCaution:d=>{const c=M(d.mid).cautions.find(c=>c.id===d.id);c.status='open';delete c.closed;save();render()},
  setCPart:d=>{const c=M(d.mid).cautions.find(c=>c.id===d.id);if(c)c.part=d.v;UI.modal=null;save();render()},
  /* 체크하면 줄이 그어진 채 남고, 다시 누르면 풀린다 (F31) */
  noteDone:d=>{const n=M(d.mid).notes.find(n=>n.id===d.id);n.done=!n.done;if(n.done)n.doneAt=todayIso();else delete n.doneAt;save();render()},
  addNote:d=>{const m=M(d.mid);const kind=d.kind||fv('nKind-'+m.id)||'general';const key=d.kind==='check'?'nCheck-'+m.id:'nText-'+m.id;const text=fv(key).trim();if(!text)return toast('내용을 적어 주세요');
    const s=UI.route.sid?SES(UI.route.sid):null;m.notes.push({id:uid('n'),kind,text,created:s?s.date:todayIso(),done:false});clearDraft(key);save();render()},
  delNote:d=>{const m=M(d.mid);m.notes=m.notes.filter(n=>n.id!==d.id);save();render()},
  addGoal:d=>{const m=M(d.mid);const text=fv('gText-'+m.id).trim();if(!text)return toast('목표를 적어 주세요');m.goals.push({id:uid('g'),text,start:fv('gStart-'+m.id)||todayIso()});clearDraft('gText-'+m.id,'gStart-'+m.id);save();render()},
  endGoal:d=>{const g=M(d.mid).goals.find(g=>g.id===d.id);g.end=todayIso();save();render()},
  addBody:d=>{const m=M(d.mid);const n=k=>{const v=fv(k+'-'+m.id).trim();return v===''?null:numOr(v)};const b={date:fv('bDate-'+m.id)||todayIso(),height:n('bH'),weight:n('bW'),muscle:n('bM')};
    if(b.height==null&&b.weight==null&&b.muscle==null)return toast('숫자를 하나 이상 넣어 주세요');m.body.push(b);m.body.sort((a,c)=>a.date<c.date?-1:1);clearDraft('bDate-'+m.id,'bH-'+m.id,'bW-'+m.id,'bM-'+m.id);save();render()},
  move:d=>{const m=M(d.mid);m.move=m.move||{};m.move[d.item]=m.move[d.item]===+d.v?null:+d.v;m.move.date=todayIso();save();render()},
  saveBlock:()=>{const m=M(UI.modal.mid);const b=curBlock(m);const dir=UI.modal.dir||b?.dir;if(!dir)return;m.blocks.push({dir,focus:fv('bl-f').trim(),start:fv('bl-s')||todayIso()});clearDraft('bl-f','bl-s');UI.modal=null;save();toast('훈련 방향을 정했어요. 지난 방향도 날짜와 함께 남아요.')},
  pickDir:d=>{UI.modal.dir=d.v;clearDraft('bl-f');render()},
  // 루틴 틀
  pickTpl:d=>{UI.cur['tpl-'+d.mid]=d.tid;render()},
  tplNew:d=>{const m=M(d.mid);let k=m.templates.length+1;while(m.templates.some(t=>t.name==='루틴 '+k))k++;const t={id:uid('t'),name:'루틴 '+k,items:[],versions:[{date:todayIso(),note:'만듦'}]};m.templates.push(t);UI.cur['tpl-'+m.id]=t.id;save();render();const el=document.querySelector(`#app [data-k="tplName-${m.id}-${t.id}"]`);if(el){el.focus();try{el.select()}catch(e){}}},
  tplOrder:d=>{const m=M(d.mid);const i=m.templates.findIndex(t=>t.id===d.tid),j=i+(+d.dir);if(i<0||j<0||j>=m.templates.length)return;[m.templates[i],m.templates[j]]=[m.templates[j],m.templates[i]];save();render()},
  tplMove:d=>{const t=tplOf(M(d.mid),d.tid);const i=+d.i,j=i+(+d.dir);if(j<0||j>=t.items.length)return;[t.items[i],t.items[j]]=[t.items[j],t.items[i]];tplTouched(t,'순서 바꿈');save();render()},
  tplDel:d=>{const t=tplOf(M(d.mid),d.tid);const [it]=t.items.splice(+d.i,1);tplTouched(t,EX(it.exId).name+' 뺌');save();render()},
  tplPickDo:()=>{const o=UI.modal;const m=M(o.mid),t=tplOf(m,o.tid);if(!o.to||!t)return;
    if(o.i!=null&&o.i!==''){const it=t.items[+o.i];tplTouched(t,`${EX(it.exId).name} → ${EX(o.to).name}`);it.exId=o.to}
    else{t.items.push({exId:o.to,role:fv('tplAddRole-'+t.id)||'보조',structure:'스트레이트'});tplTouched(t,EX(o.to).name+' 넣음')}
    UI.modal=null;save();render()},
  /* 루틴 지우기 (F35): 지난 수업이 이름을 잃지 않게 수업 쪽에 이름을 옮겨 적고 지운다. 5초 동안 되돌릴 수 있다 */
  tplRemove:d=>{const m=M(d.mid);const i=m.templates.findIndex(t=>t.id===d.tid);if(i<0)return;const t=m.templates[i];
    const touched=[];for(const s of msessions(m.id))if(s.templateId===t.id&&!s.splitName){s.splitName=t.name;touched.push(s.id)}
    m.templates.splice(i,1);UI.cur['tpl-'+m.id]=m.templates[0]?.id;UI.modal=null;UI.undoTpl={mid:m.id,t,i,touched};save();
    toast(`${t.name} 루틴을 지웠어요`,{label:'되돌리기',act:'undoTpl'},5000)},
  undoTpl:()=>{const u=UI.undoTpl;if(!u)return;const m=M(u.mid);m.templates.splice(Math.min(u.i,m.templates.length),0,u.t);for(const s of S.sessions)if(u.touched.includes(s.id))delete s.splitName;
    UI.cur['tpl-'+m.id]=u.t.id;UI.undoTpl=null;clearTimeout(toastT);UI.toast=null;UI.toastAct=null;save();render()},
  // 일정
  markSession:d=>{const s=SES(d.sid);const prev=s.status;s.status=d.v;UI.modal=null;
    if(d.v==='planned'&&s.example){S.sessions=S.sessions.filter(x=>x!==s);S.changes=(S.changes||[]).filter(c=>c.sid!==s.id);save();return toast('예시 칸을 지웠어요.')}
    if(d.v==='planned'){delete s.deduct;S.changes=(S.changes||[]).filter(c=>!(c.sid===s.id&&(c.kind==='cancelled'||c.kind==='no_show')));save();return toast('되돌렸어요. 다시 예정 수업이에요.')}
    s.deduct=UI.draft['cxd-'+s.id]==='1';logChange({kind:d.v,sid:s.id,mid:s.memberId,date:s.date,reason:fv('cx-'+s.id)||'',deduct:s.deduct});clearDraft('cx-'+s.id,'cxd-'+s.id);save();toast(`${statusLabel[d.v]}으로 남겼어요. 다음 목표와 확인할 것은 다음 수업으로 넘어가요.`)},
  setDeduct:d=>{const s=SES(d.sid);s.deduct=d.v==='1';save();toast(s.deduct?'차감으로 바꿨어요. 회차에 1회 들어가요.':'차감 안 함으로 바꿨어요.')},
  addPkg:d=>{const m=M(d.mid);const n=parseInt(fv('pk-'+m.id)||UI.draft['pkn-'+m.id]||'',10);if(!(n>0))return toast('늘릴 횟수를 골라 주세요');
    m.packages=m.packages||[];m.packages.push({id:uid('k'),n,date:todayIso()});clearDraft('pk-'+m.id,'pkn-'+m.id);UI.modal=null;save();toast(`${n}회 연장했어요. 회차 ${usedCount(m)} / ${pkgTotal(m)}`)},
  pkPick:d=>{UI.draft['pkn-'+d.mid]=d.v;delete UI.draft['pk-'+d.mid];render()},
  delPkg:d=>{const m=M(d.mid);m.packages=(m.packages||[]).filter(p=>p.id!==d.id);save();render()},
  setExampleCx:d=>{S.settings.exampleCx=d.v==='1';if(S.settings.exampleCx)addExampleCx();else removeExampleCx();save();render()},
  musRange:d=>{UI.cur['mus-'+d.mid]=d.v;render()},
  recentTab:d=>{UI.cur.recentTab=d.v;render()},
  saveSchedule:()=>{const o=UI.modal;const m=M(o.mid);const date=fv('sc-d');if(!date)return toast('날짜를 골라 주세요');
    if(o.sid){const s=SES(o.sid);if(s.date!==date||(s.time||'')!==fv('sc-t'))logChange({kind:'moved',sid:s.id,mid:s.memberId,date,from:s.date,fromTime:s.time||'',toTime:fv('sc-t')||'',reason:fv('mv-r')||''});s.date=date;s.time=fv('sc-t');UI.modal=null;clearDraft('sc-d','sc-t');save();toast('날짜만 옮겼어요. 계획은 그대로예요.')}
    else{/* 루틴이 없어도 잡는다. 종목은 수업 준비나 수업 중에 넣는다 (D134) */let tid=m.templates.length?fv('sc-s'):'';const bk=!m.templates.length&&UI.draft['sc-base'];if(bk){const t=baseTemplate(m,bk,'다음 PT 잡기에서 기본 루틴으로 넣음');if(t)tid=t.id}const time=fv('sc-t');const s=createPlanned(m,date,time,tid);UI.modal=null;if(UI.flags.hiNext===m.id)delete UI.flags.hiNext;clearDraft('sc-d','sc-t','sc-s','sc-base');save();
      toast(`${mdw(date)}${time?' '+time:''} ${tplOf(m,tid)?.name?tplOf(m,tid).name+' ':''}수업을 잡았어요. 일정 화면과 캘린더에도 생겼어요.`,null,3600)}},
  // 예정 루틴
  basis:d=>{UI.modal={type:'basis',sid:d.sid,uid:d.uid};UI.flags.basisSeen=true;UI.flags.basisLast=d.uid;UI.edit=null;render()},
  rebasis:d=>{const {s,x}=gx(d);refill(s,x,d.v);if(s.cond)applyCondition(s);save();render()},
  refillAll:d=>{const s=SES(d.sid);let n=0;for(const x of liveEx(s)){if(x.edited)continue;refill(s,x,x.force);n++}save();toast(`직접 고치지 않은 ${n}종목을 다시 채웠어요`)},
  edit:d=>{const {s,x}=gx(d);if(!s||!x)return;if(UI.edit&&UI.edit.uid===d.uid&&+UI.edit.i===+d.i){UI.edit=null}else{UI.edit={sid:d.sid,uid:d.uid,i:+d.i,f:d.f||'r'};if(isLive(s))UI.cur[s.id]=x.uid}render();if(UI.edit&&!isLive(s)){const el=document.querySelector(`#app .chipedit input[data-f="${d.f||'w'}"]`);if(el){el.focus();try{el.select()}catch(e){}}}},
  closeEdit:()=>{UI.edit=null;render()},
  estep:d=>{const {s,x,st}=gx(d);const live=isLive(s);const isW=d.f==='w';const inc=isW?(+EX(x.exId).inc||2.5):1;
    let base=firstNum(isW?(live?st.aw??st.pw:st.pw):(live?st.ar??st.pr:st.pr));if(base==null)base=0;setField(s,x,+d.i,d.f,Math.max(0,Math.round((base+(+d.dir)*inc)*100)/100));if(live&&st.done)startTimer(x);save();render()},
  below:d=>{const {s,x}=gx(d);const n=applyBelow(s,x,+d.i);UI.edit=null;save();toast(n?`아래 ${n}세트도 같은 숫자로 바꿨어요`:'바꿀 아래 세트가 없어요')},
  pickRole:d=>{const {s,x}=gx(d);x.role=d.v;if(x.edited){const R=S.settings.roles[d.v];x.rest=R.rest;x.prir=R.rir}else refill(s,x,x.force);UI.modal=null;save();render()},
  setKindPick:d=>{const {x,st,s}=gx(d);st.kind=d.v;if(s.status==='planned')x.edited=true;UI.modal=null;save();render()},
  delSet:d=>{const {s,x}=gx(d);x.sets.splice(+d.i,1);if(s.status==='planned')x.edited=true;updateExStatus(x);UI.modal=null;UI.edit=null;save();render()},
  addSet:d=>{const {s,x}=gx(d);newSet(s,x);if(isLive(s))UI.cur[s.id]=x.uid;save();render()},
  moveEx:d=>{const {s,x}=gx(d);UI.modal=null;const i=s.exercises.indexOf(x);let j=i+(+d.dir);while(j>=0&&j<s.exercises.length&&['removed','swapped'].includes(s.exercises[j].status))j+=(+d.dir);if(j<0||j>=s.exercises.length)return render();s.exercises.splice(i,1);s.exercises.splice(j,0,x);refillOrder(s);save();render()},
  restoreEx:d=>{const {s,x}=gx(d);x.status='planned';x.reason='';updateExStatus(x);save();render()},
  doRemove:d=>{const {s,x}=gx(UI.modal);removeExercise(s,x,d.v);if(UI.cur[s.id]===x.uid)delete UI.cur[s.id];UI.modal=null;save();toast(`${EX(x.exId).name} 뺐어요 (${d.v})`)},
  pickSwap:d=>{UI.modal.to=d.v;render()},
  pickScope:d=>{UI.modal.scope=d.v;render()},
  doSwap:d=>{const o=UI.modal;const {s,x}=gx(o);const to=o.to;if(!to)return;const y=swapExercise(s,x,to,(d&&d.v)||o.scope||'today');
    UI.cur[s.id]=y.uid;UI.modal=null;save();showAsk({sid:s.id,uid:x.uid,kind:'swap'})},
  removeNow:d=>{UI.exDrop=null;const {s,x}=gx(d);const pre=canDrop(s,x)?'시간':'';removeExercise(s,x,pre);if(UI.cur[s.id]===x.uid)delete UI.cur[s.id];UI.modal=null;save();showAsk({sid:s.id,uid:x.uid,kind:'remove'})},
  askPick:d=>{const a=UI.ask;if(!a)return;const {x}=gx(a);if(!x)return;const o=a.kind==='removeSet'?x.dropSets&&x.dropSets[a.k]:x;if(!o)return;o.reason=o.reason===d.v?'':d.v;save();showAsk(a)},
  askUndo:()=>{const a=UI.ask;if(!a)return;const {x}=gx(a);if(!x)return;
    if(a.kind==='removeSet'){const ds=x.dropSets&&x.dropSets[a.k];if(!ds)return;x.dropSets.splice(a.k,1);const {reason,at,...st}=ds;x.sets.splice(Math.min(at,x.sets.length),0,st)}
    else{x.status='planned';x.reason=''}
    updateExStatus(x);UI.ask=null;clearTimeout(askT);save();render()},
  /* 세트 빼기 (D159): 종목 빼기(removeNow)와 같다. 줄을 밀어 나온 − 를 누르면 바로 빠지고, 아래 막대에서 이유·되돌리기. 뺀 세트는 dropSets에 남는다 */
  removeSetNow:d=>{const {s,x}=gx(d);if(!x)return;const i=+d.i;if(!x.sets[i])return;const label=setLabel(x,i);const st=x.sets.splice(i,1)[0];
    x.dropSets=(x.dropSets||[]).concat([{...st,reason:'',at:i}]);if(s.status==='planned')x.edited=true;updateExStatus(x);UI.ddOpen=null;UI.edit=null;UI.modal=null;save();
    showAsk({sid:s.id,uid:x.uid,kind:'removeSet',k:x.dropSets.length-1,label})},
  adj:d=>{UI.modal={type:'adj',sid:d.sid,uid:d.uid,i:d.i};UI.edit=null;UI.flags.adjLast=d.uid+':'+d.i;render()},
  undoAdj:d=>{const {x,st}=gx(d);undoAdj(x,st);UI.modal=null;save();render()},
  plusFive:d=>{const s=SES(d.sid);s.clock=(s.clock??START_MIN)+5;s.extraRest=(s.extraRest||0)+5;save();render()},
  todayMemo:d=>{const s=SES(d.sid),m=M(s.memberId);const k='tm-'+s.id;const text=fv(k).trim();if(!text)return toast('메모를 적어 주세요');m.notes.push({id:uid('n'),kind:'check',text,created:todayIso(),due:s.id,done:false});clearDraft(k);UI.modal=null;save();toast('오늘 메모를 남겼어요')},
  pickShow:d=>{UI.cur['show-'+d.sid]=d.v;render()},
  raiseNext:d=>{const s=SES(d.sid);const x=s.exercises.find(e=>e.exId===d.ex&&e.status==='done');const top=x&&topDone(x);if(!top)return;const inc=+EX(d.ex).inc||2.5;ensureNext(s).targets[d.ex]={w:Math.round((top.w+inc)*100)/100,r:top.r,text:'',raised:true};save();render()},
  keepNext:d=>{delete ensureNext(SES(d.sid)).targets[d.ex];save();render()},
  doAddEx:()=>{const o=UI.modal;const s=SES(o.sid);const m=M(s.memberId);if(!o.to)return;const y=planExercise(m,{exId:o.to,role:fv('addRole')||'보조',structure:'스트레이트'},s.date,s.templateId,prevCtx(s.exercises));
    y.origin='added';s.exercises.push(y);UI.cur[s.id]=y.uid;clearDraft('addRole');UI.modal=null;UI.exDrop=null;save();render()},
  // 수업 시작
  cond:d=>{const s=SES(d.sid);s.cond[d.item]=d.v;applyCondition(s);save();render()},
  /* D175 첫 운동 중량: 시험 세트, 시작 상태, 지난 수업 뒤 불편·위험 신호 */
  addTests:d=>{const s=SES(d.sid);addTestSets(s);save();render()},
  mStartType:d=>{const m=M(d.mid);m.start=m.start||{};const v=m.start.type===d.v?null:d.v;m.start.type=v;if(v&&TYPE_EXP[v])m.start.exp=TYPE_EXP[v];m.start.date=todayIso();
    for(const s of S.sessions)if(s.memberId===m.id&&s.status==='planned')refillOrder(s); // 기록 없는 종목의 세트·횟수를 새 유형으로 다시 채움(직접 고친 종목은 그대로)
    save();render()},
  mStartExp:d=>{const m=M(d.mid);m.start=m.start||{};m.start.exp=m.start.exp===d.v?null:d.v;m.start.date=todayIso();save();render()},
  mStartChk:d=>{const m=M(d.mid);m.start=m.start||{};m.start[d.item]=!m.start[d.item];m.start.date=todayIso();save();render()},
  condAfter:d=>{const s=SES(d.sid);s.cond.after=s.cond.after===d.v?null:d.v;save();render()},
  redFlag:d=>{const s=SES(d.sid);const f=s.cond.flags=s.cond.flags||[];const k=f.indexOf(d.v);if(k<0)f.push(d.v);else f.splice(k,1);save();render()},
  ccheck:d=>{const s=SES(d.sid);s.cautionChecks[d.id]=d.v;save();render()},
  checkSame:d=>{const s=SES(d.sid),m=M(s.memberId);const p=prevDone(m,s.date)[0]?.cautionChecks||{};for(const c of openCautions(m))s.cautionChecks[c.id]=p[c.id]||'same';save();render()},
  painToCaution:d=>{const s=SES(d.sid),m=M(s.memberId);m.cautions.push({id:uid('c'),part:guessPart(s.cond.painWhere),text:s.cond.painWhere||'수업 전 통증',since:s.date,status:'open'});save();toast('주의사항에 넣었어요')},
  startSession:d=>{const s=SES(d.sid);if(!s.cond)s.cond={sleep:'normal',fatigue:'normal',soreness:'normal',pain:'none',painWhere:''};applyCondition(s);s.clock=START_MIN;s.extraRest=0;s.status='in_progress';s.startedAt=new Date().toISOString();s.cond.checkedAt=s.startedAt;UI.edit=null;save();saveScroll();UI.stack=[{name:'today'}];UI.route={name:'live',sid:s.id};render({noSave:true})},
  // 수업 진행
  /* D161: 시간 배너 X. 위로 올라가며 접히고 사라진 뒤, 이 수업 동안은 닫힌 채로 */
  tbClose:(d,el)=>{const b=el&&el.closest('.timebar');const done=()=>{UI.open['tbOff-'+d.sid]=1;render({noSave:true})};
    if(!b||matchMedia('(prefers-reduced-motion: reduce)').matches)return done();
    b.style.height=b.offsetHeight+'px';b.offsetHeight;b.classList.add('closing');setTimeout(done,320)},
  exDrop:d=>{UI.exDrop=UI.exDrop===d.sid?null:d.sid;UI.ddOpen=null;UI.edit=null;render()},
  setBasis:d=>{const {st}=gx(d);if(st&&adjCls(st))return ACT.adj(d);ACT.basis(d)},
  pickEx:d=>{saveScroll();UI.exDrop=null;UI.cur[d.sid]=d.uid;UI.edit=null;UI.modal=null;UI.scrolls[UI.rk+'|main']=0;render({noSave:true})},
  backToEx:d=>{UI.cur[d.sid]=d.uid;go('live',{sid:d.sid})},
  same:d=>{const {s,x,st}=gx(d);if(st.pr!=null&&!isNum(st.pr)){UI.edit={sid:d.sid,uid:d.uid,i:+d.i,f:'r'};render();return}confirmSet(x,st,s);UI.edit=null;startTimer(x);save();render()},
  undoSet:d=>{const {x,st}=gx(d);Object.assign(st,{aw:null,ar:null,done:false,src:null,rir:null,doneMin:null,restMin:null});updateExStatus(x);revertLive(x,+d.i);save();render()},
  pain:d=>{const {s,x,st}=gx(d);st.pain=!st.pain;if(st.kind==='test'&&st.done)replanAfter(s,x,+d.i);save();render()},
  rir:d=>{const {s,x,st}=gx(d);st.rir=st.rir===+d.v?null:+d.v;if(st.kind==='test'&&st.done)replanAfter(s,x,+d.i);save();render()},
  obs:d=>{const s=SES(d.sid);s.observations=s.observations||[];const o=s.observations.find(v=>v.kind===d.item);if(o&&o.dir===d.v)s.observations=s.observations.filter(v=>v!==o);else if(o)o.dir=d.v;else s.observations.push({kind:d.item,dir:d.v});save();render()},
  timerOff:()=>{UI.timer=null;render()},
  swStart:()=>{SW.on=true;SW.t0=Date.now();render()},
  swStop:()=>{SW.acc+=Date.now()-SW.t0;SW.on=false;render()},
  swLap:()=>{const t=swNow();SW.laps.push(t-SW.lapAcc);SW.lapAcc=t;render()},
  swReset:()=>{Object.assign(SW,{on:false,acc:0,lapAcc:0,laps:[]});render()},
  // 요약
  promote:d=>{const s=SES(d.sid),m=M(s.memberId);m.cautions.push({id:uid('c'),part:guessPart(d.text),text:d.text,since:s.date,status:'open',from:s.id});s.promoted=(s.promoted||[]).concat(d.text);save();render()},
  tplAnswer:d=>{answerTemplate(SES(d.sid),d.v);save();render()},
  npOn:d=>{ensureNext(SES(d.sid)).np.on=d.v==='1';save();render()},
  finish:d=>{const s=SES(d.sid);const made=finishSession(s);UI.timer=null;UI.edit=null;save();home('today');toast(made?`수업을 저장했어요. ${mdw(made.date)} ${splitName(made)} 수업 준비를 미리 채웠어요.`:'수업을 저장했어요.')},
  // 추이, 기록, 찾기
  pickRt:d=>{UI.cur['rt-'+d.mid]=d.v;render()},
  devCause:d=>{const s=SES(d.sid);s.devCause=s.devCause||{};s.devCause[d.k]=s.devCause[d.k]===d.v?null:d.v;save();render()},
  pickRtRole:d=>{UI.cur['rtr-'+d.mid]=d.v;render()},
  pickRtPer:d=>{UI.cur['rtp-'+d.mid]=d.v;render()},
  pickHist:d=>{UI.cur['hist-'+d.mid]=d.v;render()},
  searchWord:d=>{const el=document.querySelector('#app [data-k="search"]');if(el)el.value=d.v;delete UI.draft.search;ACT.doSearch()},
  searchBack:()=>{const sc=document.querySelector('#app .scroll[data-sk="main"]');if(sc)sc.scrollTop=0;const el=document.querySelector('#app [data-k="search"]');if(el){el.focus();el.select()}},
  doSearch:()=>{const q=fv('search').trim();UI.search=q;if(!q){UI.sr=null;render();return}
    const cond=searchParse(q,UI.route.mid);UI.sr={q,cond,busy:false};
    // 두 낱말 이상인 문장이고 AI를 쓸 수 있으면(웹앱 클라우드 계정) AI가 찾기 조건을 다시 만든다. 안 되면 기기 안 규칙 그대로
    if(typeof searchAI==='function'&&q.split(/\s+/).length>=2&&searchAIReady()){UI.sr.busy=true;render();
      searchAI(q,UI.route.mid).then(c=>{const r=UI.sr;if(!r||r.q!==q)return;if(c)r.cond=c;else r.aiFail=true;r.busy=false;if(UI.route.name==='search')render()});return}
    render()},
  // 설정
  setTimer:d=>{S.settings.restTimer=d.v==='1';if(!S.settings.restTimer)UI.timer=null;save();render()},
  setBasis:d=>{S.settings.basis=d.v;save();render()},
  setClassMin:d=>{S.settings.classMin=+d.v;save();render()},
  exSide:(d,el)=>{S.exercises[d.id].side=el.checked;save()},
  newEx:()=>{const name=fv('newExName').trim();if(!name)return toast('종목 이름을 적어 주세요');const id=uid('ex');S.exercises[id]={name,part:fv('newExPart')||'기타',unit:fv('newExUnit'),inc:numOr(fv('newExInc'))||2.5};clearDraft('newExName','newExInc');save();toast(name+' 종목을 만들었어요')},
};

/* ---------- 입력 칸 (바뀌면 저장, 화면은 필요할 때만 다시 그림) ---------- */
const ON={
  ev:(v,d)=>{const {s,x,st}=gx(d);if(!st)return;const was=st.done;setField(s,x,+d.i,d.f,numOr(v.trim()));if(isLive(s)&&st.done&&!was)startTimer(x);save();renderSoon()},
  nt:(v,d)=>{const nx=ensureNext(SES(d.sid));const t=nx.targets[d.ex]=nx.targets[d.ex]||{};t[d.f]=d.f==='text'?v:numOr(v.trim());save()},
  np:(v,d)=>{ensureNext(SES(d.sid)).np[d.f]=v;save()},
  sGoal:(v,d)=>{SES(d.sid).goal=v;save()},
  painWhere:(v,d)=>{SES(d.sid).cond.painWhere=v;save()},
  mStartWhy:(v,d)=>{const m=M(d.mid);m.start=m.start||{};m.start.why=v;save()},
  exSetting:(v,d)=>{gx(d).x.setting=v;save()},
  exNote:(v,d)=>{gx(d).x.note=v;save()},
  sMemo:(v,d)=>{SES(d.sid).memo=v;save()},
  mCode:(v,d)=>{M(d.mid).code=v.trim()||'이름 없음';save();renderSoon()},
  mForce:(v,d)=>{const m=M(d.mid);m.move=m.move||{};m.move.force=v;save()},
  exAlias:(v,d)=>{const e=S.exercises[d.id];if(!e)return;const a=v.split(/[,，]/).map(x=>x.trim()).filter(Boolean);if(a.length)e.alias=[...new Set(a)];else delete e.alias;save()},
  splitName:(v,d)=>{const m=M(d.mid);const t=v.trim();if(t)m.split={name:t};else delete m.split;save();renderSoon()},
  tplName:(v,d)=>{const t=tplOf(M(d.mid),d.tid);t.name=v.trim()||'루틴';save();renderSoon()},
  tplEx:(v,d)=>{const t=tplOf(M(d.mid),d.tid);const it=t.items[+d.i];tplTouched(t,`${EX(it.exId).name} → ${EX(v).name}`);it.exId=v;save();render()},
  tplRole:(v,d)=>{const t=tplOf(M(d.mid),d.tid);t.items[+d.i].role=v;tplTouched(t,'역할 바꿈');save();render()},
  tplStruct:(v,d)=>{const t=tplOf(M(d.mid),d.tid);t.items[+d.i].structure=v;tplTouched(t,'세트 구성 바꿈');save();render()},
  roleVal:(v,d)=>{const n=numOr(v);if(isNum(n)){S.settings.roles[d.role][d.f]=n;save()}},
  exName:(v,d)=>{if(v.trim()){S.exercises[d.id].name=v.trim();save()}},
  exPart:(v,d)=>{S.exercises[d.id].part=v;save()},
  exPart2:(v,d)=>{const e=S.exercises[d.id];if(!e)return;if(v&&v!==e.part)e.part2=v;else e.part2='';save()},
  exEn:(v,d)=>{const e=S.exercises[d.id];if(!e)return;e.en=v.trim();save()},
  exUnit:(v,d)=>{S.exercises[d.id].unit=v;save()},
  exInc:(v,d)=>{const n=numOr(v);if(isNum(n)&&n>0){S.exercises[d.id].inc=n;save()}},
  search:v=>{UI.search=v;render()},
};

/* ---------- 화면 크기: 아이패드 9세대 1080×810pt ---------- */
function fit(){
  if(document.body.classList.contains('full')){const o=innerWidth>=innerHeight?'land':'port';if(o!==UI.orient){UI.orient=o;render()}UI.fit=true}
  const st=document.getElementById('stage'),fr=document.getElementById('frame'),dev=document.getElementById('device');
  dev.classList.toggle('port',UI.orient==='port'); st.classList.toggle('actual',!UI.fit);
  let W=(UI.orient==='land'?1080:810)+2,H=(UI.orient==='land'?810:1080)+2;
  /* 소개 페이지는 아이패드 틀이 아니라 창 전체 폭으로 (D148): Woday처럼 1200·810 분기점이 창 크기를 따른다 */
  const lw=WEBAPP&&UI.route&&UI.route.name==='landing'; UI._lw=lw; document.body.classList.toggle('lwon',lw);
  if(lw){W=st.clientWidth;H=st.clientHeight;dev.style.width=W+'px';dev.style.height=H+'px'}else{dev.style.width='';dev.style.height=''}
  const sc=lw?1:UI.fit?Math.min(st.clientWidth/W,st.clientHeight/H):1;
  fr.style.transform=`scale(${sc})`; fr.style.left=Math.max(0,(st.clientWidth-W*sc)/2)+'px'; fr.style.width=W+'px'; fr.style.height=H+'px';
}
function saveView(){try{localStorage.setItem(KEY+'-view',JSON.stringify({look:UI.look,theme:UI.theme,accent:UI.accent,orient:UI.orient,fit:UI.fit,guide:{open:G.open,scene:G.scene,step:G.step}}))}catch(e){}}
/* 입력 칸이 바뀐 직후 버튼을 누르면 그 버튼이 다시 그려지며 사라지지 않게, 그리기를 잠깐 미룬다 */
let soonT=null;
function renderSoon(){clearTimeout(soonT);soonT=setTimeout(()=>{soonT=null;render()},300)}
function cancelSoon(){clearTimeout(soonT);soonT=null}
function flushRender(){if(soonT){cancelSoon();render()}}

/* 처음 화면: 들어가기·로그아웃. 탭을 새로 열면 처음 화면부터 (sessionStorage) */
const ENTER_KEY=KEY+'-entered';
function enterApp(){try{sessionStorage.setItem(ENTER_KEY,'1')}catch(e){}UI.stack=[];UI.route={name:'today'};UI.modal=null;UI.edit=null}
ACT.enter=()=>{enterApp();document.querySelectorAll('#app .ld-f input').forEach(i=>i.value='');render({noSave:true})};
ACT.setLook=d=>{UI.look=d.v;saveView();render()};
ACT.setTheme=d=>{UI.theme=d.v;saveView();render()};
ACT.setAccent=d=>{UI.accent=d.v;saveView();render()};
/* 키 색상: 고른 색으로 강조색 변수를 덮어쓴다. #device#device 로 디자인·다크 모드 규칙보다 앞선다 */
function applyAccent(){const a=ACCENTS.find(x=>x[0]===accentKey());let el=document.getElementById('accent-css');if(!el){el=document.createElement('style');el.id='accent-css';document.head.appendChild(el)}
  const [,,c,soft,deep,dk]=a;el.textContent=`#device#device{--accent:${c};--accent-soft:${soft};--hd:${soft};--phd:${soft};--soft:#f8f9fa;--ink-line:color-mix(in srgb,${c} 55%,#fff);--line2:color-mix(in srgb,${c} 30%,#fff);--navy:${deep};--bar:color-mix(in srgb,${c} 45%,#fff);--p1:${c};--p1s:${soft}}#device#device.dark{--accent:${dk};--accent-soft:color-mix(in srgb,${dk} 22%,#000);--hd:color-mix(in srgb,${dk} 14%,#000);--phd:color-mix(in srgb,${dk} 14%,#000);--soft:#1e2229;--ink-line:color-mix(in srgb,${dk} 45%,#000);--line2:color-mix(in srgb,${dk} 30%,#000);--navy:color-mix(in srgb,${dk} 40%,#fff);--bar:color-mix(in srgb,${dk} 55%,#000);--p1:${dk};--p1s:color-mix(in srgb,${dk} 20%,#000)}`}
ACT.setSec=d=>{UI.cur.setSec=d.v;UI.confirmReset=false;render()};
ACT.logout=()=>{try{sessionStorage.removeItem(ENTER_KEY)}catch(e){}UI.stack=[];UI.route={name:'landing'};UI.modal=null;UI.edit=null;render({noSave:true})};

/* ---------- 시작 ---------- */
function boot(){
  try{const v=JSON.parse(localStorage.getItem(KEY+'-view')||'null');if(v){UI.look=v.look==='emr'?'emr':'chart';UI.theme=['dark','auto'].includes(v.theme)?v.theme:'light';UI.accent=v.accent||'gray';UI.orient=v.orient==='port'?'port':'land';UI.fit=v.fit!==false;if(v.guide){G.open=v.guide.open!==false;G.scene=Math.min(+v.guide.scene||0,SCENES.length-1);G.step=+v.guide.step||0}}}catch(e){}
  S=load(); ensurePackages(); save();
  let entered=false;try{entered=sessionStorage.getItem(ENTER_KEY)==='1'}catch(e){}
  if(WEBAPP) webBoot(); else if(!entered) UI.route={name:'landing'};
  const app=document.getElementById('app');
  app.addEventListener('click',ev=>{const el=ev.target.closest('[data-act]');
    /* 밀어서 연 줄: 그 줄을 다시 누르면 닫힘. 따라 하기 안내 층(.tt)을 누른 것은 닫지 않는다 */
    {const row=ev.target.closest('.dd-row');if(row&&row.dataset.swiped)return;const op=app.querySelector('.dd-row.open-l,.dd-row.open-r');
     if(op&&!ev.target.closest('.dd-del,.tt')){op.classList.remove('open-l','open-r');UI.ddOpen=null;if(row)return}}
    let shut=false;if(UI.exDrop&&!ev.target.closest('.dd-wrap,.overlay,.tt,.tt-strip')){UI.exDrop=null;UI.ddOpen=null;shut=true}
    if(UI.edit&&!ev.target.closest('.setmenu,.setmore,.chipedit,.editor,.overlay,.tt')){const s0=SES(UI.edit.sid);if(s0&&isLive(s0)){UI.edit=null;shut=true}}
    if(shut&&(!el||el.disabled)){render();return}
    if(!el||el.disabled||!app.contains(el)){flushRender();return}cancelSoon();if(UI.ask&&!/^ask/.test(el.dataset.act))UI.ask=null;const f=ACT[el.dataset.act];if(f)f(el.dataset,el,ev)});
  app.addEventListener('change',ev=>{const el=ev.target.closest('[data-on]');if(!el)return;const f=ON[el.dataset.on];if(f)f(el.value,el.dataset,el)});
  let selNext=null;app.addEventListener('focusin',ev=>{const el=ev.target;if(el.matches&&el.matches('input.numin,input.ci')){try{el.select()}catch(e){}selNext=el}});
  app.addEventListener('mouseup',ev=>{if(selNext&&ev.target===selNext){ev.preventDefault()}selNext=null});
  app.addEventListener('keydown',ev=>{const el=ev.target;if(ev.key==='Enter'&&el.matches&&el.matches('input.numin,input.ci'))el.blur();if(ev.key==='Enter'&&el.dataset&&el.dataset.on==='search'&&!ev.isComposing){ev.preventDefault();UI.search=el.value;ACT.doSearch()}});
  /* 쓰는 중인 글은 UI.draft에 들고 있다가 다시 그릴 때 되살린다. data-live 칸은 쓰는 대로 결과가 바뀐다(한글 조합 중에는 기다림) */
  const liveIn=el=>{const k=el.dataset.d;
    if(k==='nm-name'){const b=document.getElementById('nm-go');if(b)b.disabled=!el.value.trim()}
    if(k==='sc-t'){const e=document.querySelector('#app .sc-end');if(e)e.textContent=endText(el.value)}
    if(k==='sc-s'||el.dataset.live!=null)renderSoon()};
  app.addEventListener('input',ev=>{const el=ev.target;if(!el.dataset||el.dataset.d==null)return;UI.draft[el.dataset.d]=el.value;if(!ev.isComposing)liveIn(el)});
  app.addEventListener('compositionend',ev=>{const el=ev.target;if(el.dataset&&el.dataset.d!=null){UI.draft[el.dataset.d]=el.value;liveIn(el)}});
  app.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&UI.modal){UI.modal=null;render()}});
  document.getElementById('b-orient').addEventListener('click',()=>{UI.orient=UI.orient==='land'?'port':'land';saveView();fit();render()});
  document.getElementById('b-fit').addEventListener('click',()=>{UI.fit=!UI.fit;saveView();fit();render()});
  document.getElementById('b-guide').addEventListener('click',()=>{G.open=!G.open;saveView();fit();render()});
  document.getElementById('guide').addEventListener('click',guideClick);
  const setFull=on=>{document.body.classList.toggle('full',on);try{history.replaceState(null,'',on?'#full':location.pathname+location.search)}catch(e){}fit();render()};
  document.getElementById('b-look').addEventListener('click',()=>{UI.look=UI.look==='chart'?'emr':'chart';saveView();render()});
  document.getElementById('b-full').addEventListener('click',()=>setFull(true));
  document.getElementById('b-unfull').addEventListener('click',()=>setFull(false));
  if(/full/.test(location.hash)) document.body.classList.add('full');
  window.addEventListener('resize',fit);
  try{new ResizeObserver(fit).observe(document.getElementById('stage'))}catch(e){}
  setInterval(()=>{const el=document.getElementById('timer-text');if(el&&UI.timer)el.innerHTML=timerText()},1000);
  /* 시간 배너의 흐른 시간은 1초마다 글자만 바꾼다(다시 그리지 않음) */
  setInterval(()=>{const el=document.querySelector('#app .tb-el[data-t0]');if(el&&el.dataset.t0)el.textContent=mmss(Date.now()-(+el.dataset.t0))},1000);
  // 누르는 순간 반응(:active)이 아이패드 사파리에서도 바로 보이게, 그리고 창이 누른 곳에서 나오게 누른 위치를 기억
  document.addEventListener('touchstart',()=>{},{passive:true});
  try{darkMQ&&darkMQ.addEventListener('change',()=>{if(UI.theme==='auto')render()})}catch(e){}
  document.addEventListener('pointerdown',e=>{UI.pt=[e.clientX,e.clientY]},true);
  app.addEventListener('pointerdown',e=>{if(typeof ddPointer==='function')ddPointer(e)});
  /* 되돌리기가 있는 알림(스낵바)은 다른 곳을 누르면 바로 사라진다 (D142) */
  document.addEventListener('pointerdown',e=>{if(UI.toast&&UI.toastAct&&!(e.target.closest&&e.target.closest('.toast'))){clearTimeout(toastT);UI.toast=null;UI.toastAct=null;document.querySelector('#app .toast')?.remove()}},true);
  // 모든 버튼 누름 반응 (D138, 2026-12-01 이현아님): 누르는 동안 살짝 작아지고 어두워지며(.is-press), 떼면 튕기듯 돌아온다(.is-rel).
  // 큰 칸(목록 줄·수업 칸)은 조금만. 화면 밖 막(.tt-blk)·창 배경·입력칸은 빼고. 예전 :active 축소는 이것으로 바꿈
  const PRESS_Q='button,a[href],[role="button"],[role="tab"],.btn,.chip,.setchip,[data-act]';
  let pressEl=null;
  const unpress=()=>{const el=pressEl;pressEl=null;if(!el)return;el.classList.remove('is-press');el.classList.add('is-rel');setTimeout(()=>el.classList.remove('is-rel','is-press-lg'),260)};
  document.addEventListener('pointerdown',e=>{if(e.button>0)return;const el=e.target.closest&&e.target.closest(PRESS_Q);unpress();
    if(!el||el.disabled||el.matches('input,select,textarea,label,form,.overlay,.tt-blk,.tt-dim,.tt,.cm')||!el.closest('#device'))return;
    pressEl=el;el.classList.toggle('is-press-lg',el.offsetWidth>280||el.offsetHeight>96);el.classList.add('is-press')},true);
  for(const t of ['pointerup','pointercancel','dragstart'])document.addEventListener(t,unpress,true);
  render(); fit();
}
