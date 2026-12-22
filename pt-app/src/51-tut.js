/* ---------- 먼저 둘러보기 · 케틀벨 첫 인사 · 따라 하기 · ? 도움말 (사용자 피드백 1차 F03 F07 F08 F11 F12 F16, 18절 A·C·E·F, D124) ----------
   - 먼저 둘러보기: 가입 없이 이 기기 안 '둘러보기 노트'로 바로 시작한다. 연습용이 아니라 넣은 회원·수업이 남고,
     계정을 만들면 그대로 그 계정으로 옮겨 간다(이현아 2026-11-30 "거기서 한거도 저장되어야지 게임 튜토리얼처럼").
   - 첫 인사: 빈 노트를 처음 열 때 한 번, 짐선생이 걸어 들어와 인사한다. [같이 해 볼래요]를 누르면 따라 하기.
   - 따라 하기 (2026-12-01 다시, D134): 실제 수업 한 번을 처음부터 끝까지 해 본다. 할 곳만 밝고 그곳만 눌린다.
     ① 회원 넣기(이름·특이사항만) → ② PT 잡기(오늘, 지금 시간. 루틴 없이) → ③ 수업 해 보기(수업 준비에서 종목 하나,
     시작, 수업 중 무게·횟수 적기 · 세트 넣기·빼기 · 종목 넣기·바꾸기·빼기, 마무리) → ④ 마무리 보기(트레이너 화면,
     회원에게 보여 주는 화면, 다음 PT 계획, 끝내기). 넣은 회원과 수업 기록은 그대로 남는다.
     (예전 D124: 회원 넣기 → 루틴 만들기 → 다음 PT 잡기 → 수업 준비 열기)
   - ? 도움말: 맨 위 메뉴의 ?를 누르면 그 화면에 무엇이 있는지 알려 준다.
   상태는 S.profile.hello(첫 인사 봄), S.profile.tut({step,mid,sid,sub,...} · 'done' · 'skip')에 남는다. */
/* 케틀벨 동작 (D143): 그림 자료와 kbSprite 는 51-kb.js. 말풍선 하나에 층을 겹쳐 둔다.
   pre(먼저 잠깐: 걸어 들어옴 · 만세) → say(글씨가 나오는 동안: 옆으로 서서 말하기 · 뒤돌아 화면 가리키기) → idle(다 나오면: 앞을 보고 눈 깜빡).
   첫 인사는 걸어 들어와 손을 흔들고, 따라 하기가 다 끝나면 작은 폭죽. 그림자: 노랑 아우라(D141, tut.css .tt-kb) */
/* 케틀벨 (D198, 2026-12-14 이현아 '튜토리얼을 홈페이지와 맞춰', 'A', '이름은 GYMNOTE 캐릭터 케틀벨', '표정은 최소한'):
   짐선생·펫 대신 홈페이지와 같은 K1 회색 케틀벨(흰 스티커 테두리) 하나. 표정은 둘만: 가만히 있을 때 눈 깜빡, 글이 나오는 동안 입이 움직인다.
   층 구조(pre → say → idle)는 그대로 두고 그림만 바꿨다. 짐선생·펫 그림 자료(51-kb.js)는 지우지 않고 남겨 둔다 */
const K1C='#868e96';
const K1_BODY=`<path d="M62 100 C60 30 140 30 138 100" fill="none" stroke="#fff" stroke-width="25" stroke-linecap="round"/><path d="M50 170 C32 136 40 90 100 82 C160 90 168 136 150 170 Q146 176 136 176 L64 176 Q54 176 50 170 Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M62 100 C60 30 140 30 138 100" fill="none" stroke="${K1C}" stroke-width="20" stroke-linecap="round"/><path d="M50 170 C32 136 40 90 100 82 C160 90 168 136 150 170 Q146 176 136 176 L64 176 Q54 176 50 170 Z" fill="${K1C}"/>`;
const K1_EYES=`<g class="ey"><ellipse cx="76" cy="128" rx="18.2" ry="21.5" fill="#fff"/><ellipse cx="78.5" cy="130.5" rx="9.9" ry="13.2" fill="#16181b"/><ellipse cx="124" cy="128" rx="18.2" ry="21.5" fill="#fff"/><ellipse cx="126.5" cy="130.5" rx="9.9" ry="13.2" fill="#16181b"/></g>`;
const K1_SHUT=`<g class="sh"><path d="M60 131 Q76 139 92 131M108 131 Q124 139 140 131" fill="none" stroke="#16181b" stroke-width="7" stroke-linecap="round"/></g>`;
const K1_MOUTH=`<ellipse class="mo" cx="100" cy="158" rx="7" ry="5.5" fill="#16181b"/>`;
const k1Svg=pose=>`<svg class="k1 ${pose==='talk'?'k1-talk':'k1-idle'}" viewBox="14 14 172 172" width="100%" height="100%" aria-hidden="true">${K1_BODY}${K1_EYES}${K1_SHUT}${pose==='talk'?K1_MOUTH:''}</svg>`;
function kbHTML(o,isNew,yay){const L=(pose,c)=>`<div class="kp ${c}" data-pose="${pose}">${k1Svg(pose)}</div>`;
  if(o.kbPose==='hello') return (isNew?L('walk','pre'):'')+L('talk','say')+L('idle','idle');
  if(o.kbPose==='party') return L('yay','main');
  const say=o.kbSay==='look'?'talk':(o.kbSay||'talk');
  return (isNew&&yay?L('yay','pre'):isNew&&o.cls==='first'?L('walk','pre'):'')+L(say,'say')+L('idle','idle')}
// 케틀벨은 늘 말풍선 왼쪽에서 앞을 보므로 좌우를 뒤집을 일이 없다. 부르는 곳은 그대로 둔다
function kbFace(){}

/* 말풍선 글씨 빠른 타이핑 (D143, "케틀벨 말풍선의 글씨는 좀 빠른 타이핑으로 … 글씨가 나오는 중 아무데나 누르면 글씨가 전부 채워지게").
   글자 수가 많아도 2.4초 안에 다 나온다. 버튼·기호·그림은 글씨가 그 자리까지 오면 보인다. '건너뛰기'는 처음부터 보이고 바로 눌린다.
   나오는 중에 아무 데나 누르면 그 누름은 다른 일을 하지 않고 글씨만 다 채운다. 다시 그려져도(같은 말풍선) 이어서 나온다. */
// 말풍선 픽셀 글씨체를 미리 받아 둔다(처음 말풍선이 앱 글씨로 잠깐 보였다 바뀌지 않게)
try{document.fonts&&['15px Galmuri14','12px Galmuri11'].forEach(f=>document.fonts.load(f).catch(()=>{}))}catch(e){}
const TY={key:null,n:0,N:0,done:true,iv:0,to:0,items:null,eat:false};
const ttTypeMs=()=>{try{return window.TT_TYPE_MS!=null?+window.TT_TYPE_MS:matchMedia('(prefers-reduced-motion: reduce)').matches?0:18}catch(e){return 18}};
function ttTypeShow(n){let r=n;for(const it of TY.items){if(it.t){const k=Math.max(0,Math.min(it.a.length,Math.floor(r)));it.t.nodeValue=it.a.slice(0,k).join('');const pm=it.t.parentNode;if(pm&&pm.tagName==='MARK')pm.style.visibility=k?'':'hidden';r-=it.a.length}else it.e.style.visibility=r>=0?'':'hidden'}}
function ttTypeEnd(){clearInterval(TY.iv);clearTimeout(TY.to);if(TY.items)ttTypeShow(Infinity);TY.done=true;TY.items=null;
  const k=document.querySelector('#app>.tt .tt-kb');if(k)k.classList.remove('typing');const b=document.querySelector('#app>.tt .tt-bub');if(b)b.style.minHeight=''}
function ttType(d,o,isNew){clearInterval(TY.iv);clearTimeout(TY.to);TY.items=null;
  const b=d.querySelector('.tt-bub'),k=d.querySelector('.tt-kb'),ms=ttTypeMs();
  if(!b||!o.key||!ms||o.cls==='help'){TY.done=true;return} // ? 도움말은 타이핑 없이 한 번에, 글씨체도 앱 글씨 (D145)
  if(isNew){TY.key=o.key;TY.n=0;TY.done=false}else if(TY.key!==o.key||TY.done)return;
  const items=[];const walk=el=>{for(const c of [...el.childNodes]){
    if(c.nodeType===3){if(/\S/.test(c.nodeValue)){items.push({t:c,a:Array.from(c.nodeValue)});c.nodeValue=''}}
    else if(c.nodeType===1){if(c.classList.contains('tt-skip'))continue;if(c.matches('button,img,svg,input,.sy,.tt-res')){items.push({e:c});c.style.visibility='hidden'}else walk(c)}}};
  b.style.minHeight=b.offsetHeight+'px'; walk(b); TY.items=items; TY.N=items.reduce((s,i)=>s+(i.a?i.a.length:0),0);
  if(!TY.N){ttTypeEnd();return}
  const per=TY.N/(Math.min(2400,TY.N*ms)/16); k&&k.classList.add('typing'); ttTypeShow(TY.n);
  const go=()=>{TY.iv=setInterval(()=>{TY.n+=per;if(TY.n>=TY.N){ttTypeEnd();return}ttTypeShow(TY.n)},16)};
  const wait=isNew?(o.cls==='hello'?1550:o.cls==='first'?900:330):0; if(wait)TY.to=setTimeout(go,wait);else go()}
// 나오는 중 아무 데나 누르면 다 채운다. 그 누름(과 뒤따르는 click)은 버튼을 누르지 않는다. 건너뛰기만 그대로 눌린다
window.addEventListener('pointerdown',e=>{if(TY.done||!TY.items)return;const sk=e.target.closest&&e.target.closest('[data-act="ttSkip"]');ttTypeEnd();if(sk)return;
  e.stopPropagation();e.preventDefault();TY.eat=true;setTimeout(()=>{TY.eat=false},700)},true);
window.addEventListener('click',e=>{if(!TY.eat)return;TY.eat=false;e.stopPropagation();e.preventDefault()},true);
const TUT_STEPS=['회원 넣기','PT 잡기','수업 해 보기','마무리 보기'];
const isGuest=()=>!!(AUTH.user&&AUTH.user.guest);
const coachImg=(k,cap)=>{const s=(typeof COACH_IMG_SIZE!=='undefined'&&COACH_IMG_SIZE[k])||[600,300];return `<div class="tt-res"><div class="cap">${cap} 예시</div><img src="img/coach/${k}.jpg" width="${s[0]}" height="${s[1]}" alt=""></div>`}; // 그림 출처 글은 굳이라 뺌 (D142)

/* 맨 위 메뉴 오른쪽: 둘러보기 중 표시, ? 도움말, 알림(종), 메시지 (30-views tabBar 가 부른다. D140: ?도 다른 아이콘 크기, 알림 뱃지) */
function navExtra(){
  if(!AUTH.user) return '';
  const b=typeof ntBadges==='function'?ntBadges():{bell:0,msg:0}; const dk=UI.modal&&UI.modal.type==='ntDrawer'?UI.modal.k:'';
  return (isGuest()?`<span class="tt-gp">둘러보기 중<button data-act="goAuth" data-v="signup">계정 만들기</button></span>`:'')+
    `<button class="nav-ic nav-help${UI.help?' on':''}" data-act="help" aria-label="이 화면 도움말" title="도움말">${NAV_IC.help}</button>`+
    `<button class="nav-ic nav-bell${dk==='bell'?' on':''}" data-act="ntOpen" data-v="bell" aria-label="알림${b.bell?' '+b.bell+'개':''}" title="알림">${NAV_IC.bell}${b.bell?`<span class="nb">${b.bell>9?'9+':b.bell}</span>`:''}</button>`+
    `<button class="nav-ic nav-msg${dk==='msg'?' on':''}" data-act="ntOpen" data-v="msg" aria-label="저장 안 된 PT${b.msg?' 있음':''}" title="저장 안 된 PT">${NAV_IC.msg}${b.msg?'<span class="nd"></span>':''}</button>`;
}

/* ---------- 먼저 둘러보기 (둘러보기 노트) ---------- */
function guestId(){let g=LS.get('jimnote-guest');if(!g){g=uid('guest');LS.set('jimnote-guest',g)}return g}
function enterGuest(){
  const id=guestId(); AUTH.user={id,email:'',guest:true}; LS.set('jimnote-guest-on','1');
  let st=null;try{st=JSON.parse(LS.get(dataKey(id))||'null')}catch(e){}
  if(st&&st.v===3){S=st;delete S._fresh;S.today=realToday();S.profile=S.profile||{};ensurePackages()}
  else{S=emptyState();S.profile={name:'',gym:'',onboarded:true,since:realToday(),coach:{},guest:true};save()}
  resetUI('today'); render({noSave:true});
}
ACT.tryGuest=()=>enterGuest();
/* 가입하면 둘러보기 노트를 그 계정으로 옮긴다. 메일 확인이 필요한 클라우드 가입이면 처음 로그인할 때 옮긴다 */
function carryMark(email){if(!isGuest())return;let st=null;try{st=JSON.parse(LS.get(dataKey(AUTH.user.id))||'null')}catch(e){}
  if(st&&(st.members.length||st.sessions.length))LS.set('jimnote-carry',JSON.stringify({gid:AUTH.user.id,email:normEmail(email)}))}
function carryTake(){ // enterAccount 에서 새 계정(기록 없음)일 때만
  let c=null;try{c=JSON.parse(LS.get('jimnote-carry')||'null')}catch(e){} if(!c||!AUTH.user||c.email!==normEmail(AUTH.user.email)) return null;
  let st=null;try{st=JSON.parse(LS.get(dataKey(c.gid))||'null')}catch(e){} if(!st||st.v!==3) return null;
  LS.del('jimnote-carry');LS.del(dataKey(c.gid));LS.del('jimnote-guest');LS.del('jimnote-guest-on');
  delete st._fresh; st.profile=Object.assign({},st.profile||{}); delete st.profile.guest;
  st.profile.name=UI.draft.obName||st.profile.name||''; st.profile.hello=true; return st;
}
function guestCount(){if(!isGuest())return null;return {m:S.members.length,s:S.sessions.length}}
/* '회원 2명과 수업 1개는' 처럼. j = 받침 있을 때·없을 때 조사 두 글자 (은는, 을를, 이가) */
const carryText=(m,s,j)=>m?`회원 ${m}명${s?`과 수업 ${s}개`:''}${s?j[1]:j[0]}`:'';

/* ---------- 그리기 도우미 (#app 안 좌표) ---------- */
function ttRect(el){const app=document.getElementById('app');
  // 막 펼쳐지는 작은 메뉴(세트 ⋯ 메뉴 · 종목 ▾ 목록)는 펼침을 끝낸 자리로 잰다. 안 그러면 밝힌 곳이 버튼에서 비껴 막에 가린다
  const pop=el.closest&&el.closest('.setmenu,.exdrop');if(pop&&pop.getAnimations)pop.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});const ar=app.getBoundingClientRect();const k=ar.width/app.offsetWidth||1;const r=el.getBoundingClientRect();return {x:(r.left-ar.left)/k,y:(r.top-ar.top)/k,w:r.width/k,h:r.height/k}}
