// 소개 페이지(D148)에 넣는 실제 앱 화면 그림을 찍는다 → web/img/landing/*.webp 대신 jpg
// 화면이 바뀌면 다시 돌린다: node test/landing-img.js
// 기록은 수첩 기록 그대로. 회원 이름만 이 그림에서 임시 이름으로 바꿔 찍는다(D150, 저장 안 함). 실제 이름이 아니다. 이00_2 다음 PT를 오늘 19:00으로 잡는 것은 찍기 전용(저장 안 함), coach-img.js와 같은 방식
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const web=path.resolve(__dirname,'../web'), dir=path.join(web,'img/landing');fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1080,height:810},deviceScaleFactor:2});const p=await ctx.newPage();
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.addInitScript(()=>Object.defineProperty(window,'JIMNOTE_CONFIG',{value:{supabaseUrl:'',supabaseAnonKey:''},writable:false}));
  await p.goto('file://'+path.join(web,'index.html'));await p.waitForTimeout(400);
  await p.click('[data-act="goAuth"][data-v="signup"]');await p.fill('[data-d="au-name"]','트레이너');await p.fill('[data-d="au-email"]','img@landing.kr');await p.fill('[data-d="au-pw"]','password1');await p.fill('[data-d="au-pw2"]','password1');await p.click('[data-act="doAuth"]');await p.waitForTimeout(400);
  await p.click('[data-act="obFinish"]');await p.waitForTimeout(200);
  await p.evaluate(()=>{const pr=__pt.S.profile;__pt.S=__pt.notebookState();__pt.S.profile=pr;pr.hello=true;pr.tut='done';for(const k in __pt.COACH)pr.coach[k]=true;__pt.save();__pt.ACT.home()});
  const m2=await p.evaluate(()=>__pt.S.members.find(m=>m.code==='이00_2').id);
  await p.evaluate(mid=>__pt.ACT.modal({type:'schedule',mid}),m2);await p.fill('.modal input[type=date]',await p.evaluate(()=>__pt.S.today));await p.fill('.modal input[type=time]','19:00');
  await p.evaluate(()=>document.querySelector('[data-act="saveSchedule"]').click());await p.waitForTimeout(200);
  await p.evaluate(()=>{__pt.UI.toast=null;__pt.ACT.home()});await p.waitForTimeout(300);
  const shot=async n=>{await p.waitForTimeout(350);await p.evaluate(()=>{document.querySelectorAll('.toast,.snack,.tt-wrap,.cm-wrap').forEach(e=>e.remove());
    const N=[['이00_1','이서준'],['이00_2','이하은'],['이00_3','이도윤'],['김00','김예린'],['정00','정우진'],['최00','최유나']];
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){let v=t.nodeValue;for(const [a,b] of N)v=v.split(a).join(b);if(v!==t.nodeValue)t.nodeValue=v}});await p.screenshot({path:path.join(dir,n+'.jpg'),type:'jpeg',quality:82});};
  await shot('today');
  await p.evaluate(mid=>__pt.ACT.go({to:'member',mid}),m2);await shot('member');
  const sid=await p.evaluate(()=>__pt.S.sessions.find(s=>s.status==='planned').id);
  await p.evaluate(sid=>__pt.ACT.openSession({sid}),sid);await shot('prep');
  await p.evaluate(sid=>__pt.ACT.go({to:'live',sid}),sid);await p.waitForTimeout(200);await shot('live');
  const done=await p.evaluate(mid=>{const ss=__pt.S.sessions.filter(s=>s.memberId===mid&&s.status==='completed');return ss.length?ss[ss.length-1].id:null},m2);
  if(done){await p.evaluate(sid=>__pt.ACT.go({to:'summary',sid}),done);await shot('summary');}
  // AI 기록 검색 (2026-12-02): 두 날짜 나란히 보기. 검색 칸 글자도 임시 이름으로
  await p.evaluate(()=>{__pt.UI.search='';__pt.UI.sr=null;__pt.ACT.go({to:'search'})});await p.waitForTimeout(250);
  await p.fill('#app input[data-on="search"]','이00_3 9/15랑 9/22 비교');await p.press('#app input[data-on="search"]','Enter');await p.waitForTimeout(300);
  await p.evaluate(()=>{const i=document.querySelector('#app input[data-on="search"]');i.value=i.value.split('이00_3').join('이도윤');i.blur()});await shot('search');
  await b.close();console.log(fs.readdirSync(dir).join(' '));
})().catch(e=>{console.error(e);process.exit(1)});
