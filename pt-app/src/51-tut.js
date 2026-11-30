/* ---------- 먼저 둘러보기 · 케틀벨 첫 인사 · 따라 하기 · ? 도움말 (사용자 피드백 1차 F03 F07 F08 F11 F12 F16, 18절 A·C·E·F, D124) ----------
   - 먼저 둘러보기: 가입 없이 이 기기 안 '둘러보기 노트'로 바로 시작한다. 연습용이 아니라 넣은 회원·수업이 남고,
     계정을 만들면 그대로 그 계정으로 옮겨 간다(이현아 2026-11-30 "거기서 한거도 저장되어야지 게임 튜토리얼처럼").
   - 첫 인사: 빈 노트를 처음 열 때 한 번, 케틀벨이 오른쪽에서 나와 인사한다. [같이 해 볼래요]를 누르면 따라 하기.
   - 따라 하기: ① 회원 넣기 → ② 루틴 만들기 → ③ 다음 PT 잡기 → ④ 수업 준비 열기. 할 곳만 밝고 그곳만 눌린다.
     새 회원은 루틴이 없으면 다음 PT를 잡을 수 없어서 ②를 넣었다(정지 화면 11장, 2026-11-30).
     단계마다 '이렇게 돼요' 결과 그림(web/img/coach, 수첩 기록 이00_2로 찍음, test/coach-img.js)을 붙인다.
   - ? 도움말: 맨 위 메뉴의 ?를 누르면 케틀벨이 그 화면에 무엇이 있는지 알려 준다.
   상태는 S.profile.hello(첫 인사 봄), S.profile.tut({step,mid,sid} · 'done' · 'skip')에 남는다. */
