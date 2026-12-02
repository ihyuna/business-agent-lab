// 디자인 점검용: 웹앱의 모든 화면을 찍는다 (D151). node test/tour.js <폴더> [chart|emr] [light|dark]
// 기록은 수첩 기록(코드 이름) 그대로. 이00_2 다음 PT를 오늘 19:00으로 잡는 것은 찍기 전용
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const web=path.resolve(__dirname,'../web');const out=path.resolve(process.argv[2]||'tour');const look=process.argv[3]||'chart';const theme=process.argv[4]||'light';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1080,height:810},deviceScaleFactor:1});const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
  await p.addInitScript(()=>{Object.defineProperty(window,'JIMNOTE_CONFIG',{value:{supabaseUrl:'',supabaseAnonKey:''},writable:false});window.TT_TYPE_MS=0});
  await p.goto('file://'+path.join(web,'index.html'));await p.waitForTimeout(500);
  const shot=async n=>{await p.waitForTimeout(450);await p.evaluate(()=>document.querySelectorAll('.toast,.snack,.tt-wrap,.cm-wrap').forEach(e=>e.remove()));await p.screenshot({path:path.join(out,n+'.png')});};
  const A=(name,d)=>p.evaluate(([n,d])=>__pt.ACT[n](d||{}),[name,d]);
  await p.setViewportSize({width:1440,height:900});await p.waitForTimeout(300);await shot('00-landing');
  await p.setViewportSize({width:1080,height:810});
  await p.click('.lw-hero [data-act="goAuth"][data-v="signup"]');await shot('01-auth');
  await p.fill('[data-d="au-name"]','트레이너');await p.fill('[data-d="au-email"]','tour@x.kr');await p.fill('[data-d="au-pw"]','password1');await p.fill('[data-d="au-pw2"]','password1');await p.click('[data-act="doAuth"]');await p.waitForTimeout(400);
  await shot('02-onboard');
  await p.click('[data-act="obFinish"]');await p.waitForTimeout(200);
  await p.evaluate(()=>{const pr=__pt.S.profile;__pt.S=__pt.notebookState();__pt.S.profile=pr;pr.hello=true;pr.tut='done';for(const k in __pt.COACH)pr.coach[k]=true;__pt.save()});
  await A('setLook',{v:look});await A('setTheme',{v:theme});await A('home');
  const m2=await p.evaluate(()=>__pt.S.members.find(m=>m.code==='이00_2').id);
  await A('modal',{type:'schedule',mid:m2});await shot('10-modal-schedule');
  await p.fill('.modal input[type=date]',await p.evaluate(()=>__pt.S.today));await p.fill('.modal input[type=time]','19:00');
  await p.evaluate(()=>document.querySelector('[data-act="saveSchedule"]').click());await p.waitForTimeout(200);
  await p.evaluate(()=>{__pt.UI.toast=null;__pt.ACT.home()});await shot('11-today');
  await A('tab',{v:'members'});await shot('12-members');
  await A('newMember');await shot('13-modal-newmember');await A('closeModal');
  await A('go',{to:'member',mid:m2});await shot('14-member');
  await p.evaluate(()=>document.querySelector('#app .scroll')&&(document.querySelector('#app .scroll').scrollTop=900));await shot('15-member-scroll');
  await A('go',{to:'history',mid:m2});await shot('16-history');
  await A('go',{to:'templates',mid:m2});await shot('17-templates');
  await A('go',{to:'memberEdit',mid:m2});await shot('18-memberedit');
  const sid=await p.evaluate(()=>__pt.S.sessions.find(s=>s.status==='planned').id);
  await A('openSession',{sid});await shot('20-prep');
  await A('modal',{type:'addEx',sid});await shot('21-modal-addex');await A('closeModal');
  await A('go',{to:'live',sid});await shot('22-live-start');
  const st=await p.$('#app .actbar [data-act]:last-child, #app [data-act="startNow"], #app [data-act="begin"]');
  const started=await p.evaluate(()=>{const b=[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='시작');if(b){b.click();return true}return false});
  await p.waitForTimeout(400);await shot('23-live');
  await p.evaluate(()=>{const b=[...document.querySelectorAll('#app [data-act="same"]')][0];if(b)b.click()});await p.waitForTimeout(300);await shot('24-live-oneset');
  const done=await p.evaluate(mid=>{const ss=__pt.S.sessions.filter(s=>s.memberId===mid&&s.status==='completed');return ss[ss.length-1].id},m2);
  await A('go',{to:'summary',sid:done});await shot('30-summary');
  await p.evaluate(()=>document.querySelector('#app .scroll')&&(document.querySelector('#app .scroll').scrollTop=900));await shot('31-summary-scroll');
  await A('go',{to:'show',sid:done});await shot('32-show');
  await A('go',{to:'detail',sid:done});await shot('33-detail');
  await A('go',{to:'nextplan',sid:done});await shot('34-nextplan');
  await A('tab',{v:'search'});await shot('40-search');
  await A('tab',{v:'settings'});await shot('50-settings');
  for(const s of ['display','guide','class','roles','exercises','data','about']){await A('setSec',{v:s});await shot('51-settings-'+s)}
  await A('home');await A('help');await shot('60-help');await p.evaluate(()=>__pt.ACT.helpClose&&__pt.ACT.helpClose());
  const bell=await p.$('#app [data-act="bell"], #app [data-act="alarm"], #app [data-act="noti"]');if(bell){await bell.click();await shot('61-alarm')}
  console.log('started',started,'errors',errs.length?errs:'none');await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
