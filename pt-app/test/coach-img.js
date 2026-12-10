// 따라 하기 튜토리얼의 '이렇게 돼요' 결과 그림을 찍는다 → web/img/coach/*.jpg
// 화면 글이나 모양이 바뀌면 다시 돌린다: node test/coach-img.js
// 그림은 수첩 기록(이00_2, 코드 이름)으로 찍고 기록은 고치지 않는다. 오늘 화면 그림을 위해 이00_2의 다음 PT를 오늘 19:00으로 잡는다(찍기 전용, 저장 안 함).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const web=path.resolve(__dirname,'../web'), dir=path.join(web,'img/coach');fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1080,height:810},deviceScaleFactor:2});const p=await ctx.newPage();
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.addInitScript(()=>Object.defineProperty(window,'JIMNOTE_CONFIG',{value:{supabaseUrl:'',supabaseAnonKey:''},writable:false})); // 찍기는 이 기기 계정으로: config.js 의 진짜 설정(D135)을 덮어 둔다
  await p.goto('file://'+path.join(web,'index.html'));await p.waitForTimeout(400);
  await p.click('[data-act="goAuth"][data-v="signup"]');await p.fill('[data-d="au-name"]','트레이너');await p.fill('[data-d="au-email"]','img@coach.kr');await p.fill('[data-d="au-pw"]','password1');await p.fill('[data-d="au-pw2"]','password1');await p.click('[data-act="doAuth"]');await p.waitForTimeout(400);
  await p.click('[data-act="obFinish"]');await p.waitForTimeout(200);
  await p.evaluate(()=>{const pr=__pt.S.profile;__pt.S=__pt.notebookState();__pt.S.profile=pr;pr.hello=true;pr.tut='done';for(const k in __pt.COACH)pr.coach[k]=true;__pt.save();__pt.ACT.home()});
  const m2=await p.evaluate(()=>__pt.S.members.find(m=>m.code==='이00_2').id);
  await p.evaluate(mid=>__pt.ACT.modal({type:'schedule',mid}),m2);await p.fill('.modal input[type=date]',await p.evaluate(()=>__pt.S.today));await p.fill('.modal input[type=time]','19:00');
  await p.evaluate(()=>document.querySelector('[data-act="saveSchedule"]').click());await p.waitForTimeout(200);
  await p.evaluate(()=>{__pt.UI.toast=null;__pt.ACT.home()});await p.waitForTimeout(200);
  const rect=q=>p.evaluate(q=>{const e=document.querySelector(q);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}},q);
  const sizes={};
  const shot=async(name,q,o={})=>{const R=await rect(q);if(!R)throw new Error('없음 '+q);const c={x:Math.max(0,R.x-(o.l||0)),y:Math.max(0,R.y-(o.t||0))};c.width=Math.min(1080-c.x,o.w||R.w+(o.l||0)+(o.r||0));c.height=Math.min(810-c.y,o.h||R.h+(o.t||0)+(o.b||0));
    await p.screenshot({path:path.join(dir,name+'.jpg'),clip:c,type:'jpeg',quality:84});sizes[name]=[Math.round(c.width*2),Math.round(c.height*2)]};
  await p.evaluate(()=>{const e=document.querySelector('.pl-mid .blk');if(e)e.scrollIntoView({block:'center',behavior:'instant'});window.scrollTo(0,0)});await p.waitForTimeout(100);
  await shot('today','.pl-mid .blk',{l:56,r:30,t:34,b:34});
  const sid=await p.evaluate(()=>__pt.S.sessions.find(s=>s.status==='planned').id);
  await p.evaluate(sid=>__pt.ACT.openSession({sid}),sid);await p.waitForTimeout(900); // 화면 넘김 움직임이 끝난 뒤 찍는다(250ms면 옆으로 밀린 채 찍힘)
  await shot('goal','.pt-top',{l:3,r:3,t:3,b:3});
  await shot('prep','.prep-head',{l:2,t:2,b:170,w:740});
  await p.evaluate(mid=>{__pt.UI.cur['tpl-'+mid]='t2d';__pt.ACT.go({to:'templates',mid})},m2);await p.waitForTimeout(250);
  await shot('tpl','#app .scroll .card',{l:2,t:2,b:2,w:600,h:330});
  // 검색 도움말 그림 (2026-12-02): 찾기 전 빈 화면 + 찾은 뒤(이00_3 두 날짜 나란히). 기기 안 규칙으로 읽은 결과 그대로
  await p.evaluate(()=>{__pt.UI.search='';__pt.UI.sr=null;__pt.ACT.go({to:'search'})});await p.waitForTimeout(250);
  await shot('search0','.sx-head',{l:20,r:20,t:14,b:14});
  await p.fill('#app input[data-on="search"]','이00_3 9/15랑 9/22 비교');await p.press('#app input[data-on="search"]','Enter');await p.waitForTimeout(300);
  await shot('search','.sq-row',{l:4,t:8,w:1000,h:400});
  // PT 일지 도움말 그림 (2026-12-09, 사용자 피드백 29번): 지난 수업 한 줄(누르기 전) → 펼친 그날 종목(누른 뒤) → 자세히의 세트 표. 이00_3 9/16 수첩 기록 그대로
  // 'n일 전'이 9/16 다음 수업 무렵으로 보이게 찍을 때만 오늘을 9/25로 둔다(기록은 안 바꿈). 그림이 도움말 말풍선에서 작아지지 않게 창 너비 760으로 찍는다
  const m3=await p.evaluate(()=>__pt.S.members.find(m=>m.code==='이00_3').id);
  await p.setViewportSize({width:760,height:810});
  await p.evaluate(mid=>{__pt.S.today='2026-09-25';__pt.UI.cur['hx-'+mid]=null;__pt.ACT.go({to:'member',mid})},m3);await p.waitForTimeout(300);
  const logSid=await p.evaluate(()=>{const r=[...document.querySelectorAll('#app tr[data-act="histOpen"]')].find(r=>/2026-09-16/.test(r.textContent));r.scrollIntoView({block:'center'});return r.dataset.sid});await p.waitForTimeout(150);
  const clip=async(name,R,W)=>{const c={x:Math.max(0,R.x),y:Math.max(0,R.y),width:Math.min(W-Math.max(0,R.x),R.w),height:Math.min(810-Math.max(0,R.y),R.h)};await p.screenshot({path:path.join(dir,name+'.jpg'),clip:c,type:'jpeg',quality:86});sizes[name]=[Math.round(c.width*2),Math.round(c.height*2)]};
  const rowR=()=>p.evaluate(sid=>{const a=document.querySelector(`#app tr[data-act="histOpen"][data-sid="${sid}"]`).getBoundingClientRect();return {x:a.left-2,y:a.top-2,w:a.width+4,h:a.height+4}},logSid);
  await clip('log0',await rowR(),760);
  await p.evaluate(sid=>document.querySelector(`#app tr[data-act="histOpen"][data-sid="${sid}"]`).click(),logSid);await p.waitForTimeout(300);
  await p.evaluate(sid=>document.querySelector(`#app tr[data-act="histOpen"][data-sid="${sid}"]`).scrollIntoView({block:'start'}),logSid);await p.waitForTimeout(150);
  {const R=await p.evaluate(sid=>{const a=document.querySelector(`#app tr[data-act="histOpen"][data-sid="${sid}"]`).getBoundingClientRect(),b=document.querySelector('#app tr.f-open').getBoundingClientRect();return {x:a.left-2,y:a.top-2,w:a.width+4,h:b.bottom-a.top+4}},logSid);await clip('log1',R,760)}
  // 자세히 → 수업 기록지의 세트 표(세트 한 줄씩: 세트 · 계획 · 실제). 메모 칸 앞까지
  await p.setViewportSize({width:1080,height:810});
  await p.evaluate(sid=>__pt.ACT.go({to:'detail',sid}),logSid);await p.waitForTimeout(300);
  await p.evaluate(()=>{const t=[...document.querySelectorAll('#app table')].find(t=>/계획/.test(t.rows[0].textContent)&&/실제/.test(t.rows[0].textContent));t.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});window.scrollBy(0,-6)});await p.waitForTimeout(400);
  {const R=await p.evaluate(()=>{const t=[...document.querySelectorAll('#app table')].find(t=>/계획/.test(t.rows[0].textContent)&&/실제/.test(t.rows[0].textContent));
    const r=t.getBoundingClientRect(),h=[...t.rows[0].cells],m=h.find(c=>/메모/.test(c.textContent));return {x:r.left-2,y:r.top-2,w:(m?m.getBoundingClientRect().left:r.right)-r.left+3,h:r.height+4}});await clip('log2',R,1080)}
  fs.writeFileSync(path.join(dir,'sizes.json'),JSON.stringify(sizes));console.log(JSON.stringify(sizes));
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