/* 창(모달)은 들어오는 동안 작게 시작해서 커진다. 그 동안 재면 작게 나와 말풍선이 창 버튼에 붙으므로, 움직임과 상관없는 자리로 잰다 */
function ttBox(el){const app=document.getElementById('app');let x=0,y=0,e=el;while(e&&e!==app){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return e===app?{x,y,w:el.offsetWidth,h:el.offsetHeight}:ttRect(el)}
function ttUnion(a,b){const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);return {x,y,w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y}}
function ttScroll(el){const sc=el.closest('[data-sk],.scroll');if(!sc)return;const er=el.getBoundingClientRect(),sr=sc.getBoundingClientRect();if(er.top<sr.top+8||er.bottom>sr.bottom-90)glideScroll(sc,er.top-sr.top-Math.max(40,(sr.height-er.height)/2))}
const ttQ=q=>{const els=[...document.querySelectorAll('#app '+q)].filter(e=>!e.closest('.tt,.cm,.rt-ghost')&&e.getClientRects().length);return els[0]||null};
/* 받침에 따라 조사 (벤치프레스를 · 스쿼트를 · 레그 컬을) */
const numJo=n=>n+'을을를을를를을을을를'[Math.abs(n)%10]; // 0 영을 1 일을 2 이를 …
/* 으로/로: 끝이 숫자면 읽는 소리로(1·7·8 로, 0·3·6 으로), 한글이면 받침(ㄹ 받침은 로) */
const roJo=w=>{const t=String(w),c=t.slice(-1);if(/\d/.test(c))return '0360'.includes(c)?'으로':'로';const k=c.charCodeAt(0);if(k>=0xAC00&&k<=0xD7A3){const j=(k-0xAC00)%28;return j&&j!==8?'으로':'로'}return '으로'};
const jo=(w,a,b)=>{const c=String(w).charCodeAt(String(w).length-1);return w+(c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?a:b)};

/* ---------- 따라 하기 진행 줄 (D142, 2026-12-01 15:43 '따라해보기 위치가 자꾸 바뀌어 한곳에 고정해줘') ----------
   화면 맨 아래 한 줄, 늘 같은 자리. 화면이 그만큼 위로 줄어서 버튼을 가리지 않는다(안내 층보다 위라 늘 보이고 눌린다).
   색은 줄였다: 한 단계는 ✓(진청록), 남은 단계는 회색 번호, 지금 단계는 같은 회색 번호에 조금 진한 점선 테두리가 빙글 돈다.
   한 단계를 누르면 '그 단계부터 다시 할까요?' 창(취소 · 확인). 확인하면 그 단계부터 만든 것을 지우고 그 단계 첫 화면으로 */
const TUT_LIVE=['횟수 적기','바뀐 숫자 보기','세트 넣기','세트 빼기','종목 넣기','종목 바꾸기','종목 빼기'];
function tutOn(){const P=AUTH.user&&S&&S.profile;const t=P&&P.tut;return !!(t&&typeof t==='object'&&t.step<4&&P.hello&&!S._fresh&&!NO_COACH.includes(UI.route.name))}
function tutStrip(){if(!tutOn())return '';const t=S.profile.tut,n=t.step,s=t.sid?SES(t.sid):null;
  const sub=n===2&&s&&s.status==='in_progress'?` <small>${Math.min(TUT_LIVE.length,(t.sub||0)+1)}/${TUT_LIVE.length}</small>`:'';
  return `<div class="tt-strip" role="navigation" aria-label="따라 해 보기"><b>따라 해 보기</b>${TUT_STEPS.map((l,i)=>i<n
    ?`<button class="st done" data-act="ttRedo" data-v="${i}" title="${l}부터 다시"><i>✓</i><span class="l">${l}</span></button>`
    :`<span class="st${i===n?' on':''}"${i===n?' aria-current="step"':''}><i>${i+1}</i><span class="l">${l}</span>${i===n?sub:''}</span>`).join('')}<span class="sp"></span><button class="sk" data-act="ttSkip">건너뛰기</button></div>`}
/* 그린 뒤에 단계가 넘어갔으면 진행 줄만 바꾼다. 줄이 생기거나 없어지면 화면 높이가 바뀌므로 다시 그린다(true) */
function syncStrip(){const app=document.getElementById('app');const o=app.querySelector(':scope>.tt-strip');const h=tutStrip();
  if(!o&&!h)return false; if(!o||!h){render({noSave:true});return true} if(o.outerHTML!==h)o.outerHTML=h; return false}
const stripH=()=>document.querySelector('#app>.tt-strip')?.offsetHeight||0;

/* 손가락 (D138 → D142): 밝힌 곳 가운데를 계속 누르는 손가락. swipe 면 왼쪽으로 미는 손가락 */
const HAND=['.......##.........','......#WW#........','......#WW#........','......#WW#........','......#WW###......','......#WW#WW###...','......#WW#WW#WW##.','...##.#WW#WW#WW#W#',
 '..#WW##WWWWWWWWWW#','..#WWWWWWWWWWWWWW#','...#WWWWWWWWWWWWW#','...#WWWWWWWWWWWWW#','....#WWWWWWWWWWW#.','.....#WWWWWWWWW#..','.....#TTTTTTTTT#..','.....###########..'];