const KB_PX=[[3,4,5,6],[2,7],[2,7],[1,2,3,4,5,6,7,8],[0,1,2,3,4,5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,5,6,7,8],[1,8],[1,8]];
let KB_CHAR='';
function kbChar(){if(KB_CHAR)return KB_CHAR;let r='';KB_PX.forEach((cs,y)=>cs.forEach(x=>{let f='#0B7A80';if((y===5||y===6)&&(x===2||x===7))f='#111';if(y===8&&(x===4||x===5))f='#fff';r+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${f}"/>`}));
  return KB_CHAR=`<svg viewBox="0 0 10 12" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`}
const TUT_STEPS=['회원 넣기','루틴 만들기','다음 PT 잡기','수업 준비 열기'];
const isGuest=()=>!!(AUTH.user&&AUTH.user.guest);
const coachImg=(k,cap)=>{const s=(typeof COACH_IMG_SIZE!=='undefined'&&COACH_IMG_SIZE[k])||[600,300];return `<div class="tt-res"><div class="cap">이렇게 돼요 · ${cap}</div><img src="img/coach/${k}.jpg" width="${s[0]}" height="${s[1]}" alt=""><div class="src">그림은 실제 수첩 기록(이00_2)으로 찍은 예예요.</div></div>`};

/* 맨 위 메뉴 오른쪽: 둘러보기 중 표시와 ? (30-views tabBar 가 부른다) */
function navExtra(){
  if(!AUTH.user) return '';
  return (isGuest()?`<span class="tt-gp">둘러보기 중 · 여기서 넣은 기록은 남아요<button data-act="goAuth" data-v="signup">계정 만들기</button></span>`:'')+
    `<button class="nav-help${UI.help?' on':''}" data-act="help" aria-label="이 화면 도움말">?</button>`;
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
function ttRect(el){const app=document.getElementById('app');const ar=app.getBoundingClientRect();const k=ar.width/app.offsetWidth||1;const r=el.getBoundingClientRect();return {x:(r.left-ar.left)/k,y:(r.top-ar.top)/k,w:r.width/k,h:r.height/k}}
function ttUnion(a,b){const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);return {x,y,w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y}}
function ttScroll(el){const sc=el.closest('[data-sk],.scroll');if(!sc)return;const er=el.getBoundingClientRect(),sr=sc.getBoundingClientRect();if(er.top<sr.top+8||er.bottom>sr.bottom-90)sc.scrollTop+=er.top-sr.top-Math.max(40,(sr.height-er.height)/2)}
const ttQ=q=>{const els=[...document.querySelectorAll('#app '+q)].filter(e=>!e.closest('.tt,.cm')&&e.getClientRects().length);return els[0]||null};
const prog=n=>`<div class="tt-prog"><b>따라 해 보기</b>${TUT_STEPS.map((t,i)=>`<span class="st ${i<n?'done':i===n?'on':''}"><i>${i<n?'✓':i+1}</i>${t}</span>`).join('')}<button class="sk" data-act="ttSkip">건너뛰기</button></div>`;
const okTag=n=>`<span class="tt-ok">${'①②③④'[n]} 완료</span>`;
/* o: {hole, html, w, prog, dim, side, key, block, kb} */
function ttDraw(o){
  const app=document.getElementById('app'); const W=app.offsetWidth,H=app.offsetHeight;
  const d=document.createElement('div'); d.className='tt'+(o.cls?' '+o.cls:''); const P=6;
  let h=o.hole?{x:Math.max(2,o.hole.x-P),y:Math.max(2,o.hole.y-P),w:o.hole.w+2*P,h:o.hole.h+2*P}:null;
  let inner='';
  if(h){inner+=`<div class="tt-hole" style="left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px"></div>`;
    if(o.block!==false){const R=[[0,0,W,h.y],[0,h.y+h.h,W,H-h.y-h.h],[0,h.y,h.x,h.h],[h.x+h.w,h.y,W-h.x-h.w,h.h]];inner+=R.map(([x,y,w,hh])=>`<div class="tt-blk" data-act="ttNudge" style="left:${x}px;top:${y}px;width:${Math.max(0,w)}px;height:${Math.max(0,hh)}px"></div>`).join('')}}
  else if(o.dim) inner+=`<div class="tt-dim"${o.dimAct?` data-act="${o.dimAct}"`:''}></div>`;
  const bw=o.w||340;
  inner+=`<div class="tt-bub" style="width:${bw}px">${o.html}</div><div class="tt-kb">${kbChar()}</div>`+(o.prog!=null?prog(o.prog):'');
  d.innerHTML=inner; app.appendChild(d);
  const bub=d.querySelector('.tt-bub'),kb=d.querySelector('.tt-kb'); const bh=bub.offsetHeight; const kw=o.kb||84,kh=kw*1.2; kb.style.width=kw+'px';
  const bottomRoom=o.prog!=null?64:12;
  let bx,by,side=o.side||'auto';
  const fitsBelow=h&&h.y+h.h+16+bh<=H-bottomRoom, fitsAbove=h&&h.y-16-bh>=56, fitsRight=h&&h.x+h.w+16+bw<=W-12, fitsLeft=h&&h.x-16-bw>=12;
  if(o.at){bx=o.at[0];by=o.at[1];side='none'}
  else if(!h){bx=(W-bw)/2;by=(H-bh)/2;side='none'}
  else{if(side==='auto')side=fitsBelow?'below':fitsRight?'right':fitsLeft?'left':fitsAbove?'above':'below';
    if(side==='below'||side==='above'){const cx=h.x+h.w/2;bx=cx>W/2?h.x+h.w-bw:h.x;by=side==='below'?h.y+h.h+16:h.y-16-bh}
    else{bx=side==='right'?h.x+h.w+16:h.x-16-bw;by=h.y+h.h/2-bh/2}}
  bx=Math.max(12,Math.min(W-bw-12,bx)); by=Math.max(56,Math.min(H-bh-bottomRoom,by));
  bub.style.left=bx+'px';bub.style.top=by+'px';
  if(h&&side!=='none'){const tail={below:'k-t',above:'k-b',right:'k-l',left:'k-r'}[side];bub.classList.add(tail);
    if(side==='below'||side==='above')bub.style.setProperty('--ax',Math.max(22,Math.min(bw-36,h.x+h.w/2-bx-9))+'px');else bub.style.setProperty('--ay',Math.max(18,Math.min(bh-36,h.y+h.h/2-by-9))+'px')}
  // 케틀벨: 말풍선 옆, 밝힌 곳을 가리지 않는 쪽
  const out=(a,x,y)=>!a||x+kw<a.x||x>a.x+a.w||y+kh<a.y||y>a.y+a.h, hit=(x,y)=>out(h,x,y)&&out(o.avoid,x,y);
  const cands=[[bx-kw-12,by+bh-kh],[bx+bw+12,by+bh-kh],[bx+bw-kw-8,by+bh+8],[bx-kw-12,by],[bx+12,by+bh+8]];
  let kp=cands.find(([x,y])=>x>=6&&x+kw<=W-6&&y>=50&&y+kh<=H-bottomRoom&&hit(x,y))||cands[0];
  kb.style.left=Math.max(6,Math.min(W-kw-6,kp[0]))+'px';kb.style.top=Math.max(50,Math.min(H-kh-6,kp[1]))+'px';
  if(o.key&&UI.ttLast!==o.key){d.classList.add('anim');UI.ttLast=o.key}
  return d;
}
/* 창(모달)이 열린 단계: 창은 그대로 쓰게 두고, 말풍선은 창 오른쪽에. 자리가 모자라면 창을 왼쪽으로 민다 */
function ttBeside(o){
  const app=document.getElementById('app'); const m=app.querySelector(':scope>.overlay .modal'); if(!m) return ttDraw(o);
  const W=app.offsetWidth; let r=ttRect(m); const bw=o.w||320;
  if(W-(r.x+r.w)<bw+36){app.classList.add('tt-side');r=ttRect(m)}
  return ttDraw(Object.assign({},o,{hole:null,dim:false,avoid:r,at:[Math.min(W-bw-12,r.x+r.w+20),Math.max(60,r.y)],prog:o.prog}));
}

/* ---------- 화면을 그린 뒤 (50-web guideAfter 가 먼저 부른다). 무엇을 그렸으면 true ---------- */
function tutAfter(){
  const app=document.getElementById('app'); app.querySelector(':scope>.tt')?.remove(); app.classList.remove('tt-side');
  if(!AUTH.user||S._fresh||NO_COACH.includes(UI.route.name)||!S.profile) return false;
  const P=S.profile;
  if(UI.help&&!UI.modal){drawHelp();return true}
  if(!P.hello){
    if(S.members.length&&!UI.helloAgain){P.hello=true;save()} // 이미 기록이 있는 계정은 인사 없이
    else if(!UI.modal){drawHello();return true}
  }
  const t=P.tut; if(!t||typeof t!=='object') return false;
  // 한 일에 따라 단계를 넘긴다
  if(t.step===0&&S.members.length){t.step=1;t.mid=S.members[S.members.length-1].id;save()}
  const m=t.mid?M(t.mid):null; if(t.step>=1&&!m){P.tut='skip';save();return false}
  if(t.step===2){const s=S.sessions.find(x=>x.memberId===t.mid&&x.status==='planned');
    if(s){t.step=3;t.sid=s.id;save();if(!UI.modal){setTimeout(()=>{UI.toast=null;S.today=s.date;home('today')},0);return true}}}
  if(t.step===3&&(UI.route.name==='prep'||UI.route.name==='live')&&UI.route.sid===t.sid){t.step=4;save()}
  const r=UI.route.name, onM=r==='member'&&UI.route.mid===t.mid, modal=UI.modal&&UI.modal.type;
  if(t.step===4){drawEnd();return true}
  if(t.step===0){
    if(modal==='newMember'){ttBeside({w:330,prog:0,key:'0m',html:`<h4>이름만 있어도 돼요</h4><p>회원 이름(또는 부르는 이름)을 적고 <mark>'넣기'</mark>를 눌러요. 목표를 적어 두면 <mark>수업 준비 맨 위에 늘 펼쳐져 있어요.</mark></p><p class="sm">※ 아픈 곳이 있으면 주의할 곳에 적어요. 나중에 회원 기록부에서 더 넣을 수 있어요.</p>${coachImg('goal','수업 준비 맨 위 목표')}`});return true}
    if(modal) return true;
    if(r!=='members'){const el=ttQ('nav.tabbar [data-v="members"]');if(!el)return false;ttDraw({hole:ttRect(el),prog:0,key:'0n',html:`<h4>① 첫 회원을 넣어 봐요</h4><p>위의 <mark>'회원'</mark>을 눌러요.</p>`});return true}
    const el=ttQ('[data-act="newMember"]'); if(!el) return false;
    ttDraw({hole:ttRect(el),prog:0,key:'0',html:`<h4>① 첫 회원을 넣어 봐요</h4><p>오른쪽 위 <mark>'+ 회원'</mark>을 눌러요. 지금은 이 버튼만 눌려요.</p><p class="sm">수첩 첫 장에 회원 이름을 적는 것과 같아요.</p>`});return true}
  if(t.step===1){
    if(modal==='tplPick'){ttBeside({w:300,prog:1,key:'1p',html:`<h4>종목을 골라요</h4><p>찾기 칸에 이름을 적거나 부위 탭에서 골라 <mark>'넣기'</mark>를 눌러요.</p><p class="sm">※ 찾는 종목이 없으면 나중에 설정 › 운동 종목에서 만들어요.</p>`});return true}
    if(modal) return true;
    if(r==='templates'&&UI.route.mid===t.mid){
      if(!m.templates.length){const el=ttQ('[data-act="tplNew"]');if(!el)return false;
        ttDraw({hole:ttRect(el),prog:1,key:'1n',html:`<h4>② 루틴을 만들어요</h4><p><mark>'+ 루틴'</mark>을 눌러요. 루틴은 하루 수업에 하는 종목 묶음이에요. 예: 하체, 상체, 전신.</p>`});return true}
      const card=ttQ('.scroll .card'),add=ttQ('.scroll .card > .row [data-type="tplPick"]'); if(!card) return false;
      let R=ttRect(card); if(add){const a=ttRect(add);R={x:R.x,y:R.y,w:R.w,h:a.y+a.h+8-R.y}}
      const n=m.templates.reduce((a,x)=>a+x.items.length,0);
      ttDraw({hole:R,prog:1,key:'1c',w:560,html:`<h4>② 루틴 이름과 종목을 넣어요</h4><p>이름을 적고 <mark>'+ 종목'</mark>으로 종목을 하나씩 넣어요. 종목마다 <mark>역할</mark>(메인·보조·마무리)과 세트 방식만 골라요.</p><p>무게·횟수는 여기서 안 정해요. 수업 준비에서 지난 기록을 보고 채워져요.</p><p class="sm">※ 루틴이 여러 개면 다음 PT를 잡을 때 차례대로 다음 루틴을 골라 줘요.</p><div class="btns"><span class="sp"></span>${n?'':'<span class="sm">종목을 하나 넣으면 눌러요</span>'}<button class="tt-b" data-act="ttRoutineDone"${n?'':' disabled'}>다 넣었어요</button></div>`});return true}
    if(onM){const el=ttQ('[data-act="go"][data-to="templates"]');if(!el)return false;
      ttDraw({hole:ttRect(el),prog:1,key:'1',w:400,html:`<h4>잘했어요! 회원 기록부가 생겼어요 ${okTag(0)}</h4><p>② 이 회원이 하는 <mark>루틴</mark>을 만들어요. 위의 <mark>'루틴 틀'</mark>을 눌러요.</p><p>루틴은 하루 수업에 하는 종목 묶음이에요. 예: 하체, 상체, 전신.</p>${coachImg('tpl','루틴 틀')}`});return true}
    ttDraw({dim:true,prog:1,key:'1x',html:`<h4>② 루틴을 만들 차례예요</h4><p>${esc(m.code)} 회원 기록부로 돌아가서 이어서 해요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttGoMember">회원 기록부로</button></div>`});return true}
  if(t.step===2){
    if(modal==='schedule'){ttBeside({w:300,prog:2,key:'2m',html:`<h4>날짜와 시간을 골라요</h4><p>첫 수업 날짜와 시간을 고르고 <mark>'잡기'</mark>를 눌러요. 루틴은 방금 만든 루틴이 골라져 있어요.</p><p class="sm">※ 오늘을 고르면 바로 오늘 화면에서 볼 수 있어요.</p>`});return true}
    if(modal) return true;
    if(onM){const el=ttQ('[data-act="modal"][data-type="schedule"]');if(!el)return false;ttScroll(el);
      ttDraw({hole:ttRect(el),prog:2,key:'2',w:380,html:`<h4>루틴이 생겼어요 ${okTag(1)}</h4><p>③ 이제 <mark>'다음 PT 잡기'</mark>로 첫 수업 날짜를 잡아요.</p><p>잡으면 <mark>오늘 화면과 캘린더에 수업이 생기고</mark>, 그 루틴의 종목이 수업 준비에 미리 들어가요.</p>${coachImg('today','오늘 화면')}`});return true}
    ttDraw({dim:true,prog:2,key:'2x',html:`<h4>③ 다음 PT를 잡을 차례예요</h4><p>${esc(m.code)} 회원 기록부에서 '다음 PT 잡기'를 눌러요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttGoMember">회원 기록부로</button></div>`});return true}
  if(t.step===3){
    if(modal) return true;
    const s=SES(t.sid); if(!s||s.status!=='planned'){P.tut='done';save();return false}
    const el=r==='today'&&S.today===s.date?ttQ(`.pl-mid .blk[data-sid="${s.id}"]`):null;
    if(!el){ttDraw({dim:true,prog:3,key:'3x',html:`<h4>④ 수업 준비를 열 차례예요</h4><p>${md(s.date)} 수업 칸을 눌러 수업 준비를 열어요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttGoDay">그날 일정으로</button></div>`});return true}
    ttScroll(el);
    ttDraw({hole:ttRect(el),prog:3,key:'3',w:380,html:`<h4>방금 잡은 수업이에요 ${okTag(2)}</h4><p>④ 수업 칸을 눌러 <mark>수업 준비</mark>를 열어요. 지난번 한 것을 보고 오늘 무게·횟수를 정하는 곳이에요.</p>${coachImg('prep','기록이 쌓이면 수업 준비')}<p class="sm">첫 수업은 지난 기록이 없어서 무게 칸이 '?'로 비어 있어요. 수업하면서 채우면 다음부터 자동으로 들어가요.</p>`});return true}
  return false;
}
function drawHello(){
  const P=S.profile; const nm=P.name?esc(P.name)+'님':'트레이너님'; const empty=!S.members.length;
  ttDraw({dim:true,cls:'hello',key:'hello',w:390,kb:112,at:null,html:`<h4>안녕하세요, ${nm}! 👋</h4>
   <p>저는 짐노트의 <b>케틀벨</b>이에요. 수첩에 적던 무게·횟수·메모를 여기 모아 두면, <mark>다음 수업 준비를 제가 같이 챙겨 드려요.</mark></p>
   <p>처음엔 기능이 많아 보여도, 익숙해지면 수첩을 넘길 일이 없어질 거예요. 모르는 게 생기면 언제든 <mark>오른쪽 위 ?</mark>를 눌러 주세요. 제가 나와서 그 화면을 알려 드릴게요.</p>
   <div class="btns">${empty?`<button class="tt-b l" data-act="ttSolo">혼자 둘러볼게요</button><span class="sp"></span><button class="tt-b" data-act="ttStart">같이 해 볼래요</button>`:`<span class="sp"></span><button class="tt-b" data-act="ttSolo">알겠어요</button>`}</div>
   ${isGuest()?'<p class="sm">여기서 넣는 회원과 수업은 연습용이 아니라 그대로 남아요. 나중에 계정을 만들면 그대로 옮겨 가요.</p>':empty?'<p class="sm">같이 해 보기는 회원 넣기부터 첫 수업 준비까지 네 단계예요. 넣은 것은 그대로 남아요.</p>':''}`});
  // 정지 화면 3처럼: 말풍선은 가운데, 케틀벨은 그 오른쪽에서 말한다
  const app=document.getElementById('app'),d=app.querySelector(':scope>.tt'),b=d.querySelector('.tt-bub'),k=d.querySelector('.tt-kb');
  const W=app.offsetWidth,H=app.offsetHeight,bw=b.offsetWidth,bh=b.offsetHeight,kw=112,kh=kw*1.2;
  const bx=Math.max(12,Math.round((W-bw-kw-24)/2)),by=Math.max(60,Math.round((H-bh)/2)+20);
  b.style.left=bx+'px';b.style.top=by+'px';k.style.left=(bx+bw+24)+'px';k.style.top=(by+bh-kh)+'px';
  b.classList.add('k-r');b.style.setProperty('--ay',Math.max(18,bh-kh/2-9)+'px');
  document.querySelector('#app .nav-help')?.classList.add('glow');
}
function drawEnd(){
  const g=isGuest();
  ttDraw({dim:true,key:'end',w:420,kb:120,html:`<h4>다 했어요! 🎉</h4><p>회원 넣기 → 루틴 만들기 → 다음 PT 잡기 → 수업 준비까지 해 봤어요. <mark>넣은 회원과 수업은 그대로 남아 있어요.</mark></p>
   ${g?'<p>계정을 만들면 지금 기록을 그대로 옮기고, 다른 기기에서도 이어서 써요.</p>':'<p>수업 날이 되면 이 화면에서 무게·횟수를 확인하고 아래 \'수업 시작\'을 눌러요.</p>'}
   <div class="btns">${g?'<button class="tt-b g" data-act="ttEnd">계속 둘러보기</button><span class="sp"></span><button class="tt-b" data-act="ttEnd" data-v="signup">계정 만들기</button>':'<span class="sp"></span><button class="tt-b" data-act="ttEnd">시작하기</button>'}</div>
   <p class="sm">다음에 막히면 오른쪽 위 ?를 눌러 주세요.</p>`});
}
ACT.ttSolo=()=>{S.profile.hello=true;UI.helloAgain=false;save();render()};
ACT.ttStart=()=>{S.profile.hello=true;UI.helloAgain=false;S.profile.tut={step:0};save();home('members')};
ACT.ttSkip=()=>{S.profile.tut='skip';save();render()};
ACT.ttEnd=d=>{S.profile.tut='done';S.profile.coach=S.profile.coach||{};for(const k of ['today','members','member','templates'])S.profile.coach[k]=true;save(); // 따라 하며 본 화면은 화면 안내를 건너뛴다
  if(d.v==='signup'){UI.route={name:'auth'};UI.cur.authTab='signup';UI.cur.authMsg='';render({noSave:true})}else render()};
ACT.ttRoutineDone=()=>{const t=S.profile.tut;if(!t||typeof t!=='object')return;t.step=2;save();go('member',{mid:t.mid})};
ACT.ttGoMember=()=>{const t=S.profile.tut;if(t&&t.mid)go('member',{mid:t.mid})};
ACT.ttGoDay=()=>{const t=S.profile.tut;const s=t&&SES(t.sid);if(s){S.today=s.date;home('today')}};
ACT.ttNudge=()=>{const b=document.querySelector('#app .tt-bub');if(!b)return;b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')};

/* ---------- ? 도움말: 그 화면에 무엇이 있는지 (보이는 것을 읽지 않고 무엇을 하는 곳인지) ---------- */
const HELP={
 today:['일정','오늘 수업이 시간순으로 있어요.',['<b>가운데 수업 칸</b>을 누르면 그 회원의 수업 준비가 열려요','<b>왼쪽 캘린더</b>에서 다른 날을 골라요. 점이 있는 날은 수업이 있는 날이에요','<b>오른쪽 지난 수업</b>은 최근 30일이에요. 누르면 그날 기록이 열려요','수업 칸의 <b>…</b> 에서 옮기기, 취소, 안 옴을 남겨요']],
 members:['회원','회원 명부예요.',['<b>+ 회원</b>으로 회원을 넣어요. 이름만 있어도 돼요','줄을 누르면 그 회원의 <b>회원 기록부</b>가 열려요']],
 member:['회원 기록부','회원 한 명의 모든 것이 한 장에 있어요.',['<b>Ⅰ 회원 정보</b> 첫 수업, 회차, 다음 PT','<b>Ⅱ 특이사항 · 목표</b> 아픈 곳, 다음에 확인할 것','<b>Ⅲ 운동 기록</b> 지난 PT, 무게 변화, 쓴 근육','<b>Ⅳ 다음 PT 계획</b> · <b>Ⅴ PT 일지</b> · <b>Ⅵ 메모</b>','위 <b>루틴 틀</b>에서 루틴을 만들고, Ⅳ에서 다음 PT를 잡아요']],
 templates:['루틴 틀','하루 수업에 할 종목 묶음(루틴)을 만들어요.',['<b>+ 루틴</b>으로 루틴을 만들고 이름을 적어요','<b>+ 종목</b>으로 종목을 넣고 역할과 세트 방식을 골라요','무게·횟수는 수업 준비에서 지난 기록으로 채워져요']],
 prep:['수업 준비','지난번 한 것을 보고 오늘 무게·횟수를 정해요.',['맨 위에 주의사항, 다음에 확인할 것, 목표가 펼쳐져 있어요','표는 왼쪽부터 <b>지난번 한 것 → 오늘은 → 오늘 할 세트</b>예요','숫자를 누르면 고치고, <b>근거 보기</b>로 어디서 온 숫자인지 봐요','준비가 끝나면 아래 <b>수업 시작</b>을 눌러요']],
 start:['수업 시작','수업 전에 컨디션을 골라요.',['컨디션이 나쁘면 오늘 무게·횟수가 조금 가벼워져요','<b>시작</b>을 누른 시각부터 수업 시계가 가요']],
 live:['수업 중','세트마다 한 번씩 누르면 돼요.',['계획대로 했으면 <b>그대로</b>만 눌러요','다르면 그 자리에서 숫자를 고쳐요. 남은 세트가 다시 맞춰져요','시간이 빠듯하면 뺄 수 있는 종목에 표시가 붙어요']],
 summary:['마무리','오늘 수업을 돌아봐요.',['오늘 한 것과 지난번 같은 루틴을 나란히 봐요','기대보다 덜 나온 세트는 까닭을 골라요']],
 nextplan:['다음 PT 계획','다음 수업을 미리 정해요.',['목표를 넘은 종목에 표시가 있어요. 올릴 종목만 눌러요','다음 PT 날짜와 다음에 확인할 것을 여기서 남겨요']],
 show:['회원 안내서','회원에게 그대로 보여 주는 안내서예요.',['오늘 결과와 지난번에서 바뀐 것이 있어요']],
 history:['수업 기록','이 회원의 모든 수업이에요.',['줄을 누르면 그날 기록이 열려요','루틴별로 골라 볼 수 있어요']],
 detail:['지난 수업','그날 한 세트와 메모예요.',['고칠 곳이 있으면 눌러서 고쳐요']],
 search:['검색','지난 기록을 찾아요.',['회원, 종목, 메모로 찾아요']],
 memberEdit:['회원 정보','회원의 기본 정보를 고쳐요.',['이름, 목표, 몸 기록을 고쳐요']],
 settings:['설정','짐노트를 내게 맞춰요.',['왼쪽에서 고르면 오른쪽에 그 설정이 열려요','<b>백업</b>에서 내 기록 전체를 파일로 받아 둬요','<b>도움말</b>에 아이패드 홈 화면에 두는 방법이 있어요']]};
function drawHelp(){
  const key=coachKey(); const h=HELP[key]||HELP[UI.route.name]||[document.querySelector('#app .top h1')?.textContent||'이 화면','',[]];
  const q=document.querySelector('#app .nav-help'); const app=document.getElementById('app'); const W=app.offsetWidth;
  const r=q?ttRect(q):{x:W-120,y:8,w:30,h:30};
  const d=ttDraw({dim:true,dimAct:'helpClose',key:'help-'+key,w:430,at:[Math.max(12,Math.min(W-442,r.x+r.w-400)),r.y+r.h+14],html:`<h4>${esc(h[0])}</h4>${h[1]?`<p>${esc(h[1])}</p>`:''}${h[2].length?`<ul>${h[2].map(x=>`<li>${x}</li>`).join('')}</ul>`:''}
    <div class="btns"><button class="tt-b l" data-act="helpHello">첫 인사 다시</button><button class="tt-b l" data-act="helpA2hs">홈 화면에 두기</button><span class="sp"></span>${COACH[key]?'<button class="tt-b" data-act="helpCoach">이 화면 안내 보기</button>':'<button class="tt-b" data-act="helpClose">닫기</button>'}</div>`});
  const b=d.querySelector('.tt-bub'); b.classList.add('k-tr'); b.style.setProperty('--ax',Math.max(22,Math.min(400,r.x+r.w/2-parseFloat(b.style.left)-9))+'px');
  const kb=d.querySelector('.tt-kb'); const br=b.getBoundingClientRect(); const bb=ttRect(b); kb.style.left=(bb.x+bb.w-96)+'px'; kb.style.top=(bb.y+bb.h+8)+'px';
  q&&q.classList.add('on');
}
ACT.help=()=>{UI.help=!UI.help;UI.modal=null;render()};
ACT.helpClose=()=>{UI.help=false;render()};
ACT.helpHello=()=>{UI.help=false;S.profile.hello=false;UI.helloAgain=true;save();render()};
ACT.helpA2hs=()=>{UI.help=false;go('settings');ACT.setSec&&ACT.setSec({v:'guide'})};
ACT.helpCoach=()=>{const k=coachKey();UI.help=false;if(S.profile.coach)delete S.profile.coach[k];UI.cm=null;save();render()};
