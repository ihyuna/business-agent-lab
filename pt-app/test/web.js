// 웹앱(web/index.html) 확인. node test/web.js  → 결과를 출력하고 test/ 에 w*.png 를 남긴다.
// 1) 이 기기 계정: 소개 → 가입 → 처음 설정(수첩 예시) → 수업 하나 → 새로고침 유지 → 로그아웃 → 다른 트레이너 가입(빈 노트, 따로 보이는지) → 처음 계정 다시 로그인
// 2) 클라우드 계정: 가짜 Supabase 로 가입·저장·다른 기기 로그인·계정 분리 확인
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const root=process.argv[2]||path.resolve(__dirname,'../web'), out=process.argv[3]||__dirname;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
const srv=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';if(f==='/config.js'){r.writeHead(200,{'content-type':'text/javascript'});r.end("window.JIMNOTE_CONFIG={supabaseUrl:'',supabaseAnonKey:''};");return} /* 이 기기 계정 확인: 진짜 설정(D135) 대신 빈 설정 */const p=path.join(root,f);if(!fs.existsSync(p)){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(8765);
const U='http://localhost:8765/index.html';
let fails=0;const ok=(c,msg)=>{console.log((c?'  ok   ':'  FAIL ')+msg);if(!c)fails++};
async function page(ctx,errs){const p=await ctx.newPage();p.on('pageerror',e=>errs.push('pageerror '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_|net::|404/.test(m.text()))errs.push('console '+m.text())});await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());await p.addInitScript('window.TT_TYPE_MS=0');return p}
const st=p=>p.evaluate(()=>({route:__pt.UI.route.name,members:__pt.S.members.length,sessions:__pt.S.sessions.length,name:__pt.S.profile&&__pt.S.profile.name,fresh:!!__pt.S._fresh}));
async function signup(p,name,email,pw,pw2){if(await p.$('[data-act="goAuth"][data-v="signup"]'))await p.click('[data-act="goAuth"][data-v="signup"]');else await p.click('[data-act="authTab"][data-v="signup"]');await p.fill('[data-d="au-name"]',name);await p.fill('[data-d="au-email"]',email);await p.fill('[data-d="au-pw"]',pw);await p.fill('[data-d="au-pw2"]',pw2??pw);await p.click('[data-act="doAuth"]');await p.waitForTimeout(400)}
const appText=p=>p.evaluate(()=>{const a=document.getElementById('app');return a.innerText});
const noDnum=async(p,where)=>{const t=await appText(p);const m=t.match(/\(D\d+|\bD\d{2,3}\)|\(O\d+/);ok(!m,'화면 글에 결정 번호 없음 · '+where+(m?' → '+t.slice(Math.max(0,m.index-30),m.index+20):''))};
const noSplit=async(p,where)=>{const t=(await appText(p)).replace(/분할법/g,'');const i=t.indexOf('분할');ok(i<0,'화면 글에 \'분할\'은 분할법으로만 (D126) · '+where+(i>=0?' → '+t.slice(Math.max(0,i-30),i+20):''))};
async function login(p,email,pw){if(await p.$('[data-act="goAuth"][data-v="login"]'))await p.click('[data-act="goAuth"][data-v="login"]');else await p.click('[data-act="authTab"][data-v="login"]');await p.fill('[data-d="au-email"]',email);await p.fill('[data-d="au-pw"]',pw);await p.click('[data-act="doAuth"]');await p.waitForTimeout(400)}
async function onboard(p,start,shotPrefix){if(shotPrefix){await p.screenshot({path:out+'/'+shotPrefix+'-ob1.png'});const t1=await appText(p);ok(/GYMNOTE 시작하기/.test(t1)&&!/다른 기기에서 사용하는 방법/.test(t1)&&!(await p.$('#app .ob-dots')),'처음 설정은 이름 화면 하나로 끝남, 다른 기기 안내는 설정에만 (D137)')}
  await p.click('[data-act="obFinish"]');await p.waitForTimeout(250);
  if(start==='notebook')await p.evaluate(()=>{const pr=__pt.S.profile;__pt.S=__pt.notebookState();__pt.S.profile=pr;__pt.save();__pt.ACT.home()});
  if(!shotPrefix)await noCoach(p)}
async function noCoach(p){await p.evaluate(()=>{for(const k of [...Object.keys(__pt.COACH),'show','history','search','memberEdit','detail','templates','members'])__pt.S.profile.coach[k]=true;__pt.S.profile.hello=true;__pt.save();__pt.ACT.noop();__pt.UI.cm=null;__pt.UI.first=null;__pt.ACT.home()});await p.waitForTimeout(100)}
/* 화면 첫 안내 한 장 (D127): 정상 화면이 먼저 보이고 0.7초 뒤 한 장. 제목을 돌려주고 '알겠어요'로 닫는다 */
async function firstCard(p,name){await p.waitForTimeout(1400);if(!(await p.$('#app .tt.first')))return null;if(name)await p.screenshot({path:out+`/f-${name}.png`});const t=(await p.textContent('#app .tt.first h4')).trim();await p.click('#app [data-act="firstOk"]');await p.waitForTimeout(120);return t}
async function walkCoach(p,name){await p.evaluate(()=>__pt.ACT.helpCoach());await p.waitForTimeout(150);const n=[];for(let k=0;k<12;k++){const c=await p.$('#app .cm');if(!c)break;if(k<2||name)await p.screenshot({path:out+`/c-${name}-${k+1}.png`});n.push(await p.textContent('#app .cm-card b'));await p.click('#app .cm-next');await p.waitForTimeout(120)}return n}
async function logout(p){await p.evaluate(()=>__pt.ACT.logout());await p.waitForTimeout(400)}

(async()=>{
  const b=await chromium.launch();
  console.log('== 이 기기 계정');
  {const errs=[];const ctx=await b.newContext({viewport:{width:1080,height:810},acceptDownloads:true});const p=await page(ctx,errs);
   await p.goto(U);await p.waitForTimeout(400);await p.screenshot({path:out+'/w0-landing.png'});
   ok((await st(p)).route==='landing','첫 화면은 소개');
   await p.click('[data-act="goAuth"][data-v="signup"]');await p.screenshot({path:out+'/w1-signup.png'});await p.click('[data-act="goLanding"]');
   await signup(p,'윤 트레이너','a@test.kr','short');ok(/8자 이상으로 해 주세요 \(지금 5자\)/.test(await p.textContent('#fm-au-pw').catch(()=>''))&&(await st(p)).route==='auth','짧은 비밀번호 막음 (칸 아래 글)');
   await p.fill('[data-d="au-email"]','abc');await p.press('[data-d="au-email"]','Tab');await p.waitForTimeout(100);ok(/이메일 모양이 아니에요/.test(await p.textContent('#fm-au-email').catch(()=>'')),'이메일 모양 확인 (칸을 떠날 때)');
   await p.fill('[data-d="au-email"]','a@test.kr');await p.fill('[data-d="au-pw"]','password-a');await p.fill('[data-d="au-pw2"]','password-b');await p.click('[data-act="doAuth"]');await p.waitForTimeout(300);
   ok(/서로 달라요/.test(await p.textContent('#fm-au-pw2').catch(()=>''))&&(await st(p)).route==='auth'&&await p.evaluate(()=>document.activeElement&&document.activeElement.dataset.d==='au-pw2'),'비밀번호 확인이 다르면 가입 안 됨, 그 칸으로');
   await p.click('#app .pw-eye');ok(await p.evaluate(()=>document.querySelector('[data-d="au-pw"]').type==='text'&&document.querySelector('[data-d="au-pw2"]').type==='text'),'눈 버튼을 누르면 두 칸 글자가 보임');await p.screenshot({path:out+'/w1b-signup-check.png'});
   await p.fill('[data-d="au-pw2"]','password-a');await p.click('[data-act="doAuth"]');await p.waitForTimeout(400);
   ok((await st(p)).route==='onboard','가입 뒤 처음 설정');
   await onboard(p,'notebook','w2');
   {const early=!(await p.$('#app .tt'));const f=await firstCard(p,'today');ok(early&&f==='일정','오늘 화면: 정상 화면이 먼저, 0.7초 뒤 첫 안내 한 장 (D127): '+f)}
   await p.evaluate(()=>__pt.ACT.home());await p.waitForTimeout(1300);ok(await p.evaluate(()=>__pt.S.profile.coach.today===true)&&!(await p.$('#app .tt'))&&!(await p.$('#app .cm')),'본 안내는 다시 안 뜸');
   let cm=await walkCoach(p,'today');ok(cm.length>=5,'? → 이 화면 하나씩 짚어 보기 '+cm.length+'개: '+cm.join(', '));
   await p.evaluate(()=>__pt.ACT.go({to:'member',mid:__pt.S.members.find(m=>m.code==='이00_3').id}));await p.waitForTimeout(200);
   {const f=await firstCard(p,'member');ok(f==='회원 기록부','회원 기록부 첫 안내 한 장: '+f)}
   cm=await walkCoach(p,'member');ok(cm.length>=6,'회원 기록부 하나씩 '+cm.join(', '));
   {const t=await appText(p);ok(/기대보다/.test(t)&&/덜 나온 세트/.test(t)&&!/기댓값\s*소견/.test(t),'기록부 칸 이름 기대보다 덜 나온 세트 (F20)')}
   ok(!!(await p.$('#app > nav.tabbar [data-v="members"].on')),'회원 기록부에도 맨 위 메뉴, 회원에 불');
   {const t=await appText(p);const bad=['경과 기록','인적 사항','소견','차트 No','누적','플래너','기록 찾기'].filter(w=>t.includes(w));ok(!bad.length&&/PT 일지/.test(t)&&/회원 정보/.test(t),'기록부 이름: 경쟁 앱 말로 (PT 일지, 회원 정보)'+(bad.length?' → 남은 말 '+bad.join(', '):''))}
   await p.evaluate(()=>__pt.ACT.home());await p.waitForTimeout(100);
   let s=await st(p);ok(s.route==='today'&&s.members===6&&s.name==='윤 트레이너','수첩 예시로 시작: '+JSON.stringify(s));await p.screenshot({path:out+'/w3-today.png'});
   ok(/^일정/.test((await p.textContent('#app .top h1')).trim())&&!!(await p.$('#app > nav.tabbar [aria-label="검색"]')),'오늘 화면 제목 일정, 메뉴 검색');
   {const g=await p.evaluate(()=>{const n=document.querySelector('#app > nav.tabbar'),sg=n.querySelector('.nav-seg');const r=sg.getBoundingClientRect(),nr=n.getBoundingClientRect();return {l:[...sg.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')),t:sg.innerText.trim(),on:sg.querySelector('button.on')?.getAttribute('aria-label'),w:r.width/nr.width,ic:[...n.querySelectorAll('.nav-r .nav-ic')].map(b=>b.getAttribute('title')),th:!!sg.querySelector('.seg-thumb')}});
    ok(g.l.join()==='일정,회원,검색,설정'&&g.t===''&&g.on==='일정'&&g.w<0.4&&g.th&&g.ic.join()==='도움말,알림,저장 안 된 PT','맨 위 메뉴: 아이콘만 있는 상단 탭 4개 + 밑줄, 오른쪽 ? · 알림 · 메시지 (D140, D141) '+JSON.stringify(g))}
   {const bt=await p.$('#app > nav.tabbar [data-v="members"]');const bb=await bt.boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.waitForTimeout(60);
    const dn=await bt.evaluate(e=>e.classList.contains('is-press')&&getComputedStyle(e).scale!=='none'&&getComputedStyle(e).scale!=='1');await p.mouse.move(5,700);await p.mouse.up();await p.waitForTimeout(320);
    ok(dn&&!(await bt.evaluate(e=>e.classList.contains('is-press')||e.classList.contains('is-rel'))),'버튼을 누르는 동안 눌림 반응, 떼면 돌아옴 (D138)')}
   ok(/^최근 30일 수업 현황/.test((await p.textContent('#app .pl-right .pl-colhd')).trim())&&/최근 수업 기록/.test(await p.textContent('#app .pl-right .recent-hd')),'오늘 화면 오른쪽: 현황과 최근 수업 기록을 나눔 (피드백 18번)');
   {const n=await p.$$eval('#app .recent .ri',a=>a.length);const all=await p.$('#app .recent-all');ok(n<=10&&!!all,'최근 수업 기록은 10개 + 전체 수업 기록 보기: '+n);if(all){await all.click();await p.waitForTimeout(100);ok((await p.$$eval('#app .recent .ri',a=>a.length))>n,'전체 수업 기록 보기 누르면 다 나옴');await p.click('#app .recent-all');await p.waitForTimeout(80)}}
   ok(!/안 옴/.test(await appText(p))&&/미출석/.test(await appText(p)),"'안 옴' 대신 '미출석' (D128)");
   // 다음 PT 잡고 수업 한 세트
   const sid=await p.evaluate(()=>{const m=__pt.S.members.find(m=>m.code==='이00_3');__pt.ACT.modal({type:'schedule',mid:m.id});return m.id});
   await p.fill('input[type=date]',await p.evaluate(()=>__pt.S.today));await p.fill('input[type=time]','18:00');await p.click('[data-act="saveSchedule"]');await p.waitForTimeout(200);
   const ses=await p.evaluate(()=>__pt.S.sessions.find(s=>s.status==='planned').id);
   await p.evaluate(sid=>__pt.ACT.openSession({sid}),ses);await p.waitForTimeout(200);{const f=await firstCard(p,'prep');ok(f==='수업 준비','수업 준비 첫 안내 한 장: '+f)}cm=await walkCoach(p,'prep');ok(cm.length>=5,'수업 준비 하나씩 '+cm.join(', '));
   await noDnum(p,'수업 준비');ok(/수업 준비/.test(await p.textContent('#app .top h1'))&&/예상 약 \d+분/.test(await appText(p)),'수업 준비 제목·예상 시간');
   ok(/지난 수업\s*오늘\s*세트/.test(await p.textContent('#app .prep-head')),'표 머리 순서: 지난 수업 → 오늘 → 세트');
   {const t=await appText(p);ok(!/AI/.test(t)&&!/미리 채운 무게·횟수는/.test(t),"수업 준비에 AI 말·사용법 글 없음 (D130, D140)")}
   ok(!!(await p.$('#app > nav.tabbar')),'수업 준비에도 맨 위 메뉴');
   {const t=await appText(p);ok(!!(await p.$('#app .pt-top'))&&/수업 전에 볼 것/.test(t)&&!(await p.$('#app .brief'))&&!/주의사항 0|확인할 것 0/.test(t),'수업 준비 맨 위: 적힌 것만 한 판, 0개 요약 없음 (12/10)');
    ok(!/만이에요|낮출지는|일 만의 수업|근거 보기 ›/.test(t)&&!(await p.$('#app .pe-why')),'수업 준비: 설명 문장·종목마다 제안 줄 없음 (12/10)')}
   ok(await p.evaluate(()=>[...document.querySelectorAll('#app [data-act="addTests"]')].every(b=>b.closest('.pt-ex .gp-hd'))),'시험 세트 넣기는 있으면 운동 판 머리에만');
   /* D175 첫 운동 중량: 시험 세트 → 오늘 작업 중량 후보 (복사본으로만 계산해 수업 흐름은 그대로) */
   {const r=await p.evaluate(sid=>{const P=__pt;const x={exId:'bench',sets:[]};
      const c1=P.testCandidate(x,{aw:40,ar:5,rir:3},10,3,2.5), c2=P.testCandidate(x,{aw:20,ar:10,rir:5},5,1,2.5), c3=P.testCandidate(x,{aw:40,ar:12,rir:0},10,3,2.5), c4=P.testCandidate(x,{aw:40,ar:5,rir:2,pain:true},10,3,2.5), c5=P.testCandidate(x,{aw:null,ar:5},10,3,2.5), c6=P.testCandidate(x,{aw:40,ar:5},10,3,2.5);const c7=P.testCandidate(x,{aw:40,ar:5,rir:3},20,3,2.5);
      const s=JSON.parse(JSON.stringify(P.S.sessions.find(q=>q.id===sid)));P.addTestSets(s);const xs=s.exercises.filter(e=>e.status==='planned'&&['메인','보조'].includes(e.role));const noT=s.exercises.filter(e=>e.status==='planned'&&!['메인','보조'].includes(e.role)).every(e=>!e.sets.some(t=>t.kind==='test'));const allT=xs.every(e=>e.sets.some(t=>t.kind==='test'));
      const work=e=>e.sets.filter(t=>t.kind!=='warmup'&&t.kind!=='test');const low=e=>work(e).length>0&&work(e).every(t=>typeof t.pr==='number'&&t.pr<=10);
      let y=xs.find(low);if(!y){y=xs.find(e=>work(e).length>0);work(y).forEach(t=>{t.pr=10})}const ti=y.sets.findIndex(t=>t.kind==='test');Object.assign(y.sets[ti],{aw:20,ar:5,rir:3,done:true});P.fillFromTest(s,y,ti);
      const rest=y.sets.filter((t,j)=>j>ti&&t.kind!=='warmup');const filled=rest.every(t=>t.pw<=20&&(!t.adj||(t.adj.by==='live'&&/당일 관찰 기반 후보/.test(t.adj.lines[0]))))&&rest.some(t=>t.adj);
      const z=xs.find(e=>e!==y&&work(e).some(t=>typeof t.pr==='number'&&t.pr>10)||(typeof (work(e)[0]||{}).pr==='string'));let hi=true;if(z){const zi=z.sets.findIndex(t=>t.kind==='test');Object.assign(z.sets[zi],{aw:20,ar:5,rir:3,done:true});P.fillFromTest(s,z,zi);hi=!!z.testInfo||work(z).some(t=>!t.adj)}
      return {c1:c1.w,c2:c2.w,c3:c3.w,c4:c4.w,c5:c5.w,c6:c6.w,c6l:c6.lines[0],c7:c7.w,c7l:c7.lines[0],allT,filled,noT,hi}},ses);
    ok(r.c1===35,'시험 세트 40 × 5회 · 여유 3 → 본세트 10회·여유 3 후보 35 (추정 1RM 공식, 눈금 2.5 내림): '+r.c1);
    ok(r.c2===20,'후보는 시험 무게보다 무겁게 채우지 않음: '+r.c2);
    ok(r.c3==null&&r.c4==null&&r.c5==null,'10회 넘는 시험·통증·무게 없음이면 후보 없음');
    ok(r.c6===32.5&&/안 골라서 0으로 봄/.test(r.c6l),'여유 횟수를 안 고르면 0으로 보고(보수적) 계산: '+r.c6);
    ok(r.c7==null&&/본세트가 20회/.test(r.c7l),'본세트가 10회 넘으면(예: 20회) 후보를 내지 않고 이유만 보여 줌');
    ok(r.allT&&r.noT&&r.filled&&r.hi,'오래 쉰 날 시험 세트 넣기 → 메인·보조 종목만 시험 세트, 해 보면 남은 10회 이하 본세트에 후보가 채워짐 (10회 넘는 세트는 이유만)')}
   {const g=await p.evaluate(()=>{const P=__pt;const m={start:{exp:'new',chair:true}};const today=P.S.today;
      const a=P.guideLines(m,'bench',{e:50,date:today},today,2.5), b=P.guideLines(m,'bench',null,today,2.5), c=P.guideLines({start:{}},'bench',{e:50,date:today},today,2.5);return {a,b,c}});
    ok(g.a.length===2&&/AHA 2023/.test(g.a[0])&&/20~30kg/.test(g.a[0])&&/NSCA 2019/.test(g.a[1])&&/10~15kg/.test(g.a[1]),'기관 지침 참고 범위: 현재 1RM 50이면 AHA 40~60% · NSCA 20~30%: '+g.a.join(' / '));
    ok(g.b.length===1&&/정보 부족: 시험부터/.test(g.b[0])&&g.c.length===0,'현재 1RM이 없으면 범위 계산 안 함(시험부터), 시작 상태가 없으면 지침 줄 없음')}
   /* D145: 수업 준비 종목 줄도 ⠿를 잡고 끌면 순서, 줄을 옆으로 밀면 빨간 − (… 메뉴에는 바꾸기·역할만) */
   {const order=()=>p.evaluate(sid=>__pt.S.sessions.find(x=>x.id===sid).exercises.map(x=>x.uid).join(),ses);const o0=await order();
    const g=await p.$('#app .pe-list .dd-row:not(.off) .dd-grip');const r1=await p.$$('#app .pe-list .dd-row:not(.off)');const gb=await g.boundingBox();const h=(await r1[0].boundingBox()).height;
    await p.mouse.move(gb.x+gb.width/2,gb.y+gb.height/2);await p.mouse.down();for(let k=1;k<=6;k++){await p.mouse.move(gb.x+gb.width/2,gb.y+gb.height/2+h*1.2*k/6);await p.waitForTimeout(16)}await p.mouse.up();await p.waitForTimeout(150);
    const o1=await order();ok(o1!==o0&&o1.split(',')[1]===o0.split(',')[0],'수업 준비: ⠿ 잡고 끌면 종목 순서가 바뀜');
    await p.evaluate(([sid,o])=>{const s=__pt.S.sessions.find(x=>x.id===sid);s.exercises.sort((a,b)=>o.indexOf(a.uid)-o.indexOf(b.uid));__pt.save();__pt.ACT.noop()},[ses,o0.split(',')]);await p.waitForTimeout(100);
    const nm=await p.$('#app .pe-list .dd-row:not(.off) .dd-slide .prep-row>div');const nb=await nm.boundingBox();
    await p.mouse.move(nb.x+nb.width/2,nb.y+nb.height/2);await p.mouse.down();for(let k=1;k<=6;k++){await p.mouse.move(nb.x+nb.width/2-18*k,nb.y+nb.height/2);await p.waitForTimeout(16)}await p.mouse.up();await p.waitForTimeout(200);
    const dl=await p.$('#app .pe-list .dd-row.open-r .dd-del.r');ok(!!dl&&/−/.test(await dl.textContent()),'수업 준비: 줄을 왼쪽으로 밀면 빨간 −');
    const uid=await p.evaluate(()=>document.querySelector('#app .pe-list .dd-row.open-r').dataset.uid);await dl.click();await p.waitForTimeout(200);
    ok(await p.evaluate(([sid,u])=>__pt.S.sessions.find(x=>x.id===sid).exercises.find(x=>x.uid===u).status==='removed',[ses,uid]),'− 를 누르면 그 종목이 빠짐');
    await p.evaluate(([sid,uid])=>{__pt.UI.ask=null;__pt.ACT.restoreEx({sid,uid})},[ses,uid]);await p.waitForTimeout(150);
    const mn=await p.evaluate(sid=>{const s=__pt.S.sessions.find(x=>x.id===sid);__pt.ACT.modal({type:'exMenu',sid,uid:s.exercises[0].uid});return document.querySelector('#app .modal').innerText},ses);
    ok(/다른 종목으로 바꾸기/.test(mn)&&!/빼기|순서 위로|근거 보기/.test(mn),'수업 준비 … 메뉴: 바꾸기·역할만');await p.evaluate(()=>__pt.ACT.closeModal());await p.waitForTimeout(80)}
   await p.evaluate(sid=>{const s=__pt.S.sessions.find(x=>x.id===sid);__pt.ACT.basis({sid,uid:s.exercises[0].uid})},ses);await p.waitForTimeout(150);ok(/무게·횟수 근거/.test(await p.textContent('#app .modal h3')),'근거 창 제목');await noDnum(p,'근거 창');await p.screenshot({path:out+'/w3b-basis.png'});await p.evaluate(()=>__pt.ACT.closeModal());
   await p.evaluate(sid=>__pt.ACT.go({to:'live',sid}),ses);await p.waitForTimeout(200);await firstCard(p);cm=await walkCoach(p,'start');ok(cm.length===3,'수업 시작 하나씩 '+cm.join(', '));
   await p.evaluate(sid=>{__pt.ACT.startSession({sid})},ses);await p.waitForTimeout(200);await firstCard(p);cm=await walkCoach(p,'live');ok(cm.length===4,'수업 중 하나씩 '+cm.join(', '));
   await p.evaluate(sid=>__pt.ACT.go({to:'summary',sid}),ses);await p.waitForTimeout(200);await firstCard(p);cm=await walkCoach(p,'summary');ok(cm.length>=3,'마무리 하나씩 '+cm.join(', '));
   /* D145: 기록부 서식(왼쪽 이름칸·이중 줄·서명 줄)은 회원 기록부·회원에게 보여 주기에만. 마무리는 일정 화면처럼 위 띠 제목 칸 */
   {const g=await p.evaluate(()=>({lb:!!document.querySelector('#app .gplain .f-lb, #app .gplain .f-sign, #app .gplain .f-title, #app .gplain .f-id'),hd:[...document.querySelectorAll('#app .gplain .gp>.gp-hd')].map(e=>e.innerText.trim()),bg:getComputedStyle(document.querySelector('#app .gplain .f-paper')).borderTopWidth}));
    ok(!g.lb&&g.hd.join()==='수업 전 컨디션,오늘 한 것,돌아보기,다음 계획'&&g.bg==='0px','마무리는 일정 화면처럼 칸마다 위 띠 제목 (D145): '+JSON.stringify(g))}
   await p.evaluate(sid=>__pt.ACT.go({to:'nextplan',sid}),ses);await p.waitForTimeout(200);await firstCard(p);cm=await walkCoach(p,'nextplan');ok(cm.length===4,'다음 PT 계획 하나씩 '+cm.join(', '));
   await p.evaluate(sid=>__pt.ACT.go({to:'live',sid}),ses);await p.waitForTimeout(200);await noCoach(p);await p.evaluate(sid=>__pt.ACT.go({to:'live',sid}),ses);await p.waitForTimeout(200);await p.waitForTimeout(200);await p.click('#app [data-act="same"]');await p.waitForTimeout(150);await p.screenshot({path:out+'/w4-live.png'});ok(!!(await p.$('#app > nav.tabbar')),'수업 중에도 맨 위 메뉴');
   ok(await p.evaluate(sid=>__pt.S.sessions.find(s=>s.id===sid).exercises.some(x=>x.sets.some(t=>t.done)),ses),'세트 기록');
   await p.reload();await p.waitForTimeout(600);s=await st(p);ok(s.route==='today'&&s.members===6,'새로고침해도 로그인·기록 유지');
   await p.evaluate(()=>{__pt.S.profile.coach.settings=false;__pt.ACT.go({to:'settings'})});await p.waitForTimeout(200);await firstCard(p);cm=await walkCoach(p,'settings');ok(cm.length===4,'설정 하나씩 '+cm.join(', '));await p.screenshot({path:out+'/w5-settings.png'});
   await p.evaluate(()=>__pt.ACT.setSec({v:'guide'}));await p.waitForTimeout(120);ok(/다른 기기에서 사용하는 방법/.test(await appText(p))&&!(await p.$('#help-a2hs')),'설정 → 도움말에 다른 기기에서 사용하는 방법 (D136)');await p.click('#app [data-act="a2hs"]');await p.waitForTimeout(120);ok(!!(await p.$('#help-a2hs'))&&/홈 화면에 추가/.test(await appText(p)),'설정에서도 \'여기를\' 누르면 홈 화면 추가 방법 (F05)');await p.screenshot({path:out+'/w-settings-otherdev.png'});await p.evaluate(()=>__pt.ACT.setSec({v:'display'}));
   await p.evaluate(()=>__pt.ACT.home());await p.waitForTimeout(100);const m0=await p.textContent('#app .mcal .hd span');await p.click('#app .mcal [data-dir="-1"]');await p.waitForTimeout(100);const m1=await p.textContent('#app .mcal .hd span');await p.screenshot({path:out+'/w5b-cal-prev.png'});
   {const [y,mo]=m0.split('.').map(v=>parseInt(v,10));const pv=mo===1?`${y-1}. 12`:`${y}. ${mo-1}`; // 오늘 날짜에 따라 (예전엔 11월로 고정해 12월에 틀림)
    ok(m0!==m1&&m1.trim()===pv,'달력 전달로: '+m0+' → '+m1)}
   await p.evaluate(()=>__pt.ACT.go({to:'member',mid:__pt.S.members[0].id}));await p.waitForTimeout(100);ok(!(await p.textContent('#app')).includes('수업 횟수'),'회원 화면에 월별 수업 횟수 없음');
   await noDnum(p,'회원 기록부');ok(!(await p.$('#app .top [data-type="block"]')),'기록부 위 훈련 방향 버튼 없음 (목표 칸 안에만)');
   for(const [to,nm] of [['memberEdit','회원 정보'],['templates','루틴 틀'],['history','수업 기록']]){await p.evaluate(([to])=>__pt.ACT.go({to,mid:__pt.S.members[0].id}),[to]);await p.waitForTimeout(80);await noDnum(p,nm)}
   for(const sec of ['roles','exercises','class']){await p.evaluate(sec=>{__pt.ACT.go({to:'settings'});__pt.ACT.setSec({v:sec})},sec);await p.waitForTimeout(80);await noDnum(p,'설정 '+sec)}
   // 검색: 문장으로 찾기 (D129). 이 기기 계정은 AI 없이 기기 안 규칙으로 회원·기간·종목을 읽음
   {await p.evaluate(()=>__pt.ACT.go({to:'search'}));await p.waitForTimeout(100);await firstCard(p);
    const inp='#app input[data-on="search"]';const cond=()=>p.evaluate(()=>{const c=__pt.UI.sr.cond;return {mids:c.mids.map(id=>__pt.S.members.find(m=>m.id===id).code),from:c.from,to:c.to,exact:c.exact,similar:c.similar,words:c.words,how:c.how}});
    const rows=()=>p.$$eval('#app .scroll .li > div:first-child > b',a=>a.map(x=>x.textContent));
    await p.fill(inp,'이00_3 8월 핵스쿼트 기록 보여줘');await p.press(inp,'Enter');await p.waitForTimeout(150);
    let c=await cond();let r=await rows();const t=await appText(p);
    ok(c.mids.join()==='이00_3'&&/-08-01$/.test(c.from)&&/-08-31$/.test(c.to)&&c.exact.includes('hacksq')&&!c.words.length&&c.how==='rule','문장 읽기: 회원 이00_3 · 8월 · 핵스쿼트 · 남는 낱말 없음 '+JSON.stringify(c));
    ok(r.length>0&&r.every(x=>x==='이00_3')&&/알아들은 조건/.test(t)&&/기기 안에서 문장을 읽었어요/.test(t),'그 회원 8월 핵스쿼트 기록만 '+r.length+'건, 알아들은 조건 칩');await p.screenshot({path:out+'/w12-search.png'});
    await p.fill(inp,'발판');await p.press(inp,'Enter');await p.waitForTimeout(150);c=await cond();
    ok(c.words.join()==='발판'&&(await rows()).length>0&&!!(await p.$('#app .scroll mark')),'낱말만 넣으면 메모·수첩 원문에서 찾고 표시');
    await p.fill(inp,'이00_3 아무말대잔치');await p.press(inp,'Enter');await p.waitForTimeout(150);ok(/찾은 기록이 없어요/.test(await appText(p))&&!/없음/.test(await p.textContent('#app .scroll')),'못 찾으면 다시 찾는 방법 안내');
    await p.evaluate(()=>{__pt.ACT.go({to:'settings'});__pt.ACT.setSec({v:'exercises'})});await p.waitForTimeout(100);
    await p.fill('#app input[data-on="exAlias"][data-id="hacksq"]','핵 머신, 파워 스쿼트 머신');await p.press('#app input[data-on="exAlias"][data-id="hacksq"]','Tab');await p.waitForTimeout(100);
    ok(await p.evaluate(()=>JSON.stringify(__pt.S.exercises.hacksq.alias)==='["핵 머신","파워 스쿼트 머신"]'),'운동 종목에 다른 이름 칸 (쉼표로 여러 개)');
    await p.evaluate(()=>__pt.ACT.go({to:'search'}));await p.waitForTimeout(100);await p.fill(inp,'이00_3 핵 머신');await p.press(inp,'Enter');await p.waitForTimeout(150);c=await cond();
    ok(c.exact.includes('hacksq')&&(await rows()).length>0,'다른 이름(핵 머신)으로 찾아도 핵스쿼트 기록');await noDnum(p,'검색')
    // 피드백 예시 (2026-12-02 점검): 다른 이름 벤치, 부위, 두 날짜 비교, 지난번
    const cnd=()=>p.evaluate(()=>__pt.UI.sr.cond);
    await p.fill(inp,'바벨 체스트 프레스');await p.press(inp,'Enter');await p.waitForTimeout(150);c=await cnd();
    ok(c.exact.join()==='bench'&&!c.words.length&&(await rows()).length>0&&/다른 이름도 같이/.test(await appText(p)),'바벨 체스트 프레스 → 벤치프레스 기록 (수첩 사전에도 다른 이름)');
    await p.fill(inp,'이00_3 8월 하체 핵스쿼트 기록 보여 줘');await p.press(inp,'Enter');await p.waitForTimeout(150);c=await cnd();
    ok(c.exact.includes('hacksq')&&!c.words.length&&(await rows()).length>0,'\'하체\'가 낱말로 남아 결과를 지우지 않음');
    await p.fill(inp,'이00_3 하체');await p.press(inp,'Enter');await p.waitForTimeout(150);c=await cnd();
    ok(c.parts.join()==='하체'&&(await rows()).length>0,'부위만 적으면 그 부위 종목 기록');
    await p.fill(inp,'이00_3 9/15랑 9/22 기록 비교해 줘');await p.press(inp,'Enter');await p.waitForTimeout(150);c=await cnd();
    {const t=await appText(p);ok(c.days.length===2&&!c.words.length&&/나란히 보기/.test(t)&&(await p.$$eval('#app .scroll table th',a=>a.length))===3,'두 날짜 → 나란히 보기 표');await p.screenshot({path:out+'/w12c-search-compare.png'})}
    await p.fill(inp,'이00_3 지난번 핵스쿼트');await p.press(inp,'Enter');await p.waitForTimeout(150);c=await cnd();
    ok(c.last&&!c.words.length&&(await rows()).length===1,'지난번 → 가장 최근 한 번')}
   await logout(p);ok((await st(p)).route==='landing'&&(await st(p)).members===0,'로그아웃하면 소개 화면, 기록 안 보임');
   await signup(p,'김 트레이너','b@test.kr','password-b');
   await onboard(p,'empty');s=await st(p);ok(s.members===0&&s.name==='김 트레이너','두 번째 트레이너는 빈 노트: '+JSON.stringify(s));
   ok(await p.evaluate(()=>!Object.values(__pt.S.exercises).some(e=>/판독/.test(e.name))&&!!__pt.S.exercises.bench),'새 계정 종목 사전에 판독 메모 없음');
   await p.evaluate(()=>__pt.ACT.tab({v:'members'}));await p.waitForTimeout(100);ok((await p.$$('#app > .top .btn')).length===1,'회원 탭 위 버튼은 + 회원 하나');
   await p.click('#app [data-act="newMember"]');await p.waitForTimeout(150);ok(await p.$eval('#nm-go',b=>b.disabled),'이름이 비면 넣기가 흐림');await p.screenshot({path:out+'/w8-newmember.png'});
   await p.click('#app .modal [data-act="closeModal"]');await p.waitForTimeout(300);ok((await st(p)).members===0,'+ 회원 → 닫기 = 회원 안 생김');
   await p.click('#app [data-act="newMember"]');await p.waitForTimeout(150);await p.fill('[data-d="nm-name"]','서00');await p.fill('[data-d="nm-goal"]','3개월 안에 5kg 감량');ok(!(await p.$eval('#nm-go',b=>b.disabled)),'이름을 적으면 넣기가 켜짐');
   await p.click('#nm-go');await p.waitForTimeout(250);s=await st(p);ok(s.members===1&&s.route==='member'&&/서00/.test(await p.textContent('#app .top h1')),'+ 회원 → 넣기 = 그 회원 기록부');
   const mid2=await p.evaluate(()=>__pt.S.members[0].id);
   await p.evaluate(()=>__pt.ACT.back());await p.waitForTimeout(150);ok((await st(p)).route==='members','뒤로 = 회원 명부');
   await p.evaluate(mid=>__pt.ACT.go({to:'member',mid}),mid2);await p.waitForTimeout(150);
   {const t=await appText(p);const m=t.match(/.{0,20}(없어요|없음|아직 안 정함).{0,10}/);ok(!m,'새 회원 기록부: 비어 있는 곳은 빈칸 ('+(m?m[0]:'없어요 글 없음')+')')}
   await p.fill(`[data-d="cText-${mid2}"]`,'허리 아퍼');await p.click('#app [data-act="addCaution"]');await p.waitForTimeout(100);
   await p.fill(`[data-d="cText-${mid2}"]`,'오른쪽이 좀 불편');await p.click('#app [data-act="addCaution"]');await p.waitForTimeout(100);
   ok(await p.evaluate(mid=>{const c=__pt.S.members.find(m=>m.id===mid).cautions;return c[0].part==='허리'&&c[1].part==='기타'},mid2),'부위를 안 고르면 글에서 찾음: 허리 아퍼 → 허리, 그 밖 → 기타');
   await p.fill(`[data-d="nCheck-${mid2}"]`,'스쿼트 무릎 각도');await p.click('#app [data-act="addNote"][data-kind="check"]');await p.waitForTimeout(100);
   await p.fill(`[data-d="cText-${mid2}"]`,'쓰는 중');const nid=await p.evaluate(mid=>__pt.S.members.find(m=>m.id===mid).notes[0].id,mid2);
   await p.click(`#app input[type=checkbox][data-id="${nid}"]`);await p.waitForTimeout(150);
   ok(await p.evaluate(nid=>!!document.querySelector(`#app .li.done input[data-id="${nid}"]`),nid),'체크한 줄이 줄 그어진 채 남음');ok((await p.inputValue(`[data-d="cText-${mid2}"]`))==='쓰는 중','체크해도 쓰던 글이 남음');await p.screenshot({path:out+'/w9-check-strike.png'});
   await p.click(`#app input[type=checkbox][data-id="${nid}"]`);await p.waitForTimeout(150);ok(await p.evaluate(nid=>!document.querySelector(`#app .li.done input[data-id="${nid}"]`)&&!!document.querySelector(`#app input[data-id="${nid}"]`),nid),'다시 누르면 체크가 풀림');
   const cid=await p.evaluate(mid=>__pt.S.members.find(m=>m.id===mid).cautions[0].id,mid2);await p.click(`#app [data-act="closeCaution"][data-id="${cid}"]`);await p.waitForTimeout(150);
   ok(/닫은 주의사항 1개/.test(await appText(p)),'다 나았어요 → 닫은 주의사항으로 접힘');
   await noDnum(p,'새 회원 기록부');await noSplit(p,'새 회원 기록부');
   await p.evaluate(mid=>__pt.ACT.go({to:'memberEdit',mid}),mid2);await p.waitForTimeout(100);await noDnum(p,'회원 정보');ok(!/목표와 훈련 방향/.test(await appText(p)),'회원 정보에 목표 칸 하나');
   // 루틴 틀 (F34, F35, F42)
   await p.evaluate(mid=>__pt.ACT.go({to:'templates',mid}),mid2);await p.waitForTimeout(100);await noSplit(p,'빈 루틴 틀');
   await p.click('#app [data-act="tplNew"]');await p.waitForTimeout(100);ok(await p.evaluate(mid=>__pt.S.members.find(m=>m.id===mid).templates[0].name==='루틴 1',mid2),'새 루틴 이름 루틴 1');
   await p.click('#app [data-act="modal"][data-type="tplPick"]');await p.waitForTimeout(120);await p.fill('[data-d="exq"]','플랫');await p.waitForTimeout(450);
   ok(/벤치프레스/.test(await p.textContent('#app .modal')),'종목 찾기: 다른 이름(플랫 벤치 프레스)으로 벤치프레스');await p.screenshot({path:out+'/w10-expick.png'});
   await p.click('#app .modal [data-act="pickSwap"][data-v="bench"]');await p.click('#app .modal [data-act="tplPickDo"]');await p.waitForTimeout(120);
   ok(await p.evaluate(mid=>__pt.S.members.find(m=>m.id===mid).templates[0].items[0].exId==='bench',mid2),'루틴에 종목 넣기');await noSplit(p,'루틴 틀');
   await p.click('#app [data-act="modal"][data-type="tplRemove"]');await p.waitForTimeout(100);await p.click('#app .modal [data-act="tplRemove"]');await p.waitForTimeout(150);
   ok(await p.evaluate(mid=>__pt.S.members.find(m=>m.id===mid).templates.length===0,mid2)&&!!(await p.$('#app .toast [data-act="undoTpl"]')),'루틴 지우기 + 되돌리기 버튼');
   await p.click('#app .toast [data-act="undoTpl"]');await p.waitForTimeout(120);ok(await p.evaluate(mid=>__pt.S.members.find(m=>m.id===mid).templates.length===1,mid2),'되돌리기');
   // 등록 횟수를 안 넣은 회원: 수업 칸에 '1/0 넘음' 대신 회차만
   {await p.evaluate(mid=>__pt.ACT.modal({type:'schedule',mid}),mid2);await p.waitForTimeout(100);await p.fill('#app .modal input[type=date]',await p.evaluate(()=>__pt.S.today));await p.fill('#app .modal input[type=time]','19:00');await p.click('#app .modal [data-act="saveSchedule"]');await p.waitForTimeout(150);
    await p.evaluate(()=>__pt.ACT.home());await p.waitForTimeout(150);const t=await p.textContent('#app .pl-mid');ok(/1회/.test(t)&&!/넘음|\/0/.test(t),'등록 횟수 없는 회원 수업 칸: 1회 (넘음 없음)');
    await p.evaluate(()=>{__pt.S.sessions=__pt.S.sessions.filter(s=>s.status!=='planned');__pt.save()})}
   // PT 연장 (F25), 다음 PT 잡기 (F53)
   await p.evaluate(mid=>{__pt.ACT.go({to:'member',mid});__pt.ACT.modal({type:'addPkg',mid})},mid2);await p.waitForTimeout(100);await p.click('#app .modal [data-act="pkPick"][data-v="10"]');await p.waitForTimeout(80);
   ok(/PT 연장/.test(await p.textContent('#app .modal h3'))&&/0 \/ 0 → 0 \/ 10/.test(await p.textContent('#app .modal .pkprev')),'PT 연장 미리보기');await p.click('#app .modal [data-act="addPkg"]');await p.waitForTimeout(100);
   await p.evaluate(mid=>__pt.ACT.modal({type:'schedule',mid}),mid2);await p.waitForTimeout(100);await p.fill('#app .modal input[type=time]','19:00');await p.waitForTimeout(50);
   ok(/19:00 ~ 20:00 \(60분\)/.test(await p.textContent('#app .modal .sc-end')),'끝나는 시각');await noSplit(p,'다음 PT 잡기');await p.screenshot({path:out+'/w11-schedule.png'});
   await p.click('#app .modal [data-act="saveSchedule"]');await p.waitForTimeout(150);ok(/수업을 잡았어요/.test(await p.textContent('#app .toast').catch(()=>'')),'잡은 뒤 알림');
   const ses2=await p.evaluate(()=>__pt.S.sessions.find(s=>s.status==='planned').id);await p.evaluate(sid=>__pt.ACT.openSession({sid}),ses2);await p.waitForTimeout(150);
   ok(!!(await p.$('#app .setchip.nowt'))&&/\?kg × /.test(await appText(p)),'무게 없는 세트는 ? kg × 횟수, 점선');ok(/처음 하는 종목/.test(await appText(p)),'기록 없으면 처음 하는 종목');await noSplit(p,'수업 준비');await noDnum(p,'새 회원 수업 준비');await p.screenshot({path:out+'/w12-prep-new.png'});
   await p.evaluate(sid=>{const s=__pt.S.sessions.find(x=>x.id===sid);__pt.ACT.basis({sid,uid:s.exercises[0].uid})},ses2);await p.waitForTimeout(100);ok(!(await p.$('#app .modal [data-act="rebasis"]')),'고를 기준이 하나면 다른 기준 버튼 숨김');await noDnum(p,'새 회원 근거 창');await p.evaluate(()=>__pt.ACT.closeModal());
   await p.evaluate(mid=>__pt.ACT.go({to:'history',mid}),mid2);await p.waitForTimeout(100);ok(!/대장/.test(await appText(p))&&!/루틴별로 보기/.test(await appText(p)),'수업 기록: 대장 없음, 루틴 하나면 루틴별로 보기 숨김');await noSplit(p,'수업 기록');
   await p.evaluate(()=>{__pt.ACT.go({to:'settings'});__pt.ACT.setSec({v:'class'})});await p.waitForTimeout(80);await noSplit(p,'설정 수업');
   ok(await p.evaluate(()=>!/분할(?!법)/.test(JSON.stringify(__pt.COACH))&&!/\(D\d/.test(JSON.stringify(__pt.COACH))),'첫 안내 글에 분할·결정 번호 없음');
   await logout(p);await signup(p,'x','a@test.kr','password-zz');ok(/이미 있는/.test(await p.textContent('#app .au-msg').catch(()=>'')),'같은 이메일 가입 막음');
   await login(p,'a@test.kr','wrong-pass');ok(/맞지 않아요/.test(await p.textContent('#app .au-msg').catch(()=>'')),'틀린 비밀번호 막음');
   await p.fill('[data-d="au-pw"]','password-a');await p.click('[data-act="doAuth"]');await p.waitForTimeout(400);
   s=await st(p);ok(s.members===6&&s.name==='윤 트레이너'&&s.route==='today','처음 계정 다시 로그인하면 내 기록: '+JSON.stringify(s));
   const [dl]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>__pt.ACT.exportData())]);ok(/jimnote-backup/.test(dl.suggestedFilename()),'백업 내려받기');
   await p.setViewportSize({width:810,height:1080});await logout(p);await p.waitForTimeout(300);await p.screenshot({path:out+'/w6-landing-port.png'});
   ok(errs.length===0,'오류 없음 '+errs.join(' | '));await ctx.close()}

  console.log('== 케틀벨 말풍선 빠른 타이핑 · 아무 데나 누르면 다 채움 (D143)');
  {const errs=[];const ctx=await b.newContext({viewport:{width:1080,height:810}});const p=await page(ctx,errs);await p.addInitScript('window.TT_TYPE_MS=18');
   const ty=()=>p.evaluate(()=>{const b=document.querySelector('#app .tt-bub'),k=document.querySelector('#app .tt-kb');const v=e=>e&&getComputedStyle(e).visibility!=='hidden';
     return {len:b?b.textContent.replace(/\s+/g,'').length:0,typing:!!(k&&k.classList.contains('typing')),btn:v(document.querySelector('#app [data-act="ttStart"]')),say:v(document.querySelector('#app .tt-kb .kp.say')),tut:__pt.S&&__pt.S.profile&&__pt.S.profile.tut}});
   await p.goto(U);await p.waitForTimeout(400);await p.click('[data-act="tryGuest"]');await p.waitForTimeout(1900);
   const a=await ty();await p.waitForTimeout(250);const a2=await ty();
   ok(a.typing&&a.len>0&&a2.len>a.len&&!a.btn,'글씨가 한 글자씩 나오는 중에는 버튼이 아직 안 보임 '+JSON.stringify([a.len,a2.len]));
   const bc=await p.evaluate(()=>{const e=document.querySelector('#app .tt-bub').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height-30]});
   await p.mouse.click(bc[0],bc[1]);await p.waitForTimeout(120);const c=await ty();
   const r=await p.evaluate(()=>{const e=document.querySelector('#app [data-act="ttStart"]').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]});
   ok(!c.typing&&c.len>a2.len&&c.btn&&c.tut==null&&/혼자 둘러볼게요/.test(await p.textContent('#app .tt-bub')),'나오는 중에 누르면 글씨가 다 채워지고, 그 누름은 버튼을 누르지 않음');
   await p.mouse.click(r[0],r[1]);await p.waitForTimeout(1700);
   ok(await p.evaluate(()=>typeof __pt.S.profile.tut==='object'),'다 나온 뒤에 누르면 그대로 눌림');
   const d=await ty();ok(d.typing&&d.say,'① 말풍선도 타이핑, 나오는 동안 케틀벨은 말하는 그림');
   await p.click('#app .tt-skip [data-act="ttSkip"]');await p.waitForTimeout(150);
   ok(await p.evaluate(()=>__pt.S.profile.tut==='skip')&&!(await p.$('#app .tt')),'나오는 중에도 건너뛰기는 바로 눌림');
   ok(errs.length===0,'오류 없음 '+errs.join(' | '));await ctx.close()}

  console.log('== 먼저 둘러보기 · 첫 인사 · 따라 하기 · ? 도움말 (D124)');
  {const errs=[];const ctx=await b.newContext({viewport:{width:1080,height:810}});const p=await page(ctx,errs);
   const bub=()=>p.textContent('#app .tt-bub').catch(()=>'');const imgsOk=()=>p.evaluate(()=>{const a=[...document.querySelectorAll('#app .tt-res img')];return a.length>0&&a.every(i=>i.complete&&i.naturalWidth>0)});
   await p.goto(U);await p.waitForTimeout(400);
   ok(!!(await p.$('#app .lp-btns [data-act="tryGuest"]')),'소개 화면에 먼저 둘러보기');
   await p.click('[data-act="tryGuest"]');await p.waitForTimeout(300);
   let s=await st(p);ok(s.route==='today'&&!s.fresh&&await p.evaluate(()=>!!__pt.S.profile.guest),'가입 없이 둘러보기 노트로 바로 시작');
   ok(!!(await p.$('#app .tt.hello [data-act="ttStart"]'))&&/케틀벨/.test(await bub()),'케틀벨 첫 인사 · 같이 해 볼래요');
   ok(!!(await p.$('#app .tabbar .tt-gp'))&&!!(await p.$('#app .tabbar .nav-help.glow')),'맨 위 메뉴: 둘러보기 중 · ? 반짝');
   ok(!(await p.$('#app .cm')),'인사하는 동안 화면 안내 없음');await noDnum(p,'첫 인사');
   ok(await p.evaluate(()=>!!document.querySelector('#app .tt.hello .tt-kb .kp.pre[data-pose="walk"]')&&!!document.querySelector('#app .tt.hello .tt-kb .kp.idle[data-pose="idle"] svg.k1.k1-idle .ey')&&!!document.querySelector('#app .tt.hello .tt-kb .kp.say svg.k1-talk .mo')&&!document.querySelector('#app .tt.hello .tt-kb [data-pose="hello"]')&&document.querySelector('#app .tt.hello .tt-nm').textContent==='케틀벨'&&/GYMNOTE 캐릭터 케틀벨/.test(document.querySelector('#app .tt.hello .tt-bub').textContent)),'첫 인사 케틀벨(K1): 가만히 있을 땐 눈 깜빡, 말할 땐 입, 이름표 케틀벨 (D198)');
   await p.waitForTimeout(1800);await p.screenshot({path:out+'/t1-hello.png'});
   await p.click('[data-act="ttStart"]');await p.waitForTimeout(250);
   ok((await st(p)).route==='members'&&!(await p.$('#app .tt')),'같이 해 볼래요 → 회원 화면을 먼저 그대로 보여 줌 (D138)');await p.waitForTimeout(1500);
   ok((await st(p)).route==='members'&&!!(await p.$('#app .tt-hole'))&&/① 첫 회원/.test(await bub())&&/회원 넣기/.test(await p.textContent('#app .tt-strip .st.on')),'① 회원 넣기: + 회원만 밝게, 진행 표시');
   {const g=await p.evaluate(()=>{const st=document.querySelector('#app > .tt-strip'),r=st.getBoundingClientRect(),a=document.getElementById('app').getBoundingClientRect(),i=st.querySelector('.st.on i');return {bottom:Math.round(a.bottom-r.bottom),z:+getComputedStyle(st).zIndex,ring:getComputedStyle(i,'::before').borderStyle,spin:getComputedStyle(i,'::before').animationName,ok:!document.querySelector('#app .tt .tt-prog')}});
    ok(g.bottom===0&&g.z>260&&g.ring==='dashed'&&g.spin==='tt-spin'&&g.ok,'진행 줄은 화면 맨 아래 한 곳, 안내 층 위. 지금 단계는 점선 테두리가 빙글 (D142) '+JSON.stringify(g))}
   ok((await p.textContent('#app .tt-skip button')).trim()==='건너뛰기',"말풍선 아래 글자는 '건너뛰기' (D138)");
   await p.click('#app .tt-blk.hole');await p.waitForTimeout(250);
   ok((await st(p)).route==='members'&&!(await p.$('#app .modal'))&&!(await p.$('#app .tt-bub'))&&!!(await p.$('#app .tt-tap .cm-hole'))&&!!(await p.$('#app .tt-tap .cm-card'))&&!!(await p.$('#app .tt-finger'))&&!!(await p.$('#app [data-act="newMember"].tt-demo')),'① 말풍선에서 + 회원(또는 밖)을 누르면: 말풍선을 거두고 + 회원 코치마크 + 손가락 (D138)');
   await p.screenshot({path:out+'/t1b-finger.png'});
   const tr=await p.evaluate(()=>{const e=document.querySelector('#app nav.tabbar [data-v="today"]').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]});
   await p.mouse.click(tr[0],tr[1]);await p.waitForTimeout(150);ok((await st(p)).route==='members'&&!!(await p.$('#app .tt-tap .cm-card.shake')),'코치마크 밖을 누르면 넘어가지 않고 카드가 흔들림');
   await p.click('#app [data-act="newMember"]');await p.waitForTimeout(200);
   ok(!!(await p.$('#app .modal'))&&/이름과 특이사항/.test(await bub()),'회원 넣기 창 옆 말풍선: 이름과 특이사항만 (D134)');await p.screenshot({path:out+'/t2-member-modal.png'});
   await p.fill('#app .modal [data-d="nm-name"]','회원A');await p.fill('#app .modal [data-d="nm-caution"]','왼쪽 어깨 들 때 불편');await p.evaluate(()=>document.querySelector('#app .modal [data-act="addMember"]').click());await p.waitForTimeout(250);
   s=await st(p);ok(s.route==='member'&&s.members===1&&!/완료/.test(await bub())&&/다음 PT 잡기/.test(await bub())&&await imgsOk()&&(await p.$$('#app .tt-strip .st.done')).length===1,"② PT 잡기: 루틴 없이 회원 기록부에서 다음 PT 잡기. '① 완료' 대신 진행 줄에 ✓ (D142)");
   ok(/^① 첫 회원 넣기|^② 다음 PT 잡기/.test((await p.textContent('#app .tt-bub h4')).trim())&&/일정 화면 예시/.test(await bub())&&!/그림은|이렇게 돼요/.test(await bub())&&!!(await p.$('#app .tt .tt-finger'))&&!!(await p.$('#app [data-type="schedule"].tt-demo')),"제목은 이름으로만, 그림 글은 '○○ 예시'만, 다음 PT 잡기에 손가락 (D142)");
   ok(!(await p.$('#app > .toast'))||!(await p.isVisible('#app > .toast')),'따라 하는 동안 알림은 숨김');
   ok(!!(await p.$('#app .tt .tt-kb .kp.pre[data-pose="yay"]'))&&!!(await p.$('#app .tt .tt-kb .kp.say[data-pose="talk"]'))&&!!(await p.$('#app .tt .tt-kb .kp.idle[data-pose="idle"]')),'① 끝나고 ② 말풍선: 케틀벨이 먼저 만세 → 말하기 · 눈 깜빡 (D143)');
   await p.click('#app [data-act="modal"][data-type="schedule"]');await p.waitForTimeout(200);
   {const d=await p.inputValue('#app .modal [data-d="sc-d"]'),t=await p.inputValue('#app .modal [data-d="sc-t"]');const today=await p.evaluate(()=>{const x=new Date();return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`});
    ok(/지금 시간/.test(await bub())&&d===today&&/^\d\d:\d0$/.test(t),`PT 잡기 창: 오늘·지금 시간으로 채워 둠 (${d} ${t})`)}
   await p.evaluate(()=>document.querySelector('#app [data-act="saveSchedule"]').click());await p.waitForTimeout(800);
   s=await st(p);ok(s.route==='today'&&s.sessions===7&&!!(await p.$('#app .tt-hole'))&&/③ 수업 해 보기/.test(await bub())&&/수업 해 보기/.test(await p.textContent('#app .tt-strip .st.on')),'③ 수업 해 보기: 오늘 화면에서 방금 잡은 수업 칸');await p.screenshot({path:out+'/t4-today.png'});
   // 진행 줄의 한 단계를 누르면 '그 단계부터 다시' 창: 취소 · 확인 (D142)
   await p.click('#app .tt-strip .st.done[data-v="1"]');await p.waitForTimeout(200);
   ok(/PT 잡기부터 다시 할까요/.test(await p.textContent('#app .modal'))&&/저장되지 않아요/.test(await p.textContent('#app .modal'))&&(await p.$$eval('#app .modal .ds-btns .btn',a=>a.map(b=>b.textContent.trim()).join())).trim()==='취소,확인',"한 단계를 누르면 '그 단계부터 다시' 확인 창 (왼쪽 취소, 오른쪽 확인)");
   await p.click('#app .modal [data-act="closeModal"]');await p.waitForTimeout(200);ok((await st(p)).sessions===7,'취소하면 그대로');
   await p.click('#app .tt-strip .st.done[data-v="1"]');await p.waitForTimeout(200);await p.click('#app .modal [data-act="ttRedoGo"]');await p.waitForTimeout(900);
   s=await st(p);ok(s.route==='member'&&s.sessions===6&&s.members===1&&/다음 PT 잡기/.test(await bub()),'확인하면 잡은 PT를 지우고 PT 잡기부터 다시');
   await p.click('#app [data-act="modal"][data-type="schedule"]');await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('#app [data-act="saveSchedule"]').click());await p.waitForTimeout(900);
   ok(await p.evaluate(()=>{const S=__pt.S,x=S.sessions.find(x=>!x.tutEx),ex=S.sessions.filter(x=>x.tutEx);const t=S.members[0].templates.find(t=>t.tutEx);return t&&x.templateId===t.id&&x.exercises.length===4&&ex.length===6&&ex.every(y=>y.status==='completed'&&/수첩 기록 그대로/.test(y.memo))&&ex[0].date==='2026-07-30'}),'회원을 넣으면 예시 밀기 루틴과 지난 수업 6번(수첩 기록 그대로), PT는 그 루틴으로 잡혀 종목 4개 (D162)');
   await p.click('#app .pl-mid .blk[data-sid]');await p.waitForTimeout(250);
   ok((await st(p)).route==='prep'&&/지난 밀기 수업\(9\/1\)/.test(await bub())&&/수업 시작/.test(await bub()),'수업 준비: 지난 밀기 수업(9/1) 숫자로 채워져 있다고 설명 (D162)');await p.screenshot({path:out+'/t4b-prep.png'});
   
   await p.mouse.click(300,500);await p.waitForTimeout(250);
   ok(!(await p.$('#app .tt-bub'))&&!!(await p.$('#app .tt-tap .cm-card'))&&/수업 시작/.test(await p.textContent('#app .tt-tap .cm-card'))&&!!(await p.$('#app .actbar [data-to="live"].tt-demo'))&&!!(await p.$('#app .tt-tap .tt-finger')),'다음 화면 버튼은 말풍선 밖을 누르면 그 화면 + 버튼 코치마크 + 누르는 손가락 (D142)');
   await p.click('#app .actbar [data-act="go"][data-to="live"]');await p.waitForTimeout(600);ok(/컨디션 고르기/.test(await bub())&&/나쁨/.test(await bub()),'수업 시작: 수면 나쁨을 눌러 보게 함');
   await p.click('#app .chip[data-act="cond"][data-item="sleep"][data-v="poor"]');await p.waitForTimeout(300);
   ok(/주황/.test(await bub())&&/60kg × 10-15 → 60kg × 9-14/.test(await bub())&&(await p.$$('#app .card .setchip.a-cond:not(.sy)')).length>=3,'나쁨 → 주황으로 바뀐 숫자 설명 (60kg × 10-15 → 9-14, 지난 9/1 기록에서)');
   ok(!!(await p.$('#app .tt.dock .tt-kb .kp.say[data-pose="talk"]'))&&!(await p.$('#app .tt .tt-kb .kp.pre'))&&!(await p.$('#app .tt .tt-kb .kb-petw')),'밝힌 곳 설명도 케틀벨이 말하고 펫은 없음, 같은 단계라 만세 없음 (D198)');
   await p.click('#app .tt-bub [data-act="ttWrapNext"]');await p.waitForTimeout(200);ok(/시작/.test(await p.textContent('#app .tt-bub h4')),'다음 → 시작 누르기');
   await p.click('#app [data-act="startSession"]');await p.waitForTimeout(700);
   const sub=()=>p.textContent('#app .tt-strip .st.on small').catch(()=>'');
   ok(/1\/7/.test(await sub())&&/횟수 칸에 6을/.test(await bub()),'수업 중 1/7: 예시 숫자로 횟수 칸에 5 적기');await p.screenshot({path:out+'/t5-live.png'});
   await p.click('#app [data-act="ttSub"]');await p.waitForTimeout(150);ok(/1\/7/.test(await sub())&&!!(await p.$('#app .tt-bub.shake')),'적기 전에는 넘어가지 않음');
   await p.fill('#app .excard .set-row >> nth=0 >> input[data-f="r"]','6');await p.click('#app [data-act="ttSub"]');await p.waitForTimeout(300);
   ok(/2\/7/.test(await sub())&&/앞 세트 결과로 바뀐 숫자/.test(await bub())&&/컨디션 때문에 바뀐 숫자/.test(await bub())&&await p.evaluate(()=>{const x=__pt.S.sessions.find(x=>!x.tutEx).exercises[0];return x.sets[1].pw===60&&x.sets[1].pr===6&&x.sets[1].adj.by==='live'}),'6회를 적으면 남은 세트가 보라(60kg × 6)로 바뀌고, 주황·보라 두 가지를 같이 보여 줌');
   await p.click('#app [data-act="ttSub2"]');await p.waitForTimeout(250);ok(/3\/7/.test(await sub())&&/세트 넣기/.test(await bub()),'다음 → 3/7 세트 넣기');
   await p.click('#app .excard [data-act="addSet"]');await p.waitForTimeout(250);ok(/4\/7/.test(await sub()),'+ 세트 → 4/7 세트 빼기');
   ok(/왼쪽으로 밀어요/.test(await bub())&&!!(await p.$('#app .tt-finger.swipe')),'세트 빼기도 종목처럼 줄을 밀라고 손가락이 밀어 보임 (D159)');
   {const n=(await p.$$('#app .excard .set-row .setmore')).length;await p.click(`#app .excard .set-row >> nth=${n-1} >> .setmore`);await p.waitForTimeout(250);
    ok(!!(await p.$('#app .setmenu'))&&!(await p.$('#app .setmenu [data-act="askDelSet"]'))&&!(await p.$('#app .setmenu .sm-del')),'⋯ 세트 메뉴에는 빼기가 없음 (D159)');
    await p.click(`#app .excard .set-row >> nth=${n-1} >> .setmore`);await p.waitForTimeout(200);
    const r=await p.evaluate(()=>{const a=[...document.querySelectorAll('#app .excard .sr-row .dd-slide')];const e=a[a.length-1].getBoundingClientRect();return [e.x+e.width*0.55,e.y+e.height/2]});
    await p.mouse.move(r[0],r[1]);await p.mouse.down();for(let i=1;i<=8;i++){await p.mouse.move(r[0]-i*14,r[1]);await p.waitForTimeout(16)}await p.mouse.up();await p.waitForTimeout(300)}
   ok(!!(await p.$('#app .excard .sr-row.open-r'))&&/−/.test(await p.textContent('#app .tt-bub h4 ~ p')),'세트 줄을 밀면 − 가 나오고 그것을 짚음');
   await p.screenshot({path:out+'/t5b-set-swipe.png'});
   await p.click('#app .excard .sr-row.open-r .dd-del.r');await p.waitForTimeout(300);
   ok(/5\/7/.test(await sub())&&/뺐어요/.test(await p.textContent('#app > .askbar'))&&!!(await p.$('#app > .askbar [data-act="askUndo"]'))&&(await p.$$('#app > .askbar .chip')).length===4&&await p.evaluate(()=>{const x=__pt.S.sessions.find(x=>!x.tutEx).exercises[0];return x.dropSets&&x.dropSets.length===1&&x.dropSets[0].reason===''}),"− → 바로 빠지고 5/7, 종목 빼기와 같은 아래 막대(이유 칩 · 되돌리기)");
   await p.screenshot({path:out+'/t5c-set-askbar.png'});
   await p.evaluate(()=>document.querySelector('#app > .askbar .chip').click());await p.waitForTimeout(150);
   ok(await p.evaluate(()=>__pt.S.sessions.find(x=>!x.tutEx).exercises[0].dropSets[0].reason==='시간')&&!!(await p.$('#app > .askbar .chip.on')),"막대에서 이유 '시간'을 고르면 뺀 세트에 남음");
   await p.click('#app .dd-wrap>[data-act="exDrop"]');await p.waitForTimeout(250);await p.click('#app .exdrop .dd-add');await p.waitForTimeout(250);await p.click('#app .modal .expick-list .chip >> nth=1');await p.evaluate(()=>document.querySelector('#app .modal [data-act="doAddEx"]').click());await p.waitForTimeout(300);
   ok(/6\/7/.test(await sub())&&!(await p.$('#app .exdrop')),'종목 ▾ → + 종목 넣기 → 6/7 종목 바꾸기');
   await p.click('#app .excard [data-type="exMenu"]');await p.waitForTimeout(200);
   ok(await p.evaluate(()=>{const m=document.querySelector('#app .modal.tt-only');const other=[...m.querySelectorAll('.btn')].find(b=>!b.classList.contains('tt-pick')&&b.dataset.act!=='closeModal');return !!m&&m.querySelector('[data-type="swap"]').classList.contains('tt-pick')&&!!other&&getComputedStyle(other).pointerEvents==='none'&&!m.querySelector('[data-act="removeNow"]')}),'종목 메뉴: 바꾸기·역할만, 지금 누를 것만 남기고 나머지는 흐림');
   await p.click('#app .modal [data-type="swap"]');await p.waitForTimeout(200);await p.click('#app .modal .expick-list .chip >> nth=0');await p.evaluate(()=>document.querySelector('#app .modal [data-act="doSwap"][data-v="today"]').click());await p.waitForTimeout(300);
   ok(/7\/7/.test(await sub()),'… → 다른 종목으로 바꾸기 → 7/7 종목 빼기');
   await p.click('#app .dd-wrap>[data-act="exDrop"]');await p.waitForTimeout(250);ok(/왼쪽으로 밀어요/.test(await bub())&&!!(await p.$('#app .tt-finger.swipe')),'종목 ▾ → 줄을 밀라고 손가락이 밀어 보임');
   {const uid=await p.evaluate(()=>__pt.S.profile.tut.xd);const r=await p.evaluate(u=>{const e=document.querySelector(`#app .exdrop .dd-row[data-uid="${u}"] .dd-slide`).getBoundingClientRect();return [e.x+e.width*0.7,e.y+e.height/2]},uid);
    await p.mouse.move(r[0],r[1]);await p.mouse.down();for(let i=1;i<=8;i++){await p.mouse.move(r[0]-i*14,r[1]);await p.waitForTimeout(16)}await p.mouse.up();await p.waitForTimeout(300)}
   ok(!!(await p.$('#app .exdrop .dd-row.open-r'))&&/−/.test(await p.textContent('#app .tt-bub h4 ~ p')),'밀면 − 가 나오고 그것을 짚음');
   await p.click('#app .exdrop .dd-row.open-r .dd-del.r');await p.waitForTimeout(300);
   ok(/다 해 봤어요/.test(await bub())&&/남은 세트는 제가 채워 뒀어요/.test(await bub()),'− → 종목이 빠지고 마무리를 가리킴. 남은 세트는 그대로로 채웠다고 알려 줌 (D162)');await p.screenshot({path:out+'/t5d-auto.png'});
   await p.click('#app .top [data-act="go"][data-to="summary"]');await p.waitForTimeout(300);
   ok((await st(p)).route==='summary'&&/트레이너가 보는/.test(await bub())&&/마무리 보기/.test(await p.textContent('#app .tt-strip .st.on')),'④ 마무리: 트레이너가 보는 화면');await p.screenshot({path:out+'/t6-summary.png'});
   await p.click('#app [data-act="ttWrapNext"]');await p.waitForTimeout(150);await p.click('#app .actbar [data-act="go"][data-to="show"]');await p.waitForTimeout(300);
   ok((await st(p)).route==='show'&&/회원에게 보여 주는/.test(await bub())&&/예시로 넣은 9\/1 수업/.test(await bub()),'회원에게 보여 주는 화면 설명 (지난번은 예시 9/1 수업과 견줌)');await p.screenshot({path:out+'/t7a-show-top.png'});
   await p.click('#app [data-act="ttWrapNext"]');await p.waitForTimeout(150);ok(/같이 보면서/.test(await bub()),'회원 화면: 근육·무게 흐름, 같이 보며 이야기');await p.screenshot({path:out+'/t7-show.png'});
   await p.click('#app [data-act="ttWrapNext"]');await p.waitForTimeout(150);await p.click('#app .actbar [data-act="go"][data-to="nextplan"]');await p.waitForTimeout(300);
   ok((await st(p)).route==='nextplan'&&/끝내기/.test(await bub()),'다음 PT 계획 → 끝내기');
   await p.click('#app .actbar [data-act="finish"]');await p.waitForTimeout(300);
   ok((await st(p)).route==='today'&&/첫 수업 완료/.test(await bub())&&!(await p.$('#app > .tt-strip'))&&!!(await p.$('#app [data-act="ttEnd"][data-v="signup"]')),'끝: 수업 저장 · 계정 만들기로 이어짐');await noDnum(p,'따라 하기 끝');
   ok(!!(await p.$('#app .tt .tt-kb .kp.main[data-pose="yay"] svg.k1')),'다 끝나면 케틀벨이 나와 인사 (D198)');
   ok(await p.evaluate(()=>{const S=__pt.S;const x=S.sessions.find(x=>!x.tutEx);const sq=x.exercises.find(e=>e.status==='done');const lv=x.exercises.filter(e=>e.status==='done');return S.sessions.length===8&&S.sessions.some(y=>y.status==='planned'&&y.templateId===x.templateId)&&x.status==='completed'&&lv.length===4&&lv.every(e=>e.sets.every(t=>t.done))&&lv.some(e=>e.sets.some(t=>t.tutAuto&&t.src==='confirmed'))&&sq&&sq.sets.some(t=>t.done&&t.aw===60&&t.ar===6&&!t.tutAuto)&&(sq.dropSets||[]).length===1&&x.exercises.some(e=>e.status==='swapped')&&x.exercises.some(e=>e.status==='removed')}),'적은 무게·횟수(60×6)와 뺀 세트(이유)가 기록으로 남고, 남은 세트는 그대로로 채워 종목 4개가 다 참 (D162), 바꾼·뺀 종목도 남음. 루틴이 있어 다음 PT(1주 뒤)가 저절로 잡힘');
   ok(/예시 수업 지우기/.test(await bub()),'끝: 예시로 넣은 지난 수업을 지울 수 있다고 알려 줌 (D162)');
   await p.screenshot({path:out+'/t8-end.png'});
   await p.click('#app .tt-bub [data-act="ttClearEx"]');await p.waitForTimeout(250);
   ok(await p.evaluate(()=>__pt.S.sessions.length===2&&!__pt.S.sessions.some(x=>x.tutEx))&&/첫 수업 완료/.test(await bub())&&!/예시 수업 지우기/.test(await bub()),'예시 수업 지우기 → 지난 수업 6번만 지우고 오늘 수업은 남음 (D162)');
   await p.click('#app [data-act="ttEnd"]:not([data-v])');await p.waitForTimeout(200);
   ok(!(await p.$('#app .tt'))&&await p.evaluate(()=>__pt.S.profile.tut==='done'),'계속 둘러보기 누르면 닫힘');
   await p.reload();await p.waitForTimeout(500);s=await st(p);
   ok(s.route==='today'&&s.members===1&&s.sessions===2&&!(await p.$('#app .tt')),'다시 열어도 둘러보기 기록이 남아 있음');
   await p.evaluate(()=>{window.TT_TYPE_MS=18});await p.click('#app .nav-help');await p.waitForTimeout(150);ok(/일정/.test(await p.textContent('#app .tt-bub h4'))&&!!(await p.$('#app .nav-help.on')),'? 누르면 그 화면 도움말');
   ok(await p.evaluate(()=>{const b=document.querySelector('#app .tt.help .tt-bub');return /최근 수업 기록/.test(b.innerText)&&!document.querySelector('#app .tt.help .tt-kb.typing')&&getComputedStyle(b).fontFamily.indexOf('Galmuri')<0}),'? 도움말은 타이핑 없이 한 번에, 앱 글씨 (D145)');await p.evaluate(()=>{window.TT_TYPE_MS=0});await p.screenshot({path:out+'/t5-help.png'});
   ok(!(await p.$('#app .tt.help .tt-kb')),'? 도움말에는 케틀벨 없음');
   await p.click('#app .tt.help [data-act="helpTopic"][data-v]:not([data-v=""])');await p.waitForTimeout(150);ok(!!(await p.$('#app .tt.help .tt-tp.on'))&&!(await p.$('#app .tt.help .tt-kb')),'다른 도움말에도 케틀벨 없음');
   await p.click('#app [data-act="helpClose"]');await p.waitForTimeout(100);ok(!(await p.$('#app .tt')),'도움말 닫기');
   await p.click('#app .tabbar .tt-gp [data-act="goAuth"]');await p.waitForTimeout(150);
   ok(/회원 1명과 수업 2개는 계정을 만들면 그대로 옮겨 가요/.test(await appText(p)),'가입 화면: 둘러본 기록이 옮겨 간다고 알려 줌');
   await p.fill('[data-d="au-name"]','정 트레이너');await p.fill('[data-d="au-email"]','guest@test.kr');await p.fill('[data-d="au-pw"]','password-g');await p.fill('[data-d="au-pw2"]','password-g');await p.click('[data-act="doAuth"]');await p.waitForTimeout(400);
   ok((await st(p)).route==='onboard'&&/회원 1명과 수업 2개를 이 계정으로 옮겼어요/.test(await appText(p)),'가입하면 둘러본 기록을 옮기고 처음 설정');
   await p.click('[data-act="obFinish"]');await p.waitForTimeout(250);
   s=await st(p);ok(s.route==='today'&&s.members===1&&s.sessions===2&&s.name==='정 트레이너'&&await p.evaluate(()=>!__pt.S.profile.guest&&!localStorage.getItem('jimnote-guest')&&!localStorage.getItem('jimnote-carry')),'새 계정에 회원 1명 · 수업 2개(오늘 수업 · 다음 PT) 그대로, 둘러보기 노트는 비움');
   ok(!(await p.$('#app .tt'))&&!(await p.$('#app .cm')),'옮긴 계정은 인사·따라 하기로 본 화면 안내 없이 바로');
   ok(await p.evaluate(()=>(__pt.S.members[0].packages||[]).length===0),'새 회원에 예시 횟수권이 붙지 않음');
   await logout(p);await p.click('[data-act="tryGuest"]');await p.waitForTimeout(300);s=await st(p);
   ok(s.members===0&&!!(await p.$('#app .tt.hello')),'다시 둘러보기는 빈 노트에서 인사부터');
   {ok(await p.evaluate(()=>{__pt.ACT.help();const b=document.querySelector('#app .tt.help');const r=!!b&&!b.querySelector('[data-act="helpHello"]')&&!!b.querySelector('[data-act="helpTut"]');__pt.ACT.helpClose();return r}),"? 도움말 아래: '첫 인사 다시' 없고 '따라 하기 처음부터'만");
    await p.evaluate(()=>{__pt.ACT.help()});await p.waitForTimeout(150);await p.click('#app .tt.help [data-act="helpTut"]');await p.waitForTimeout(6500);
    ok((await st(p)).route==='today'&&!!(await p.$('#app .tt.hello [data-act="ttStart"]'))&&!(await p.$('#app > .tt-strip')),'따라 하기 처음부터 → 일정 화면에서 첫 인사부터 (같이 해 볼래요 / 혼자 둘러볼게요)')}
   await p.click('[data-act="ttSolo"]');await p.waitForTimeout(150);{const early=!(await p.$('#app .tt'));await p.waitForTimeout(1300);ok(early&&!!(await p.$('#app .tt.first')),'혼자 둘러볼게요 → 정상 화면 먼저, 그 뒤 첫 안내 한 장')}
   ok(errs.length===0,'오류 없음 '+errs.join(' | '));await ctx.close()}

  console.log('== 회원 유형 4가지 · 기본 루틴 틀 · 루틴 틀 맞추기 (D199)');
  {const errs=[];const ctx=await b.newContext({viewport:{width:1080,height:810}});const p=await page(ctx,errs);
   await p.goto(U);await p.waitForTimeout(400);await signup(p,'유형 트레이너','type@test.kr','password-t','password-t');await p.waitForTimeout(400);await onboard(p,'notebook');
   await p.evaluate(()=>{__pt.S.profile.tut='done';__pt.save();__pt.ACT.tab({v:'members'});__pt.ACT.newMember()});await p.waitForTimeout(150);
   await p.fill('[data-d="nm-name"]','유형A');await p.fill('[data-d="nm-caution"]','오른쪽 무릎 굽힐 때 불편');
   const tap=sel=>p.evaluate(s=>document.querySelector(s).click(),sel).then(()=>p.waitForTimeout(120));
   ok(!(await p.$('#app .nm-base')),'유형을 안 고르면 기본 루틴 틀 칸 없음 (지금처럼 루틴 없이)');
   await tap('#app [data-act="nmType"][data-v="older"]');ok(await p.$$eval('#app [data-act="nmChk"]',a=>a.length)===3,'고령·몸 기능 확인을 고르면 기능 확인 3개');
   await tap('#app [data-act="nmType"][data-v="steady"]');
   {const t=await p.textContent('#app .modal');ok(/상·하체 2분할 · 추천/.test(t)&&/바벨 스쿼트/.test(t)&&!/수첩/.test(t),'꾸준히 운동 → 상·하체 2분할 추천 (ACSM 2009 중급), 수첩 근거 없음')}
   await tap('#app [data-act="nmType"][data-v="back"]');
   {const t=await p.textContent('#app .modal');ok(/전신 2분할 · 추천/.test(t)&&/공인 기준이 없습니다/.test(t),'쉬다가 다시 → 전신 2분할 추천 + 숫자는 안 바꾸고 다시 확인 (D175 문서)')}
   await tap('#app [data-act="nmType"][data-v="new"]');
   {const t=await p.textContent('#app .modal');ok(/전신 2분할 · 추천/.test(t)&&/전신 A/.test(t)&&/전신 B/.test(t)&&/레그프레스/.test(t)&&/ACSM 2026/.test(t)&&!/수첩/.test(t)&&!/nm-/.test(t),'처음 운동 → 전신 2분할 추천과 루틴 미리 보기 (ACSM 2009 초보 전신, ACSM 2026 묶음)')}
   {const w=await p.evaluate(()=>{const d=document.querySelector('#app .modal details.why');if(!d)return null;const was=d.open;d.querySelector('summary').click();return {was,now:d.open,n:d.querySelectorAll('.why-b>div').length,t:d.textContent}});
    ok(w&&!w.was&&w.now&&w.n>=4&&!/해요|어요|에요|예요/.test(w.t)&&/합니다/.test(w.t),'회원 넣기 근거: 처음엔 접힌 토글(▾), 누르면 문장마다 한 줄씩, ~합니다 '+JSON.stringify(w))}
   await p.evaluate(()=>document.querySelector('#app [data-act="addMember"]').click());await p.waitForTimeout(250);
   const r=await p.evaluate(()=>{const m=__pt.S.members.find(m=>m.code==='유형A');return {type:m.start&&m.start.type,exp:m.start&&m.start.exp,split:m.split&&m.split.name,t:m.templates.map(t=>t.name+':'+t.items.map(i=>i.exId+'/'+i.role).join(',')),mid:m.id}});
   ok(r.type==='new'&&r.exp==='new'&&r.split==='전신 2분할'&&r.t.length===2&&/^전신 A:legpress\/메인,chestpress\/보조,seatrow\/보조,legcurl\/보조,crunchb\/마무리 털기$/.test(r.t[0]),'넣으면 유형·운동 경험(D175)·분할법·기본 루틴 2개: '+JSON.stringify(r));
   const sid=await p.evaluate(mid=>{const m=__pt.S.members.find(m=>m.id===mid);const d=__pt.S.today;return __pt.ACT.modal({type:'schedule',mid}),mid},r.mid);
   await p.evaluate(()=>document.querySelector('[data-act="saveSchedule"]').click());await p.waitForTimeout(200);
   const pl=await p.evaluate(mid=>{const s=__pt.S.sessions.filter(s=>s.memberId===mid&&s.status==='planned').slice(-1)[0];return {sid:s.id,tn:s.templateId,ex:s.exercises.map(x=>({id:x.exId,role:x.role,sets:x.sets.map(t=>t.kind+':'+t.pw+'x'+t.pr),prir:x.prir,b:(x.basis&&x.basis.lines||[]).join('|')}))}},r.mid);
   const lp=pl.ex.find(x=>x.id==='legpress'),ln=pl.ex.find(x=>x.id==='crunchb');
   ok(lp&&lp.sets.join()==='test:nullx5,working:nullx10,working:nullx10'&&lp.prir===3&&/회원 유형 처음 운동/.test(lp.b)&&/무게는 계산하지 않습니다/.test(lp.b),'처음 운동 메인: 무게 비움 + 시험 세트 + 10회 × 2세트, 여유 3 '+JSON.stringify(lp&&lp.sets));
   ok(ln&&ln.role==='마무리 털기'&&!/회원 유형/.test(ln.b),'마무리 털기는 유형으로 안 바뀜');
   await p.evaluate(sid=>__pt.ACT.openSession({sid}),pl.sid);await p.waitForTimeout(200);
   {const h=await p.evaluate(([sid,uid])=>{__pt.ACT.basis({sid,uid});const m=document.querySelector('#app .modal');const t=m.innerHTML;__pt.ACT.closeModal();return t},[pl.sid,await p.evaluate(sid=>__pt.S.sessions.find(q=>q.id===sid).exercises.find(e=>e.exId==='legpress').uid,pl.sid)]);
    ok(/않습니다/.test(h)&&!/않아요|앞서요|봐요|채워져요/.test(h)&&/<br>/.test(h),'근거 창: 문장마다 줄바꿈, ~합니다')}
   {const t=await appText(p);ok(/무릎 주의/.test(t)&&/처음 운동/.test(t),'수업 준비: 무릎 주의사항 → 하체 종목에 무릎 주의 표시, 시작 상태에 유형');await noDnum(p,'수업 준비 (유형)')}
   // 유형 바꾸기 → 기록 없는 종목 다시 채움
   await p.evaluate(mid=>__pt.ACT.mStartType({mid,v:'steady'}),r.mid);
   ok(await p.evaluate(sid=>{const x=__pt.S.sessions.find(s=>s.id===sid).exercises.find(x=>x.exId==='legpress');return x.sets.filter(t=>t.kind==='working').length===3&&x.sets.find(t=>t.kind==='working').pr===8},pl.sid),'회원 정보에서 꾸준히 운동으로 바꾸면 기록 없는 종목이 역할 기본값(3세트 × 8)으로');
   await p.evaluate(mid=>__pt.ACT.mStartType({mid,v:'new'}),r.mid);
   // 수업: 이너타이 뺌(기타), 레그 익스텐션 넣음 → 마무리 카드 → 끝내면 루틴 틀에 맞춰짐
   await p.evaluate(sid=>{__pt.ACT.startSession({sid});const s=__pt.S.sessions.find(q=>q.id===sid);const x=s.exercises.find(e=>e.exId==='seatrow');x.status='removed';x.reason='기타';
     for(const e of s.exercises)if(e.status!=='removed'){e.sets.forEach(t=>{t.aw=t.kind==='test'?20:15;t.ar=t.pr;t.done=true;t.src='entered'});e.status='done'}
     __pt.UI.modal={type:'addEx',sid,to:'legext'};__pt.ACT.doAddEx();const y=s.exercises.find(e=>e.exId==='legext');y.sets.forEach(t=>{t.aw=20;t.ar=15;t.done=true});y.status='done';__pt.UI.modal=null;__pt.ACT.go({to:'summary',sid})},pl.sid);await p.waitForTimeout(200);
   {const t=await appText(p);ok(/루틴 틀 맞추기/.test(t)&&/레그 익스텐션 넣음/.test(t)&&/시티드 로우 뺌/.test(t)&&!!(await p.$('#app [data-act="tplAnswer"][data-v="no"]')),'마무리: 끝내면 루틴 틀을 맞춘다는 칸 + 바뀐 것 + 그대로 두기')}
   await p.evaluate(sid=>__pt.ACT.finish({sid}),pl.sid);await p.waitForTimeout(200);
   ok(await p.evaluate(mid=>__pt.S.members.find(m=>m.id===mid).templates[0].items.map(i=>i.exId).join()==='legpress,chestpress,legcurl,crunchb,legext',r.mid),'끝내면 전신 A 루틴 틀이 오늘 종목대로 (시티드 로우 빠지고 레그 익스텐션 들어감)');
   // 그대로 두기
   const s2=await p.evaluate(mid=>{const m=__pt.S.members.find(m=>m.id===mid);const s=__pt.S.sessions.filter(s=>s.memberId===mid&&s.status==='planned')[0]||null;return s&&s.id},r.mid);
   if(s2){await p.evaluate(sid=>{__pt.ACT.startSession({sid});const s=__pt.S.sessions.find(q=>q.id===sid);const x=s.exercises[0];x.status='removed';x.reason='기타';for(const e of s.exercises.slice(1)){e.sets.forEach(t=>{t.aw=10;t.ar=10;t.done=true});e.status='done'}__pt.ACT.tplAnswer({sid,v:'no'});__pt.ACT.finish({sid})},s2);
     ok(await p.evaluate(([mid,sid])=>{const s=__pt.S.sessions.find(q=>q.id===sid);const t=__pt.S.members.find(m=>m.id===mid).templates.find(t=>t.id===s.templateId);return s.tplAnswer==='no'&&t.items.length===5},[r.mid,s2]),'그대로 두기를 누르면 루틴 틀은 안 바뀜')}
   // 루틴 없는 회원: 다음 PT 잡기에서 기본 루틴 고르기, 루틴 없이 한 수업 → 루틴 만들기
   await p.evaluate(()=>{__pt.ACT.newMember()});await p.fill('[data-d="nm-name"]','유형B');await p.evaluate(()=>document.querySelector('#app [data-act="addMember"]').click());await p.waitForTimeout(200);
   const mb=await p.evaluate(()=>__pt.S.members.find(m=>m.code==='유형B').id);ok(await p.evaluate(mb=>__pt.S.members.find(m=>m.id===mb).templates.length===0,mb),'유형 없이 넣으면 루틴 틀 없음 (D134 그대로)');
   await p.evaluate(mid=>__pt.ACT.modal({type:'schedule',mid}),mb);await p.waitForTimeout(100);
   ok(await p.$$eval('#app [data-act="draftSet"][data-key="sc-base"]',a=>a.map(e=>e.textContent).join())==='루틴 없이,전신 A,전신 B,하체,상체,밀기,당기기','루틴 없는 회원의 다음 PT 잡기: 기본 루틴 고르기');
   await tap('#app [data-act="draftSet"][data-key="sc-base"][data-v="push"]');await p.evaluate(()=>document.querySelector('[data-act="saveSchedule"]').click());await p.waitForTimeout(200);
   ok(await p.evaluate(mid=>{const m=__pt.S.members.find(m=>m.id===mid);const s=__pt.S.sessions.find(s=>s.memberId===mid&&s.status==='planned');return m.templates.length===1&&m.templates[0].name==='밀기'&&s.templateId===m.templates[0].id&&s.exercises.length===5},mb),'밀기를 고르고 잡으면 회원 루틴 틀에 밀기가 들어가고 수업 준비가 채워짐');
   await p.evaluate(()=>{__pt.ACT.newMember()});await p.fill('[data-d="nm-name"]','유형C');await p.evaluate(()=>document.querySelector('#app [data-act="addMember"]').click());await p.waitForTimeout(200);
   const mc=await p.evaluate(()=>__pt.S.members.find(m=>m.code==='유형C').id);await p.evaluate(mid=>__pt.ACT.modal({type:'schedule',mid}),mc);await p.evaluate(()=>document.querySelector('[data-act="saveSchedule"]').click());await p.waitForTimeout(200);
   const sc=await p.evaluate(mid=>__pt.S.sessions.find(s=>s.memberId===mid&&s.status==='planned').id,mc);
   await p.evaluate(sid=>{__pt.ACT.modal({type:'addEx',sid});},sc);await p.waitForTimeout(100);
   ok(await p.$eval('#app [data-k="addRole"]',e=>e.value)==='메인','루틴 없는 수업에 첫 종목을 넣으면 역할이 메인으로 골라져 있음');
   await p.evaluate(sid=>{for(const to of ['scurl','hacksq']){__pt.UI.modal={type:'addEx',sid,to};__pt.ACT.doAddEx()}__pt.UI.modal=null;__pt.ACT.startSession({sid});const s=__pt.S.sessions.find(q=>q.id===sid);for(const e of s.exercises){e.sets.forEach(t=>{t.aw=30;t.ar=10;t.done=true});e.status='done'}__pt.ACT.go({to:'summary',sid})},sc);await p.waitForTimeout(150);
   ok(/루틴 틀 만들기/.test(await appText(p))&&/하체/.test(await p.textContent('#app .card.ask')),'루틴 없던 수업 마무리: 오늘 종목으로 하체 루틴 만들기');
   await p.evaluate(sid=>__pt.ACT.finish({sid}),sc);await p.waitForTimeout(150);
   ok(await p.evaluate(mid=>{const m=__pt.S.members.find(m=>m.id===mid);return m.templates.length===1&&m.templates[0].name==='하체'&&m.templates[0].items.length===2},mc),'끝내면 하체 루틴 틀이 생김');
   ok(!errs.length,'오류 없음 '+errs.join(' | '));await ctx.close()}

  console.log('== 클라우드 계정 (가짜 Supabase)');
  {const errs=[];const DB={users:{},rows:{}};
   const fake=`(()=>{const DB=window.__DB;let cur=JSON.parse(localStorage.getItem('fake-sess')||'null');
     const auth={async getSession(){return {data:{session:cur?{user:cur}:null}}},onAuthStateChange(){},
       async signUp({email,password}){if(DB.users[email])return {data:{},error:{message:'User already registered'}};const u={id:'uuid-'+Object.keys(DB.users).length,email};DB.users[email]={u,password};cur=u;localStorage.setItem('fake-sess',JSON.stringify(u));return {data:{user:u,session:{user:u}},error:null}},
       async signInWithPassword({email,password}){const r=DB.users[email];if(!r||r.password!==password)return {data:{},error:{message:'Invalid login credentials'}};cur=r.u;localStorage.setItem('fake-sess',JSON.stringify(cur));return {data:{user:cur},error:null}},
       async signOut(){cur=null;localStorage.removeItem('fake-sess');return {}}};
     const from=t=>({upsert:async row=>{if(!cur||row.user_id!==cur.id)return {error:{message:'RLS'}};DB.rows[row.user_id]=JSON.parse(JSON.stringify(row));window.__pushes=(window.__pushes||0)+1;return {error:null}},
       select(){const q={eq(k,v){q.v=v;return q},async maybeSingle(){if(!cur||q.v!==cur.id)return {data:null,error:null};return {data:DB.rows[q.v]||null,error:null}}};return q}});
     const functions={async invoke(name,{body}){window.__asks=(window.__asks||[]).concat([{name,body:JSON.parse(JSON.stringify(body))}]);if(window.__askFail)return {data:null,error:{message:'down'}};const t=body.members[0];
       return {data:{ok:true,cond:{members:t?[t]:[],from:'2026-08-01',to:'2026-08-31',exact:['hacksq','nope'],similar:['legpress','hacksq'],words:['회원3','발판'],note:(t||'')+'의 8월 핵스쿼트'}},error:null}}};
     window.supabase={createClient:()=>({auth,from,functions})};})();`;
   const mk=async()=>{const ctx=await b.newContext({viewport:{width:1080,height:810}});await ctx.route(/config\.js$/,r=>r.fulfill({contentType:'text/javascript',body:"window.JIMNOTE_CONFIG={supabaseUrl:'https://x.supabase.co',supabaseAnonKey:'anon'};"}));
     await ctx.exposeBinding('__dbGet',()=>DB);return ctx};
   const open=async ctx=>{const p=await page(ctx,errs);await p.addInitScript(()=>{});await p.goto(U);await p.evaluate(()=>{});return p};
   // 기기 1
   const c1=await mk();const p1=await page(c1,errs);await p1.addInitScript(`window.__DB=${JSON.stringify(DB)};`);
   await p1.route(/supabase-js/,r=>r.fulfill({contentType:'text/javascript',body:fake}));
   await p1.goto(U);await p1.waitForTimeout(500);
   await signup(p1,'윤 트레이너','a@test.kr','password-a');await onboard(p1,'notebook');await p1.waitForTimeout(2000);
   const db1=await p1.evaluate(()=>window.__DB);ok(Object.keys(db1.rows).length===1&&db1.rows['uuid-0'].data.members.length===6,'클라우드에 내 기록 저장');
   await p1.evaluate(()=>__pt.ACT.go({to:'settings'}));await p1.waitForTimeout(200);await p1.screenshot({path:out+'/w7-cloud-settings.png'});
   // 검색 AI (D129): 이름은 '회원1' 같은 표시로 바꿔 보내고, 돌려받은 조건은 다시 이름으로. 기록은 안 보냄
   {await p1.evaluate(()=>__pt.ACT.tab({v:'members'}));await p1.waitForTimeout(100);await p1.click('#app [data-act="newMember"]');await p1.waitForTimeout(150);await p1.fill('[data-d="nm-name"]','김서연');await p1.click('#nm-go');await p1.waitForTimeout(200);
    await p1.evaluate(()=>{for(const k of ['search','member'])__pt.S.profile.coach[k]=true;__pt.UI.first=null;__pt.ACT.go({to:'search'})});await p1.waitForTimeout(150);
    const inp='#app input[data-on="search"]';await p1.fill(inp,'이00_3 8월 핵스쿼트 발판');await p1.press(inp,'Enter');await p1.waitForTimeout(400);
    const a=await p1.evaluate(()=>({asks:window.__asks||[],codes:__pt.S.members.map(m=>m.code),c:__pt.UI.sr.cond,mid:__pt.S.members.find(m=>m.code==='이00_3').id}));
    const sent=JSON.stringify(a.asks.map(x=>x.body));
    ok(a.asks.length===1&&a.asks[0].name==='jimnote-ask'&&/회원\d/.test(a.asks[0].body.q)&&!a.codes.some(k=>sent.includes(k))&&!/서연/.test(sent)&&!('sessions' in a.asks[0].body),'AI에 보낸 것: 회원 이름 대신 표시, 기록 없음 → '+(a.asks[0]&&a.asks[0].body.q));
    ok(a.c.how==='ai'&&a.c.mids.join()===a.mid&&a.c.exact.join()==='hacksq'&&a.c.similar.join()==='legpress'&&a.c.words.join()==='발판','돌려받은 조건: 표시 → 회원, 모르는 종목 버림, 표시 낱말 버림 '+JSON.stringify({exact:a.c.exact,similar:a.c.similar,words:a.c.words}));
    {const t=await appText(p1);ok(/AI가 문장을 찾기 조건으로 바꿨어요: 이00_3의 8월 핵스쿼트/.test(t)&&/회원 이름과 기록은 AI에 보내지 않았어요/.test(t)&&!/회원\d/.test(t),'화면에는 표시 대신 회원 이름으로');await p1.screenshot({path:out+'/w12b-search-ai.png'})}
    await p1.fill(inp,'서연 지난달 벤치프레스');await p1.press(inp,'Enter');await p1.waitForTimeout(400);
    {const b=await p1.evaluate(()=>window.__asks[window.__asks.length-1].body);ok(!/서연/.test(JSON.stringify(b))&&/회원\d/.test(b.q)&&b.members.length===1,'성을 뺀 이름(서연)도 표시로 바꿔 보냄: '+b.q)}
    // 2026-12-02: 예전 서버 함수(days·parts·last 없음)여도 두 날짜·지난번은 기기 안 규칙으로 채움
    await p1.fill(inp,'이00_3 9/15랑 9/22 비교해 줘');await p1.press(inp,'Enter');await p1.waitForTimeout(400);
    {const c=await p1.evaluate(()=>__pt.UI.sr.cond);ok(c.how==='ai'&&c.days.length===2&&!c.from&&!c.words.some(w=>/비교|9\//.test(w)),'AI(예전 서버)여도 두 날짜 → 나란히 보기 '+JSON.stringify({days:c.days,from:c.from,words:c.words}))}
    await p1.evaluate(()=>{window.__askFail=true});await p1.fill(inp,'이00_3 8월 핵스쿼트');await p1.press(inp,'Enter');await p1.waitForTimeout(400);
    ok(/AI에 닿지 않아 기기 안에서 문장을 읽었어요/.test(await appText(p1))&&await p1.evaluate(()=>__pt.UI.sr.cond.how==='rule'&&__pt.UI.sr.cond.exact.includes('hacksq')),'AI가 안 되면 기기 안 규칙으로 그대로 찾음');
    await p1.fill(inp,'발판');await p1.press(inp,'Enter');await p1.waitForTimeout(300);ok(await p1.evaluate(()=>window.__asks.length===4),'낱말 하나는 AI 없이 바로');
    await p1.evaluate(()=>{window.__askFail=false;const m=__pt.S.members.find(m=>m.code==='김서연');__pt.S.members=__pt.S.members.filter(x=>x!==m);__pt.save()})}
   // 기기 2 (같은 DB, 다른 브라우저)
   const c2=await mk();const p2=await page(c2,errs);await p2.addInitScript(`window.__DB=${JSON.stringify(db1)};`);await p2.route(/supabase-js/,r=>r.fulfill({contentType:'text/javascript',body:fake}));
   await p2.goto(U);await p2.waitForTimeout(500);await login(p2,'a@test.kr','password-a');await p2.waitForTimeout(300);
   let s=await st(p2);ok(s.members===6&&s.route==='today'&&s.name==='윤 트레이너','다른 기기에서 로그인하면 내 기록: '+JSON.stringify(s));
   await logout(p2);await signup(p2,'김 트레이너','b@test.kr','password-b');s=await st(p2);ok(s.route==='onboard'&&s.members===0,'다른 트레이너는 빈 상태로 시작');
   await onboard(p2,'empty');await p2.waitForTimeout(2000);const db2=await p2.evaluate(()=>window.__DB);
   ok(db2.rows['uuid-1']&&db2.rows['uuid-1'].data.members.length===0&&db2.rows['uuid-0'].data.members.length===6,'계정마다 따로 저장');
   // 계정 저장을 켜기 전 이 기기 계정의 기록 → 같은 이메일로 만든 클라우드 계정으로 옮김 (D135)
   {const c3=await mk();const p3=await page(c3,errs);await p3.addInitScript(`window.__DB=${JSON.stringify(db2)};`);await p3.route(/supabase-js/,r=>r.fulfill({contentType:'text/javascript',body:fake}));
    await p3.goto(U);await p3.waitForTimeout(500);
    await p3.evaluate(()=>{const t=__pt.notebookState();t.profile=Object.assign({},t.profile,{name:'박 트레이너',onboarded:true});
      localStorage.setItem('jimnote-accounts',JSON.stringify({'c@test.kr':{id:'u_dev1',email:'c@test.kr',salt:'s',hash:'h'}}));localStorage.setItem('jimnote-data:u_dev1',JSON.stringify(t))});
    await p3.reload();await p3.waitForTimeout(500);await p3.click('[data-act="goAuth"][data-v="login"]');await p3.waitForTimeout(150);
    ok(/같은 이메일로 만들어 주세요/.test(await appText(p3)),'이 기기 계정이 있으면 같은 이메일로 계정을 만들라는 안내');await p3.screenshot({path:out+'/w8-cloud-carry-hint.png'});
    await signup(p3,'박 트레이너','c@test.kr','password-c');await p3.waitForTimeout(300);s=await st(p3);
    ok(s.route==='onboard'&&s.members===6&&/이 기기 계정에 있던 회원 6명/.test(await appText(p3)),'같은 이메일로 만들면 이 기기 계정의 기록이 옮겨 옴: '+JSON.stringify(s));await p3.screenshot({path:out+'/w8b-cloud-carried.png'});
    await onboard(p3,'keep');await p3.waitForTimeout(2000);const db3=await p3.evaluate(()=>window.__DB);
    ok(db3.rows['uuid-2']&&db3.rows['uuid-2'].data.members.length===6&&await p3.evaluate(()=>localStorage.getItem('jimnote-moved:u_dev1')==='uuid-2'&&!!localStorage.getItem('jimnote-data:u_dev1')),'옮긴 기록이 클라우드에 저장, 기기 사본은 남고 두 번 옮기지 않음');
    await logout(p3);await p3.click('[data-act="goAuth"][data-v="login"]').catch(()=>{});await p3.waitForTimeout(150);ok(!/같은 이메일로 만들어 주세요/.test(await appText(p3)),'옮긴 뒤에는 안내가 안 나옴');await c3.close()}
   ok(errs.length===0,'오류 없음 '+errs.join(' | '));await c1.close();await c2.close()}
  // 종목 사전 점검 (피드백 36·43, D176): 고친 이름·부위, 함께 부위, 영어 이름. 트레이너가 바꾼 값은 그대로
  {const c9=await b.newContext({viewport:{width:1080,height:810}});const p9=await page(c9,[]);await p9.goto(U);await p9.waitForTimeout(400);
   const r=await p9.evaluate(()=>{const n=__pt.notebookState().exercises;const old={atlinc:{name:'아틀 인클라인',part:'가슴'},rearfly:{name:'내가 바꾼 이름',part:'어깨'},traise:{name:'T레이즈',part:'어깨'}};__pt.fillDict(old);
     return {n:[n.atlinc.name,n.strive.name,n.strive.part,n.traise.part,n.traise.part2,n.deadlift.part2,n.deadlift.en,n.onearmcable.en===undefined,n.megat.name,n.bulls.en],old:[old.atlinc.name,old.rearfly.name,old.traise.part,old.traise.part2]}});
   ok(JSON.stringify(r.n)===JSON.stringify(['아틀란티스 인클라인 머신','스트라이브 숄더프레스','어깨','등','어깨','등','Deadlift',true,'메가메스 티바로우','Bulgarian split squat']),'종목 사전: 고친 이름·부위, 함께 부위, 영어 이름(불확실한 건 비움) '+JSON.stringify(r.n));
   ok(JSON.stringify(r.old)===JSON.stringify(['아틀란티스 인클라인 머신','내가 바꾼 이름','등','어깨']),'예전 계정 사전: 손대지 않은 값만 고치고 트레이너가 바꾼 이름은 그대로 '+JSON.stringify(r.old));
   await c9.close()}
  await b.close();srv.close();console.log(fails?`FAILED ${fails}`:'ALL OK');process.exit(fails?1:0);
})().catch(e=>{console.error('FAIL',e);process.exit(1)});
