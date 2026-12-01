/* ---------- 먼저 둘러보기 · 케틀벨 첫 인사 · 따라 하기 · ? 도움말 (사용자 피드백 1차 F03 F07 F08 F11 F12 F16, 18절 A·C·E·F, D124) ----------
   - 먼저 둘러보기: 가입 없이 이 기기 안 '둘러보기 노트'로 바로 시작한다. 연습용이 아니라 넣은 회원·수업이 남고,
     계정을 만들면 그대로 그 계정으로 옮겨 간다(이현아 2026-11-30 "거기서 한거도 저장되어야지 게임 튜토리얼처럼").
   - 첫 인사: 빈 노트를 처음 열 때 한 번, 케틀벨이 오른쪽에서 나와 인사한다. [같이 해 볼래요]를 누르면 따라 하기.
   - 따라 하기 (2026-12-01 다시, D134): 실제 수업 한 번을 처음부터 끝까지 해 본다. 할 곳만 밝고 그곳만 눌린다.
     ① 회원 넣기(이름·특이사항만) → ② PT 잡기(오늘, 지금 시간. 루틴 없이) → ③ 수업 해 보기(수업 준비에서 종목 하나,
     시작, 수업 중 무게·횟수 적기 · 세트 넣기·빼기 · 종목 넣기·바꾸기·빼기, 마무리) → ④ 마무리 보기(트레이너 화면,
     회원에게 보여 주는 화면, 다음 PT 계획, 끝내기). 넣은 회원과 수업 기록은 그대로 남는다.
     (예전 D124: 회원 넣기 → 루틴 만들기 → 다음 PT 잡기 → 수업 준비 열기)
   - ? 도움말: 맨 위 메뉴의 ?를 누르면 케틀벨이 그 화면에 무엇이 있는지 알려 준다.
   상태는 S.profile.hello(첫 인사 봄), S.profile.tut({step,mid,sid,sub,...} · 'done' · 'skip')에 남는다. */