let HAND_SVG='';
function handSvg(){if(HAND_SVG)return HAND_SVG;let r='';HAND.forEach((row,y)=>[...row].forEach((c,x)=>{const f={'#':'#14232a',W:'#ffffff',T:'#0B7A80'}[c];if(f)r+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${f}"/>`}));
  return HAND_SVG=`<svg viewBox="0 0 18 16" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`}
const FW=48, FH=FW*16/18;
function fingerHTML(cx,cy,kind){return (kind==='swipe'?'':`<span class="tt-rip" style="left:${cx}px;top:${cy}px"></span>`)+`<div class="tt-finger${kind==='swipe'?' swipe':''}" style="left:${cx-FW*7.5/18}px;top:${cy+3}px;width:${FW}px">${handSvg()}</div>`}

/* o: {hole, html, w, prog, dim, side, key, block, kb, blkAct, holeAct, finger('tap'|'swipe'), el(손가락이 누르는 버튼)} */
function ttDraw(o){
  const app=document.getElementById('app'); const W=app.offsetWidth,H=app.offsetHeight;
  const d=document.createElement('div'); d.className='tt'+(o.cls?' '+o.cls:''); const P=6;
  let h=o.hole?{x:Math.max(2,o.hole.x-P),y:Math.max(2,o.hole.y-P),w:o.hole.w+2*P,h:o.hole.h+2*P}:null;
  let inner='';
  if(h){inner+=`<div class="tt-hole" style="left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px"></div>`;
    if(o.block!==false){const R=[[0,0,W,h.y],[0,h.y+h.h,W,H-h.y-h.h],[0,h.y,h.x,h.h],[h.x+h.w,h.y,W-h.x-h.w,h.h]];inner+=R.map(([x,y,w,hh])=>`<div class="tt-blk" data-act="${o.blkAct||'ttNudge'}" style="left:${x}px;top:${y}px;width:${Math.max(0,w)}px;height:${Math.max(0,hh)}px"></div>`).join('');
      // holeAct: 밝힌 곳도 막고 그 일을 한다 (① 말풍선: + 회원을 눌러도 먼저 손가락 안내로. D138)
      if(o.holeAct)inner+=`<div class="tt-blk hole" data-act="${o.holeAct}" style="left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px"></div>`}}
  else if(o.dim) inner+=`<div class="tt-dim"${o.dimAct?` data-act="${o.dimAct}"`:''}></div>`;
  const bw=o.w||340;
  // 따라 하기 단계 말풍선에는 늘 '건너뛰기'를 둔다(글자는 '건너뛰기'만. 2026-12-01 이현아님)
  const skip=o.prog!=null?'<div class="tt-skip"><button class="tt-b l" data-act="ttSkip">건너뛰기</button></div>':'';
  const fc=o.finger&&o.hole?[o.hole.x+o.hole.w/2,o.hole.y+o.hole.h/2]:null;
  const isNew=!!o.key&&UI.ttLast!==o.key, yay=isNew&&o.prog!=null&&UI.kbProg!=null&&o.prog>UI.kbProg; if(o.prog!=null)UI.kbProg=o.prog;
  if(!o.kbSay&&h&&!fc&&o.block===false&&o.cls!=='first')o.kbSay='look'; // 밝힌 곳을 설명할 땐 뒤돌아 그곳을 가리킨다
  const dock=!o.noKb; // 짐선생 말풍선은 늘 화면 아래에 붙는다(D154). ? 도움말(noKb)만 예전 자리
  inner+=`<div class="tt-bub" style="width:${bw}px">${dock?'<span class="tt-nm">케틀벨</span>':''}${symFill(o.html)}${skip}</div>${o.noKb?'':`<div class="tt-kb">${kbHTML(o,isNew,yay)}</div>`}`+(fc?fingerHTML(fc[0],fc[1],o.finger):'');
  d.innerHTML=inner; app.appendChild(d);
  if(dock){d.classList.add('dock');ttDock(d,o,h,fc,W,H);
    if(o.el&&o.finger==='tap')o.el.classList.add('tt-demo');
    if(o.key){UI.ttCurK=o.key;if(UI.ttLast!==o.key){d.classList.add('anim');UI.ttLast=o.key}}
    ttType(d,o,isNew); return d}
  const bub=d.querySelector('.tt-bub'),kb=d.querySelector('.tt-kb'); const bh=bub.offsetHeight; const kw=o.kb||102,kh=kw; if(kb)kb.style.width=kw+'px';
  const bottomRoom=stripH()+12, gapB=fc?44:16; // 손가락이 밝힌 곳 아래로 내려오므로 아래쪽 말풍선은 더 띄운다
  let bx,by,side=o.side||'auto';
  const fitsBelow=h&&h.y+h.h+gapB+bh<=H-bottomRoom, fitsAbove=h&&h.y-16-bh>=56, fitsRight=h&&h.x+h.w+16+bw<=W-12, fitsLeft=h&&h.x-16-bw>=12;
  if(o.at){bx=o.at[0];by=o.at[1];side='none'}
  else if(!h){bx=(W-bw)/2;by=(H-bh)/2;side='none'}
  else{if(side==='auto'&&o.prefer==='above'&&(fitsAbove||h.y>H-h.y-h.h))side='above'; // 설명 말풍선: 밝힌 곳 위쪽(이미 본 곳)을 덮는다
    if(side==='auto')side=fitsBelow?'below':fitsLeft&&fc?'left':fitsRight?'right':fitsLeft?'left':fitsAbove?'above':'below';
    if(side==='below'||side==='above'){const cx=h.x+h.w/2;bx=cx>W/2?h.x+h.w-bw:h.x;by=side==='below'?h.y+h.h+gapB:h.y-16-bh}
    else{bx=side==='right'?h.x+h.w+16:h.x-16-bw;by=h.y+h.h/2-bh/2}}
  bx=Math.max(12,Math.min(W-bw-12,bx)); by=Math.max(56,Math.min(H-bh-bottomRoom,by));
  bub.style.left=bx+'px';bub.style.top=by+'px';
  if(h&&side!=='none'){const tail={below:'k-t',above:'k-b',right:'k-l',left:'k-r'}[side];bub.classList.add(tail);
    if(side==='below'||side==='above')bub.style.setProperty('--ax',Math.max(22,Math.min(bw-36,h.x+h.w/2-bx-9))+'px');else bub.style.setProperty('--ay',Math.max(18,Math.min(bh-36,h.y+h.h/2-by-9))+'px')}
  // 케틀벨: 말풍선 옆, 밝힌 곳과 손가락을 가리지 않는 쪽
  const fr=fc?{x:fc[0]-FW/2,y:fc[1],w:FW+20,h:FH+8}:null;
  const bub0={x:bx,y:by,w:bw,h:bh}, out=(a,x,y)=>!a||x+kw<a.x||x>a.x+a.w||y+kh<a.y||y>a.y+a.h, hit=(x,y)=>out(h,x,y)&&out(o.avoid,x,y)&&out(bub0,x,y)&&out(fr,x,y);
  const cands=[[bx-kw-12,by+bh-kh],[bx+bw+12,by+bh-kh],[bx+bw-kw-8,by+bh+8],[bx-kw-12,by],[bx+bw+12,by],[bx+12,by+bh+8]];
  let kp=cands.find(([x,y])=>x>=6&&x+kw<=W-6&&y>=50&&y+kh<=H-bottomRoom&&hit(x,y))||cands[0];
  if(kb){kb.style.left=Math.max(6,Math.min(W-kw-6,kp[0]))+'px';kb.style.top=Math.max(50,Math.min(H-kh-6,kp[1]))+'px'}
  if(o.el&&o.finger==='tap')o.el.classList.add('tt-demo');
  if(o.key){UI.ttCurK=o.key;if(UI.ttLast!==o.key){d.classList.add('anim');UI.ttLast=o.key}}
  kbFace(d); ttType(d,o,isNew);
  return d;
}
/* 아래에 붙는 말풍선 (D154, 2026-12-02 이현아 "오박사 캐릭터는 게임에서처럼 항상 아래쪽에서 설명 … 위치고정", 12-03 "흰 창 … 왼쪽 밖에 서 있는 건 어때?").
   짐선생은 왼쪽 아래에 서고 옆에 펫, 말풍선은 그 오른쪽에 화면 폭을 거의 다 쓴다(꼬리는 짐선생 쪽).
   밝힌 곳·손가락·창(avoid)과 겹치면 그때만 위쪽에 붙인다(누를 곳을 가리지 않게, D133). 위도 겹치면 덜 겹치는 쪽 */
function ttDock(d,o,h,fc,W,H){
  const bub=d.querySelector('.tt-bub'),kb=d.querySelector('.tt-kb'); const sm=W<600;
  const kw=sm?60:(o.kbPose==='hello'||o.kbPose==='party'?112:96), pw=Math.round(kw*11/24), bx=12+kw+pw+(sm?8:14);
  const bw=Math.min(W-bx-12,760); bub.style.width=bw+'px'; bub.classList.add('k-l');
  const bh=bub.offsetHeight, bottom=stripH()+12;
  const fr=fc?{x:fc[0]-FW/2,y:fc[1],w:FW+20,h:FH+8}:null;
  const lay=y=>{const kt=Math.max(50,y+bh-kw);return {by:y,kt,r:{x:0,y:Math.min(y,kt),w:W,h:Math.max(y+bh,kt+kw)-Math.min(y,kt)}}};
  const ov=(a,b)=>!a||!b?0:Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
  const cost=L=>ov(L.r,h)*4+ov(L.r,fr)*4+ov(L.r,o.avoid);
  const lo=lay(Math.max(56,H-bottom-bh)), hi=lay(56);
  const L=cost(lo)===0||cost(lo)<=cost(hi)?lo:hi; d.classList.toggle('dock-top',L===hi);
  bub.style.left=bx+'px'; bub.style.top=L.by+'px';
  bub.style.setProperty('--ay',Math.max(14,Math.min(bh-30,L.kt+kw*.3-L.by))+'px');
  if(kb){const k=Math.min(150,bx-20);kb.style.width=k+'px';kb.style.left=(bx-k-6)+'px';kb.style.top=Math.max(50,L.by+bh-k-4)+'px'} // 케틀벨은 말풍선 바로 왼쪽, 아래 끝을 맞춘다 (D198)
}
/* 말풍선 밖(밝힌 버튼 포함)을 누르면 (D138 → D142, 2026-12-01 이현아님): 말풍선과 케틀벨을 거두고 그 화면을 그대로 보여 준다.
   다음 화면으로 넘어가는 버튼만 화면 안내와 같은 코치마크(밝힌 테두리 + 작은 카드)로 짚고, 손가락이 그 버튼을 계속 눌러 보인다(버튼도 같이 눌림).
   밝힌 곳은 그대로 눌려 다음으로 넘어가고, 밖을 누르면 카드가 흔들린다. o: {n(단계), t(카드 제목), p(한 줄), key} */
function ttTap(el,o){
  const app=document.getElementById('app'); const W=app.offsetWidth,H=app.offsetHeight;
  const r=ttRect(el),P=5,h={x:Math.max(2,r.x-P),y:Math.max(2,r.y-P),w:r.w+2*P,h:r.h+2*P};
  const cx=r.x+r.w/2, cy=r.y+r.h/2, CW=Math.min(270,W-24);
  const R=[[0,0,W,h.y],[0,h.y+h.h,W,H-h.y-h.h],[0,h.y,h.x,h.h],[h.x+h.w,h.y,W-h.x-h.w,h.h]];
  const d=document.createElement('div'); d.className='tt tt-tap';
  d.innerHTML=`<div class="cm-hole" style="left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px"></div>`+
    R.map(([x,y,w,hh])=>`<div class="tt-blk" data-act="ttNudge" style="left:${x}px;top:${y}px;width:${Math.max(0,w)}px;height:${Math.max(0,hh)}px"></div>`).join('')+fingerHTML(cx,cy,'tap')+
    `<div class="cm-card" role="dialog" aria-label="따라 해 보기" style="width:${CW}px"><div class="cm-n">따라 해 보기 · ${'①②③④'[o.n]} ${TUT_STEPS[o.n]}</div><b>${symFill(o.t)}</b>${o.p?`<p>${symFill(o.p)}</p>`:''}<div class="cm-b"><button class="cm-skip" data-act="ttSkip">건너뛰기</button><span></span></div></div>`;
  app.appendChild(d); el.classList.add('tt-demo');
  const card=d.querySelector('.cm-card'), CH=card.offsetHeight, bottom=stripH()+12;
  // 카드: 밝힌 곳 왼쪽(손가락과 안 겹침). 자리가 없으면 손가락 아래, 아래도 없으면 위
  let x=h.x-16-CW, y=h.y; if(x<12){x=Math.max(12,Math.min(W-CW-12,cx-CW+24));y=cy+FH+18;if(y+CH>H-bottom)y=h.y-16-CH}
  y=Math.max(56,Math.min(H-CH-bottom,y)); card.style.left=x+'px'; card.style.top=y+'px';
  if(UI.ttLast!=='tap:'+o.key){d.classList.add('anim');UI.ttLast='tap:'+o.key}
  UI.ttCurK=o.key;
  return d;
}
/* 다음 화면으로 넘어가는 버튼 (D142, 15:43 '다음 화면으로 넘어가기 위한 버튼은 꼭 손가락 애니메이션 넣어서 눌러보게'):
   처음엔 말풍선 + 그 버튼을 누르는 손가락. 버튼은 바로 눌린다. 말풍선 밖을 누르면 위 ttTap 모습으로. o.tap = [카드 제목, 한 줄] */
function ttGo(t,el,o){if(t.tapK===o.key)return ttTap(el,{n:o.prog,t:o.tap[0],p:o.tap[1],key:o.key});
  ttDraw(Object.assign({hole:ttRect(el),el,finger:'tap',blkAct:'ttTapOn'},o));return true}
ACT.ttTapOn=()=>{const t=S.profile.tut;if(!t||typeof t!=='object'||!UI.ttCurK)return;t.tapK=UI.ttCurK;save();render({noSave:true})};
ACT.tt0Tap=ACT.ttTapOn;
/* 창(모달)이 열린 단계: 창은 그대로 쓰게 두고, 말풍선은 창 오른쪽에. 자리가 모자라면 창을 왼쪽으로 민다.
   그래도 옆에 자리가 없으면(아이패드 세로, 폰. 2026-11-30 이현아님: 말풍선이 '넣기'를 가려 못 누름) 창을 위로 올리고 말풍선은 창 아래에 둔다.
   아래 자리도 모자라면 말풍선의 결과 그림을 빼서(compact) 창 버튼을 절대 가리지 않는다 */
function ttBeside(o){
  const app=document.getElementById('app'); const m=app.querySelector(':scope>.overlay .modal'); if(!m) return ttDraw(o);
  // only: 창 안에서 지금 누를 것만 남기고 나머지 버튼은 흐리게 (닫기는 둔다)
  if(o.only){m.classList.add('tt-only');m.querySelectorAll(o.only).forEach(e=>e.classList.add('tt-pick'))}
  const W=app.offsetWidth; let r=ttBox(m); const bw=o.w||320;
  if(!o.noKb){ // 짐선생 말풍선은 아래에 붙으므로(D154) 창을 위로 올리고, 그래도 겹치면 결과 그림을 뺀다(compact)
    app.classList.add('tt-top');r=ttBox(m);const opt=Object.assign({},o,{hole:null,dim:false,avoid:r});let d=ttDraw(opt);
    const b=ttRect(d.querySelector('.tt-bub'));if(b.y<r.y+r.h+8&&b.y+b.h>r.y){d.remove();d=ttDraw(Object.assign(opt,{cls:((o.cls||'')+' compact').trim()}))}
    return d}
  if(W-(r.x+r.w)<bw+36){app.classList.add('tt-side');r=ttBox(m)}
  if(W-(r.x+r.w)>=bw+32) return ttDraw(Object.assign({},o,{hole:null,dim:false,avoid:r,at:[r.x+r.w+20,Math.max(60,r.y)]}));
  app.classList.remove('tt-side');app.classList.add('tt-top');r=ttBox(m);
  const w=Math.min(W-24,Math.max(bw,Math.min(r.w,480))), at=[Math.max(12,Math.min(W-w-12,r.x+r.w/2-w/2)),r.y+r.h+18];
  const opt=Object.assign({},o,{w,hole:null,dim:false,avoid:r,at});
  let d=ttDraw(opt);
  if(ttRect(d.querySelector('.tt-bub')).y<r.y+r.h+8){d.remove();d=ttDraw(Object.assign(opt,{cls:((o.cls||'')+' compact').trim()}))}
  return d;
}

/* ---------- 화면을 그린 뒤 (50-web guideAfter 가 먼저 부른다). 무엇을 그렸으면 true ----------
   제목(h4)은 '~해요/~돼요' 없이 이름으로만 (D142, 2026-12-01 15:43). 'n 완료' 표시는 아래 진행 줄의 ✓ 와 겹쳐서 뺐다 */
function tutAfter(){
  const app=document.getElementById('app'); app.querySelector(':scope>.tt')?.remove(); app.classList.remove('tt-side','tt-top'); app.querySelectorAll('.tt-demo').forEach(e=>e.classList.remove('tt-demo'));
  if(!AUTH.user||S._fresh||NO_COACH.includes(UI.route.name)||!S.profile) return false;
  const P=S.profile;
  if(UI.help&&!UI.modal){drawHelp();return true}
  if(!P.hello){
    if(S.members.length&&!UI.helloAgain){P.hello=true;save()} // 이미 기록이 있는 계정은 인사 없이
    else if(!UI.modal){drawHello();return true}
  }
  const t=P.tut; if(!t||typeof t!=='object') return false;
  // 한 일에 따라 단계를 넘긴다
  if(t.step===0&&S.members.length>(t.n0||0)){t.step=1;t.mid=S.members[S.members.length-1].id;tutSeed(t,M(t.mid));save()}
  const m=t.mid?M(t.mid):null; if(t.step>=1&&!m){P.tut='skip';save();syncStrip();return false}
  if(t.step===1){const s=S.sessions.find(x=>x.memberId===t.mid&&x.status==='planned');
    if(s){t.step=2;t.sid=s.id;t.sub=0;save();if(!UI.modal){setTimeout(()=>{UI.toast=null;S.today=s.date;home('today')},0);return true}}}
  const s=t.sid?SES(t.sid):null;
  if(t.step>=2){if(!s||s.status==='cancelled'||s.status==='no_show'){P.tut='skip';save();syncStrip();return false}
    if(s.status==='completed'&&t.step<4){t.step=4;save()}}
  const r=UI.route.name, onM=r==='member'&&UI.route.mid===t.mid, onS=UI.route.sid===t.sid, modal=UI.modal&&UI.modal.type;
  if(t.step===2&&onS&&['summary','show','nextplan'].includes(r)){t.step=3;save()}
  if(syncStrip()) return true;
  if(t.step===4){if(modal)return true;drawEnd();return true}
  if(t.step===0){
    if(modal==='newMember'){ttBeside({w:330,prog:0,key:'0m',html:`<h4>이름과 특이사항만</h4><p>회원 이름(또는 부르는 이름)을 적고, 아픈 곳이나 주의할 점이 있으면 <mark>특이사항</mark>에 적어요. 그리고 {{p:넣기}}를 눌러요.</p><p class="sm">※ 목표는 비워 둬도 돼요. 특이사항은 수업 준비와 수업 시작 화면 맨 위에 늘 떠요.</p>`});return true}
    if(modal) return true;
    if(r!=='members'){const el=ttQ('nav.tabbar [data-v="members"]');if(!el)return false;
      return ttGo(t,el,{prog:0,key:'0n',html:`<h4>① 첫 회원 넣기</h4><p>위 메뉴의 {{nav:members}} 회원을 눌러요.</p>`,tap:['{{nav:members}} 회원 누르기','회원 화면으로 가요.']})}
    const el=ttQ('[data-act="newMember"]'); if(!el) return false;
    if(t.tapK==='0'||t.tap0) return ttTap(el,{n:0,key:'0',t:'{{p:+ 회원}} 누르기',p:'새 회원 창이 열려요. 이름과 특이사항만 적으면 돼요.'});
    // 같이 해 볼래요 뒤: 회원 화면을 먼저 그대로 보여 주고(0.9초), 그 뒤에 천천히 어두워지며 케틀벨과 말풍선 (D138)
    const wait=(UI.ttHold||0)-Date.now(); if(wait>0){clearTimeout(UI.ttHoldT);UI.ttHoldT=setTimeout(()=>{if(UI.ttHold)render({noSave:true})},wait+20);return true}
    UI.ttHold=0;
    ttDraw({hole:ttRect(el),prog:0,key:'0',cls:'first',blkAct:'ttTapOn',holeAct:'ttTapOn',html:`<h4>① 첫 회원 넣기</h4><p>오른쪽 위 {{p:+ 회원}}을 눌러요.</p>`});return true}
  if(t.step===1){
    if(modal==='schedule'){ttBeside({w:300,prog:1,key:'1m',html:`<h4>지금 시간으로 PT 잡기</h4><p>날짜는 오늘, 시간은 지금으로 넣어 뒀어요.${m.templates.length?` 루틴은 '${esc(m.templates[m.templates.length-1].name)}'예요.`:''} {{p:잡기}}를 눌러요.</p><p class="sm">${m.templates.length?'※ 잡으면 지난 같은 루틴 기록으로 오늘 종목과 무게·횟수가 미리 들어가요.':'※ 루틴이 없어도 잡을 수 있어요. 종목은 수업 준비나 수업 중에 넣어요.'}</p>`});return true}
    if(modal) return true;
    if(onM){const el=ttQ('[data-act="modal"][data-type="schedule"]');if(!el)return false;ttScroll(el);
      return ttGo(t,el,{prog:1,key:'1',w:380,html:`<h4>② 다음 PT 잡기</h4><p>회원 기록부가 생겼어요. 이제 이 회원의 PT를 잡아요. {{p:다음 PT 잡기}}를 눌러요.</p><p>잡으면 <mark>일정 화면과 캘린더에 수업이 생겨요.</mark></p>${S.sessions.some(x=>x.memberId===m.id&&isTutEx(x))?`<p class="sm">따라 하기용으로 이 회원 기록부에 <b>지난 밀기 수업 ${S.sessions.filter(x=>x.memberId===m.id&&isTutEx(x)).length}번</b>을 넣어 뒀어요. 숫자는 실제 수첩 기록 그대로이고 '예시' 표시가 붙어요. 따라 하기가 끝나면 지울 수 있어요.</p>`:''}${coachImg('today','일정 화면')}`,
        tap:['{{p:다음 PT 잡기}} 누르기','PT 잡는 창이 열려요. 날짜와 시간은 지금으로 넣어 둬요.']})}
    ttDraw({dim:true,prog:1,key:'1x',html:`<h4>② PT 잡기</h4><p>${esc(m.code)} 회원 기록부에서 '다음 PT 잡기'를 눌러요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttGoMember">회원 기록부로</button></div>`});return true}
  if(t.step===2) return tutClass(t,s,m,r,onS,modal);
  if(t.step===3) return tutWrap(t,s,r,onS,modal);
  return false;
}
/* 따라 하기로 넣은 첫 종목 무게 (D142, 15:43 '?를 이전화면에서 너 임의로 채워야겠지? 채울 땐 논문값 가져와서 채우고 따로 앱 내에서 설명은 안해도 돼').
   처음 하는 종목이라 앱은 무게를 비워 둔다(무게 찾기). 따라 하기의 벤치프레스만 문헌 시작 무게로 채운다: Baechle & Earle,
   Weight Training: Steps to Success 5판의 시작 무게 고르기 예(54.5kg 여성 프리웨이트 벤치프레스 시험 무게 40lb = 18.2kg)에 가장 가까운
   실제 무게인 빈 바벨 20kg. 이 값으로 컨디션 '나쁨'(주황)과 앞 세트 결과(보라)가 둘 다 보인다. 자세한 근거는 docs/참고/decisions.md D142 */
const TUT_START_W={bench:20};
function tutFill(t,s){if(t.fill)return;for(const e of liveEx(s))if(e.sets.some(st=>st.kind==='test'&&!st.done))e.sets=e.sets.filter(st=>st.kind!=='test'||st.done); // 따라 하기는 시험 세트 없이 (D175)
  const x=liveEx(s).find(e=>TUT_START_W[e.exId]!=null);if(!x)return;t.fill=1;
  const w=TUT_START_W[x.exId];let n=0;for(const st of x.sets)if(st.kind!=='warmup'&&(st.pw==null||st.pw===''))(st.pw=w,n++);
  if(n){x.basis=x.basis||{lines:[]};x.basis.tag='시작 무게';x.basis.lines=[`처음 하는 종목이라 따라 하기에서 시작 무게 ${fw(w,x.exId)}(빈 바벨)을 넣었어요`].concat((x.basis.lines||[]).filter(l=>!/무게를 비워 둠/.test(l)))}
  save();setTimeout(()=>render({noSave:true}),0)}
/* 따라 하기 예시 기록 (D162, 2026-12-07 15:44 이현아님 '시나리오는 간단하게 하는건 맞는데 pt 내용은 간단하면 안돼. 기능 설명하고 넘어가는 부분은
   알아서 누르지 않아도 너가 많이 채워야 하고, 그래야 회원에게 보여주기 화면이나 기록지가 나중에 어떻게 보일지가 보여서 쓰고 싶어질 것').
   ① 회원을 넣으면 그 회원에게 '밀기' 루틴과 지난 밀기 수업 6번을 예시로 넣는다. 숫자·메모는 실제 수첩(이00_3, 7/30~9/1 밀기 칸) 그대로이고
   날짜도 수첩 날짜 그대로다. 지어낸 숫자는 없다. 화면마다 '예시' 표시가 붙고, 따라 하기 끝에서 한 번에 지울 수 있다.
   그래서 PT를 잡으면 지난 기록으로 오늘 무게·횟수가 채워지고, 마무리·회원에게 보여 주기·기록부에 지난번 비교와 무게 흐름이 보인다 */
const TUT_EX={from:'m3',code:'이00_3',tpl:'밀기',items:[['incbench','메인'],['panadec','보조'],['sdbsp','보조'],['smithpu','마무리 털기']],
  dates:['2026-07-30','2026-08-06','2026-08-13','2026-08-20','2026-08-25','2026-09-01']};
const isTutEx=s=>!!(s&&s.tutEx);
function tutSeed(t,m){if(t.seed||!m)return;const src=SEED_MEMBERS.find(x=>x.id===TUT_EX.from);if(!src)return;t.seed=1;
  const tid=uid('t');m.templates.push({id:tid,name:TUT_EX.tpl,tutEx:true,items:TUT_EX.items.map(([exId,role])=>({exId,role,structure:'스트레이트'})),versions:[{date:'',note:'따라 하기 예시'}]});
  for(const d of TUT_EX.dates){const ss=src.sessions.find(x=>x.d===d);if(!ss)continue;
    for(const e of ss.ex)if(!S.exercises[e[0]]){const b=EXERCISES[e[0]]||NEW_EX[e[0]];if(b)S.exercises[e[0]]=clone(b)}
    const s=seedSession(m,Object.assign({},ss,{t:tid,memo:''}));s.tutEx={code:TUT_EX.code,d};
    s.memo=`예시 · 수첩 기록 그대로 (${TUT_EX.code} ${md(d)} 밀기)`+(ss.memo?' / '+ss.memo:'')}
  save()}
/* 예시 기록 지우기: 지난 수업 6번만 지운다. 따라 하며 한 오늘 수업과 '밀기' 루틴은 남는다 */
function tutClearEx(){const n=S.sessions.filter(isTutEx).length;S.sessions=S.sessions.filter(s=>!isTutEx(s));return n}
ACT.ttClearEx=()=>{const n=tutClearEx();save();toast(n?`예시 수업 ${n}개를 지웠어요. 따라 하며 한 오늘 수업은 남아 있어요.`:'지울 예시 수업이 없어요.');render()};
/* 설명만 하고 넘어간 나머지 세트는 마무리 전에 채운다: 계획 숫자 그대로 한 것으로(트레이너가 '그대로'를 누른 것과 같음).
   횟수가 '10-15'처럼 범위면 아래 끝. 그래야 마무리·회원에게 보여 주기에 종목 네 개가 다 찬다 */
/* D163 (12/08 16:35 '헷갈리니까 하나는 바꾼 거, 하나는 삭제한 걸로'): 빼기는 방금 바꾼 종목이 아니라 다른 종목(아직 안 한 루틴 종목 가운데 맨 뒤) */
function tutDropPick(s,t){const c=liveEx(s).filter(e=>e.status==='planned'&&e.uid!==t.xa&&e.uid!==t.xb&&e.uid!==t.xc&&e.origin!=='added'&&e.origin!=='swap');return (c[c.length-1]||{}).uid||null}
function tutAuto(t,s){if(t.auto||s.status!=='in_progress')return false;t.auto=1;let n=0;
  for(const x of liveEx(s))x.sets.forEach((st,i)=>{if(st.done)return;const f=st.adj&&st.adj.by==='cond'&&st.adj.from?st.adj.from:{w:st.pw,r:st.pr}; // 컨디션 때문에 낮춘 숫자는 원래 계획대로 (해 보니 괜찮았다고)
    st.aw=f.w;st.ar=isNum(f.r)?f.r:(repRange(f.r)||[f.r??null])[0];st.done=true;st.src='confirmed';st.tutAuto=true;n++;updateExStatus(x);onSetDone(s,x,i)});
  save();return n>0}
/* ③ 수업 해 보기 (2026-12-01 이현아님: 게임 튜토리얼처럼 수업을 한 번 해 봐야 수업 때 어떻게 쓰는지 안다).
   수업 준비에서 벤치프레스 넣기 → 수업 시작에서 컨디션 '나쁨' 눌러 보기(주황) → 수업 중 일곱 가지(횟수 적기, 앞 세트 결과로 바뀐 숫자(보라),
   세트 넣기·빼기, 종목 넣기·바꾸기·빼기) → 마무리. 무게·횟수는 앱이 넣지 않고 트레이너가 적는다 */
function tutClass(t,s,m,r,onS,modal){
  const back=(h,p,label)=>{ttDraw({dim:true,prog:2,key:'2x',html:`<h4>${h}</h4><p>${p}</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttGoSes">${label}</button></div>`});return true};
  const hasC=m.cautions.some(c=>c.status==='open');
  if(s.status==='planned'){
    if(r==='prep'&&onS){
      if(modal==='addEx'){
        // 벤치프레스를 메인으로 골라 둔다 (문헌 시작 무게가 있는 종목. 다른 종목을 골라도 된다)
        if(!UI.modal.ttPre&&S.exercises.bench&&!liveEx(s).length){UI.modal.ttPre=1;UI.modal.to='bench';UI.draft.addRole='메인';setTimeout(()=>render({noSave:true}),0);return true}
        const b=UI.modal.to==='bench';
        ttBeside({w:300,prog:2,key:'2pa',only:b?'[data-act="doAddEx"]':null,html:b?`<h4>벤치프레스 넣기</h4><p>이번엔 {{b:벤치프레스}}를 메인 종목으로 골라 뒀어요. {{p:넣기}}를 눌러요.</p>`:`<h4>오늘 할 종목</h4><p>하나 골라 {{p:넣기}}를 눌러요.</p>`});return true}
      if(modal) return true;
      if(!liveEx(s).length){const el=ttQ('.top [data-act="modal"][data-type="addEx"]');if(!el)return false;
        return ttGo(t,el,{prog:2,key:'2p',w:380,html:`<h4>③ 수업 준비</h4><p>수업 전에 오늘 할 종목과 무게·횟수를 보는 곳이에요. 루틴 없이 잡아서 아직 비어 있어요.</p><p>오른쪽 위 {{s:+ 종목}}으로 오늘 할 종목을 하나 넣어요.</p>${hasC?'<p class="sm">맨 위에 방금 적은 특이사항이 떠 있어요.</p>':''}`,
          tap:['{{s:+ 종목}} 누르기','종목 넣는 창이 열려요.']})}
      tutFill(t,s);
      const el=ttQ('.actbar [data-act="go"][data-to="live"]');if(!el)return false;
      const x0=liveEx(s)[0], st0=x0&&x0.sets.find(st=>st.kind!=='warmup'&&isNum(st.pw)), nm=x0?EX(x0.exId).name:'';
      const eg=st0?[fw(r1(st0.pw+(+EX(x0.exId).inc||2.5)),x0.exId),isNum(st0.pr)?st0.pr:8]:null;
      const pv=S.sessions.filter(x=>x.memberId===s.memberId&&x.status==='completed'&&x.templateId===s.templateId&&x.date<s.date).sort(byDate).pop();
      if(pv&&s.templateId)return ttGo(t,el,{prog:2,key:'2q',w:440,html:`<h4>③ 수업 준비</h4><p>종목 ${liveEx(s).length}개와 무게·횟수가 벌써 들어가 있어요. <mark>지난 ${esc(splitName(s))} 수업(${md(pv.date)})에서 실제로 한 숫자</mark>로 채운 거예요. 수첩을 넘겨 지난번 무게를 찾지 않아도 돼요.</p><p class="sm">숫자 아래 회색 줄은 왜 이 숫자인지 알려 주는 근거예요.</p><p>아래 {{p:수업 시작 ›}}을 눌러요.</p>`,
        tap:['{{p:수업 시작 ›}} 누르기','수업 전에 컨디션을 고르는 화면으로 가요.']});
      return ttGo(t,el,{prog:2,key:'2q',w:430,html:`<h4>종목 넣기 완료</h4><p>오늘 할 무게·횟수가 들어갔어요.</p><p><mark>수업에서 적은 숫자는 다음 수업 준비로 이어져요.</mark> ${eg?`예를 들어 오늘 ${esc(jo(nm,'을','를'))} <b>${esc(eg[0])}으로 ${eg[1]}회</b> 했다고 적으면, 다음 수업 준비에서 ${esc(jo(nm,'을','를'))} 넣을 때 <b>${esc(eg[0])} × ${eg[1]}회</b>가 미리 채워져 있어요.`:'오늘 실제로 한 무게와 횟수를 적으면, 다음 수업 준비에서 같은 종목을 넣을 때 그 숫자가 미리 채워져 있어요.'} 지난번 무게를 수첩에서 찾지 않아도 돼요.</p><p>아래 {{p:수업 시작 ›}}을 눌러요.</p>`,
        tap:['{{p:수업 시작 ›}} 누르기','수업 전에 컨디션을 고르는 화면으로 가요.']})}
    if(r==='live'&&onS){if(modal)return true;
      // 컨디션 눌러 보기 (D142, 15:43 '컨디션에서 이렇게 눌러보라고 하고 이렇게 바뀐다는거 설명해야 해')
      if(!t.cs&&!(s.cond&&s.cond.sleep==='poor')){const el=ttQ('.chip[data-act="cond"][data-item="sleep"][data-v="poor"]');if(!el)return false;ttScroll(el);
        ttDraw({hole:ttRect(el),el,finger:'tap',prog:2,key:'2s0',w:360,html:`<h4>컨디션 고르기</h4><p>회원이 어젯밤 잠을 잘 못 잤다고 해 봐요. 수면에서 {{s:나쁨}}을 눌러요.</p>`});return true}
      if(!t.cs){t.cs=1;save()}
      if(t.cs===1){const h=ttArea({q:'h2',has:'오늘 무게',up:'.card'});
        const x=liveEx(s).find(e=>e.sets.some(st=>adjCls(st)));const st=x&&x.sets.find(st=>adjCls(st));
        const ch=st?`${esc(fwr(st.adj.from.w,st.adj.from.r,x.exId))} → {{cond:${esc(fwr(st.pw,st.pr,x.exId))}}}`:'';
        ttDraw({hole:h,dim:!h,block:false,prog:2,key:'2s1',w:400,html:`<h4>컨디션 때문에 바뀐 숫자</h4><p>수면이 '나쁨'이라 오늘 무게·횟수가 조금 가벼워졌어요${ch?`: ${ch}`:''}. 이렇게 바뀐 숫자는 <b class="c-cond">주황색</b>으로 보여요.</p><p class="sm">수업 중에 앞 세트 결과로 바뀐 숫자는 <b class="c-live">보라색</b>이에요. 곧 해 봐요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttWrapNext" data-v="cs">다음</button></div>`});return true}
      const el=ttQ('[data-act="startSession"]');if(!el)return false;
      return ttGo(t,el,{prog:2,key:'2s2',w:330,html:`<h4>수업 시작</h4><p>{{p:시작}}을 눌러요. 누른 시각부터 수업 시계가 가요.</p>`,tap:['{{p:시작}} 누르기','수업 화면으로 가요.']})}
    if(modal) return true;
    const el=r==='today'&&S.today===s.date?ttQ(`.pl-mid .blk[data-sid="${s.id}"]`):null;
    if(!el) return back('③ 수업 해 보기',`${md(s.date)} ${esc(s.time||'')} 수업을 열어요.`,'그 수업으로');
    ttScroll(el);
    return ttGo(t,el,{prog:2,key:'2t',w:380,html:`<h4>③ 수업 해 보기</h4><p>일정 화면과 캘린더에 방금 잡은 수업이 생겼어요. 바로 수업을 해 봐요. 수업 칸을 눌러요.</p>`,tap:['수업 칸 누르기','이 수업의 수업 준비가 열려요.']})}
  // 수업 중
  if(!(r==='live'&&onS)){if(modal)return true;return back('③ 수업 중','수업 화면으로 돌아가서 이어서 해요.','수업으로')}
  const ex=u=>s.exercises.find(e=>e.uid===u), lives=liveEx(s);
  const focus=u=>{if(UI.cur[s.id]!==u&&lives.some(e=>e.uid===u)){UI.cur[s.id]=u;UI.edit=null;setTimeout(()=>render({noSave:true}),0);return true}return false};
  // 한 일에 따라 넘긴다 (다른 길로 가도 막히지 않게)
  if(t.sub>=1&&t.sub<=3){const a=ex(t.xa);if(!a||a.status==='removed'||a.status==='swapped'){t.sub=0;t.ri=null}}
  if(!t.sub){const a=ex(t.xa);if(a&&t.ri!=null&&a.sets[t.ri]&&a.sets[t.ri].done){t.sub=1;save()}}
  if(t.sub===2&&ex(t.xa).sets.length>t.ns){t.sub=3;t.ns2=ex(t.xa).sets.length;save()}
  if(t.sub===3&&ex(t.xa).sets.length<t.ns2){t.sub=4;t.ne=s.exercises.length;UI.edit=null;save()}
  if(t.sub===4&&s.exercises.length>t.ne){t.sub=5;t.xb=s.exercises[s.exercises.length-1].uid;UI.exDrop=null;save()}
  if(t.sub===5){const b=ex(t.xb);if(b&&b.status==='swapped'){t.sub=6;t.xc=b.replacedBy;t.xd=tutDropPick(s,t);save()}else if(!b||b.status==='removed'){t.sub=4;t.ne=s.exercises.length;save()}}
  if(t.sub===6){if(!t.xd||!ex(t.xd))t.xd=tutDropPick(s,t);const d=ex(t.xd);if(!d||d.status==='removed')t.sub=7;else if(d.status==='swapped')t.xd=tutDropPick(s,t);if(t.sub===7){UI.exDrop=null;UI.ddOpen=null;save()}}
  syncStrip();
  const x=curEx(s), sub=t.sub||0;
  // 종목 ▾ 로 펼쳐서 + 종목 넣기 (종목 넣기 단계, 종목이 하나도 없을 때)
  const addFlow=(key,h4,p0)=>{
    if(modal==='addEx'){ttBeside({w:300,prog:2,key:key+'a',html:`<h4>종목 고르기</h4><p>하나 골라 {{p:넣기}}를 눌러요.</p>`});return true}
    if(modal) return true;
    if(UI.exDrop===s.id){const el=ttQ('.exdrop .dd-add');if(!el)return false;ttDraw({hole:ttRect(el),el,finger:'tap',prog:2,key:key+'d',w:340,html:`<h4>${h4}</h4><p>오늘 종목 목록이 펼쳐졌어요. 맨 아래 {{s:+ 종목 넣기}}를 눌러요.</p>`});return true}
    const el=ttQ('.dd-wrap>[data-act="exDrop"]');if(!el)return false;
    ttDraw({hole:ttRect(el),el,finger:'tap',prog:2,key,w:360,html:`<h4>${h4}</h4><p>${p0} 위의 {{b:${esc(el.textContent.trim())}}}를 눌러요.</p>`});return true};
  if(sub===0){
    if(!x) return addFlow('2l0x','종목 넣기','오늘 할 종목이 없어요.');
    if(modal) return true;
    if(t.xa!==x.uid||t.ri==null||!x.sets[t.ri]){t.xa=x.uid;t.ri=Math.max(0,x.sets.findIndex(st=>!st.done&&st.kind!=='warmup'));save()}
    const row=[...document.querySelectorAll('#app .excard .set-row')][t.ri]; if(!row) return false;
    const wrap=row.querySelector('input[data-f="r"]')?.closest('.numwrap'); const st=x.sets[t.ri]; const g=repRange(st.pr); const n=g?Math.max(1,g[0]-3):5;
    ttDraw({hole:ttRect(wrap||row),finger:'tap',prog:2,key:'2l0',w:390,html:`<h4>세트 기록</h4><p>회원이 ${setNo(x,t.ri)}세트를 ${isNum(st.pw)?esc(fw(st.pw,x.exId))+'으로 ':''}<b>${n}회</b>만 했다고 해 봐요. 횟수 칸에 <b>${numJo(n)}</b> 적어요.</p><p class="sm">※ 계획대로 했으면 오른쪽 {{p:그대로}}만 눌러도 돼요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttSub">다 적었어요</button></div>`});return true}
  if(sub===1){if(modal)return true;if(focus(t.xa))return true;
    const a=ex(t.xa); const rows=[...document.querySelectorAll('#app .excard .set-row')];
    const ch=a.sets.map((st,i)=>!st.done&&st.adj&&st.adj.by==='live'?i:-1).filter(i=>i>=0);
    const rr=(ch.length?ch:[t.ri]).map(i=>rows[i]&&ttRect(rows[i])).filter(Boolean); const h=rr.length?rr.reduce(ttUnion):null;
    const st1=a.sets[t.ri], stL=ch.length?a.sets[ch[0]]:null;
    const cEg=st1&&st1.adj&&st1.adj.by==='cond'?esc(fw(st1.pw,a.exId)):'주황', lEg=stL?esc(isNum(stL.pw)?fw(stL.pw,a.exId):fwr(stL.pw,stL.pr,a.exId)):'보라';
    const leg=`<div class="tt-leg"><div>{{cond:${cEg}}}<b>컨디션 때문에 바뀐 숫자</b><span>수업 시작에서 수면·피로·근육통을 '나쁨'으로 고르면</span></div><div>{{live:${lEg}}}<b>앞 세트 결과로 바뀐 숫자</b><span>앞 세트를 계획보다 무겁게 했거나, 횟수가 목표보다 3개 이상 많거나 2개 이상 적으면</span></div></div>`;
    ttDraw({hole:h,dim:!h,block:false,prog:2,key:'2l1',w:440,html:`<h4>앞 세트 결과로 바뀐 숫자</h4><p>${stL?`${setNo(a,t.ri)}세트 결과에 맞춰 남은 세트가 {{live:${esc(fwr(stL.pw,stL.pr,a.exId))}}}${roJo(fwr(stL.pw,stL.pr,a.exId))} 바뀌었어요.`:'이번엔 목표와 비슷하게 해서 남은 세트는 그대로예요.'}</p>${leg}<div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttSub2">다음</button></div>`});return true}
  if(sub===2){if(modal)return true;if(focus(t.xa))return true;const el=ttQ('.excard [data-act="addSet"]');if(!el)return false;
    ttDraw({hole:ttRect(el),el,finger:'tap',prog:2,key:'2l2',w:360,html:`<h4>세트 넣기</h4><p>계획보다 한 세트 더 하면 {{s:+ 세트}}를 눌러요. 맨 아래 세트와 같은 숫자로 한 줄이 생겨요.</p>`});return true}
  if(sub===3){
    if(modal) return true; if(focus(t.xa))return true;
    // D159: 세트 빼기도 종목 빼기처럼 줄을 밀어서
    const rs=[...document.querySelectorAll('#app .excard .sr-row')]; const row=rs[rs.length-1]; if(!row) return false;
    const del=row.classList.contains('open-r')?row.querySelector('.dd-del.r'):row.classList.contains('open-l')?row.querySelector('.dd-del.l'):null;
    if(del){ttDraw({hole:ttRect(del),el:del,finger:'tap',prog:2,key:'2l3d',w:300,html:`<h4>세트 빼기</h4><p>{{d:−}}를 눌러요.</p>`});return true}
    ttDraw({hole:ttRect(row),finger:'swipe',prog:2,key:'2l3',w:360,html:`<h4>세트 빼기</h4><p>잘못 넣은 세트는 종목처럼 밀어서 빼요. 방금 생긴 세트 줄을 왼쪽으로 밀어요. 빼기 {{d:−}}가 나와요.</p>`});return true}
  if(sub===4) return addFlow('2l4','종목 넣기','수업 중에 종목을 더 하려면');
  if(sub===5){
    if(modal==='exMenu'){ttBeside({w:300,prog:2,key:'2l5m',only:'[data-type="swap"]',html:`<h4>종목 메뉴</h4><p>{{b:다른 종목으로 바꾸기}}를 눌러요.</p>`});return true}
    if(modal==='swap'){ttBeside({w:300,prog:2,key:'2l5s',only:'[data-v="today"],[data-act="exqClear"]',html:`<h4>바꿀 종목</h4><p>하나 골라 {{p:오늘만 바꾸기}}를 눌러요.</p><p class="sm">※ '루틴 틀에도 바꾸기'는 루틴이 있을 때 다음 수업부터도 바꿔요.</p>`});return true}
    if(modal) return true;
    if(focus(t.xb)) return true;
    const el=ttQ('.excard [data-type="exMenu"]');if(!el)return false;
    ttDraw({hole:ttRect(el),el,finger:'tap',prog:2,key:'2l5',w:360,html:`<h4>종목 바꾸기</h4><p>기구가 차 있으면 다른 종목으로 바꿔요. 종목 이름 오른쪽 {{…}}을 눌러요.</p>`});return true}
  if(sub===6){
    if(modal) return true;
    if(UI.exDrop!==s.id){const el=ttQ('.dd-wrap>[data-act="exDrop"]');if(!el)return false;
      ttDraw({hole:ttRect(el),el,finger:'tap',prog:2,key:'2l6',w:360,html:`<h4>종목 빼기</h4><p>오늘 못 하는 종목은 목록에서 빼요. 위의 {{b:${esc(el.textContent.trim())}}}를 눌러요.</p>`});return true}
    const row=ttQ(`.exdrop .dd-row[data-uid="${t.xd}"]`);if(!row)return false;const dn=esc(EX(ex(t.xd).exId).name);
    const del=row.classList.contains('open-r')?row.querySelector('.dd-del.r'):row.classList.contains('open-l')?row.querySelector('.dd-del.l'):null;
    if(del){ttDraw({hole:ttRect(del),el:del,finger:'tap',prog:2,key:'2l6d',w:300,html:`<h4>종목 빼기</h4><p>{{d:−}}를 눌러요.</p>`});return true}
    ttDraw({hole:ttRect(row),finger:'swipe',prog:2,key:'2l6s',w:340,html:`<h4>종목 빼기</h4><p>${dn} 줄을 왼쪽으로 밀어요. 빼기 {{d:−}}가 나와요.</p><p class="sm">줄 왼쪽 ⠿를 잡고 끌면 순서가 바뀌어요.</p>`});return true}
  if(modal) return true;
  if(tutAuto(t,s)){setTimeout(()=>render({noSave:true}),0);return true}
  const el=ttQ('.top [data-act="go"][data-to="summary"]');if(!el)return false;
  return ttGo(t,el,{prog:2,key:'2l7',w:400,html:`<h4>③ 수업 마무리</h4><p>무게·횟수 적기, 세트 넣기·빼기, 종목 넣기·바꾸기·빼기를 다 해 봤어요. 뺀 종목은 위의 '종목 ▾'에서 다시 살릴 수 있어요.</p><p class="sm">남은 세트는 제가 채워 뒀어요. 컨디션 때문에 낮춘 세트는 해 보니 괜찮아서 원래 계획대로 했다고 넣었어요. 실제 수업에서는 세트마다 {{p:그대로}}를 누르거나 숫자를 고쳐요.</p><p>이제 위의 {{p:마무리}}를 눌러요.</p>`,tap:['{{p:마무리}} 누르기','오늘 수업을 돌아보는 화면으로 가요.']});
}
/* ④ 마무리 보기: 트레이너가 보는 마무리와 회원에게 보여 주는 화면을 따로 보여 주고, 회원 화면은 무엇이 있어 같이 보기 좋은지 말한다 */
function ttArea(spec){const app=document.getElementById('app');const el=coachFind(app,spec);if(!el)return null;ttScroll(el);let h=ttRect(el);
  if(spec.pair&&el.nextElementSibling)h=ttUnion(h,ttRect(el.nextElementSibling));
  const H=app.offsetHeight;if(h.h>H*.5)h={x:h.x,y:h.y,w:h.w,h:H*.42};return h}
function tutWrap(t,s,r,onS,modal){
  if(modal) return true;
  if(!onS||!['summary','show','nextplan'].includes(r)){ttDraw({dim:true,prog:3,key:'3x',html:`<h4>④ 마무리 보기</h4><p>오늘 수업 마무리로 돌아가요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttGoSes">마무리로</button></div>`});return true}
  if(r==='summary'){
    if(!t.ss){const h=ttArea({q:'.gp',has:'한 것',pair:1});
      ttDraw({hole:h,dim:!h,block:false,prog:3,key:'3s',w:430,html:`<h4>④ 트레이너가 보는 마무리</h4><p>회원이 간 뒤 1분이면 오늘 수업을 확인해요. <mark>오늘 한 것</mark>은 지난번 같은 루틴과 나란히 있고, <mark>계획과 다른 것</mark>에는 방금 넣고 바꾸고 뺀 종목이 남아요. 최고 기록과 주의사항에 넣을 것도 여기 있어요.</p><p class="sm">종목 줄을 누르면 수업 화면으로 돌아가 숫자를 고칠 수 있어요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttWrapNext" data-v="ss">다음</button></div>`});return true}
    const el=ttQ('.actbar [data-act="go"][data-to="show"]');if(!el)return false;
    return ttGo(t,el,{prog:3,key:'3s2',w:380,html:`<h4>회원에게 보여 주기</h4><p>{{b:회원에게 보여 주기}}를 눌러 회원과 같이 볼 화면을 열어요.</p>`,tap:['{{b:회원에게 보여 주기}} 누르기','회원과 같이 볼 화면이 열려요.']})}
  if(r==='show'){
    // 회원 화면은 두 번에 나눠 그 자리를 밝히며 무엇이 있는지 말한다 (2026-12-01 이현아님: 회원과 같이 보면서 이야기할 수 있어서 좋아)
    if(!t.sv){const h=ttArea({q:'.f-cap',has:'Ⅰ.',pair:1});
      ttDraw({hole:h,dim:!h,block:false,prog:3,key:'3v',w:440,html:`<h4>회원에게 보여 주는 화면</h4><p>화면을 회원 쪽으로 돌려 같이 봐요. 맨 위 <mark>오늘의 결과</mark>에는 종목마다 오늘 가장 무거운 세트가 큰 글씨로 있고, 지난번과 견준 변화와 최고 기록 표시가 붙어요.</p><p class="sm">${(()=>{const pv=S.sessions.filter(x=>x.memberId===s.memberId&&x.status==='completed'&&x.id!==s.id&&x.date<s.date).sort(byDate).pop();return pv?`지난번 칸은 예시로 넣은 ${md(pv.date)} 수업과 견준 거예요. 실제로는 수업이 쌓일수록 채워져요.`:"첫 수업이라 지난번 칸은 '처음'이에요. 수업이 쌓일수록 채워져요."})()}</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttWrapNext" data-v="sv">다음</button></div>`});return true}
    if(t.sv===1){const h=ttArea({q:'.f-row2'});
      ttDraw({hole:h,dim:!h,block:false,prefer:'above',prog:3,key:'3v1',w:540,html:`<h4>오늘 쓴 근육 · 무게 흐름</h4><p><mark>오늘 쓴 근육</mark>은 한 세트 수만큼 진하게 칠한 몸 그림이고, <mark>무게 흐름</mark>은 종목을 누르면 그동안 무게가 어떻게 바뀌었는지 보여 주는 그래프예요.</p><p>메모·특이사항·트레이너 판단은 이 화면에 안 나와서 그대로 보여 줘도 돼요. "오늘은 다리를 이만큼 썼어요, 스쿼트는 처음보다 이만큼 늘었어요" 하고 <mark>회원과 같이 보면서 이야기하기 좋아요.</mark></p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttWrapNext" data-v="sv">다음</button></div>`});return true}
    const el=ttQ('.actbar [data-act="go"][data-to="nextplan"]');if(!el)return false;
    return ttGo(t,el,{prog:3,key:'3v2',w:380,html:`<h4>다음 PT 계획 열기</h4><p>다 봤으면 {{p:다음 PT 계획 ›}}을 눌러요. 회원이 간 뒤에 정해도 돼요.</p>`,tap:['{{p:다음 PT 계획 ›}} 누르기','다음 수업을 정하는 화면으로 가요.']})}
  const el=ttQ('.actbar [data-act="finish"]');if(!el)return false;
  return ttGo(t,el,{prog:3,key:'3n',w:400,html:`<h4>다음 PT 계획</h4><p>다음 수업 무게·횟수와 다음 PT 날짜를 정하는 곳이에요. 여기서 정한 것은 <mark>다음 수업 준비에 저절로</mark> 들어가요.</p><p>지금은 {{p:끝내기}}를 눌러 오늘 수업을 저장해요.</p>`,tap:['{{p:끝내기}} 누르기','오늘 수업이 저장돼요.']});
}
function drawHello(){
  const P=S.profile; const nm=P.name?esc(P.name)+'님':'트레이너님'; const empty=!S.members.length;
  ttDraw({dim:true,cls:'hello',key:'hello',w:390,kb:136,kbPose:'hello',at:null,html:`<p>안녕하세요, ${nm}! 👋 저는 GYMNOTE 캐릭터 <b>케틀벨</b>이에요. 수첩에 적던 무게·횟수·메모를 여기 모아 두면, <mark>다음 수업 준비를 제가 같이 챙겨 드려요.</mark></p>
   <p>처음엔 기능이 많아 보여도, 익숙해지면 수첩을 넘길 일이 없어질 거예요. 모르는 게 생기면 언제든 <mark>오른쪽 위</mark> {{?}}를 눌러 주세요. 제가 나와서 그 화면을 알려 드릴게요.</p>
   <div class="btns">${empty||UI.tutAgain?`<button class="tt-b l" data-act="ttSolo">혼자 둘러볼게요</button><span class="sp"></span><button class="tt-b" data-act="ttStart">같이 해 볼래요</button>`:`<span class="sp"></span><button class="tt-b" data-act="ttSolo">알겠어요</button>`}</div>
   ${isGuest()?'<p class="sm">여기서 넣는 회원과 수업은 연습용이 아니라 그대로 남아요. 나중에 계정을 만들면 그대로 옮겨 가요.</p>':''}`});
  // 짐선생은 다른 안내처럼 왼쪽 아래, 말풍선은 그 오른쪽 아래 (D154)
  document.querySelector('#app .nav-help')?.classList.add('glow');
}
function drawEnd(){
  const g=isGuest();
  ttDraw({dim:true,key:'end',w:440,kb:136,kbPose:'party',html:`<h4>첫 수업 완료 🎉</h4><p>회원 넣기 → PT 잡기 → 수업 → 마무리까지 해 봤어요. <mark>넣은 회원과 오늘 수업 기록은 그대로 남아 있어요.</mark> 일정 화면의 최근 수업 기록에서 다시 볼 수 있어요.</p>
   <p>다음 수업부터는 오늘 적은 무게·횟수가 수업 준비에 미리 채워져요. 자주 하는 종목은 회원 기록부 위 '루틴 틀'에 묶어 두면 PT를 잡을 때 저절로 들어가요.</p>
   ${g?'<p>계정을 만들면 지금 기록을 그대로 옮기고, 다른 기기에서도 이어서 써요.</p>':''}
   ${S.sessions.some(isTutEx)?`<p class="sm">회원 기록부에 예시로 넣은 지난 수업 ${S.sessions.filter(isTutEx).length}번('예시' 표시)은 그대로 둬도 되고, <button class="tt-b g" data-act="ttClearEx">예시 수업 지우기</button>로 지워도 돼요.</p>`:''}
   <p>방금 저장한 수업은 <b>검색</b>에서도 찾을 수 있어요. 아래 {{p:방금 수업 찾아보기}}를 누르면 회원 이름과 '오늘'로 찾은 결과를 바로 보여 줘요.</p>
   <div class="btns"><button class="tt-b g" data-act="ttEnd" data-v="search">방금 수업 찾아보기</button>${g?'<button class="tt-b g" data-act="ttEnd">계속 둘러보기</button><span class="sp"></span><button class="tt-b" data-act="ttEnd" data-v="signup">계정 만들기</button>':'<span class="sp"></span><button class="tt-b" data-act="ttEnd">시작하기</button>'}</div>
   <p class="sm">다음에 막히면 오른쪽 위 {{?}}를 눌러 주세요.</p>`});
}
ACT.ttSolo=()=>{S.profile.hello=true;UI.helloAgain=false;UI.tutAgain=false;save();render()};
ACT.ttStart=()=>{UI.kbProg=null;S.profile.hello=true;UI.helloAgain=false;UI.tutAgain=false;S.profile.tut={step:0,n0:S.members.length};UI.ttHold=Date.now()+900;save();home('members')};
ACT.ttSkip=()=>{S.profile.tut='skip';save();render()};
/* 따라 하며 본 화면은 화면 첫 안내를 건너뛴다 */
ACT.ttEnd=d=>{S.profile.tut='done';S.profile.coach=S.profile.coach||{};for(const k of ['today','members','member','prep','start','live','summary','show','nextplan'])S.profile.coach[k]=true;save();
  if(d.v==='signup'){UI.route={name:'auth'};UI.cur.authTab='signup';UI.cur.authMsg='';render({noSave:true})}
  else if(d.v==='search'){const s0=S.sessions.filter(x=>x.status==='completed').sort((a,b)=>a.date<b.date?1:-1)[0];const m=s0&&M(s0.memberId);
    go('search');const q=m?`${m.code} ${s0.date===todayIso()?'오늘':md(s0.date)}`:'';if(q){UI.search=q;setTimeout(()=>{const el=document.querySelector('#app [data-k="search"]');if(el){el.value=q;delete UI.draft.search;ACT.doSearch()}},60)}}
  else render()};
ACT.ttGoMember=()=>{const t=S.profile.tut;if(t&&t.mid)go('member',{mid:t.mid})};
ACT.ttGoSes=()=>{const t=S.profile.tut;const s=t&&SES(t.sid);if(!s)return;if(t.step===3)go('summary',{sid:s.id});else go(openSessionRoute(s),{sid:s.id})};
/* ③-1 '다 적었어요': 세트를 하나라도 적었으면 다음 (입력칸을 떠날 때 바로 저장되므로 그 뒤에 본다) */
ACT.ttSub=()=>{const t=S.profile.tut;if(!t||t.step!==2)return;const s=SES(t.sid);const a=s&&s.exercises.find(e=>e.uid===t.xa);
  if(!a||!a.sets.some(st=>st.done))return ACT.ttNudge();t.sub=1;save();render()};
/* ③-2 바뀐 숫자를 봤으면 세트 넣기로 */
ACT.ttSub2=()=>{const t=S.profile.tut;if(!t||t.step!==2)return;const s=SES(t.sid);const a=s&&s.exercises.find(e=>e.uid===t.xa);if(!a)return;t.sub=2;t.ns=a.sets.length;save();render()};
/* 진행 줄에서 한 단계를 누르면: 그 단계부터 다시 (D142, 15:43 '회원넣기부터 다시 하고 싶어서 누르면 다시 거기로 돌아가줘.
   돌아가기 전에 모달로 여기로 돌아갈건지+지금까지 만든건 저장되지 않는다는 말도 넣어서 표시하고 ! 좌버튼 취소, 우버튼 확인') */
ACT.ttRedo=d=>{const t=S.profile.tut;if(!t||typeof t!=='object'||!(+d.v<t.step))return;UI.help=false;UI.exDrop=null;UI.edit=null;UI.modal={type:'ttRedo',n:+d.v};render()};
MOD.ttRedo=o=>{const n=+o.n;const what=['넣은 회원과 PT, 수업 기록','잡은 PT와 수업 기록','적은 수업 기록'][n];
  return `<h3>${'①②③④'[n]} ${TUT_STEPS[n]}부터 다시 할까요?</h3><p class="small" style="margin:6px 0 0">지금까지 따라 하며 만든 ${what||'것'}은 저장되지 않아요.</p><div class="row ds-btns">${btn('취소','closeModal')}${btn('확인','ttRedoGo',{v:n},'primary')}</div>`};
ACT.ttRedoGo=d=>{const t=S.profile.tut;if(!t||typeof t!=='object')return;const n=+d.v;UI.modal=null;UI.exDrop=null;UI.edit=null;UI.ddOpen=null;UI.ttLast=null;
  if(n===0){if(t.mid){S.sessions=S.sessions.filter(x=>x.memberId!==t.mid);S.members=S.members.filter(x=>x.id!==t.mid)}
    S.profile.tut={step:0,n0:S.members.length};UI.ttHold=Date.now()+900;save();home('members');return}
  if(n===1){if(t.sid)S.sessions=S.sessions.filter(x=>x.id!==t.sid);S.profile.tut={step:1,mid:t.mid,n0:t.n0};save();go('member',{mid:t.mid});return}
  const s=SES(t.sid);if(!s)return;
  for(const k of Object.keys(s))if(!['id','memberId','date','time','templateId'].includes(k))delete s[k];
  Object.assign(s,{status:'planned',cond:null,cautionChecks:{},goal:'',memo:'',observations:[],nextTargets:{},exercises:[]});
  {const m=M(s.memberId),tp=m&&tplOf(m,s.templateId);if(tp){const prev=[];for(const it of tp.items){const y=planExercise(m,it,s.date,s.templateId,prevCtx(prev));s.exercises.push(y);prev.push(y)}}} // 루틴이 있으면 다시 채운다 (D162)delete UI.cur[s.id];
  S.profile.tut={step:2,mid:t.mid,sid:t.sid,n0:t.n0,sub:0};S.today=s.date;save();home('today')};
ACT.ttWrapNext=d=>{const t=S.profile.tut;if(!t||typeof t!=='object')return;t[d.v]=(t[d.v]||0)+1;save();render()};
ACT.ttNudge=()=>{const b=document.querySelector('#app .tt-bub, #app .tt-tap .cm-card');if(!b)return;b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')};

/* ---------- 화면별 첫 안내 한 장 (D127, 2026-11-30 이현아님 고름: '한 장만, 자세히는 ?') ----------
   처음 여는 화면에서 정상 화면이 먼저 보이고(0.7초), 천천히 어두워지며 짐선생이 들어와 '이 화면이 무엇에 좋은지' 한 장으로 말한다.
   눈에 보이는 이름을 읽어 주지 않고, 입력하면 어디에 이어지는지(가치)를 말한다(피드백 12·22·23번). 자세한 사용법은 ? 도움말.
   본 화면은 S.profile.coach[key] 에 남긴다(예전 여러 장 안내와 같은 표시). q = 밝힐 곳, has = 그 안 글자, up = 넓혀 밝힐 상자 */
const FIRST={
 today:{q:'.pl-mid',t:'일정',w:390,d:'오늘 할 PT가 시간순으로 있어요. 수업 칸을 누르면 <mark>지난 기록으로 미리 채운 수업 준비</mark>가 열려서, 수업 전에 회원 기록부를 따로 찾아볼 필요가 없어요.'},
 members:{q:'[data-act="newMember"]',t:'회원',w:380,d:'회원마다 <mark>PT 일정과 운동 기록을 한곳에</mark> 모아 둬요. {{p:+ 회원}}으로 넣고, 회원 이름을 누르면 그 회원의 기록부가 열려요.'},
 member:{q:'.f-cap',has:'Ⅱ.',pair:1,t:'회원 기록부',w:420,img:['goal','수업 준비 맨 위'],d:'이 회원의 기본 정보, 지난 수업, 다음 PT, 누적 수업 횟수를 한 장에서 관리해요. 특히 여기 적은 <mark>주의사항과 다음에 확인할 것은 수업 준비 화면 맨 위에 저절로</mark> 떠서, 수업 전에 기록부를 다시 열지 않아도 돼요.'},
 templates:{q:'[data-act="tplNew"]',t:'루틴 틀',w:400,d:'자주 하는 운동 묶음을 루틴으로 저장해 두면, <mark>다음 PT를 잡을 때 고른 루틴의 종목이 수업 준비에 저절로</mark> 들어가요. 맨 위에 분할법(예: 3분할)을 적어 두면 루틴이 그 순서대로 돌아가요.'},
 prep:{q:'.prep-head',t:'수업 준비',w:430,d:'지난 수업 기록을 보고 오늘 할 무게·횟수를 정하는 곳이에요. 앱이 지난 기록으로 먼저 채운 값은 {{tag:제안}}이고, <b>오늘</b> 칸을 누르면 어떤 기록을 참고했는지 볼 수 있어요. <mark>최종 계획은 트레이너가</mark> 숫자를 눌러 정해요.'},
 start:{q:'h2',has:'컨디션',up:'.card',t:'수업 시작',w:380,d:'수업 전에 회원 컨디션을 골라요. 수면·피로·근육통이 나쁨이면 <mark>오늘 무게·횟수 제안이 조금 가벼워지고</mark>, 바뀐 숫자는 {{cond:주황색}}으로 보여요.'},
 live:{q:'.sets',t:'수업 중',w:390,d:'세트마다 한 번씩 누르면 기록이 쌓여요. 계획대로 했으면 <b>그대로</b>만, 다르면 그 자리에서 숫자를 고쳐요. <mark>오늘 기록은 다음 수업 준비에 그대로</mark> 쓰여요.'},
 summary:{q:'.gp',has:'한 것',t:'마무리',w:390,d:'오늘 한 것을 지난번 같은 루틴과 나란히 봐요. 기대보다 덜 나온 세트는 까닭을 남겨 두면 <mark>다음 PT 계획을 세울 때 참고</mark>가 돼요.'},
 nextplan:{q:'h2',has:'다음 PT 날짜',up:'.card',t:'다음 PT 계획',w:390,d:'다음 수업을 미리 정해요. 여기서 정한 <mark>다음 목표와 확인할 것은 다음 수업 준비에 저절로</mark> 들어가요.'},
 show:{q:'.f-cap',has:'Ⅰ.',pair:1,t:'회원 안내서',w:380,d:'회원에게 그대로 보여 주는 안내서예요. 오늘 결과와 지난번보다 나아진 것을 <mark>회원이 한눈에</mark> 볼 수 있어요.'},
 history:{q:'.gp, .list',t:'수업 기록',w:380,d:'이 회원이 받은 모든 수업이에요. 확인하고 싶은 수업을 누르면 <mark>그날 종목별 세트 기록</mark>이 열려요.'},
 search:{q:'.sx-box',t:'검색',w:420,img:['search','찾은 뒤'],d:'말하듯 적으면 AI가 회원·기간·종목을 알아듣고 <mark>저장된 기록 가운데 맞는 것만</mark> 찾아 줘요. 예: <b>김서연 지난달 벤치프레스</b>, <b>김서연 9/15랑 9/22 비교</b>. 아래 밑줄 친 추천을 누르면 바로 찾아져요.'},
 settings:{q:'.st-side, .st-list',t:'설정',w:380,d:'백업, 세트 기준, 운동 종목, 화면 모양을 여기서 내게 맞춰요.'}};
function drawFirst(key){
  const F=FIRST[key]; if(!F) return false; const app=document.getElementById('app');
  const f=UI.first&&UI.first.key===key?UI.first:null;
  if(!f||!f.on){ // 정상 화면을 먼저 보여 주고 0.7초 뒤에
    if(!f) UI.first={key,t:setTimeout(()=>{const g=UI.first;if(g&&g.key===key&&!UI.modal&&!UI.help&&coachKey()===key){g.on=true;render({noSave:true})}},700)};
    return false}
  const el=F.q?coachFind(app,F):null; if(el) ttScroll(el);
  let hole=el?ttRect(el):null;
  if(hole&&F.pair&&el.nextElementSibling) hole=ttUnion(hole,ttRect(el.nextElementSibling));
  if(hole&&hole.h>app.offsetHeight*.62) hole={x:hole.x,y:hole.y,w:hole.w,h:Math.min(hole.h,app.offsetHeight*.45)};
  ttDraw({hole,dim:!hole,block:false,cls:'first',key:'first-'+key,w:F.w||380,kb:102,
    html:`<h4>${esc(F.t)}</h4><p>${F.d}</p>${F.img?coachImg(F.img[0],F.img[1]):''}<div class="btns"><button class="tt-b g" data-act="firstMore">자세히 보기</button><span class="sp"></span><button class="tt-b" data-act="firstOk">알겠어요</button></div><p class="sm">나중에 다시 보려면 오른쪽 위 {{?}}를 눌러요.</p>`});
  document.querySelector('#app .nav-help')?.classList.add('glow');
  return true;
}
ACT.firstOk=()=>{const k=UI.first&&UI.first.key;if(k){S.profile.coach=S.profile.coach||{};S.profile.coach[k]=true;save()}UI.first=null;render()};
ACT.firstMore=()=>{const k=UI.first&&UI.first.key;if(k){S.profile.coach=S.profile.coach||{};S.profile.coach[k]=true;save()}UI.first=null;UI.help={};render()};

/* ---------- ? 도움말 (D127): 이 화면 설명 + 다른 도움말 목록 + 따라 하기 처음부터 (피드백 9·13번) ----------
   [이름, 무엇에 좋은지, 하는 법(눌러서 생기는 일까지), 결과 그림] */
/* 검색 도움말 (2026-12-02 이현아 '검색 페이지 AI 설명 제대로'): 찾기 전 → 적기 → 찾기 → 알아들은 조건 → 결과 → 원본, 없을 때까지 (피드백 F17·41번) */
const SEARCH_STEPS=['① 처음에는 빈 검색 칸과 밑줄 친 <b>추천</b>만 있어요. 추천은 내 실제 기록에서 골라요',
 '② 문장을 적고 {{p:찾기}}를 누르면 위에 <b>알아들은 조건</b>이 나와요(회원·기간·종목·낱말). 생각과 다르면 문장을 고쳐 다시 찾아요',
 '③ 아래 결과 줄에 날짜, 루틴, 그날 세트, 수첩에 적힌 원문이 같이 있어요. 줄을 누르면 그날 수업 기록지가 열려요',
 '④ 맞는 기록이 없으면 <b>찾은 기록이 없어요</b>라고만 나와요. 없는 기록을 만들지 않아요',
 '알아듣는 말: 회원 이름이나 부르는 이름(김서연 → 서연) · 기간(지난달, 이번 주, 최근 2주, 11월, 어제) · 날짜(9/15, 9월 15일) · 부위(하체, 가슴, 등) · <b>지난번 · 저번 · 마지막</b>(가장 최근 한 번) · 메모 낱말(무릎, 발판)',
 '날짜를 두 개 적으면(예: <b>김서연 9/15랑 9/22 비교</b>) 두 날의 종목을 <b>나란히 보기</b> 표로 보여 줘요. 좋아졌다 · 나빠졌다는 판단은 하지 않아요',
 '같은 종목의 다른 이름(예: 벤치프레스 = 플랫 벤치 프레스 = 바벨 체스트 프레스)도 같이 찾아요. 다른 이름은 설정 › <b>운동 종목</b> › <b>다른 이름</b> 칸에서 고쳐요. 같은 운동인지 확실하지 않은 종목은 <b>다른 이름으로 적힌 비슷한 종목</b>에 따로 나와요',
 'AI가 하는 일: 계정에 로그인해 있으면 AI가 문장을 찾기 조건으로 바꿔요. 회원 이름은 검색마다 <b>회원1</b>처럼 바꿔 보내고, 수업 기록과 메모는 보내지 않아요. 기록을 찾아 보여 주는 일은 기기 안에서 해요',
 'AI에 닿지 않을 때(인터넷이 끊겼거나 가입 전 둘러보기)는 기기 안 규칙으로 같은 말을 알아들어요. 결과 위 작은 글에 어느 쪽으로 읽었는지 나와요'];
const HELP={
 today:['일정','오늘 할 PT를 시간순으로 보고, 수업 칸에서 바로 수업 준비로 가요.',['<b>가운데 수업 칸</b>을 누르면 그 회원의 수업 준비가 열려요','<b>왼쪽 캘린더</b>에서 날짜 아래에 {{dot}}처럼 점이 있으면 그날 PT가 잡혀 있다는 뜻이에요. 날짜를 누르면 그날 수업이 가운데에 나와요','<b>오른쪽 위 최근 30일 수업 현황</b>은 완료·취소·미출석 횟수예요','<b>최근 수업 기록</b>에서 수업을 누르면 그날 기록이 열려요. 완료·취소·미출석 버튼을 누르면 그 상태의 수업만 남아요','수업 칸의 {{…}}에서 수업을 옮기거나, 취소·미출석으로 남겨요'],['today','일정 화면']],
 members:['회원','회원마다 PT 일정과 운동 기록을 한곳에서 관리해요.',['{{p:+ 회원}}을 누르고 이름(또는 부르는 이름)과 목표를 적은 뒤 <b>넣기</b>를 눌러요','넣으면 그 회원의 <b>회원 기록부</b>가 바로 생겨요','회원 이름을 누르면 회원 기록부가 열려요']],
 member:['회원 기록부','회원 한 명의 정보와 기록을 한 장에서 관리해요.',['<b>Ⅰ. 회원 정보</b>에서 첫 수업, 마지막 수업, 다음 PT, 누적 수업 횟수와 회차를 봐요','<b>Ⅱ. 특이사항 · 목표</b>에 적은 주의사항과 다음에 확인할 것은 수업 준비 화면 맨 위에 저절로 떠요. 확인한 것은 지워지지 않고 <b>확인 완료</b>로 남아요','<b>Ⅲ. 운동 기록</b>에서 종목별로 최근 수업의 무게·횟수·세트를 이전 수업과 비교해요. 무게 변화 그래프는 회원에게 첫 기록보다 얼마나 늘었는지 보여 줄 때 좋아요','<b>Ⅳ. 다음 PT 계획</b>에서 다음 PT를 잡으면 고른 루틴의 종목이 수업 준비에 들어가요','<b>Ⅴ. PT 일지</b>에는 수업마다 종목이 한 줄씩, 세트가 한 칸씩 다 보여요. 수업을 누르면 그날 수업 기록지가 열려요','지난 종목을 다음 PT 계획에 그대로 넣으려면 <b>수업 기록</b>에서 수업을 펼쳐 종목을 눌러요','※ 무게·횟수가 늘거나 준 까닭은 앱이 판단하지 않아요. 트레이너가 회원 상태를 보고 판단해요'],[['goal','수업 준비 맨 위'],['log0','PT 일지 한 줄'],['log2','누르면 → 수업 기록지 세트 표']]],
 templates:['루틴 틀','자주 하는 종목 묶음을 루틴으로 저장해 수업 준비 시간을 줄여요.',['{{p:+ 루틴}}으로 루틴을 만들고 이름을 적어요 (예: 하체, 밀기)','{{s:+ 종목}}으로 종목을 넣고 역할(메인·보조·마무리)과 세트 방식을 골라요','맨 위 <b>분할법</b>에 전체 구성(예: 3분할)을 적어요. 다음 PT를 잡으면 루틴 순서대로 다음 루틴이 골라져요','회원을 넣을 때 <b>회원 유형</b>을 고르면 트레이너 수첩에 자주 나온 루틴으로 <b>기본 틀</b>이 미리 들어가요. 처음·고령·쉬다가 다시는 전신 2분할, 꾸준히는 상·하체를 추천해요. 종목은 국제 기준(ACSM 2026)의 상체·하체 밀기·당기기 묶음으로 넣어요','수업에서 종목을 넣거나 빼면 마무리에서 끝낼 때 루틴 틀도 그대로 맞춰져요. 그대로 두려면 마무리의 \'그대로 두기\'를 눌러요. \'오늘만\' 바꾼 종목과 시간·컨디션·통증으로 뺀 종목은 안 바뀌어요','무게·횟수는 여기서 안 정해요. 수업 준비에서 지난 기록으로 채워져요','※ 루틴을 지워도 그 루틴으로 한 지난 수업 기록은 남아요'],['tpl','루틴 틀']],
 prep:['수업 준비','지난 수업 기록을 보고 오늘 할 무게·횟수를 정해요.',['맨 위 <b>수업 전에 볼 것</b>에는 주의사항, 다음에 확인할 것, 목표, 지난 수업 중 적혀 있는 것만 나와요. 14일 넘게 쉬었으면 <b>n일 전</b>이 주황색이에요','표는 왼쪽부터 <b>지난 수업 → 오늘 → 세트</b> 칸이에요. <b>오늘</b> 칸에는 지난번과 견준 {{up}} {{keep}} {{down}}이 보이고, 기록이 없으면 {{find}}예요','미리 채운 무게·횟수는 앱의 {{tag:제안}}이에요. <b>오늘</b> 칸을 누르면 어떤 기록을 참고했는지 보여요','숫자를 누르면 고칠 수 있고, 고친 값이 <b>오늘의 계획</b>이 돼요','기록이 없거나 14일 넘게 쉰 회원은 맨 앞에 <b>시험</b> 세트(5회)를 넣어요. 해 보고 여유 횟수를 고르면 남은 본세트(10회 이하)에 오늘 후보가 채워져요','종목 오른쪽 {{…}}을 누르면 근거 보기, 종목 바꾸기, 계획에서 빼기를 할 수 있어요','준비가 끝나면 아래 <b>수업 시작</b>을 눌러요','※ 제안은 컨디션을 \'평소\'로 보고 채워요. 무게 칸의 ?는 아직 무게를 안 정했다는 뜻이에요'],['prep','수업 준비']],
 start:['수업 시작','수업 전에 컨디션을 골라 오늘 제안을 맞춰요.',['컨디션이 나쁘면 오늘 무게·횟수 제안이 조금 가벼워져요. 통증은 숫자를 바꾸지 않아요','<b>지난 수업 뒤</b>에서 다음 날 일상 불편을 골라요. 숫자는 앱이 바꾸지 않고 유지·감량·증량은 트레이너가 정해요','위험 신호(예상보다 심한 근육통, 뚜렷한 힘 빠짐, 콜라색 소변)를 하나라도 고르면 운동을 멈추고 바로 진료를 안내해요 (CDC)','<b>시작</b>을 누른 시각부터 수업 시계가 가요']],
 live:['수업 중','세트마다 한 번씩 누르면 기록이 쌓여요.',['계획대로 했으면 <b>그대로</b>만 눌러요','다르면 그 자리에서 숫자를 고쳐요. 남은 세트가 다시 맞춰지고 {{live:보라색}}으로 보여요','시간이 빠듯하면 뺄 수 있는 종목에 표시가 붙어요','세트와 종목은 둘 다 줄을 옆으로 밀어 빨간 {{d:−}}로 빼요. 세트는 그 세트 줄, 종목은 위 종목 목록의 줄이에요. 빼고 나면 아래에서 이유를 고르거나 되돌려요']],
 summary:['마무리','오늘 수업을 돌아보고 다음 계획에 남겨요.',['오늘 한 것과 지난번 같은 루틴을 나란히 봐요. 최고 세트는 종목마다 가장 무거운 세트를 바로 전 수업과 견준 거예요(무게가 같으면 횟수로)','기록 안 한 종목은 다음 무게·횟수 채우기에 쓰지 않아요','<b>예상과 비교</b>의 예상은 바로 전에 이 종목을 한 날 최고 본세트로 구한 추정 1RM에서, 오늘 무게로 역할 기준 여유를 남기고 나올 횟수예요. 2회 이상 적으면 ▼, 3회 이상 많으면 ▲','▼ 세트는 까닭을 트레이너가 골라요. 다음 PT 계획을 세울 때 참고가 돼요. 앱은 까닭을 판단하지 않아요']],
 nextplan:['다음 PT 계획','다음 수업을 미리 정해요.',['목표를 넘은 종목에 표시가 있어요. 올릴 종목만 눌러요','다음 PT 날짜와 다음에 확인할 것을 여기서 남기면 다음 수업 준비에 저절로 들어가요','루틴은 차례대로 다음 것이 골라져 있어요. 끝내면 그 루틴의 무게·횟수가 미리 채워져요. 루틴이 없으면 종목은 그날 수업 준비에서 넣어요']],
 show:['회원 안내서','회원에게 그대로 보여 주는 안내서예요.',['오늘 한 세트마다 지난번 같은 세트와 견줘, 바뀐 것만 ▲ 초록(오름) · ▼ 빨강(내림)이 붙어요. 지난번이 없으면 −예요','<b>무게 변화</b> 그래프의 선 색은 횟수 구간(1~5 · 6~12 · 13 이상), 점 글자는 그날의 역할이에요','<b>오늘 쓴 근육</b>은 세트 수로 칠했어요(같이 쓰는 근육은 0.5세트). 기구와 근육의 짝은 일반 운동 지식으로 정한 예시라 트레이너 확인이 필요해요','메모·특이사항·트레이너 판단은 이 화면에 나오지 않아요']],
 history:['수업 기록','이 회원의 모든 수업 기록이에요.',['확인하고 싶은 수업을 누르면 그날 수업 기록지가 열려요','루틴별로 골라 볼 수 있어요','볼륨은 무게 × 횟수를 모두 더한 값이에요(워밍업은 빼고, 한쪽 무게는 두 배로). 종목마다 kg·lb·칸이 섞여 있어서 같은 회원의 주별 흐름을 볼 때만 써요'],[['log2','누르면 → 수업 기록지 세트 표']]],
 detail:['수업 기록지','그날 한 종목별 세트와 메모예요.',['<b>오늘 운동</b>은 세트마다 한 줄로 계획과 실제가 나란히 있어요. 세팅·메모·수첩 원문이 있으면 오른쪽에 메모 칸이 생겨요','<b>지난 PT 비교</b>는 같은 루틴 바로 전 수업에서 같은 종류·같은 순서 세트와 견줘요(1세트는 1세트, 백오프는 백오프). 바뀐 세트만 오늘 칸 오른쪽에 ▲/▼와 kg·회가 붙어요','뺀 종목은 − 대신 한 줄에 \'삭제 (사유)\', 바꾼 종목은 \'OO로 변경\'으로 남아요. 컨디션은 오늘 목표 아래 동그라미로, 평소와 다른 것만 색이 있어요','<b>무게 변화</b> 그래프: 선 색 = 그 세트 횟수 구간(1~5 · 6~12 · 13 이상), 점 글자 = 그날 그 종목의 역할(메인 채움 · 보조 빈 칸 · 워밍업 점선 네모), 점 위 = 횟수, 점 = 그날 가장 무거운 본세트. 점을 누르면 그날 수업 기록지','수첩 숫자 그대로이고, 오르고 내린 까닭은 앱이 판단하지 않아요']],
 search:['검색','지난 기록을 말하듯 적어서 찾아요. 문장을 회원·기간·종목 같은 찾기 조건으로 바꾸고, 저장된 기록 가운데 그 조건에 맞는 것만 보여 줘요.',SEARCH_STEPS,[['search0','찾기 전'],['search','찾은 뒤']]],
 memberEdit:['회원 정보','회원의 기본 정보를 고쳐요.',['이름, 목표, 몸 기록을 고쳐요','이름은 회원을 알아볼 수 있게 적어요. 이 계정에서만 보여요','<b>회원 유형</b>(처음 운동·쉬다가 다시·꾸준히 운동·고령·몸 기능 확인)은 기록이 없는 종목의 세트 수·횟수만 정해요. 쉬다가 다시는 숫자를 바꾸지 않고 다시 확인하라는 표시만 해요. 무게는 기록이나 시험 세트에서만 나와요','<b>운동 시작 상태</b>는 첫 무게를 어느 기준으로 볼지 정하는 칸이에요. 처음·1년 이상 쉼이면 AHA 2023(1RM의 40~60%), 기능 확인에 하나라도 표시하면 NSCA 2019(노쇠 고령자 20~30%) 범위를 근거 보기에 함께 보여 줘요. 최근 14일 기록이 있을 때만 계산하고 숫자 칸은 채우지 않아요. 기능 확인은 노쇠 판정이 아니에요']],
 settings:['설정','GYMNOTE를 내게 맞춰요.',['왼쪽에서 고르면 오른쪽에 그 설정이 열려요','<b>백업</b>에서 내 기록 전체를 파일로 받아 둬요','<b>운동 종목</b>에서 종목의 다른 이름을 넣으면 검색에서 같이 찾아요','<b>함께 부위</b>를 고르면 종목 고르기에서 그 부위 칸에도 같이 나와요. 예: 데드리프트는 하체 + 등','<b>영어 이름</b>으로도 종목을 찾을 수 있어요']]};
/* 다른 도움말 목록: 주제마다 [이름, 하는 법, 그 화면, 결과 그림] */
const HELP_TOPICS=[
 ['start','처음 사용하기',['GYMNOTE는 <b>회원 기록부 → 수업 준비 → 수업 → 기록</b>이 다시 다음 수업 준비로 이어지는 수첩이에요','회원 넣기 → PT 잡기 → 수업 → 마무리 순서로 써요','자주 하는 종목은 회원 기록부 위 <b>루틴 틀</b>에 묶어 두면 PT를 잡을 때 종목이 저절로 들어가요','아래 <b>따라 하기 처음부터</b>로 수업 한 번을 처음부터 끝까지 다시 해 볼 수 있어요'],null,null],
 ['member','회원 넣고 관리하기',['회원 탭에서 {{p:+ 회원}}을 누르고, 이름과 목표를 적은 뒤 <b>넣기</b>를 눌러요','회원 이름을 누르면 회원 기록부가 열려요','주의사항·다음에 확인할 것을 적으면 수업 준비 맨 위에 떠요. 확인해도 지워지지 않고 <b>확인 완료</b>에 남아요','<b>PT 연장</b>은 등록 횟수를 늘리는 곳이에요. 수업 일정을 잡는 건 <b>다음 PT 잡기</b>예요'],'members',['goal','수업 준비 맨 위']],
 ['schedule','PT 일정 잡기',['회원 기록부 <b>Ⅳ. 다음 PT 계획</b>에서 <b>다음 PT 잡기</b>를 눌러요','날짜·시간·루틴을 고르면 일정 화면과 캘린더에 수업이 생겨요. 캘린더에는 날짜 아래 {{dot}}처럼 점으로 보여요','고른 루틴의 종목이 그 수업 준비에 미리 들어가요','수업 칸의 {{…}}에서 옮기기·취소·미출석을 남겨요'],'today',['today','일정 화면']],
 ['prep','수업 준비하기',['일정에서 수업 칸을 누르면 수업 준비가 열려요','미리 채운 무게·횟수는 지난 기록과 정한 계산식으로 나온 {{tag:제안}}이에요','<b>근거 보기</b>로 어떤 기록을 참고했는지 보고, 숫자를 눌러 <b>오늘의 계획</b>으로 고쳐요','수업 중 실제로 한 값은 <b>실제 기록</b>으로 따로 남아요'],null,['prep','수업 준비']],
 ['records','운동 기록과 변화 보기',['회원 기록부 <b>Ⅲ. 운동 기록</b>의 <b>지난 PT 한눈에</b>: 종목별로 최근 수업의 무게·횟수·세트를 그 전 수업과 비교해요','<b>무게 변화 그래프</b>: 회원에게 첫 기록보다 얼마나 늘었는지 보여 줄 수 있어요','<b>인체도</b>: 지난 PT나 최근 30일에 쓴 근육이 세트 수만큼 진하게 칠해져요','<b>기대보다 덜 나온 세트</b>: 계산식이 낸 예상 횟수와 실제 횟수를 나란히 놓은 것뿐이에요. 왜 덜 나왔는지는 트레이너가 골라요','※ 무게·횟수가 늘거나 준 까닭은 앱이 판단하지 않아요'],'members',[['log0','PT 일지 한 줄'],['log2','누르면 → 수업 기록지 세트 표']]],
 ['routine','루틴과 분할법',['<b>루틴</b> = 하루 수업에 하는 종목 묶음 (예: 하체, 밀기, 당기기)','<b>분할법</b> = 루틴이 모인 전체 구성 (예: 3분할). 루틴 틀 맨 위에 적어요','다음 PT를 잡으면 루틴 순서대로 다음 루틴이 골라져요','루틴을 지워도 지난 수업 기록은 남아요'],null,['tpl','루틴 틀']],
 ['search','지난 기록 찾기 (AI 검색)',SEARCH_STEPS,'search',[['search0','찾기 전'],['search','찾은 뒤']]],
 ['backup','백업과 아이패드',['설정의 <b>백업</b>에서 내 기록 전체를 파일로 받아요','아이패드 사파리의 \'공유\' 버튼에서 <b>홈 화면에 추가</b>를 누르면 앱처럼 꽉 찬 화면으로 열려요'],'settings',null]];
function helpBody(title,why,steps,img){return `<h4>${esc(title)}</h4>${why?`<p>${esc(why)}</p>`:''}${steps.length?`<ul>${steps.map(x=>x.startsWith('※')?`<li class="sm" style="list-style:none;margin-left:-18px">${x}</li>`:`<li>${x}</li>`).join('')}</ul>`:''}${img?(Array.isArray(img[0])?img:[img]).map(x=>coachImg(x[0],x[1])).join(''):''}`}
function drawHelp(){
  const key=coachKey(); const H=UI.help||{}; const tp=H.topic?HELP_TOPICS.find(t=>t[0]===H.topic):null;
  const h=HELP[key]||HELP[UI.route.name]||[document.querySelector('#app .top h1')?.textContent||'이 화면','',[],null];
  const q=document.querySelector('#app .nav-help'); const app=document.getElementById('app'); const W=app.offsetWidth;
  const r=q?ttRect(q):{x:W-120,y:8,w:30,h:30};
  const list=`<div class="tt-topics"><div class="sm" style="margin:2px 0 6px">다른 도움말</div>${HELP_TOPICS.map(t=>`<button class="tt-tp${tp&&tp[0]===t[0]?' on':''}" data-act="helpTopic" data-v="${t[0]}">${esc(t[1])} <span>›</span></button>`).join('')}</div>`;
  const body=tp?`<button class="tt-b l" data-act="helpTopic" data-v="" style="padding:0 0 6px">‹ ${esc(h[0])} 도움말로</button>${helpBody(tp[1],'',tp[2],tp[4])}${tp[3]&&tp[3]!==UI.route.name?`<div class="btns" style="justify-content:flex-start"><button class="tt-b g" data-act="helpGo" data-v="${tp[3]}">그 화면으로 가기</button></div>`:''}`
    :helpBody(h[0],h[1],h[2],h[3])+(COACH[key]?`<div class="btns" style="justify-content:flex-start"><button class="tt-b g" data-act="helpCoach">이 화면 하나씩 짚어 보기</button></div>`:'');
  const d=ttDraw({dim:true,cls:'help',noKb:true,dimAct:'helpClose',key:'help-'+key+(tp?'-'+tp[0]:''),w:450,at:[Math.max(12,Math.min(W-462,r.x+r.w-420)),r.y+r.h+14],html:`${body}${list}
    <div class="btns"><button class="tt-b l" data-act="helpTut">따라 하기 처음부터</button><span class="sp"></span><button class="tt-b" data-act="helpClose">닫기</button></div>`});
  // 꼬리(▲)는 말풍선 밖 따로 그린다: 말풍선에 꼬리 클래스(overflow:visible)를 달면 긴 도움말이 화면 아래에서 잘리고 안 내려가서(2026-12-09 발견)
  const b=d.querySelector('.tt-bub'),bl=parseFloat(b.style.left)||b.offsetLeft,bt=parseFloat(b.style.top)||b.offsetTop; const ax=document.createElement('i'); ax.className='tt-ax'; ax.style.left=(bl+Math.max(22,Math.min(420,r.x+r.w/2-bl-9)))+'px'; ax.style.top=(bt-7)+'px'; b.before(ax);
  // ? 도움말 말풍선에는 케틀벨을 두지 않는다 (2026-12-02 이현아님)
  q&&q.classList.add('on');
}
ACT.help=()=>{UI.help=UI.help?false:{};UI.first=null;UI.modal=null;render()};
ACT.helpClose=()=>{UI.help=false;render()};
ACT.helpTopic=d=>{UI.help={topic:d.v||''};render()};
ACT.helpGo=d=>{UI.help=false;if(d.v==='settings')go('settings');else if(d.v==='search')go('search');else home(d.v)};
/* 따라 하기 처음부터 (피드백 13번): 건너뛰었어도 언제든 다시. 따라 하며 넣은 회원·수업은 실제 기록으로 남는다(지우려면 회원 기록부에서) */
/* 따라 하기 처음부터 = 첫 인사부터 다시 (2026-12-09 이현아님: '첫 인사 다시'는 없애고 처음부터 따라 하기가 첫 인사부터) */
ACT.helpTut=()=>{UI.kbProg=null;UI.help=false;UI.first=null;UI.cm=null;S.profile.tut=null;S.profile.hello=false;UI.helloAgain=true;UI.tutAgain=true;save();home('today')};
ACT.helpA2hs=()=>{UI.help=false;go('settings');ACT.setSec&&ACT.setSec({v:'guide'})};
ACT.helpCoach=()=>{const k=coachKey();UI.help=false;UI.first=null;UI.cm={key:k,i:0,on:true};render()};
/* 튜토리얼 중에도 화면을 내려 볼 수 있게: 막(.tt-blk/.tt-dim) 위에서 굴리거나 끌면 뒤 화면이 내려가고,
   밝힌 곳 · 손가락 · 짚는 카드는 그 화면을 따라 같이 움직인다 (D198, 2026-12-14 이현아 '내리면 내려지게, 눌러야 하는 게 따라 올라가야') */
(function(){
  let st=null;
  const scOf=e=>e&&e.closest?e.closest('[data-sk],.scroll'):null;
  const under=(x,y)=>document.elementsFromPoint(x,y).find(e=>e.closest('#app')&&!e.closest('.tt,.cm,.tt-strip'));
  const mainSc=()=>[...document.querySelectorAll('#app [data-sk],#app .scroll')].filter(e=>e.scrollHeight>e.clientHeight+2&&!e.closest('.tt')).sort((a,b)=>b.clientHeight*b.clientWidth-a.clientHeight*a.clientWidth)[0]||null;
  function init(tt){const hole=tt.querySelector('.tt-hole,.cm-hole');
    if(!hole){st={tt,sc:null};return}
    const r=hole.getBoundingClientRect();const sc=scOf(under(r.left+r.width/2,r.top+r.height/2));
    st={tt,hole,sc,base:sc?sc.scrollTop:0,top0:parseFloat(hole.style.top)||0,
      blks:[...tt.querySelectorAll(':scope>.tt-blk:not(.hole)')],
      movers:[...tt.querySelectorAll('.tt-blk.hole,.tt-finger,.tt-rip,.cm-card')].map(m=>[m,parseFloat(m.style.top)||0])}}
  function follow(){if(!st||!st.sc||!st.hole||!st.tt.isConnected)return;
    const app=document.getElementById('app');const W=app.offsetWidth,H=app.offsetHeight;
    const dy=st.sc.scrollTop-st.base, y=st.top0-dy;
    st.hole.style.top=y+'px'; st.movers.forEach(([m,t])=>m.style.top=(t-dy)+'px');
    const x=parseFloat(st.hole.style.left)||0,w=st.hole.offsetWidth,h=st.hole.offsetHeight;
    const R=[[0,0,W,Math.max(0,y)],[0,y+h,W,H-y-h],[0,y,x,h],[x+w,y,W-x-w,h]];
    st.blks.forEach((b,i)=>{const q=R[i];if(!q)return;b.style.left=q[0]+'px';b.style.top=q[1]+'px';b.style.width=Math.max(0,q[2])+'px';b.style.height=Math.max(0,q[3])+'px'})}
  document.addEventListener('scroll',e=>{if(st&&e.target===st.sc)follow()},true);
  const target=(x,y)=>(st&&st.sc)||scOf(under(x,y))||mainSc();
  const over=t=>{if(!t.closest)return false;if(t.closest('.tt-blk,.tt-dim,.tt-kb'))return true;const b=t.closest('.tt .tt-bub,.tt .cm-card');return !!b&&b.scrollHeight<=b.clientHeight+1};
  document.addEventListener('wheel',e=>{if(!over(e.target))return;
    const sc=target(e.clientX,e.clientY);if(!sc)return;sc.scrollTop+=e.deltaY*(e.deltaMode===1?16:1);e.preventDefault()},{capture:true,passive:false});
  let tch=null,eat=false;
  document.addEventListener('touchstart',e=>{const t=e.touches[0];tch=over(e.target)&&t?{y:t.clientY,sc:target(t.clientX,t.clientY),moved:0}:null},{capture:true,passive:true});
  document.addEventListener('touchmove',e=>{if(!tch||!tch.sc)return;const y=e.touches[0].clientY;tch.sc.scrollTop+=tch.y-y;tch.moved+=Math.abs(tch.y-y);tch.y=y;if(tch.moved>6)eat=true;e.preventDefault()},{capture:true,passive:false});
  document.addEventListener('click',e=>{if(eat){eat=false;if(e.target.closest&&e.target.closest('.tt-blk,.tt-dim')){e.stopPropagation();e.preventDefault()}}},true);
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.classList&&n.classList.contains('tt'))init(n)}).observe(document.documentElement,{childList:true,subtree:true});
})();