const KB_PX=[[3,4,5,6],[2,7],[2,7],[1,2,3,4,5,6,7,8],[0,1,2,3,4,5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,5,6,7,8]];
let KB_CHAR='';
/* 케틀벨 그림자: D139의 노랑 픽셀 그림자는 너무 진해서(2026-12-01 15:43 '시선강탈') 예전 아우라(흐린 그림자)로 돌리고 색만 노랑 계열로 (tut.css .tt-kb) */
function kbChar(){if(KB_CHAR)return KB_CHAR;let r='';KB_PX.forEach((cs,y)=>cs.forEach(x=>{let f='#0B7A80';if((y===5||y===6)&&(x===2||x===7))f='#111';if(y===8&&(x===4||x===5))f='#fff';r+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${f}"/>`}));
  return KB_CHAR=`<svg viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`}
const TUT_STEPS=['회원 넣기','PT 잡기','수업 해 보기','마무리 보기'];
const isGuest=()=>!!(AUTH.user&&AUTH.user.guest);
const coachImg=(k,cap)=>{const s=(typeof COACH_IMG_SIZE!=='undefined'&&COACH_IMG_SIZE[k])||[600,300];return `<div class="tt-res"><div class="cap">이렇게 돼요 · ${cap}</div><img src="img/coach/${k}.jpg" width="${s[0]}" height="${s[1]}" alt=""><div class="src">그림은 실제 수첩 기록(이00_2)으로 찍은 예예요.</div></div>`};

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
function ttRect(el){const app=document.getElementById('app');const ar=app.getBoundingClientRect();const k=ar.width/app.offsetWidth||1;const r=el.getBoundingClientRect();return {x:(r.left-ar.left)/k,y:(r.top-ar.top)/k,w:r.width/k,h:r.height/k}}
/* 창(모달)은 들어오는 동안 작게 시작해서 커진다. 그 동안 재면 작게 나와 말풍선이 창 버튼에 붙으므로, 움직임과 상관없는 자리로 잰다 */
function ttBox(el){const app=document.getElementById('app');let x=0,y=0,e=el;while(e&&e!==app){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return e===app?{x,y,w:el.offsetWidth,h:el.offsetHeight}:ttRect(el)}
function ttUnion(a,b){const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);return {x,y,w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y}}
function ttScroll(el){const sc=el.closest('[data-sk],.scroll');if(!sc)return;const er=el.getBoundingClientRect(),sr=sc.getBoundingClientRect();if(er.top<sr.top+8||er.bottom>sr.bottom-90)glideScroll(sc,er.top-sr.top-Math.max(40,(sr.height-er.height)/2))}
const ttQ=q=>{const els=[...document.querySelectorAll('#app '+q)].filter(e=>!e.closest('.tt,.cm')&&e.getClientRects().length);return els[0]||null};
const prog=n=>`<div class="tt-prog"><b>따라 해 보기</b>${TUT_STEPS.map((t,i)=>`<span class="st ${i<n?'done':i===n?'on':''}"><i>${i<n?'✓':i+1}</i>${t}</span>`).join('')}<button class="sk" data-act="ttSkip">건너뛰기</button></div>`;
const okTag=n=>`<span class="tt-ok">${'①②③④'[n]} 완료</span>`;
/* o: {hole, html, w, prog, dim, side, key, block, kb, blkAct, holeAct} */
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
  // 따라 하기 단계 말풍선에는 늘 '건너뛰기'를 둔다(글자는 '건너뛰기'만. 2026-12-01 이현아님). 폰에서는 아래 진행 줄이 키보드에 가려진다 (2026-11-30 이현아님)
  const skip=o.prog!=null?'<div class="tt-skip"><button class="tt-b l" data-act="ttSkip">건너뛰기</button></div>':'';
  inner+=`<div class="tt-bub" style="width:${bw}px">${symFill(o.html)}${skip}</div><div class="tt-kb">${kbChar()}</div>`+(o.prog!=null?prog(o.prog):'');
  d.innerHTML=inner; app.appendChild(d);
  const bub=d.querySelector('.tt-bub'),kb=d.querySelector('.tt-kb'); const bh=bub.offsetHeight; const kw=o.kb||84,kh=kw; kb.style.width=kw+'px';
  const bottomRoom=o.prog!=null?64:12;
  let bx,by,side=o.side||'auto';
  const fitsBelow=h&&h.y+h.h+16+bh<=H-bottomRoom, fitsAbove=h&&h.y-16-bh>=56, fitsRight=h&&h.x+h.w+16+bw<=W-12, fitsLeft=h&&h.x-16-bw>=12;
  if(o.at){bx=o.at[0];by=o.at[1];side='none'}
  else if(!h){bx=(W-bw)/2;by=(H-bh)/2;side='none'}
  else{if(side==='auto'&&o.prefer==='above'&&(fitsAbove||h.y>H-h.y-h.h))side='above'; // 설명 말풍선: 밝힌 곳 위쪽(이미 본 곳)을 덮는다
    if(side==='auto')side=fitsBelow?'below':fitsRight?'right':fitsLeft?'left':fitsAbove?'above':'below';
    if(side==='below'||side==='above'){const cx=h.x+h.w/2;bx=cx>W/2?h.x+h.w-bw:h.x;by=side==='below'?h.y+h.h+16:h.y-16-bh}
    else{bx=side==='right'?h.x+h.w+16:h.x-16-bw;by=h.y+h.h/2-bh/2}}
  bx=Math.max(12,Math.min(W-bw-12,bx)); by=Math.max(56,Math.min(H-bh-bottomRoom,by));
  bub.style.left=bx+'px';bub.style.top=by+'px';
  if(h&&side!=='none'){const tail={below:'k-t',above:'k-b',right:'k-l',left:'k-r'}[side];bub.classList.add(tail);
    if(side==='below'||side==='above')bub.style.setProperty('--ax',Math.max(22,Math.min(bw-36,h.x+h.w/2-bx-9))+'px');else bub.style.setProperty('--ay',Math.max(18,Math.min(bh-36,h.y+h.h/2-by-9))+'px')}
  // 케틀벨: 말풍선 옆, 밝힌 곳을 가리지 않는 쪽
  const bub0={x:bx,y:by,w:bw,h:bh}, out=(a,x,y)=>!a||x+kw<a.x||x>a.x+a.w||y+kh<a.y||y>a.y+a.h, hit=(x,y)=>out(h,x,y)&&out(o.avoid,x,y)&&out(bub0,x,y);
  const cands=[[bx-kw-12,by+bh-kh],[bx+bw+12,by+bh-kh],[bx+bw-kw-8,by+bh+8],[bx-kw-12,by],[bx+bw+12,by],[bx+12,by+bh+8]];
  let kp=cands.find(([x,y])=>x>=6&&x+kw<=W-6&&y>=50&&y+kh<=H-bottomRoom&&hit(x,y))||cands[0];
  kb.style.left=Math.max(6,Math.min(W-kw-6,kp[0]))+'px';kb.style.top=Math.max(50,Math.min(H-kh-6,kp[1]))+'px';
  // 아래 진행 줄이 밝힌 곳(예: 아래 '수업 시작 ›', '끝내기')을 가리면 왼쪽으로, 그래도 가리면 위로 옮긴다
  const pg=d.querySelector('.tt-prog'); if(pg&&h){const hit=()=>{const q=ttRect(pg);return !(q.x+q.w<=h.x||q.x>=h.x+h.w||q.y+q.h<=h.y||q.y>=h.y+h.h)};
    if(hit()){pg.classList.add('l');if(hit()){pg.classList.remove('l');pg.classList.add('t')}}}
  if(o.key&&UI.ttLast!==o.key){d.classList.add('anim');UI.ttLast=o.key}
  return d;
}
/* ① 말풍선 밖(+ 회원 포함)을 누르면 (D138, 2026-12-01 이현아님): 말풍선과 케틀벨을 거두고 평소 회원 화면을 보여 준다.
   + 회원 버튼만 화면 안내와 같은 코치마크(밝힌 테두리 + 작은 카드)로 짚고, 손가락이 그 버튼을 계속 눌러 보인다(버튼도 같이 눌림).
   밝힌 곳은 그대로 눌려 회원 넣기 창이 열리고, 창을 닫으면 다시 이 모습. 밖을 누르면 카드가 흔들린다 */
const HAND=['.......##.........','......#WW#........','......#WW#........','......#WW#........','......#WW###......','......#WW#WW###...','......#WW#WW#WW##.','...##.#WW#WW#WW#W#',
 '..#WW##WWWWWWWWWW#','..#WWWWWWWWWWWWWW#','...#WWWWWWWWWWWWW#','...#WWWWWWWWWWWWW#','....#WWWWWWWWWWW#.','.....#WWWWWWWWW#..','.....#TTTTTTTTT#..','.....###########..'];
let HAND_SVG='';
function handSvg(){if(HAND_SVG)return HAND_SVG;let r='';HAND.forEach((row,y)=>[...row].forEach((c,x)=>{const f={'#':'#14232a',W:'#ffffff',T:'#0B7A80'}[c];if(f)r+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${f}"/>`}));
  return HAND_SVG=`<svg viewBox="0 0 18 16" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`}
function ttTap(el){
  const app=document.getElementById('app'); const W=app.offsetWidth,H=app.offsetHeight;
  const r=ttRect(el),P=5,h={x:Math.max(2,r.x-P),y:Math.max(2,r.y-P),w:r.w+2*P,h:r.h+2*P};
  const cx=r.x+r.w/2, cy=r.y+r.h/2, fw=48, fh=fw*16/18, CW=Math.min(270,W-24);
  const R=[[0,0,W,h.y],[0,h.y+h.h,W,H-h.y-h.h],[0,h.y,h.x,h.h],[h.x+h.w,h.y,W-h.x-h.w,h.h]];
  const d=document.createElement('div'); d.className='tt tt-tap';
  d.innerHTML=`<div class="cm-hole" style="left:${h.x}px;top:${h.y}px;width:${h.w}px;height:${h.h}px"></div>`+
    R.map(([x,y,w,hh])=>`<div class="tt-blk" data-act="ttNudge" style="left:${x}px;top:${y}px;width:${Math.max(0,w)}px;height:${Math.max(0,hh)}px"></div>`).join('')+
    `<span class="tt-rip" style="left:${cx}px;top:${cy}px"></span><div class="tt-finger" style="left:${cx-fw*7.5/18}px;top:${cy+3}px;width:${fw}px">${handSvg()}</div>`+
    `<div class="cm-card" role="dialog" aria-label="따라 해 보기" style="width:${CW}px"><div class="cm-n">따라 해 보기 · ① 회원 넣기</div><b>${symFill('{{p:+ 회원}}을 눌러요')}</b><p>새 회원 창이 열려요. 이름과 특이사항만 적으면 돼요.</p><div class="cm-b"><button class="cm-skip" data-act="ttSkip">건너뛰기</button><span></span></div></div>`+prog(0);
  app.appendChild(d); el.classList.add('tt-demo');
  const card=d.querySelector('.cm-card'), CH=card.offsetHeight;
  // 카드: 밝힌 곳 왼쪽(손가락과 안 겹침). 자리가 없으면 손가락 아래
  let x=h.x-16-CW, y=h.y; if(x<12){x=Math.max(12,Math.min(W-CW-12,cx-CW+24));y=cy+fh+18}
  y=Math.max(56,Math.min(H-CH-64,y)); card.style.left=x+'px'; card.style.top=y+'px';
  if(UI.ttLast!=='0tap'){d.classList.add('anim');UI.ttLast='0tap'}
  return d;
}
ACT.tt0Tap=()=>{const t=S.profile.tut;if(t&&typeof t==='object'){t.tap0=true;save()}render()};
/* 창(모달)이 열린 단계: 창은 그대로 쓰게 두고, 말풍선은 창 오른쪽에. 자리가 모자라면 창을 왼쪽으로 민다.
   그래도 옆에 자리가 없으면(아이패드 세로, 폰. 2026-11-30 이현아님: 말풍선이 '넣기'를 가려 못 누름) 창을 위로 올리고 말풍선은 창 아래에 둔다.
   아래 자리도 모자라면 말풍선의 결과 그림을 빼서(compact) 창 버튼을 절대 가리지 않는다 */
function ttBeside(o){
  const app=document.getElementById('app'); const m=app.querySelector(':scope>.overlay .modal'); if(!m) return ttDraw(o);
  // only: 창 안에서 지금 누를 것만 남기고 나머지 버튼은 흐리게 (닫기는 둔다)
  if(o.only){m.classList.add('tt-only');m.querySelectorAll(o.only).forEach(e=>e.classList.add('tt-pick'))}
  const W=app.offsetWidth; let r=ttBox(m); const bw=o.w||320;
  if(W-(r.x+r.w)<bw+36){app.classList.add('tt-side');r=ttBox(m)}
  if(W-(r.x+r.w)>=bw+32) return ttDraw(Object.assign({},o,{hole:null,dim:false,avoid:r,at:[r.x+r.w+20,Math.max(60,r.y)]}));
  app.classList.remove('tt-side');app.classList.add('tt-top');r=ttBox(m);
  const w=Math.min(W-24,Math.max(bw,Math.min(r.w,480))), at=[Math.max(12,Math.min(W-w-12,r.x+r.w/2-w/2)),r.y+r.h+18];
  const opt=Object.assign({},o,{w,hole:null,dim:false,avoid:r,at});
  let d=ttDraw(opt);
  if(ttRect(d.querySelector('.tt-bub')).y<r.y+r.h+8){d.remove();d=ttDraw(Object.assign(opt,{cls:((o.cls||'')+' compact').trim()}))}
  return d;
}

/* ---------- 화면을 그린 뒤 (50-web guideAfter 가 먼저 부른다). 무엇을 그렸으면 true ---------- */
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
  if(t.step===0&&S.members.length>(t.n0||0)){t.step=1;t.mid=S.members[S.members.length-1].id;save()}
  const m=t.mid?M(t.mid):null; if(t.step>=1&&!m){P.tut='skip';save();return false}
  if(t.step===1){const s=S.sessions.find(x=>x.memberId===t.mid&&x.status==='planned');
    if(s){t.step=2;t.sid=s.id;t.sub=0;save();if(!UI.modal){setTimeout(()=>{UI.toast=null;S.today=s.date;home('today')},0);return true}}}
  const s=t.sid?SES(t.sid):null;
  if(t.step>=2){if(!s||s.status==='cancelled'||s.status==='no_show'){P.tut='skip';save();return false}
    if(s.status==='completed'&&t.step<4){t.step=4;save()}}
  const r=UI.route.name, onM=r==='member'&&UI.route.mid===t.mid, onS=UI.route.sid===t.sid, modal=UI.modal&&UI.modal.type;
  if(t.step===2&&onS&&['summary','show','nextplan'].includes(r)){t.step=3;save()}
  if(t.step===4){if(modal)return true;drawEnd();return true}
  if(t.step===0){
    if(modal==='newMember'){ttBeside({w:330,prog:0,key:'0m',html:`<h4>이름과 특이사항만 적어요</h4><p>회원 이름(또는 부르는 이름)을 적고, 아픈 곳이나 주의할 점이 있으면 <mark>특이사항</mark>에 적어요. 그리고 {{p:넣기}}를 눌러요.</p><p class="sm">※ 목표는 비워 둬도 돼요. 특이사항은 수업 준비와 수업 시작 화면 맨 위에 늘 떠요.</p>`});return true}
    if(modal) return true;
    if(r!=='members'){const el=ttQ('nav.tabbar [data-v="members"]');if(!el)return false;ttDraw({hole:ttRect(el),prog:0,key:'0n',html:`<h4>① 첫 회원을 넣어 봐요</h4><p>위의 <mark>'회원'</mark>을 눌러요.</p>`});return true}
    const el=ttQ('[data-act="newMember"]'); if(!el) return false;
    if(t.tap0){ttTap(el);return true}
    // 같이 해 볼래요 뒤: 회원 화면을 먼저 그대로 보여 주고(0.9초), 그 뒤에 천천히 어두워지며 케틀벨과 말풍선 (D138)
    const wait=(UI.ttHold||0)-Date.now(); if(wait>0){clearTimeout(UI.ttHoldT);UI.ttHoldT=setTimeout(()=>{if(UI.ttHold)render({noSave:true})},wait+20);return true}
    UI.ttHold=0;
    ttDraw({hole:ttRect(el),prog:0,key:'0',cls:'first',blkAct:'tt0Tap',holeAct:'tt0Tap',html:`<h4>① 첫 회원을 넣어 봐요</h4><p>오른쪽 위 {{p:+ 회원}}을 눌러요.</p>`});return true}
  if(t.step===1){
    if(modal==='schedule'){ttBeside({w:300,prog:1,key:'1m',html:`<h4>지금 시간으로 잡아요</h4><p>날짜는 오늘, 시간은 지금으로 넣어 뒀어요. {{p:잡기}}를 눌러요.</p><p class="sm">※ 루틴이 없어도 잡을 수 있어요. 종목은 수업 준비나 수업 중에 넣어요.</p>`});return true}
    if(modal) return true;
    if(onM){const el=ttQ('[data-act="modal"][data-type="schedule"]');if(!el)return false;ttScroll(el);
      ttDraw({hole:ttRect(el),prog:1,key:'1',w:380,html:`<h4>회원 기록부가 생겼어요 ${okTag(0)}</h4><p>② 이제 이 회원의 PT를 잡아요. {{p:다음 PT 잡기}}를 눌러요.</p><p>잡으면 <mark>일정 화면과 캘린더에 수업이 생겨요.</mark></p>${coachImg('today','일정 화면')}`});return true}
    ttDraw({dim:true,prog:1,key:'1x',html:`<h4>② PT를 잡을 차례예요</h4><p>${esc(m.code)} 회원 기록부에서 '다음 PT 잡기'를 눌러요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttGoMember">회원 기록부로</button></div>`});return true}
  if(t.step===2) return tutClass(t,s,m,r,onS,modal);
  if(t.step===3) return tutWrap(t,s,r,onS,modal);
  return false;
}
/* ③ 수업 해 보기 (2026-12-01 이현아님: 게임 튜토리얼처럼 수업을 한 번 해 봐야 수업 때 어떻게 쓰는지 안다).
   수업 준비에서 종목 하나 넣기 → 시작 → 수업 중 여섯 가지(무게·횟수 적기, 세트 넣기·빼기, 종목 넣기·바꾸기·빼기) → 마무리.
   메모·스톱워치·여유 횟수·컨디션 고르기는 건너뛴다. 무게·횟수는 앱이 넣지 않고 트레이너가 적는다 */
const TUT_LIVE=['무게·횟수 적기','세트 넣기','세트 빼기','종목 넣기','종목 바꾸기','종목 빼기'];
const subTag=n=>`<span class="tt-sub">${n+1}/${TUT_LIVE.length} ${TUT_LIVE[n]}</span>`;
function tutClass(t,s,m,r,onS,modal){
  const back=(h,p,label)=>{ttDraw({dim:true,prog:2,key:'2x',html:`<h4>${h}</h4><p>${p}</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttGoSes">${label}</button></div>`});return true};
  const hasC=m.cautions.some(c=>c.status==='open');
  if(s.status==='planned'){
    if(r==='prep'&&onS){
      if(modal==='addEx'){ttBeside({w:300,prog:2,key:'2pa',html:`<h4>오늘 할 종목을 골라요</h4><p>찾기 칸에 이름을 적거나 부위 탭에서 하나 골라 {{p:넣기}}를 눌러요.</p><p class="sm">※ 역할은 그대로 둬도 돼요. 찾는 종목이 없으면 나중에 설정의 '운동 종목'에서 만들어요.</p>`});return true}
      if(modal) return true;
      if(!liveEx(s).length){const el=ttQ('.top [data-act="modal"][data-type="addEx"]');if(!el)return false;
        ttDraw({hole:ttRect(el),prog:2,key:'2p',w:380,html:`<h4>③ 수업 준비예요</h4><p>수업 전에 오늘 할 종목과 무게·횟수를 보는 곳이에요. 루틴 없이 잡아서 아직 비어 있어요.</p><p>오른쪽 위 {{s:+ 종목}}으로 오늘 할 종목을 하나 넣어요.</p>${hasC?'<p class="sm">맨 위에 방금 적은 특이사항이 떠 있어요.</p>':''}`});return true}
      const el=ttQ('.actbar [data-act="go"][data-to="live"]');if(!el)return false;
      ttDraw({hole:ttRect(el),prog:2,key:'2q',w:380,html:`<h4>종목이 들어갔어요</h4><p>처음 하는 종목이라 무게 칸은 {{qkg}}처럼 비어 있고, 횟수는 역할에 맞는 기본값이에요. 오늘 적은 무게는 다음 수업 준비에 저절로 들어가요.</p><p>아래 {{p:수업 시작 ›}}을 눌러요.</p>`});return true}
    if(r==='live'&&onS){if(modal)return true;const el=ttQ('[data-act="startSession"]');if(!el)return false;
      ttDraw({hole:ttRect(el),prog:2,key:'2s',w:380,html:`<h4>수업 시작</h4><p>수업 전에 회원 컨디션을 고르는 곳이에요.${hasC?' 회원 넣기에서 적은 특이사항도 여기 떠서 수업 전에 확인해요.':''}</p><p>지금은 그대로 두고 {{p:시작}}을 눌러요.</p><p class="sm">수면·피로·근육통이 나쁨이면 오늘 무게·횟수 제안이 조금 가벼워져요.</p>`});return true}
    if(modal) return true;
    const el=r==='today'&&S.today===s.date?ttQ(`.pl-mid .blk[data-sid="${s.id}"]`):null;
    if(!el) return back('③ 수업을 해 볼 차례예요',`${md(s.date)} ${esc(s.time||'')} 수업을 열어요.`,'그 수업으로');
    ttScroll(el);
    ttDraw({hole:ttRect(el),prog:2,key:'2t',w:380,html:`<h4>PT가 잡혔어요 ${okTag(1)}</h4><p>일정 화면과 캘린더에 방금 잡은 수업이 생겼어요.</p><p>③ 바로 수업을 해 봐요. 수업 칸을 눌러요.</p>`});return true}
  // 수업 중
  if(!(r==='live'&&onS)){if(modal)return true;return back('③ 수업 중이에요','수업 화면으로 돌아가서 이어서 해요.','수업으로')}
  const ex=u=>s.exercises.find(e=>e.uid===u), lives=liveEx(s);
  const focus=u=>{if(UI.cur[s.id]!==u&&lives.some(e=>e.uid===u)){UI.cur[s.id]=u;UI.edit=null;setTimeout(()=>render({noSave:true}),0);return true}return false};
  // 한 일에 따라 넘긴다 (다른 길로 가도 막히지 않게)
  if(t.sub===1||t.sub===2){const a=ex(t.xa);if(!a||a.status!=='planned'&&a.status!=='done'){t.sub=0;t.ri=null}}
  if(t.sub===1&&ex(t.xa).sets.length>t.ns){t.sub=2;t.ns2=ex(t.xa).sets.length;save()}
  if(t.sub===2&&ex(t.xa).sets.length<t.ns2){t.sub=3;t.ne=s.exercises.length;UI.edit=null;save()}
  if(t.sub===3&&s.exercises.length>t.ne){t.sub=4;t.xb=s.exercises[s.exercises.length-1].uid;save()}
  if(t.sub===4){const b=ex(t.xb);if(b&&b.status==='swapped'){t.sub=5;t.xc=b.replacedBy;save()}else if(!b||b.status==='removed'){t.sub=3;t.ne=s.exercises.length;save()}}
  if(t.sub===5){const c=ex(t.xc);if(!c)t.sub=6;else if(c.status==='swapped')t.xc=c.replacedBy;else if(c.status==='removed')t.sub=6;if(t.sub===6)save()}
  const x=curEx(s), sub=t.sub||0;
  if(sub===0){
    if(!x){const el=ttQ('.top [data-act="modal"][data-type="exList"]');if(!el)return false;
      if(modal==='exList'||modal==='addEx'){ttBeside({w:300,prog:2,key:'2l0m',html:`<h4>종목을 넣어요</h4><p>${modal==='exList'?'{{s:+ 종목 넣기}}를 눌러요.':'하나 골라 {{p:넣기}}를 눌러요.'}</p>`});return true}
      if(modal) return true;
      ttDraw({hole:ttRect(el),prog:2,key:'2l0x',w:360,html:`<h4>오늘 할 종목이 없어요</h4><p>위의 {{b:${esc(el.textContent.trim())}}}에서 종목을 하나 넣어요.</p>`});return true}
    if(modal) return true;
    if(t.xa!==x.uid||t.ri==null||!x.sets[t.ri]){t.xa=x.uid;t.ri=Math.max(0,x.sets.findIndex(st=>!st.done));save()}
    const row=[...document.querySelectorAll('#app .excard .set-row')][t.ri]; if(!row) return false;
    const ws=[...row.querySelectorAll('.numwrap')].map(ttRect); const R=ws.length?ws.reduce(ttUnion):ttRect(row);
    const done=x.sets.some(st=>st.done);
    ttDraw({hole:R,prog:2,key:'2l0',w:400,html:`<h4>세트를 하면 그 자리에서 적어요 ${subTag(0)}</h4><p>무게 칸에 든 무게를 적고, 횟수가 계획과 다르면 횟수 칸도 고쳐요. 적으면 그 세트가 기록돼요.</p><p class="sm">※ 계획대로 했으면 오른쪽 {{p:그대로}}만 눌러도 돼요. 지금은 숫자를 적어 봐요.</p><div class="btns"><span class="sp"></span>${done?'':'<span class="sm">무게를 적고 눌러요</span>'}<button class="tt-b" data-act="ttSub">다 적었어요</button></div>`});return true}
  if(sub===1){if(modal)return true;if(focus(t.xa))return true;const el=ttQ('.excard [data-act="addSet"]');if(!el)return false;
    ttDraw({hole:ttRect(el),prog:2,key:'2l1',w:380,html:`<h4>기록됐어요 ✓ ${subTag(1)}</h4><p>계획보다 한 세트 더 하면 {{s:+ 세트}}를 눌러요. 맨 아래 세트와 같은 숫자로 한 줄이 생겨요.</p>`});return true}
  if(sub===2){if(modal)return true;if(focus(t.xa))return true;
    const ed=UI.edit&&UI.edit.uid===t.xa?ttQ('.excard .editor [data-act="delSet"]'):null;
    if(ed){ttDraw({hole:ttRect(ed),prog:2,key:'2l2e',w:340,html:`<h4>세트 메뉴예요 ${subTag(2)}</h4><p>{{d:이 세트 빼기}}를 눌러요.</p><p class="sm">여기서 세트 종류(워밍업·드롭 등)를 바꾸거나, 그 세트에서 통증이 있었다고 남길 수도 있어요.</p>`});return true}
    const ms=[...document.querySelectorAll('#app .excard .set-row .setmore')]; const el=ms[ms.length-1]; if(!el) return false;
    ttDraw({hole:ttRect(el),prog:2,key:'2l2',w:380,html:`<h4>한 줄이 생겼어요 ${subTag(2)}</h4><p>잘못 넣은 세트는 그 줄 오른쪽 {{⋯}}에서 빼요. 맨 아래 줄의 {{⋯}}을 눌러요.</p>`});return true}
  if(sub===3){
    if(modal==='exList'){ttBeside({w:300,prog:2,key:'2l3m',only:'[data-type="addEx"]',html:`<h4>오늘 종목 목록이에요 ${subTag(3)}</h4><p>종목마다 몇 세트 했는지 보여요. 아래 {{s:+ 종목 넣기}}를 눌러요.</p>`});return true}
    if(modal==='addEx'){ttBeside({w:300,prog:2,key:'2l3a',html:`<h4>더 할 종목을 골라요 ${subTag(3)}</h4><p>하나 골라 {{p:넣기}}를 눌러요.</p>`});return true}
    if(modal) return true;
    const el=ttQ('.top [data-act="modal"][data-type="exList"]');if(!el)return false;
    ttDraw({hole:ttRect(el),prog:2,key:'2l3',w:380,html:`<h4>세트를 뺐어요 ✓ ${subTag(3)}</h4><p>수업 중에 종목을 더 하고 싶으면 위의 {{b:${esc(el.textContent.trim())}}}에서 넣어요. 눌러 봐요.</p>`});return true}
  if(sub===4){
    if(modal==='exMenu'){ttBeside({w:300,prog:2,key:'2l4m',only:'[data-type="swap"]',html:`<h4>종목 메뉴예요 ${subTag(4)}</h4><p>{{b:다른 종목으로 바꾸기}}를 눌러요.</p><p class="sm">근거 보기, 순서 바꾸기, 역할 바꾸기도 여기서 해요.</p>`});return true}
    if(modal==='swap'){ttBeside({w:300,prog:2,key:'2l4s',only:'[data-v="today"],[data-act="exqClear"]',html:`<h4>바꿀 종목을 골라요 ${subTag(4)}</h4><p>하나 골라 {{p:오늘만 바꾸기}}를 눌러요.</p><p class="sm">※ '루틴 틀에도 바꾸기'는 루틴이 있을 때 다음 수업부터도 바꿔요.</p>`});return true}
    if(modal) return true;
    if(focus(t.xb)) return true;
    const el=ttQ('.excard [data-type="exMenu"]');if(!el)return false;
    ttDraw({hole:ttRect(el),prog:2,key:'2l4',w:380,html:`<h4>종목이 들어갔어요 ✓ ${subTag(4)}</h4><p>기구가 차 있으면 다른 종목으로 바꿔요. 종목 이름 오른쪽 {{…}}을 눌러요.</p>`});return true}
  if(sub===5){
    if(modal==='exMenu'){ttBeside({w:300,prog:2,key:'2l5m',only:'[data-act="removeNow"]',html:`<h4>종목 메뉴예요 ${subTag(5)}</h4><p>{{b:오늘 계획에서 빼기}}를 눌러요.</p>`});return true}
    if(modal) return true;
    if(focus(t.xc)) return true;
    const el=ttQ('.excard [data-type="exMenu"]');if(!el)return false;
    ttDraw({hole:ttRect(el),prog:2,key:'2l5',w:380,html:`<h4>바꿨어요 ✓ ${subTag(5)}</h4><p>시간이 모자라거나 오늘 못 하는 종목은 빼요. 다시 {{…}}을 눌러요.</p>`});return true}
  if(modal) return true;
  const el=ttQ('.top [data-act="go"][data-to="summary"]');if(!el)return false;
  ttDraw({hole:ttRect(el),prog:2,key:'2l6',w:400,html:`<h4>수업 중에 쓰는 것은 다 해 봤어요 ✓</h4><p>무게·횟수 적기, 세트 넣기·빼기, 종목 넣기·바꾸기·빼기를 해 봤어요. 뺀 종목은 위의 '종목 ▾'에서 다시 살릴 수 있어요.</p><p>이제 위의 {{p:마무리}}를 눌러요.</p>`});return true;
}
/* ④ 마무리 보기: 트레이너가 보는 마무리와 회원에게 보여 주는 화면을 따로 보여 주고, 회원 화면은 무엇이 있어 같이 보기 좋은지 말한다 */
function ttArea(spec){const app=document.getElementById('app');const el=coachFind(app,spec);if(!el)return null;ttScroll(el);let h=ttRect(el);
  if(spec.pair&&el.nextElementSibling)h=ttUnion(h,ttRect(el.nextElementSibling));
  const H=app.offsetHeight;if(h.h>H*.5)h={x:h.x,y:h.y,w:h.w,h:H*.42};return h}
function tutWrap(t,s,r,onS,modal){
  if(modal) return true;
  if(!onS||!['summary','show','nextplan'].includes(r)){ttDraw({dim:true,prog:3,key:'3x',html:`<h4>④ 마무리를 볼 차례예요</h4><p>오늘 수업 마무리로 돌아가요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttGoSes">마무리로</button></div>`});return true}
  if(r==='summary'){
    if(!t.ss){const h=ttArea({q:'.f-sec',has:'한 것',pair:1});
      ttDraw({hole:h,dim:!h,block:false,prog:3,key:'3s',w:430,html:`<h4>④ 트레이너가 보는 마무리예요</h4><p>회원이 간 뒤 1분이면 오늘 수업을 확인해요. <mark>오늘 한 것</mark>은 지난번 같은 루틴과 나란히 있고, <mark>계획과 다른 것</mark>에는 방금 넣고 바꾸고 뺀 종목이 남아요. 최고 기록과 주의사항에 넣을 것도 여기 있어요.</p><p class="sm">종목 줄을 누르면 수업 화면으로 돌아가 숫자를 고칠 수 있어요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttWrapNext" data-v="ss">다음</button></div>`});return true}
    const el=ttQ('.actbar [data-act="go"][data-to="show"]');if(!el)return false;
    ttDraw({hole:ttRect(el),prog:3,key:'3s2',w:380,html:`<h4>회원이 아직 옆에 있다면</h4><p>{{b:회원에게 보여 주기}}를 눌러 회원과 같이 볼 화면을 열어요.</p>`});return true}
  if(r==='show'){
    // 회원 화면은 두 번에 나눠 그 자리를 밝히며 무엇이 있는지 말한다 (2026-12-01 이현아님: 회원과 같이 보면서 이야기할 수 있어서 좋아)
    if(!t.sv){const h=ttArea({q:'.f-cap',has:'Ⅰ.',pair:1});
      ttDraw({hole:h,dim:!h,block:false,prog:3,key:'3v',w:440,html:`<h4>회원에게 보여 주는 화면이에요</h4><p>화면을 회원 쪽으로 돌려 같이 봐요. 맨 위 <mark>오늘의 결과</mark>에는 종목마다 오늘 가장 무거운 세트가 큰 글씨로 있고, 지난번과 견준 변화와 최고 기록 표시가 붙어요.</p><p class="sm">첫 수업이라 지난번 칸은 '처음'이에요. 수업이 쌓일수록 채워져요.</p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttWrapNext" data-v="sv">다음</button></div>`});return true}
    if(t.sv===1){const h=ttArea({q:'.f-row2'});
      ttDraw({hole:h,dim:!h,block:false,prefer:'above',prog:3,key:'3v1',w:540,html:`<h4>오늘 쓴 근육 · 무게 흐름</h4><p><mark>오늘 쓴 근육</mark>은 한 세트 수만큼 진하게 칠한 몸 그림이고, <mark>무게 흐름</mark>은 종목을 누르면 그동안 무게가 어떻게 바뀌었는지 보여 주는 그래프예요.</p><p>메모·특이사항·트레이너 판단은 이 화면에 안 나와서 그대로 보여 줘도 돼요. "오늘은 다리를 이만큼 썼어요, 스쿼트는 처음보다 이만큼 늘었어요" 하고 <mark>회원과 같이 보면서 이야기하기 좋아요.</mark></p><div class="btns"><span class="sp"></span><button class="tt-b" data-act="ttWrapNext" data-v="sv">다음</button></div>`});return true}
    const el=ttQ('.actbar [data-act="go"][data-to="nextplan"]');if(!el)return false;
    ttDraw({hole:ttRect(el),prog:3,key:'3v2',w:380,html:`<h4>다 봤으면</h4><p>{{p:다음 PT 계획 ›}}을 눌러요. 회원이 간 뒤에 정해도 돼요.</p>`});return true}
  const el=ttQ('.actbar [data-act="finish"]');if(!el)return false;
  ttDraw({hole:ttRect(el),prog:3,key:'3n',w:400,html:`<h4>다음 PT 계획</h4><p>다음 수업 무게·횟수와 다음 PT 날짜를 정하는 곳이에요. 여기서 정한 것은 <mark>다음 수업 준비에 저절로</mark> 들어가요.</p><p>지금은 {{p:끝내기}}를 눌러 오늘 수업을 저장해요.</p>`});return true;
}
function drawHello(){
  const P=S.profile; const nm=P.name?esc(P.name)+'님':'트레이너님'; const empty=!S.members.length;
  ttDraw({dim:true,cls:'hello',key:'hello',w:390,kb:112,at:null,html:`<h4>안녕하세요, ${nm}! 👋</h4>
   <p>저는 짐노트의 <b>케틀벨</b>이에요. 수첩에 적던 무게·횟수·메모를 여기 모아 두면, <mark>다음 수업 준비를 제가 같이 챙겨 드려요.</mark></p>
   <p>처음엔 기능이 많아 보여도, 익숙해지면 수첩을 넘길 일이 없어질 거예요. 모르는 게 생기면 언제든 <mark>오른쪽 위</mark> {{?}}를 눌러 주세요. 제가 나와서 그 화면을 알려 드릴게요.</p>
   <div class="btns">${empty?`<button class="tt-b l" data-act="ttSolo">혼자 둘러볼게요</button><span class="sp"></span><button class="tt-b" data-act="ttStart">같이 해 볼래요</button>`:`<span class="sp"></span><button class="tt-b" data-act="ttSolo">알겠어요</button>`}</div>
   ${isGuest()?'<p class="sm">여기서 넣는 회원과 수업은 연습용이 아니라 그대로 남아요. 나중에 계정을 만들면 그대로 옮겨 가요.</p>':''}`});
  // 정지 화면 3처럼: 말풍선은 가운데, 케틀벨은 그 오른쪽에서 말한다
  const app=document.getElementById('app'),d=app.querySelector(':scope>.tt'),b=d.querySelector('.tt-bub'),k=d.querySelector('.tt-kb');
  const W=app.offsetWidth,H=app.offsetHeight,bw=b.offsetWidth,bh=b.offsetHeight,kw=112,kh=kw;
  const bx=Math.max(12,Math.round((W-bw-kw-24)/2)),by=Math.max(60,Math.round((H-bh)/2)+20);
  b.style.left=bx+'px';b.style.top=by+'px';k.style.left=(bx+bw+24)+'px';k.style.top=(by+bh-kh)+'px';
  b.classList.add('k-r');b.style.setProperty('--ay',Math.max(18,bh-kh/2-9)+'px');
  document.querySelector('#app .nav-help')?.classList.add('glow');
}
function drawEnd(){
  const g=isGuest();
  ttDraw({dim:true,key:'end',w:440,kb:120,html:`<h4>첫 수업을 끝냈어요! 🎉</h4><p>회원 넣기 → PT 잡기 → 수업 → 마무리까지 해 봤어요. <mark>넣은 회원과 오늘 수업 기록은 그대로 남아 있어요.</mark> 일정 화면의 최근 수업 기록에서 다시 볼 수 있어요.</p>
   <p>다음 수업부터는 오늘 적은 무게·횟수가 수업 준비에 미리 채워져요. 자주 하는 종목은 회원 기록부 위 '루틴 틀'에 묶어 두면 PT를 잡을 때 저절로 들어가요.</p>
   ${g?'<p>계정을 만들면 지금 기록을 그대로 옮기고, 다른 기기에서도 이어서 써요.</p>':''}
   <div class="btns">${g?'<button class="tt-b g" data-act="ttEnd">계속 둘러보기</button><span class="sp"></span><button class="tt-b" data-act="ttEnd" data-v="signup">계정 만들기</button>':'<span class="sp"></span><button class="tt-b" data-act="ttEnd">시작하기</button>'}</div>
   <p class="sm">다음에 막히면 오른쪽 위 {{?}}를 눌러 주세요.</p>`});
}
ACT.ttSolo=()=>{S.profile.hello=true;UI.helloAgain=false;save();render()};
ACT.ttStart=()=>{S.profile.hello=true;UI.helloAgain=false;S.profile.tut={step:0};UI.ttHold=Date.now()+900;save();home('members')};
ACT.ttSkip=()=>{S.profile.tut='skip';save();render()};
/* 따라 하며 본 화면은 화면 첫 안내를 건너뛴다 */
ACT.ttEnd=d=>{S.profile.tut='done';S.profile.coach=S.profile.coach||{};for(const k of ['today','members','member','prep','start','live','summary','show','nextplan'])S.profile.coach[k]=true;save();
  if(d.v==='signup'){UI.route={name:'auth'};UI.cur.authTab='signup';UI.cur.authMsg='';render({noSave:true})}else render()};
ACT.ttGoMember=()=>{const t=S.profile.tut;if(t&&t.mid)go('member',{mid:t.mid})};
ACT.ttGoSes=()=>{const t=S.profile.tut;const s=t&&SES(t.sid);if(!s)return;if(t.step===3)go('summary',{sid:s.id});else go(openSessionRoute(s),{sid:s.id})};
/* ③-1 '다 적었어요': 세트를 하나라도 적었으면 다음 (입력칸을 떠날 때 바로 저장되므로 그 뒤에 본다) */
ACT.ttSub=()=>{const t=S.profile.tut;if(!t||t.step!==2)return;const s=SES(t.sid);const a=s&&s.exercises.find(e=>e.uid===t.xa);
  if(!a||!a.sets.some(st=>st.done))return ACT.ttNudge();t.sub=1;t.ns=a.sets.length;save();render()};
ACT.ttWrapNext=d=>{const t=S.profile.tut;if(!t||typeof t!=='object')return;t[d.v]=(t[d.v]||0)+1;save();render()};
ACT.ttNudge=()=>{const b=document.querySelector('#app .tt-bub, #app .tt-tap .cm-card');if(!b)return;b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')};

/* ---------- 화면별 첫 안내 한 장 (D127, 2026-11-30 이현아님 고름: '한 장만, 자세히는 ?') ----------
   처음 여는 화면에서 정상 화면이 먼저 보이고(0.7초), 천천히 어두워지며 케틀벨이 들어와 '이 화면이 무엇에 좋은지' 한 장으로 말한다.
   눈에 보이는 이름을 읽어 주지 않고, 입력하면 어디에 이어지는지(가치)를 말한다(피드백 12·22·23번). 자세한 사용법은 ? 도움말.
   본 화면은 S.profile.coach[key] 에 남긴다(예전 여러 장 안내와 같은 표시). q = 밝힐 곳, has = 그 안 글자, up = 넓혀 밝힐 상자 */
const FIRST={
 today:{q:'.pl-mid',t:'일정',w:390,d:'오늘 할 PT가 시간순으로 있어요. 수업 칸을 누르면 <mark>지난 기록으로 미리 채운 수업 준비</mark>가 열려서, 수업 전에 회원 기록부를 따로 찾아볼 필요가 없어요.'},
 members:{q:'[data-act="newMember"]',t:'회원',w:380,d:'회원마다 <mark>PT 일정과 운동 기록을 한곳에</mark> 모아 둬요. {{p:+ 회원}}으로 넣고, 회원 이름을 누르면 그 회원의 기록부가 열려요.'},
 member:{q:'.f-cap',has:'Ⅱ.',pair:1,t:'회원 기록부',w:420,img:['goal','수업 준비 맨 위'],d:'이 회원의 기본 정보, 지난 수업, 다음 PT, 누적 수업 횟수를 한 장에서 관리해요. 특히 여기 적은 <mark>주의사항과 다음에 확인할 것은 수업 준비 화면 맨 위에 저절로</mark> 떠서, 수업 전에 기록부를 다시 열지 않아도 돼요.'},
 templates:{q:'[data-act="tplNew"]',t:'루틴 틀',w:400,d:'자주 하는 운동 묶음을 루틴으로 저장해 두면, <mark>다음 PT를 잡을 때 고른 루틴의 종목이 수업 준비에 저절로</mark> 들어가요. 맨 위에 분할법(예: 3분할)을 적어 두면 루틴이 그 순서대로 돌아가요.'},
 prep:{q:'.prep-head',t:'수업 준비',w:430,d:'지난 수업 기록을 보고 오늘 할 무게·횟수를 정하는 곳이에요. 앱이 지난 기록으로 먼저 채운 값은 {{tag:제안}}이고, <b>근거 보기</b>로 어떤 기록을 참고했는지 볼 수 있어요. <mark>최종 계획은 트레이너가</mark> 숫자를 눌러 정해요.'},
 start:{q:'h2',has:'컨디션',up:'.card',t:'수업 시작',w:380,d:'수업 전에 회원 컨디션을 골라요. 수면·피로·근육통이 나쁨이면 <mark>오늘 무게·횟수 제안이 조금 가벼워지고</mark>, 바뀐 숫자는 {{cond:주황색}}으로 보여요.'},
 live:{q:'.sets',t:'수업 중',w:390,d:'세트마다 한 번씩 누르면 기록이 쌓여요. 계획대로 했으면 <b>그대로</b>만, 다르면 그 자리에서 숫자를 고쳐요. <mark>오늘 기록은 다음 수업 준비에 그대로</mark> 쓰여요.'},
 summary:{q:'.f-sec',has:'한 것',t:'마무리',w:390,d:'오늘 한 것을 지난번 같은 루틴과 나란히 봐요. 기대보다 덜 나온 세트는 까닭을 남겨 두면 <mark>다음 PT 계획을 세울 때 참고</mark>가 돼요.'},
 nextplan:{q:'h2',has:'다음 PT 날짜',up:'.card',t:'다음 PT 계획',w:390,d:'다음 수업을 미리 정해요. 여기서 정한 <mark>다음 목표와 확인할 것은 다음 수업 준비에 저절로</mark> 들어가요.'},
 show:{q:'.f-cap',has:'Ⅰ.',pair:1,t:'회원 안내서',w:380,d:'회원에게 그대로 보여 주는 안내서예요. 오늘 결과와 지난번보다 나아진 것을 <mark>회원이 한눈에</mark> 볼 수 있어요.'},
 history:{q:'.f-prog, .list',t:'수업 기록',w:380,d:'이 회원이 받은 모든 수업이에요. 확인하고 싶은 수업을 누르면 <mark>그날 종목별 세트 기록</mark>이 열려요.'},
 search:{q:'[data-on="search"]',t:'검색',w:400,d:'지난 기록을 문장이나 낱말로 찾아요. 예: <b>김서연 지난달 벤치프레스</b>. <mark>저장된 기록만</mark> 찾고, 결과를 누르면 원본이 열려요.'},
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
  ttDraw({hole,dim:!hole,block:false,cls:'first',key:'first-'+key,w:F.w||380,kb:96,
    html:`<h4>${esc(F.t)}</h4><p>${F.d}</p>${F.img?coachImg(F.img[0],F.img[1]):''}<div class="btns"><button class="tt-b g" data-act="firstMore">자세히 보기</button><span class="sp"></span><button class="tt-b" data-act="firstOk">알겠어요</button></div><p class="sm">나중에 다시 보려면 오른쪽 위 {{?}}를 눌러요.</p>`});
  document.querySelector('#app .nav-help')?.classList.add('glow');
  return true;
}
ACT.firstOk=()=>{const k=UI.first&&UI.first.key;if(k){S.profile.coach=S.profile.coach||{};S.profile.coach[k]=true;save()}UI.first=null;render()};
ACT.firstMore=()=>{const k=UI.first&&UI.first.key;if(k){S.profile.coach=S.profile.coach||{};S.profile.coach[k]=true;save()}UI.first=null;UI.help={};render()};

/* ---------- ? 도움말 (D127): 이 화면 설명 + 다른 도움말 목록 + 따라 하기 처음부터 (피드백 9·13번) ----------
   [이름, 무엇에 좋은지, 하는 법(눌러서 생기는 일까지), 결과 그림] */
const HELP={
 today:['일정','오늘 할 PT를 시간순으로 보고, 수업 칸에서 바로 수업 준비로 가요.',['<b>가운데 수업 칸</b>을 누르면 그 회원의 수업 준비가 열려요','<b>왼쪽 캘린더</b>에서 날짜 아래에 {{dot}}처럼 점이 있으면 그날 PT가 잡혀 있다는 뜻이에요. 날짜를 누르면 그날 수업이 가운데에 나와요','<b>오른쪽 위 최근 30일 수업 현황</b>은 완료·취소·미출석 횟수예요','<b>최근 수업 기록</b>에서 수업을 누르면 그날 기록이 열려요. 완료·취소·미출석 버튼을 누르면 그 상태의 수업만 남아요','수업 칸의 {{…}}에서 수업을 옮기거나, 취소·미출석으로 남겨요'],['today','일정 화면']],
 members:['회원','회원마다 PT 일정과 운동 기록을 한곳에서 관리해요.',['{{p:+ 회원}}을 누르고 이름(또는 부르는 이름)과 목표를 적은 뒤 <b>넣기</b>를 눌러요','넣으면 그 회원의 <b>회원 기록부</b>가 바로 생겨요','회원 이름을 누르면 회원 기록부가 열려요']],
 member:['회원 기록부','회원 한 명의 정보와 기록을 한 장에서 관리해요.',['<b>Ⅰ. 회원 정보</b>에서 첫 수업, 마지막 수업, 다음 PT, 누적 수업 횟수와 회차를 봐요','<b>Ⅱ. 특이사항 · 목표</b>에 적은 주의사항과 다음에 확인할 것은 수업 준비 화면 맨 위에 저절로 떠요. 확인한 것은 지워지지 않고 <b>확인 완료</b>로 남아요','<b>Ⅲ. 운동 기록</b>에서 종목별로 최근 수업의 무게·횟수·세트를 이전 수업과 비교해요. 무게 변화 그래프는 회원에게 첫 기록보다 얼마나 늘었는지 보여 줄 때 좋아요','<b>Ⅳ. 다음 PT 계획</b>에서 다음 PT를 잡으면 고른 루틴의 종목이 수업 준비에 들어가요','<b>Ⅴ. PT 일지</b>에서 수업을 누르면 그날 기록이 펼쳐지고, 종목을 누르면 그 종목의 무게·횟수가 다음 PT 계획에 그대로 들어가요','※ 무게·횟수가 늘거나 준 까닭은 앱이 판단하지 않아요. 트레이너가 회원 상태를 보고 판단해요'],['goal','수업 준비 맨 위']],
 templates:['루틴 틀','자주 하는 종목 묶음을 루틴으로 저장해 수업 준비 시간을 줄여요.',['{{p:+ 루틴}}으로 루틴을 만들고 이름을 적어요 (예: 하체, 밀기)','{{s:+ 종목}}으로 종목을 넣고 역할(메인·보조·마무리)과 세트 방식을 골라요','맨 위 <b>분할법</b>에 전체 구성(예: 3분할)을 적어요. 다음 PT를 잡으면 루틴 순서대로 다음 루틴이 골라져요','무게·횟수는 여기서 안 정해요. 수업 준비에서 지난 기록으로 채워져요','※ 루틴을 지워도 그 루틴으로 한 지난 수업 기록은 남아요'],['tpl','루틴 틀']],
 prep:['수업 준비','지난 수업 기록을 보고 오늘 할 무게·횟수를 정해요.',['맨 위에 지난 수업, 주의사항, 다음에 확인할 것, 목표가 펼쳐져 있어요. {{fold}}를 누르면 아래 표가 넓어져요','표는 왼쪽부터 <b>지난 수업 기록 → 오늘은 → 오늘 할 세트</b> 칸이에요. <b>오늘은</b> 칸에는 지난번과 견준 {{up}} {{keep}} {{down}}이 보이고, 기록이 없으면 {{find}}예요','미리 채운 무게·횟수는 앱의 {{tag:제안}}이에요. <b>근거 보기</b>를 누르면 어떤 기록을 참고했는지 보여요','숫자를 누르면 고칠 수 있고, 고친 값이 <b>오늘의 계획</b>이 돼요','종목 오른쪽 {{…}}을 누르면 근거 보기, 종목 바꾸기, 계획에서 빼기를 할 수 있어요','준비가 끝나면 아래 <b>수업 시작</b>을 눌러요'],['prep','수업 준비']],
 start:['수업 시작','수업 전에 컨디션을 골라 오늘 제안을 맞춰요.',['컨디션이 나쁘면 오늘 무게·횟수 제안이 조금 가벼워져요. 통증은 숫자를 바꾸지 않아요','<b>시작</b>을 누른 시각부터 수업 시계가 가요']],
 live:['수업 중','세트마다 한 번씩 누르면 기록이 쌓여요.',['계획대로 했으면 <b>그대로</b>만 눌러요','다르면 그 자리에서 숫자를 고쳐요. 남은 세트가 다시 맞춰지고 {{live:보라색}}으로 보여요','시간이 빠듯하면 뺄 수 있는 종목에 표시가 붙어요']],
 summary:['마무리','오늘 수업을 돌아보고 다음 계획에 남겨요.',['오늘 한 것과 지난번 같은 루틴을 나란히 봐요','기대보다 덜 나온 세트는 까닭을 골라요. 다음 PT 계획을 세울 때 참고가 돼요']],
 nextplan:['다음 PT 계획','다음 수업을 미리 정해요.',['목표를 넘은 종목에 표시가 있어요. 올릴 종목만 눌러요','다음 PT 날짜와 다음에 확인할 것을 여기서 남기면 다음 수업 준비에 저절로 들어가요']],
 show:['회원 안내서','회원에게 그대로 보여 주는 안내서예요.',['오늘 결과와 지난번에서 바뀐 것이 있어요']],
 history:['수업 기록','이 회원의 모든 수업 기록이에요.',['확인하고 싶은 수업을 누르면 그날 종목별 세트 기록이 열려요','루틴별로 골라 볼 수 있어요']],
 detail:['지난 수업','그날 한 종목별 세트와 메모예요.',['계획과 실제가 나란히 있어요. 고칠 곳이 있으면 눌러서 고쳐요']],
 search:['검색','지난 기록을 문장이나 낱말로 찾아요.',['예: <b>김서연 지난달 벤치프레스</b>, <b>서연 11월 스쿼트</b>, <b>무릎</b>','기간은 <b>지난달 · 이번 주 · 최근 2주 · 11월 · 3/5</b>처럼 적어요','같은 종목을 다른 이름으로 적은 기록은 따로 묶어 보여 줘요. 같은 운동이면 설정의 <b>운동 종목</b>에서 <b>다른 이름</b> 칸에 넣어 두세요','결과를 누르면 그날 기록 원본이 열려요','로그인한 계정이면 AI가 문장을 읽어요. 회원 이름은 <b>회원1</b>처럼 바꿔 보내고, 기록과 메모는 보내지 않아요','※ 저장된 기록만 보여 주고, 없는 기록을 만들지 않아요']],
 memberEdit:['회원 정보','회원의 기본 정보를 고쳐요.',['이름, 목표, 몸 기록을 고쳐요']],
 settings:['설정','짐노트를 내게 맞춰요.',['왼쪽에서 고르면 오른쪽에 그 설정이 열려요','<b>백업</b>에서 내 기록 전체를 파일로 받아 둬요','<b>운동 종목</b>에서 종목의 다른 이름을 넣으면 검색에서 같이 찾아요']]};
/* 다른 도움말 목록: 주제마다 [이름, 하는 법, 그 화면, 결과 그림] */
const HELP_TOPICS=[
 ['start','처음 사용하기',['짐노트는 <b>회원 기록부 → 수업 준비 → 수업 → 기록</b>이 다시 다음 수업 준비로 이어지는 수첩이에요','회원 넣기 → PT 잡기 → 수업 → 마무리 순서로 써요','자주 하는 종목은 회원 기록부 위 <b>루틴 틀</b>에 묶어 두면 PT를 잡을 때 종목이 저절로 들어가요','아래 <b>따라 하기 처음부터</b>로 수업 한 번을 처음부터 끝까지 다시 해 볼 수 있어요'],null,null],
 ['member','회원 넣고 관리하기',['회원 탭에서 {{p:+ 회원}}을 누르고, 이름과 목표를 적은 뒤 <b>넣기</b>를 눌러요','회원 이름을 누르면 회원 기록부가 열려요','주의사항·다음에 확인할 것을 적으면 수업 준비 맨 위에 떠요. 확인해도 지워지지 않고 <b>확인 완료</b>에 남아요','<b>PT 연장</b>은 등록 횟수를 늘리는 곳이에요. 수업 일정을 잡는 건 <b>다음 PT 잡기</b>예요'],'members',['goal','수업 준비 맨 위']],
 ['schedule','PT 일정 잡기',['회원 기록부 <b>Ⅳ. 다음 PT 계획</b>에서 <b>다음 PT 잡기</b>를 눌러요','날짜·시간·루틴을 고르면 일정 화면과 캘린더에 수업이 생겨요. 캘린더에는 날짜 아래 {{dot}}처럼 점으로 보여요','고른 루틴의 종목이 그 수업 준비에 미리 들어가요','수업 칸의 {{…}}에서 옮기기·취소·미출석을 남겨요'],'today',['today','일정 화면']],
 ['prep','수업 준비하기',['일정에서 수업 칸을 누르면 수업 준비가 열려요','미리 채운 무게·횟수는 지난 기록과 정한 계산식으로 나온 {{tag:제안}}이에요','<b>근거 보기</b>로 어떤 기록을 참고했는지 보고, 숫자를 눌러 <b>오늘의 계획</b>으로 고쳐요','수업 중 실제로 한 값은 <b>실제 기록</b>으로 따로 남아요'],null,['prep','수업 준비']],
 ['records','운동 기록과 변화 보기',['회원 기록부 <b>Ⅲ. 운동 기록</b>의 <b>지난 PT 한눈에</b>: 종목별로 최근 수업의 무게·횟수·세트를 그 전 수업과 비교해요','<b>무게 변화 그래프</b>: 회원에게 첫 기록보다 얼마나 늘었는지 보여 줄 수 있어요','<b>인체도</b>: 지난 PT나 최근 30일에 쓴 근육이 세트 수만큼 진하게 칠해져요','<b>기대보다 덜 나온 세트</b>: 계산식이 낸 예상 횟수와 실제 횟수를 나란히 놓은 것뿐이에요. 왜 덜 나왔는지는 트레이너가 골라요','※ 무게·횟수가 늘거나 준 까닭은 앱이 판단하지 않아요'],'members',null],
 ['routine','루틴과 분할법',['<b>루틴</b> = 하루 수업에 하는 종목 묶음 (예: 하체, 밀기, 당기기)','<b>분할법</b> = 루틴이 모인 전체 구성 (예: 3분할). 루틴 틀 맨 위에 적어요','다음 PT를 잡으면 루틴 순서대로 다음 루틴이 골라져요','루틴을 지워도 지난 수업 기록은 남아요'],null,['tpl','루틴 틀']],
 ['search','지난 기록 찾기',['검색 칸에 문장이나 낱말을 적고 <b>찾기</b>를 눌러요','예: <b>김서연 지난달 벤치프레스</b>','<b>이렇게 알아들었어요</b>에서 회원·기간·종목을 어떻게 읽었는지 확인해요','같은 종목을 다른 이름으로 적은 기록은 따로 묶어 보여 줘요','결과를 누르면 그날 기록 원본이 열려요'],'search',null],
 ['backup','백업과 아이패드',['설정의 <b>백업</b>에서 내 기록 전체를 파일로 받아요','아이패드 사파리의 \'공유\' 버튼에서 <b>홈 화면에 추가</b>를 누르면 앱처럼 꽉 찬 화면으로 열려요'],'settings',null]];
function helpBody(title,why,steps,img){return `<h4>${esc(title)}</h4>${why?`<p>${esc(why)}</p>`:''}${steps.length?`<ul>${steps.map(x=>x.startsWith('※')?`<li class="sm" style="list-style:none;margin-left:-18px">${x}</li>`:`<li>${x}</li>`).join('')}</ul>`:''}${img?coachImg(img[0],img[1]):''}`}
function drawHelp(){
  const key=coachKey(); const H=UI.help||{}; const tp=H.topic?HELP_TOPICS.find(t=>t[0]===H.topic):null;
  const h=HELP[key]||HELP[UI.route.name]||[document.querySelector('#app .top h1')?.textContent||'이 화면','',[],null];
  const q=document.querySelector('#app .nav-help'); const app=document.getElementById('app'); const W=app.offsetWidth;
  const r=q?ttRect(q):{x:W-120,y:8,w:30,h:30};
  const list=`<div class="tt-topics"><div class="sm" style="margin:2px 0 6px">다른 도움말</div>${HELP_TOPICS.map(t=>`<button class="tt-tp${tp&&tp[0]===t[0]?' on':''}" data-act="helpTopic" data-v="${t[0]}">${esc(t[1])} <span>›</span></button>`).join('')}</div>`;
  const body=tp?`<button class="tt-b l" data-act="helpTopic" data-v="" style="padding:0 0 6px">‹ ${esc(h[0])} 도움말로</button>${helpBody(tp[1],'',tp[2],tp[4])}${tp[3]&&tp[3]!==UI.route.name?`<div class="btns" style="justify-content:flex-start"><button class="tt-b g" data-act="helpGo" data-v="${tp[3]}">그 화면으로 가기</button></div>`:''}`
    :helpBody(h[0],h[1],h[2],h[3])+(COACH[key]?`<div class="btns" style="justify-content:flex-start"><button class="tt-b g" data-act="helpCoach">이 화면 하나씩 짚어 보기</button></div>`:'');
  const d=ttDraw({dim:true,dimAct:'helpClose',key:'help-'+key+(tp?'-'+tp[0]:''),w:450,at:[Math.max(12,Math.min(W-462,r.x+r.w-420)),r.y+r.h+14],html:`${body}${list}
    <div class="btns"><button class="tt-b l" data-act="helpTut">따라 하기 처음부터</button><button class="tt-b l" data-act="helpHello">첫 인사 다시</button><span class="sp"></span><button class="tt-b" data-act="helpClose">닫기</button></div>`});
  const b=d.querySelector('.tt-bub'); b.classList.add('k-tr'); b.style.setProperty('--ax',Math.max(22,Math.min(420,r.x+r.w/2-parseFloat(b.style.left)-9))+'px');
  const kb=d.querySelector('.tt-kb'); const bb=ttRect(b); kb.style.left=Math.max(6,bb.x-96)+'px'; kb.style.top=Math.min(app.offsetHeight-110,bb.y+40)+'px';
  q&&q.classList.add('on');
}
ACT.help=()=>{UI.help=UI.help?false:{};UI.first=null;UI.modal=null;render()};
ACT.helpClose=()=>{UI.help=false;render()};
ACT.helpTopic=d=>{UI.help={topic:d.v||''};render()};
ACT.helpGo=d=>{UI.help=false;if(d.v==='settings')go('settings');else if(d.v==='search')go('search');else home(d.v)};
ACT.helpHello=()=>{UI.help=false;S.profile.hello=false;UI.helloAgain=true;save();render()};
/* 따라 하기 처음부터 (피드백 13번): 건너뛰었어도 언제든 다시. 따라 하며 넣은 회원·수업은 실제 기록으로 남는다(지우려면 회원 기록부에서) */
ACT.helpTut=()=>{UI.help=false;UI.first=null;UI.cm=null;S.profile.hello=true;S.profile.tut={step:0,n0:S.members.length};UI.ttHold=Date.now()+900;save();home('members')};
ACT.helpA2hs=()=>{UI.help=false;go('settings');ACT.setSec&&ACT.setSec({v:'guide'})};
ACT.helpCoach=()=>{const k=coachKey();UI.help=false;UI.first=null;UI.cm={key:k,i:0,on:true};render()};
