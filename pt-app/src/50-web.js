/* ---------- 웹앱 (web/index.html 에만 들어간다) ----------
   시연판(demo.html)과 다른 점:
   - 첫 화면은 소개(랜딩) → 로그인/가입 → 처음 설정(온보딩) → 앱.
   - 계정마다 기록이 따로다. 내 계정으로 들어가면 내 기록만, 다른 트레이너는 자기 기록만 본다.
     · web/config.js 에 Supabase 주소와 공개 키가 있으면 클라우드 계정(어느 기기에서든 로그인).
       기록은 notebooks 표(계정당 한 줄, 행 단위 보안으로 본인만 읽고 씀)에 통째로 저장하고, 기기에도 사본을 둔다.
     · 없으면 이 기기 안에서만 계정을 나눈다(비밀번호는 해시로만 저장).
   - 오늘 날짜와 수업 중 시계가 실제 시각이다. 시나리오 안내·도구 줄·예시 취소는 없다.
   - 수첩 기록 숫자는 바꾸지 않는다. 지난 날짜의 시연용 예정 수업은 넣지 않는다. */
const G={open:false,scene:0,step:0,busy:false,lastAt:''};
const SCENES=[];
function guideClick(){}
const APP_VER='웹앱 1.1';
const realToday=()=>iso(new Date());
const CFG=(typeof window!=='undefined'&&window.JIMNOTE_CONFIG)||{};
const CLOUD=!!(CFG.supabaseUrl&&CFG.supabaseAnonKey);
const AUTH={mode:CLOUD?'cloud':'local',user:null,sb:null,offline:false,sync:'saved',syncAt:null,err:''};
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const dataKey=uid=>'jimnote-data:'+uid;

function emptyState(){return {v:3,today:realToday(),exercises:basicExercises(),members:[],sessions:[],settings:{restTimer:false,basis:'same',roles:clone(ROLE_DEFAULTS),exampleCx:false},profile:{}}}
function webLoad(){const s=emptyState();s._fresh=true;return s}
function notebookState(){
  const keep=S; const st=buildSeed(); st.today=realToday(); seedOthers(st.today);
  st.sessions=st.sessions.filter(s=>!(s.status==='planned'&&s.date<st.today));
  st.profile=keep&&keep.profile?keep.profile:{};
  return st;
}
function resetUI(route){clearTimeout(askT);Object.assign(UI,{ask:null,stack:[],route:{name:route||'today'},modal:null,draft:{},cur:{},open:{},search:'',timer:null,confirmReset:false,scrolls:{},edit:null,flags:{},first:null,help:false,cm:null})}
function storedKB(){return Math.round(JSON.stringify(S).length*2/1024)}
function fileName(){return `jimnote-backup-${realToday()}.json`}

/* ---------- 저장: 기기 사본은 바로, 클라우드는 1.5초 모아서 ---------- */
let pushT=null;
function webSave(){
  if(!S||S._fresh||!AUTH.user) return;
  LS.set(dataKey(AUTH.user.id),JSON.stringify(S));
  if(AUTH.mode==='cloud'&&!AUTH.user.guest){AUTH.sync='pending';LS.set(dataKey(AUTH.user.id)+'-dirty','1');clearTimeout(pushT);pushT=setTimeout(pushCloud,1500)}
}
async function pushCloud(){
  if(AUTH.mode!=='cloud'||!AUTH.user||AUTH.user.guest||!AUTH.sb||!S||S._fresh) return;
  if(!navigator.onLine){AUTH.sync='offline';syncBadge();return}
  AUTH.sync='saving';syncBadge();
  const at=new Date().toISOString();
  const {error}=await AUTH.sb.from('notebooks').upsert({user_id:AUTH.user.id,data:S,updated_at:at});
  if(error){AUTH.sync='error';AUTH.err=error.message;syncBadge();return}
  AUTH.sync='saved';AUTH.syncAt=at;LS.del(dataKey(AUTH.user.id)+'-dirty');syncBadge();
}
function syncBadge(){const el=document.querySelector('#app .sync-state');if(el)el.outerHTML=syncHTML()}
function syncHTML(){
  if(AUTH.mode!=='cloud'||(AUTH.user&&AUTH.user.guest)) return `<span class="sync-state tiny muted">이 기기에 저장</span>`;
  const t={saved:'클라우드에 저장됨',pending:'저장 대기',saving:'저장 중…',offline:'인터넷 없음 · 연결되면 저장',error:'저장 못 함 · 다시 시도해요'}[AUTH.sync]||'';
  return `<span class="sync-state tiny ${AUTH.sync==='error'?'bad':'muted'}">${t}</span>`;
}
window.addEventListener('online',()=>{if(AUTH.mode==='cloud'&&AUTH.user&&!AUTH.user.guest&&LS.get(dataKey(AUTH.user?.id)+'-dirty'))pushCloud()});

/* ---------- 계정 ---------- */
async function sha(text){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const localAccounts=()=>{try{return JSON.parse(LS.get('jimnote-accounts')||'{}')}catch(e){return {}}};
const normEmail=e=>String(e||'').trim().toLowerCase();
function loadSupabase(){
  return new Promise((ok,no)=>{if(window.supabase)return ok();const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';s.onload=()=>ok();s.onerror=()=>no(new Error('load'));document.head.appendChild(s)});
}
async function authInit(){
  if(AUTH.mode==='local'){const id=LS.get('jimnote-session');const acc=Object.values(localAccounts()).find(a=>a.id===id);if(acc)AUTH.user={id:acc.id,email:acc.email};return}
  try{await loadSupabase();AUTH.sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey,{auth:{persistSession:true,storageKey:'jimnote-auth'}});
    AUTH.sb.auth.onAuthStateChange((ev)=>{if(ev==='PASSWORD_RECOVERY'){UI.route={name:'auth'};UI.cur.authTab='newpw';render({noSave:true})}});
    const {data}=await AUTH.sb.auth.getSession();const u=data&&data.session&&data.session.user;if(u)AUTH.user={id:u.id,email:u.email};
  }catch(e){ // 인터넷이 없어 로그인 서비스를 못 불러오면, 이 기기에서 마지막으로 쓴 계정 사본으로 연다
    AUTH.offline=true;const last=LS.get('jimnote-last-user');if(last){try{AUTH.user=JSON.parse(last)}catch(e){}}
  }
}
async function loadUserData(){
  const id=AUTH.user.id; let local=null;try{local=JSON.parse(LS.get(dataKey(id))||'null')}catch(e){}
  if(AUTH.mode==='cloud'&&AUTH.sb&&!AUTH.offline){
    const dirty=!!LS.get(dataKey(id)+'-dirty');
    const {data,error}=await AUTH.sb.from('notebooks').select('data,updated_at').eq('user_id',id).maybeSingle();
    if(!error){
      if(data&&data.data&&!dirty){AUTH.syncAt=data.updated_at;LS.set(dataKey(id),JSON.stringify(data.data));return data.data}
      if(dirty&&local){setTimeout(pushCloud,300);return local}
      if(data&&data.data) return data.data;
      return local; // 클라우드에 아직 없음 (새 계정)
    }
    AUTH.sync='error';AUTH.err=error.message;
  }
  return local;
}
async function enterAccount(){
  LS.set('jimnote-last-user',JSON.stringify(AUTH.user)); LS.del('jimnote-guest-on'); const nm=UI.draft.obName;
  const st=await loadUserData();
  if(st&&st.v===3){S=st;delete S._fresh;S.today=realToday();S.profile=S.profile||{};ensurePackages();resetUI(S.profile.onboarded?'today':'onboard')}
  else{let c=carryTake(),how='guest'; // 먼저 둘러보기에서 넣은 기록을 새 계정으로 (D124)
    if(!c){c=localTake();how='local'} // 계정 저장을 켜기 전 이 기기 계정의 기록을 같은 이메일의 새 계정으로 (D135)
    if(c){S=c;S.today=realToday();S.profile.onboarded=false;ensurePackages();save();resetUI('onboard');UI.cur.ob=0;UI.cur.carried=[S.members.length,S.sessions.length,how]}
    else{S=emptyState();S._fresh=true;resetUI('onboard');UI.cur.ob=0}
    if(nm)UI.draft.obName=nm}
  render({noSave:true});
}
/* 계정 저장(Supabase)을 켜기 전(2026-12-01, D135)에는 계정이 이 기기 안에만 있었다. 같은 이메일로 클라우드 계정을 처음 열면
   그 기기 계정의 기록을 옮겨 온다. 기기 사본은 지우지 않고, 옮겼다는 표시만 남겨 두 번 옮기지 않는다 */
const localLeft=()=>AUTH.mode==='cloud'&&Object.values(localAccounts()).some(a=>!LS.get('jimnote-moved:'+a.id)&&(()=>{try{const t=JSON.parse(LS.get(dataKey(a.id))||'null');return !!(t&&(t.members.length||t.sessions.length))}catch(e){return false}})());
function localTake(){
  if(AUTH.mode!=='cloud'||!AUTH.user||AUTH.user.guest) return null;
  const a=localAccounts()[normEmail(AUTH.user.email)]; if(!a||LS.get('jimnote-moved:'+a.id)) return null;
  let st=null;try{st=JSON.parse(LS.get(dataKey(a.id))||'null')}catch(e){} if(!st||st.v!==3||!(st.members.length||st.sessions.length)) return null;
  LS.set('jimnote-moved:'+a.id,AUTH.user.id); delete st._fresh; st.profile=Object.assign({},st.profile||{});
  st.profile.name=UI.draft.obName||st.profile.name||''; st.profile.hello=true; return st;
}
async function signUp(email,pw,name){
  email=normEmail(email);
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return '이메일을 확인해 주세요';
  if(String(pw).length<8) return '비밀번호는 8자 이상으로 해 주세요';
  if(AUTH.mode==='local'){
    const A=localAccounts(); if(A[email]) return '이미 있는 이메일이에요. 로그인해 주세요';
    const salt=uid('salt'); A[email]={id:uid('u'),email,salt,hash:await sha(salt+pw),created:new Date().toISOString()};
    LS.set('jimnote-accounts',JSON.stringify(A)); LS.set('jimnote-session',A[email].id); AUTH.user={id:A[email].id,email};
    UI.draft.obName=name||''; return null;
  }
  if(!AUTH.sb) return '인터넷에 연결된 뒤 다시 해 주세요';
  const {data,error}=await AUTH.sb.auth.signUp({email,password:pw,options:{data:{name:name||''},emailRedirectTo:location.origin+location.pathname}});
  if(error) return authErr(error);
  if(!data.session) return 'CHECK_MAIL';
  AUTH.user={id:data.user.id,email:data.user.email}; UI.draft.obName=name||''; return null;
}
async function signIn(email,pw){
  email=normEmail(email);
  if(AUTH.mode==='local'){
    const a=localAccounts()[email]; if(!a||a.hash!==await sha(a.salt+pw)) return '이메일이나 비밀번호가 맞지 않아요';
    LS.set('jimnote-session',a.id); AUTH.user={id:a.id,email}; return null;
  }
  if(!AUTH.sb) return '인터넷에 연결된 뒤 다시 해 주세요';
  const {data,error}=await AUTH.sb.auth.signInWithPassword({email,password:pw});
  if(error) return authErr(error);
  AUTH.user={id:data.user.id,email:data.user.email}; return null;
}
function authErr(e){const m=String(e.message||e);
  if(/Invalid login/i.test(m)) return '이메일이나 비밀번호가 맞지 않아요';
  if(/not confirmed/i.test(m)) return '메일함의 확인 링크를 먼저 눌러 주세요';
  if(/already registered|already exists/i.test(m)) return '이미 있는 이메일이에요. 로그인해 주세요';
  if(/rate limit/i.test(m)) return '잠깐 뒤에 다시 해 주세요';
  if(/not authorized/i.test(m)) return '이 이메일로는 아직 메일을 보낼 수 없어요. 짐노트 관리자에게 알려 주세요';
  return '잘 안 됐어요: '+m}
async function signOut(){
  if(AUTH.user&&AUTH.user.guest){LS.del('jimnote-guest-on');AUTH.user=null;S=emptyState();S._fresh=true;resetUI('landing');render({noSave:true});return} // 둘러보기 노트는 이 기기에 남는다
  clearTimeout(pushT); if(AUTH.mode==='cloud'&&AUTH.user&&LS.get(dataKey(AUTH.user.id)+'-dirty')) await pushCloud();
  if(AUTH.mode==='local') LS.del('jimnote-session'); else if(AUTH.sb) await AUTH.sb.auth.signOut();
  LS.del('jimnote-last-user'); AUTH.user=null; S=emptyState(); S._fresh=true; resetUI('landing'); render({noSave:true});
}

/* ---------- 누르기 ---------- */
const dval=k=>{const el=document.querySelector(`#app [data-d="${k}"]`);return el?el.value:(UI.draft[k]||'')};
ACT.goLanding=()=>{resetUI('landing');render({noSave:true})};
ACT.goAuth=d=>{UI.route={name:'auth'};UI.cur.authTab=d.v||'login';UI.cur.authMsg='';render({noSave:true})};
ACT.authTab=d=>{UI.cur.authTab=d.v;UI.cur.authMsg='';for(const k of ['au-email','au-pw','au-pw2']) delete UI.cur['fm-'+k];render({noSave:true})};
/* 가입 칸 확인 (사용자 피드백 1차 F01·F02): 칸을 떠날 때 바로 그 칸 아래에 알려 주고, '계정 만들기'를 눌러도 틀린 칸으로 데려간다 */
const EMAIL_RE=/^[^@\s]+@[^@\s]+\.[^@\s]+$/;
function authCheck(k){const v=dval(k);
  if(k==='au-email') return !v.trim()||EMAIL_RE.test(normEmail(v))?'':'이메일 모양이 아니에요. 예: trainer@gmail.com';
  if(k==='au-pw') return !v||v.length>=8?'':`8자 이상으로 해 주세요 (지금 ${v.length}자)`;
  if(k==='au-pw2'){const a=dval('au-pw');return !v||v===a?'':'비밀번호가 서로 달라요'}
  return ''}
function authShow(k,msg){UI.cur['fm-'+k]=msg;const el=document.getElementById('fm-'+k);if(el)el.textContent=msg;const f=document.querySelector(`#app [data-d="${k}"]`);if(f&&f.closest('.lg-f'))f.closest('.lg-f').classList.toggle('bad',!!msg)} // D152: 문제 칸에 붉은 테두리 + 바로 밑 문구
ON.auCheck=(v,d,el)=>{authShow(el.dataset.d,authCheck(el.dataset.d));if(el.dataset.d==='au-pw'&&dval('au-pw2'))authShow('au-pw2',authCheck('au-pw2'))};
ACT.pwShow=()=>{UI.cur.pwShow=!UI.cur.pwShow;document.querySelectorAll('#app input[data-d="au-pw"],#app input[data-d="au-pw2"]').forEach(i=>i.type=UI.cur.pwShow?'text':'password');const b=document.querySelector('#app .pw-eye');if(b){b.classList.toggle('on',!!UI.cur.pwShow);b.setAttribute('aria-label',UI.cur.pwShow?'비밀번호 숨기기':'비밀번호 보기')}};
ACT.doAuth=async d=>{
  if(UI.cur.authBusy) return; const email=dval('au-email'),pw=dval('au-pw'),name=dval('au-name');
  if(d.v==='signup'){
    const bad=[['au-email',!EMAIL_RE.test(normEmail(email))?'이메일 모양이 아니에요. 예: trainer@gmail.com':''],['au-pw',pw.length<8?`8자 이상으로 해 주세요 (지금 ${pw.length}자)`:''],['au-pw2',dval('au-pw2')!==pw?'비밀번호가 서로 달라요':'']];
    for(const [k,m] of bad) authShow(k,m);
    const first=bad.find(([,m])=>m); if(first){UI.cur.authMsg='';const el=document.querySelector(`#app input[data-d="${first[0]}"]`);if(el)el.focus();return}
  }
  UI.cur.authBusy=true; UI.cur.authMsg=''; render({noSave:true}); let r;
  if(d.v==='signup') carryMark(email); // 둘러보기 중이면 가입한 계정으로 옮길 표시 (메일 확인 뒤 처음 로그인할 때도)
  try{r=d.v==='signup'?await signUp(email,pw,name):await signIn(email,pw)}catch(e){r='잘 안 됐어요. 잠깐 뒤에 다시 해 주세요'}
  UI.cur.authBusy=false; if(d.v==='signup'&&r&&r!=='CHECK_MAIL') LS.del('jimnote-carry');
  if(r==='CHECK_MAIL'){UI.cur.authMsg=`ok:${normEmail(email)}로 확인 메일을 보냈어요. 메일의 링크를 누른 뒤 여기서 로그인해 주세요.`;UI.cur.authTab='login';render({noSave:true});return}
  if(r){UI.cur.authMsg=r;render({noSave:true});return}
  delete UI.draft['au-pw']; delete UI.draft['au-pw2']; for(const k of ['au-email','au-pw','au-pw2']) delete UI.cur['fm-'+k]; await enterAccount();
};
ACT.forgotPw=async()=>{
  if(AUTH.mode==='local'){UI.cur.authMsg='이 기기 계정은 비밀번호를 찾을 수 없어요. 새 계정을 만들어 주세요.';render({noSave:true});return}
  const email=normEmail(dval('au-email'));if(!email){UI.cur.authMsg='이메일을 먼저 적어 주세요';render({noSave:true});return}
  const {error}=await AUTH.sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
  UI.cur.authMsg=error?authErr(error):`ok:${email}로 비밀번호 바꾸는 링크를 보냈어요.`;render({noSave:true});
};
ACT.setNewPw=async()=>{const pw=dval('au-pw');if(pw.length<8){UI.cur.authMsg='비밀번호는 8자 이상으로 해 주세요';render({noSave:true});return}
  const {data,error}=await AUTH.sb.auth.updateUser({password:pw});if(error){UI.cur.authMsg=authErr(error);render({noSave:true});return}
  AUTH.user={id:data.user.id,email:data.user.email};await enterAccount();toast('비밀번호를 바꿨어요')};
ACT.logout=()=>{signOut()};
/* 처음 설정은 이름 화면 하나 (D137, 2026-12-01 13:20 이현아님 '이 화면을 없애! 설정에만 넣어'): 두 번째 화면(다른 기기에서 사용하는 방법)은 설정 → 도움말에만 있다 */
/* 처음 설정이 끝나면 빈 노트로 시작한다 (2026-11-23 이현아님: 예시 데이터 고르기 빼기). 백업은 설정에서 불러온다 */
ACT.obFinish=()=>{
  const n=dval('ob-name').trim();if(!n){UI.cur.obMsg='이름을 적어 주세요';render({noSave:true});return}
  UI.draft.obName=n;UI.draft.obGym=dval('ob-gym').trim();UI.cur.obMsg='';
  const prof={name:UI.draft.obName||'',gym:UI.draft.obGym||'',onboarded:true,since:(S.profile&&S.profile.since)||realToday(),coach:(S.profile&&S.profile.coach)||{}}; // 둘러보기에서 옮긴 계정은 본 안내를 그대로
  if(S._fresh) S=emptyState();
  delete S._fresh; S.profile=Object.assign({},S.profile||{},prof); S.today=realToday(); ensurePackages(); save();
  resetUI('today'); render({noSave:true});
};
ACT.obNext=ACT.obFinish; // 예전 이름
ACT.replayCoach=()=>{S.profile.coach={};save();resetUI('today');render({noSave:true})};
ACT.exportData=()=>{
  S.settings.lastBackup=new Date().toISOString(); save();
  const blob=new Blob([JSON.stringify({app:'jimnote',ver:APP_VER,exported:S.settings.lastBackup,data:S},null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fileName();document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
  toast('백업 파일을 내려받았어요');
};
ON.importFile=(v,d,el)=>{
  const f=el.files&&el.files[0]; if(!f) return;
  const rd=new FileReader();
  rd.onload=()=>{
    let o=null;try{o=JSON.parse(rd.result)}catch(e){}
    const st=o&&o.app==='jimnote'?o.data:o;
    if(!st||st.v!==3||!Array.isArray(st.members)||!Array.isArray(st.sessions)||!st.exercises){toast('짐노트 백업 파일이 아니에요');return}
    if(!S._fresh) LS.set(dataKey(AUTH.user.id)+'-before-import',JSON.stringify(S));
    const prof=S.profile;S=st;delete S._fresh;S.today=realToday();S.profile=Object.assign({},st.profile||{},prof&&prof.name?prof:{});
    ensurePackages();save();
    resetUI('today');render({noSave:true});
    toast(`백업을 불러왔어요 · 회원 ${S.members.length}명, 수업 ${S.sessions.length}개`);
  };
  rd.readAsText(f);
};
ACT.undoImport=()=>{const k=dataKey(AUTH.user.id)+'-before-import';try{const t=LS.get(k);if(!t)return;S=JSON.parse(t);LS.del(k);S.today=realToday();save();resetUI('settings');render({noSave:true});toast('불러오기 전으로 되돌렸어요')}catch(e){toast('되돌리지 못했어요')}};
ACT.saveProfile=()=>{S.profile.name=dval('pf-name').trim()||S.profile.name;S.profile.gym=dval('pf-gym').trim();save();toast('저장했어요')};
ACT.syncNow=()=>{pushCloud()};
function webWipe(){const p=S.profile;S=emptyState();S.profile=Object.assign({},p);LS.del(dataKey(AUTH.user.id)+'-before-import');save();resetUI('today')}

/* 설정 묶음 (웹앱): 왼쪽 목록 순서. '|'는 목록 묶음 나눔 */
const WEB_SETTINGS_ORDER=['account','|','display','guide','|','class','roles','exercises','|','data','about','|','logout'];
function webSettingsSections(){
  const before=!!(AUTH.user&&LS.get(dataKey(AUTH.user.id)+'-before-import'));
  const lb=S.settings.lastBackup; const P=S.profile||{}; const nm=P.name||'트레이너';
  const cloud=AUTH.mode==='cloud'; const guest=!!(AUTH.user&&AUTH.user.guest);
  const o={
   account:{ic:['user'],t:'내 계정',sub:'',
    head:on=>`<button class="st-prof${on?' on':''}" data-act="setSec" data-v="account"><span class="st-av">${esc(nm.trim().slice(0,1))}</span><span class="st-tx"><b>${esc(nm)}</b><span>${esc(AUTH.user?AUTH.user.email:'')}</span></span><span class="st-chev">›</span></button>`,
    body:()=>`<div class="st-hero"><span class="st-av big">${esc(nm.trim().slice(0,1))}</span><b>${esc(nm)}</b><span>${esc(AUTH.user?AUTH.user.email:'')} · ${cloud?'클라우드 계정':'이 기기 계정'}</span>${syncHTML()}</div>`+
     stGroup('이름과 센터',`<div class="st-pad"><div class="row" style="flex-wrap:nowrap"><input class="ci" data-d="pf-name" value="${esc(P.name||'')}" placeholder="이름" style="width:160px"><input class="ci" data-d="pf-gym" value="${esc(P.gym||'')}" placeholder="센터 이름 (선택)" style="flex:1">${btn('저장','saveProfile',null,'small primary')}</div></div>`,'이름은 경과기록지와 회원 안내서의 서명 줄에 들어가요.')+
     (cloud&&AUTH.sync!=='saved'?stGroup('',stItem(stIcon('cloud'),'지금 저장','저장이 밀려 있으면 눌러서 바로 올려요.',btn('지금 저장','syncNow',null,'small'))):'')},
   guide:{ic:['guide'],t:'도움말',sub:'따라 하기 · 화면 안내 · 다른 기기',body:()=>
     stGroup('',stItem(stIcon('guide'),'따라 하기 처음부터','회원 넣기 → PT 잡기 → 수업 해 보기 → 마무리 보기를 다시 따라 해요. 넣은 회원과 수업은 실제 기록으로 남아요.',btn('따라 하기','helpTut',null,'small'))+
       stItem(stIcon('guide'),'화면 첫 안내 다시 보기','화면마다 처음 열 때 나오는 한 장 안내를 다시 봐요. 누르면 일정 화면부터 나와요.',btn('다시 보기','replayCoach',null,'small'))+
       stItem(stIcon('info'),'도움말 목록','어느 화면에서든 오른쪽 위 ?를 누르면 그 화면 설명과 다른 도움말 목록이 열려요.',btn('열기','help',null,'small')))+
     /* D136 (2026-12-01 이현아님 글): '다른 기기에서 사용하는 방법'. 처음 설정 두 번째 화면과 같은 글. 홈 화면 추가 방법은 '여기를'을 누르면 펼쳐진다 */
     stGroup('다른 기기에서 사용하는 방법',`<div class="st-pad">${otherDevHTML()}</div>`)},
   data:{ic:['archive'],t:'백업',sub:`지금 ${storedKB()}KB`,body:()=>
     stGroup('',stItem(stIcon('download'),'백업 파일 내려받기',lb?`마지막 백업: ${esc(lb.slice(0,10))}`:'',btn('내려받기','exportData',null,'small primary'))+
       stItem(stIcon('upload'),'백업 파일 불러오기','짐노트에서 받은 .json 파일로 기록을 바꿔요.',`<label class="btn small">불러오기<input type="file" accept="application/json,.json" data-on="importFile" style="display:none"></label>${before?btn('불러오기 전으로','undoImport',null,'small ghost'):''}`),
       '',cloud?'기록은 내 계정에만 저장돼요. 다른 트레이너는 볼 수 없어요.':'기록은 이 기기의 이 브라우저에만, 이 계정 몫으로 따로 저장돼요. 브라우저 기록을 지우거나 기기를 바꾸면 기록이 사라지니, 가끔 백업 파일을 받아 두세요.')+
     stGroup('',stItem(stIcon('trash','bad'),'내 기록 모두 지우기','이 계정의 회원과 수업 기록을 모두 지우고 처음 설정으로 가요. 되돌릴 수 없어요.',UI.confirmReset?`${btn('지우기','reset',null,'small danger')}${btn('아니요','confirmReset',{v:0},'small')}`:btn('지우기','confirmReset',{v:1},'small danger'),'danger'))},
   about:{ic:['info'],t:'앱 정보',sub:`짐노트 ${APP_VER}`,body:()=>
     stGroup('',stItem('','버전',`짐노트 ${APP_VER}`)+stItem('','화면 기준','아이패드 9세대 (1080 × 810)')+stItem('','인터넷 없이','한 번 연 뒤에는 인터넷 없이도 열려요'))},
   logout:{t:'로그아웃',head:()=>`<button class="st-row st-out" data-act="logout"><span class="st-tx"><b>로그아웃</b></span></button>`}
  };
  if(guest){ // 둘러보기 중: 계정 칸은 계정 만들기로, 로그아웃은 처음 화면으로
   o.account={ic:['user'],t:'내 계정',sub:'',
    head:on=>`<button class="st-prof${on?' on':''}" data-act="setSec" data-v="account"><span class="st-av">${kbIcon(22)}</span><span class="st-tx"><b>둘러보기 중</b><span>계정 없이 이 기기에 저장</span></span><span class="st-chev">›</span></button>`,
    body:()=>`<div class="st-hero"><span class="st-av big">${kbIcon(34)}</span><b>둘러보기 중</b>${S.members.length?`<span>${carryText(S.members.length,S.sessions.length,'이가')} 이 기기에 있어요</span>`:''}</div>`+
     stGroup('',stItem(stIcon('user'),'계정 만들기','계정을 만들면 지금까지 넣은 회원과 수업을 그대로 옮겨요. 다른 기기에서도 이어서 써요.',btn('계정 만들기','goAuth',{v:'signup'},'small primary'))+
       stItem(stIcon('user'),'이미 계정이 있어요','로그인하면 그 계정의 기록이 열려요. 둘러보며 넣은 기록은 이 기기에 그대로 남아요.',btn('로그인','goAuth',{v:'login'},'small')),'','둘러보기 기록은 이 기기의 이 브라우저에만 있어요.')};
   o.logout={t:'처음 화면으로',head:()=>`<button class="st-row st-out" data-act="logout"><span class="st-tx"><b>처음 화면으로</b></span></button>`}}
  return o;
}

/* ---------- 화면: 소개 ---------- */
/* 소개 페이지 (D148, 2026-12-02 이현아 "이부분을 이제 방금 레퍼런스처럼 바꿀거야"):
   Woday(woday.app) 실측 구조를 따른다 — 검은 바탕 + 폭 1200·모서리 60 흰 카드, 제품 화면이 카드 끝에서 잘림,
   회색 알약 칩, 작은 카드 3개, 오른쪽 FAQ(+ → ×), 나타날 때 아래 30px에서 올라옴(약 1초).
   Woday의 글·그림·캐릭터는 쓰지 않는다. 그림은 짐노트 실제 화면(수첩 기록, 코드 이름, test/landing-img.js).
   짐노트에 없는 것(상, 별점, 사용자 수, 가격, 연동)은 넣지 않는다.
   D150 (2026-12-02 13:42 이현아): 'PT 트레이너를 위한 AI 비서'로 소개, 기능 = 차별점(앱-정의 11-1), 근거 학술지는 literature-defaults.md에서 실제로 쓰는 두 곳, 예시 문장 없음 */
const LW_IC={class:`<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 3h5"/></svg>`,
 done:`<svg viewBox="0 0 24 24"><rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>`,
 lock:`<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/></svg>`,
 pad:`<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M11 16h2"/></svg>`,
 save:`<svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/></svg>`};
const LW_SRC='Sports Medicine, Journal of Strength and Conditioning Research';
const LW_FAQ=[
  ['오늘 PT 초안은 무엇을 근거로 하나요?',`회원의 지난 PT 기록과, ${LW_SRC} 등 국제 학술지에 실린 연구의 기준(여유 횟수, 세트 사이 휴식, 추정 1RM 공식)을 함께 씁니다. 숫자마다 근거가 붙어 있고, 트레이너가 확인해 최종 확정합니다.`],
  ['처음 온 회원은 첫 무게를 어떻게 정하나요?','회원 정보의 운동 시작 상태(운동 경험, 의자·균형·넘어짐 확인)로 어느 기준을 볼지 정합니다. 무게는 같은 종목의 최근 기록이나 그날 5회 시험 세트에서만 냅니다. 시험 세트를 마치면 남은 세트에 후보 무게가 채워지고, 통증을 표시한 세트에서는 후보를 내지 않습니다. 트레이너는 근거를 확인해 최종 확정합니다.'],
  ['가입 없이 먼저 써 볼 수 있나요?','네. \'먼저 둘러보기\'를 누르면 가입 없이 바로 시작합니다. 넣은 회원과 수업은 이 기기의 브라우저에 저장되고, 나중에 계정을 만들면 그대로 옮겨집니다.'],
  ['내 회원 기록은 누가 볼 수 있나요?','로그인한 트레이너 본인만 봅니다. 같은 센터의 트레이너라도 다른 계정이면 내 회원 기록을 볼 수 없습니다.'],
  ['아이패드에서 앱처럼 쓸 수 있나요?','아이패드 9세대 화면(1080 × 810)을 기준으로 만들었습니다. 사파리에서 공유(□↑) → \'홈 화면에 추가\'를 누르면 주소창 없이 앱처럼 열리고, 한 번 연 뒤에는 인터넷이 없어도 열립니다.'],
  ['다른 기기에서도 이어서 쓸 수 있나요?','같은 이메일로 로그인하면 아이패드와 노트북 어디서든 같은 기록이 열립니다. 방법은 설정 → 도움말 → \'다른 기기에서 사용하는 방법\'에 있습니다.'],
  ['기록을 따로 보관할 수 있나요?','설정 → 백업에서 \'내려받기\'를 누르면 회원과 수업 기록 전체가 .json 파일 하나로 저장됩니다. \'불러오기\'로 그 파일을 다시 넣을 수 있습니다.'],
  ['AI 검색은 어떻게 찾나요? 회원 기록이 AI로 가나요?','검색 칸에 \'김서연 지난달 벤치프레스\'처럼 말하듯 적으면 AI가 문장을 회원·기간·종목·부위 같은 찾기 조건으로만 바꿉니다. 회원 이름은 검색할 때마다 \'회원1\' 같은 표시로 바꿔 보내고, 수업 기록과 메모는 보내지 않습니다. 기록을 찾아 보여 주는 일은 기기 안에서 하므로, 저장된 기록만 나오고 없는 기록을 만들지 않습니다. AI에 연결되지 않을 때는 규칙으로 같은 조건을 찾습니다.'],
  ['종이 수첩 기록도 옮길 수 있나요?','네. 수첩에 적은 무게·횟수·메모를 수업 기록으로 옮기면, 그 기록이 다음 PT 초안의 근거가 됩니다. 기록에 없는 숫자를 지어내 채우지 않습니다.']];
/* 소개 페이지 v2 (2026-12-09 이현아: Woday에서 좋았던 다섯 부분을 보며 다시, 키컬러 회색).
   Woday의 빨간 캐릭터 자리 = 회색 짐노트 케틀벨(앱 아이콘과 같은 픽셀 모양), 검은 버튼은 그대로 검정.
   첫 카드 = Woday 마지막 권유 카드 모양(가운데 제목·버튼, 큰 캐릭터 위로 실제 화면), 기능 카드 = Woday 기능 카드 모양(왼쪽 위 작은 제목, 칩, 아래로 잘린 화면; 12/09 15:49 이현아: 카드마다 케틀벨은 필요 없음),
   시작 카드 = Woday 가격 카드 모양(캐릭터가 카드 위로 고개를 내밂, 체크 목록. 가격은 없으니 넣지 않음), 자주 묻는 질문·아래 줄 = Woday 모양(아래 줄에서 큰 캐릭터가 올라옴). */
/* 소개 페이지 v6 (D180, 2026-12-10 이현아 '넣어줘'): 깔린 홈페이지 스킬 + copywriting 스킬로 다시. 'AI'는 실제로 AI를 쓰는 기록 검색에만,
   회원 유형별 첫 중량(D175) 카드 추가(그림 img/landing/type.jpg = jimnote/첫운동중량-D175/src/cap.js 05번, 사진용 '예시 회원'), 첫 화면 버튼 하나 + 근거 한 줄(수첩 기록 157회·회원 6명),
   큰 한 줄 문장 '기억 대신 기록으로', 케틀벨 작게 */
const LW_GRAY='#868e96';
const lwChar=(px,cls='')=>{const m=KB_SVG.match(/<rect x="\d+"[^>]*>/g)||[];
  const body=m.map(r=>r.replace(/fill="#868e96"/,'fill="#343a40"').replace(/fill="#fff"/,`fill="${LW_GRAY}"`).replace(/fill="#111"/,'fill="#212529"')).join('');
  return `<svg class="lw-char${cls?' '+cls:''}" width="${px}" height="${px}" viewBox="3 3 10 10" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`};
const lwIcon=px=>kbIcon(px);  /* 앱 아이콘이 회색(2026-12-10)이라 홈페이지와 같음 */
V.landing=()=>{
  const shot=(f,alt,cls='')=>`<div class="lw-shot${cls}"><img src="img/landing/${f}.jpg" alt="${alt}" loading="${f==='today'?'eager':'lazy'}" decoding="async"></div>`;
  const chips=a=>`<div class="lw-chips">${a.map(t=>`<span>${t}</span>`).join('')}</div>`;
  /* 기능 카드 = Woday 기능 카드: 한 줄에 한 장, 작은 분류 이름 → 좋아지는 점 한 문장 → 할 수 있는 동작 → 기능 이름 칩 → 그 기능이 보이는 실제 화면(카드 끝에서 잘림). 케틀벨은 넣지 않음(12/09 15:49 이현아) */
  /* v4 (12/09 16:31 이현아 '맞추자'): Woday처럼 케틀벨은 기능 카드 절반에만(오른쪽 위 277), 앱 화면은 왼쪽 맞춤 + 좁은 화면에서는 카드 오른쪽 밖으로 넘쳐 잘림 */
  const feat=(id,eye,title,desc,ch,img,alt,kb)=>`<section class="lw-f lw-in${kb?' kb':''}"${id?` id="lw-${id}"`:''}><div class="lw-ftop"><div class="lw-ftxt"><div class="lw-feye">${eye}</div><h2>${title}</h2><p>${desc}</p>${chips(ch)}</div>${kb?lwChar(112,'lw-fch'):''}</div>${shot(img,alt,' lw-crop')}</section>`;
  const nav=`<nav class="lw-nav"><button data-act="lwGo" data-v="feat">기능</button><button data-act="lwGo" data-v="start">시작하기</button><button data-act="lwGo" data-v="faq">자주 묻는 질문</button></nav>`;
  const ok=`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>`;
  return `<div class="lw lwg scroll" data-sk="lp">
  <header class="lw-top"><div class="lw-bar"><div class="lw-brand">${lwIcon(40)}<b>짐노트</b></div>${nav}<span class="sp"></span>
    <button class="lw-link" data-act="lwAuth" data-v="login">로그인</button><button class="lw-pill w sm" data-act="lwAuth" data-v="signup">계정 만들기</button>
    <button class="lw-burger" data-act="lwMenu" aria-label="메뉴"><i></i><i></i></button></div>
    <div class="lw-drop">${nav}<button class="lw-pill w" data-act="lwAuth" data-v="signup">계정 만들기</button><button class="lw-link" data-act="lwAuth" data-v="login">로그인</button></div></header>
  <section class="lw-card lw-hero">
    <div class="lw-h lw-h0">${lwIcon(80)}</div>
    <div class="lw-eye lw-h lw-h1">1:1 PT 트레이너용 수업 준비 앱</div>
    <h1 class="lw-h lw-h2 lw-gt">지난 PT 기록으로<br>오늘 세트를 채워 둡니다</h1>
    <p class="lw-h lw-h3">수업 준비를 열면 종목마다 지난 기록과 연구 기준으로 오늘 할 세트가 채워져 있습니다. 숫자마다 근거가 붙고, 트레이너는 근거를 확인해 최종 확정합니다.</p>
    <div class="lp-btns lw-btns lw-h lw-h4"><button class="lw-pill lp-try" data-act="tryGuest">가입 없이 써 보기</button></div>
    <button class="lw-tl lw-h lw-h4" data-act="goAuth" data-v="signup">계정 만들기 ›</button>
    <div class="lw-proof lw-h lw-h5">현직 트레이너의 손글씨 수첩 기록 157회(회원 6명)로 만들고 확인했습니다</div>
    ${shot('today','짐노트 일정 화면',' lw-h lw-h6 lw-crop')}
  </section>
  <section class="lw-band lw-in" id="lw-flow"><div class="lw-bkb">${lwIcon(80)}</div>
    <h3>일정 → 회원 기록부 → 수업 → 마무리,<br>PT 한 번의 흐름이 한 앱에 이어집니다.</h3>
    <div class="lw-tiles">${[['today','일정'],['members','회원 기록부'],['class','수업'],['done','마무리']].map(([k,t])=>`<div><i>${NAV_IC[k]||LW_IC[k]}</i><span>${t}</span></div>`).join('')}</div></section>
  ${feat('feat','오늘 PT 초안','숫자마다 근거가 붙습니다','종목마다 지난 기록을 읽어 오늘 할 세트의 무게·횟수를 채웁니다. 칸마다 어떤 기록과 어떤 연구를 근거로 했는지 함께 보여 주므로, 트레이너는 근거를 확인하고 바로 확정합니다. 마지막 수업이 2주 이상 지난 회원은 따로 표시하고, 예상 수업 시간도 계산합니다.',['오늘 PT 초안','근거 보기','연구 기준','2주 이상 쉰 회원','예상 시간'],'prep','짐노트 수업 준비 화면',1)}
  ${feat('type','회원 유형별 첫 중량','처음 온 회원도, 오래 쉰 회원도<br>시험 세트로 첫 무게를 찾습니다','회원 정보의 운동 경험(처음·쉼·꾸준히)과 의자·균형·넘어짐 확인으로 어느 기준을 볼지 정합니다. 무게는 같은 종목의 최근 기록이나 오늘 5회 시험 세트에서만 내고, 시험 세트를 마치면 남은 세트에 후보 무게가 채워집니다. 다음 수업을 시작할 때는 지난 수업 뒤 몸 상태와 위험 신호를 먼저 확인합니다.',['운동 경험 3가지','의자·균형·넘어짐','5회 시험 세트','남은 세트 후보 무게','지난 수업 뒤 위험 신호'],'type','짐노트 수업 중 시험 세트 화면 (사진용 예시 회원)')}
  ${feat('live','컨디션 반영','오늘 몸 상태에 맞춰<br>남은 세트를 다시 맞춥니다','수업 전에 수면·피로·근육통·통증을 고르면 그날 숫자를 조정합니다. 수업 중에는 앞 세트 결과로 남은 세트를 다시 맞추고, 바뀐 숫자는 색으로 구분해 보여 줍니다.',['컨디션 4가지','남은 세트 다시 맞추기','바뀐 숫자 색 표시',"'그대로'로 바로 확정"],'live','짐노트 수업 시작 화면')}
  <section class="lw-tag" aria-label="기억 대신 기록으로"><p>${'기억 대신 기록으로. 지난 수업이 다음 수업을 준비합니다.'.split(' ').map((w,i)=>`<span class="lw-w">${w}</span>${i===2?'<br>':' '}`).join('')}</p></section>
  <div class="lw-trio">${[['done','기록이 다음 수업으로','쌓인 기록으로<br>다음 수업까지 준비합니다','수업 기록이 쌓이면 그 기록으로 다음 수업의 무게·횟수를 채워 둡니다. 기록을 남기는 일과 다음 수업을 준비하는 일이 한 화면에 이어집니다.',['기록 → 오늘 초안']],
    ['class','트레이너가 쓰는 앱','1:1 수업에서<br>트레이너가 확정합니다','짐노트는 1:1 대면 수업을 하는 트레이너가 씁니다. 추천 숫자와 근거를 트레이너가 보고, 회원 앞에서 바로 고치거나 확정합니다.',['1:1 대면 수업','트레이너 확정']],
    ['lock','근거를 보여 줍니다','계산식과 연구를<br>숨기지 않습니다','추천 숫자마다 계산식과 근거 연구를 보여 줍니다. 회복 %나 준비도 점수 하나로 회원의 몸 상태를 판단하지 않습니다.',['계산식 공개','연구 출처']]].map(([ic,e,t,d,c])=>`<section class="lw-sm lw-in"><i class="lw-ict">${LW_IC[ic]}</i><div class="lw-eye">${e}</div><h3>${t}</h3><p>${d}</p>${chips(c)}</section>`).join('')}</div>
  ${feat('member','회원 기록부','회원 한 명의 PT를<br>한 장에 정리합니다','첫 수업일, 총 수업 횟수, 회차, 마지막 수업이 며칠 전인지가 맨 위에 정리됩니다. 지난 수업은 종목마다 지난번 세트, 그 전과 비교, 다음 PT 계획을 표로 보여 줍니다.',['회차·마지막 수업','특이사항·확인할 것','그 전과 비교','다음 PT 계획'],'member','짐노트 회원 기록부 화면')}
  ${feat('search','AI 기록 검색','말하듯 물으면<br>지난 기록을 찾아 줍니다','\'9/15랑 9/22 비교\', \'지난번 하체\'처럼 적으면 AI가 회원·기간·종목·부위를 알아듣고, 저장된 기록 가운데 맞는 것만 보여 줍니다. 같은 종목을 다른 이름으로 적은 기록도 함께 찾고, 두 날짜는 나란히 놓아 봅니다. 회원 이름과 기록은 AI에 보내지 않습니다.',['문장으로 찾기','알아들은 조건','다른 이름도 함께','두 날짜 나란히'],'search','짐노트 검색 화면',1)}
  ${feat('summary','마무리','끝난 수업이<br>다음 PT 초안이 됩니다','수업이 끝나면 종목마다 계획·실제·메모가 한 표로 남고, 지난번과 비교한 오름·내림·같음이 정리됩니다. 이 기록이 그대로 다음 PT 초안의 근거가 됩니다.',['계획과 실제','지난번과 비교','회원에게 보여 주기','다음 PT 초안'],'summary','짐노트 수업 기록지 화면')}
  <section class="lw-start" id="lw-start"><div class="lw-shead lw-in"><h2>가입 없이<br>바로 써 봅니다.</h2><p>'가입 없이 써 보기'로 시작하고, 계정을 만들면 그동안 넣은 회원과 수업이 그대로 옮겨집니다.</p></div>
    <div class="lw-sw lw-in">${lwChar(120,'lw-peek')}<div class="lw-sc">
    <div class="lw-sch"><span class="lw-brand d">${lwIcon(28)}<b>짐노트 웹앱</b></span></div>
    <div class="lw-sbig">가입 없이<br>써 보기</div>
    <div class="lw-sbox"><b>지금 버전 ${APP_VER}</b><span>아이패드 9세대 화면(1080 × 810) 기준</span></div>
    <ul>${['가입 없이 바로 시작','계정을 만들면 기록이 그대로 옮겨짐','기록은 로그인한 트레이너 본인만 봄','같은 이메일로 다른 기기에서 이어서','아이패드 홈 화면에 추가하면 앱처럼 열림','백업 파일(.json) 내려받기·불러오기'].map(t=>`<li>${ok}${t}</li>`).join('')}</ul>
    <button class="lw-pill" data-act="tryGuest">가입 없이 써 보기</button></div></div>
    <small>회원 기록은 로그인한 트레이너 본인만 볼 수 있습니다. 짐노트 ${APP_VER} · 26-2 프로젝트학기제</small></section>
  <section class="lw-card lw-cta lw-in"><h2 class="lw-gt">제안은 짐노트가,<br>결정은 트레이너가.</h2><p>지난 PT 기록으로 다음 수업의 무게·횟수를 채워 두는 1:1 PT 트레이너용 앱입니다.</p>
    <div class="lw-btns"><button class="lw-pill" data-act="tryGuest">가입 없이 써 보기</button></div>
    <div class="lw-hstage">${lwChar(200,'lw-hch')}${shot('member','짐노트 회원 기록부 화면',' lw-crop')}</div></section>
  <section class="lw-faq" id="lw-faq"><div class="lw-fl lw-in"><h2>자주 묻는<br>질문</h2><p>짐노트를 처음 쓸 때 궁금한 점 ${LW_FAQ.length}가지입니다.</p>
    <button class="lw-pill d" data-act="tryGuest">가입 없이 써 보기</button><div class="lw-fkb">${lwChar(110)}</div></div>
    <div class="lw-fr">${LW_FAQ.map(([q,a])=>`<div class="lw-q lw-in"><button class="lw-qb" data-act="lwFaq" aria-expanded="false"><i></i>${q}</button><div class="lw-a"><div><p>${a}</p></div></div></div>`).join('')}</div></section>
  <footer class="lw-foot"><div class="lw-fbrand"><div class="lw-brand">${lwIcon(40)}<b>짐노트</b></div><b>지난 PT 기록으로 오늘 수업을 준비합니다.</b><span>PT 트레이너를 위한 회원 기록 웹앱</span>
    <button class="lw-pill w sm" data-act="tryGuest">가입 없이 써 보기</button><small>짐노트 ${APP_VER} · 26-2 프로젝트학기제</small></div>
    <div class="lw-fcol"><b>기능</b><button data-act="lwGo" data-v="feat">오늘 PT 초안</button><button data-act="lwGo" data-v="type">회원 유형별 첫 중량</button><button data-act="lwGo" data-v="live">컨디션 반영</button><button data-act="lwGo" data-v="member">회원 기록부</button><button data-act="lwGo" data-v="search">AI 기록 검색</button><button data-act="lwGo" data-v="summary">마무리</button></div>
    <div class="lw-fcol"><b>메뉴</b><button data-act="lwGo" data-v="feat">기능</button><button data-act="lwGo" data-v="start">시작하기</button><button data-act="lwGo" data-v="faq">자주 묻는 질문</button></div>
    <div class="lw-fcol"><b>계정</b><button data-act="goAuth" data-v="login">로그인</button><button data-act="goAuth" data-v="signup">계정 만들기</button><button data-act="tryGuest">가입 없이 써 보기</button></div>
    <div class="lw-rise">${lwChar(360)}</div></footer>
  </div>`;
};
ACT.lwGo=d=>{const t=document.getElementById('lw-'+d.v);if(t){t.scrollIntoView({block:'start'});const tp=document.querySelector('.lw-top');if(tp)tp.classList.remove('open')}};
ACT.lwAuth=d=>ACT.goAuth(d); // 위 줄·펼친 메뉴의 버튼 (본문 버튼과 구분)
ACT.lwMenu=()=>{const t=document.querySelector('.lw-top');if(t)t.classList.toggle('open')};
ACT.lwFaq=(d,el)=>{const q=el.closest('.lw-q');const on=!q.classList.contains('open');q.classList.toggle('open',on);el.setAttribute('aria-expanded',on)};
/* 나타남: 화면 아래쪽 45%를 넘어 들어오면 한 번만 (Woday 실측: 약 40~50% 보일 때, 다시 숨지 않음). 움직임 줄이기면 바로 보임 */
function lwAfter(app){const root=app.querySelector('.lw');if(!root||root._io)return;root._io=1;
  const els=root.querySelectorAll('.lw-in');
  if(!('IntersectionObserver' in window)||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){els.forEach(e=>e.classList.add('on'));root.classList.add('ready');return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{root,rootMargin:'0px 0px -45% 0px'});
  els.forEach(e=>io.observe(e));requestAnimationFrame(()=>root.classList.add('ready'));
  const ws=[...root.querySelectorAll('.lw-w')];let qd=0;
  const tick=()=>{qd=0;const line=root.clientHeight*.62;ws.forEach(w=>{if(!w.classList.contains('on')&&w.getBoundingClientRect().top<line)w.classList.add('on')})};
  if(ws.length){root.addEventListener('scroll',()=>{if(!qd){qd=1;requestAnimationFrame(tick)}},{passive:true});tick()}}

/* ---------- 화면: 로그인 · 가입 ---------- */
V.auth=()=>{
  const tab=UI.cur.authTab||'login'; const msg=UI.cur.authMsg||''; const busy=UI.cur.authBusy;
  const m=msg?`<div class="au-msg${msg.startsWith('ok:')?' ok':''}" role="alert">${esc(msg.replace(/^ok:/,''))}</div>`:'';
  const signup=tab==='signup';
  const fm=k=>signup?`<div class="fm" id="fm-${k}" role="alert">${esc(UI.cur['fm-'+k]||'')}</div>`:'';
  const inp=(k,label,type,ph,ac,o={})=>`<label class="lg-f${o.eye?' pw':''}${signup&&UI.cur['fm-'+k]?' bad':''}"><span>${label}</span><input data-d="${k}"${signup&&o.chk?' data-on="auCheck"':''} type="${type==='password'&&UI.cur.pwShow?'text':type}" placeholder="${ph}" autocomplete="${ac}" value="${esc(UI.draft[k]||'')}">${o.eye?`<button type="button" class="pw-eye${UI.cur.pwShow?' on':''}" data-act="pwShow" aria-label="${UI.cur.pwShow?'비밀번호 숨기기':'비밀번호 보기'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg></button>`:''}</label>${o.hint?`<div class="fh">${o.hint}</div>`:''}${fm(k)}`;
  if(tab==='newpw') return `<div class="lg"><div class="lg-col"><div class="lg-logo">${kbIcon(40)}<span>짐노트</span></div><div class="lg-sub">새 비밀번호를 정해 주세요</div>${inp('au-pw','새 비밀번호','password','8자 이상','new-password',{eye:1})}${m}<button class="lg-b lg-go" data-act="setNewPw">비밀번호 바꾸기</button></div></div>`;
  const gc=guestCount();
  return `<div class="lg">${gc?'<button class="au-back" data-act="tryGuest">‹ 둘러보기로 돌아가기</button>':'<button class="au-back" data-act="goLanding">‹ 짐노트 소개</button>'}<div class="lg-col">
    <div class="lg-logo">${kbIcon(40)}<span>짐노트</span></div>
    <div class="lg-sub">${AUTH.mode==='cloud'?'어느 기기에서든 내 계정으로 들어가요':'이 기기 안에서 트레이너마다 계정을 나눠요'}</div>
    <div class="au-tabs"><button class="${tab==='login'?'on':''}" data-act="authTab" data-v="login">로그인</button><button class="${tab==='signup'?'on':''}" data-act="authTab" data-v="signup">계정 만들기</button></div>
    ${signup&&gc&&(gc.m||gc.s)?`<div class="au-carry">둘러보며 넣은 ${carryText(gc.m,gc.s,'은는')} 계정을 만들면 그대로 옮겨 가요.</div>`:''}
    ${!gc&&localLeft()?`<div class="au-carry">이제 기록이 계정에 저장돼요. 이 기기에서 쓰던 계정이 있으면 '계정 만들기'에서 같은 이메일로 만들어 주세요. 그 기록이 그대로 옮겨 가요.</div>`:''}
    ${tab==='signup'?inp('au-name','이름','text','홍길동','name'):''}
    ${inp('au-email','이메일','email','trainer@example.com','email',{chk:1,hint:signup?(AUTH.mode==='cloud'?'실제로 받는 이메일을 적어 주세요. 아이패드·노트북 어디서든 이 이메일로 들어가면 기록이 그대로 있고, 비밀번호를 잊으면 이 메일로 찾아요.':'트레이너마다 계정을 나누는 데 써요. 이 기기 계정은 메일을 보내지 않아요.'):''})}
    ${inp('au-pw','비밀번호','password',signup?'8자 이상':'비밀번호',signup?'new-password':'current-password',{chk:1,eye:1})}
    ${signup?inp('au-pw2','비밀번호 확인','password','한 번 더 적어 주세요','new-password',{chk:1}):''}
    ${m}
    <button class="lg-b lg-go" data-act="doAuth" data-v="${tab}"${busy?' disabled':''}>${busy?'잠깐만요…':tab==='signup'?'계정 만들기':'로그인'}</button>
    ${tab==='login'&&AUTH.mode==='cloud'?`<button class="linkbtn lg-guest" data-act="forgotPw">비밀번호를 잊었어요</button>`:''}
    <div class="lg-note">${AUTH.mode==='cloud'?'회원 기록은 이 계정에만 저장되고, 다른 트레이너는 볼 수 없어요.':'서버 없이 이 기기에만 저장돼요. 다른 기기에서는 이 계정으로 들어갈 수 없어요.'}${AUTH.offline?'<br><b>지금 인터넷이 없어 로그인할 수 없어요.</b>':''}</div>
  </div></div>`;
};
ACT.authKey=()=>{};

/* 다른 기기에서 사용하는 방법 (D136, 2026-12-01 이현아님 글 그대로): 설정 → 도움말에만 쓴다 (D137에서 처음 설정 화면은 뺌) */
const A2HS_STEPS=`<ol class="ob-steps" id="help-a2hs"><li>사파리에서 짐노트를 연 채로 위쪽 <b>공유</b> 버튼(□↑)을 눌러요.</li><li><b>홈 화면에 추가</b>를 누르고 '추가'를 눌러요.</li><li>홈 화면의 짐노트 아이콘으로 열면 주소창 없이 꽉 찬 화면으로 열려요.</li></ol>`;
function otherDevHTML(){
  return `<div class="od"><p>어떤 기기에서든 상관없이 인터넷 주소로 열립니다.</p>
    <p>${AUTH.mode==='cloud'?'기록은 계정에 저장되므로 같은 이메일로 로그인하면 이어서 쓸 수 있습니다.':'지금은 기록이 이 기기에만 저장됩니다. 기기를 바꿀 때는 설정 → 백업에서 백업 파일을 옮겨 주세요.'}</p>
    <p class="od-note">※ 아이패드 홈 화면에 짐노트 아이콘을 두는 방법은 <button class="od-link" data-act="a2hs" aria-expanded="${UI.cur.a2hs?'true':'false'}">여기를</button> 클릭</p>
    ${UI.cur.a2hs?A2HS_STEPS:''}</div>`;
}
ACT.a2hs=()=>{UI.cur.a2hs=!UI.cur.a2hs;render({noSave:true})};

/* ---------- 화면: 처음 설정 (온보딩): 이름 화면 하나 (D137). 다른 기기에서 쓰는 법·홈 화면 추가는 설정 → 도움말. 화면 쓰는 법은 각 화면을 처음 열 때 하나씩 안내한다 ---------- */
V.onboard=()=>{
  const name=UI.draft.obName||'';
  const cr=UI.cur.carried;
  const body=`<h2>어떻게 불러 드릴까요?</h2>${cr?`<div class="au-msg ok" style="margin:0 0 16px">${cr[2]==='local'?'이 기기 계정에 있던':'둘러보며 넣은'} ${carryText(cr[0],cr[1],'을를')} 이 계정으로 옮겼어요.</div>`:''}<p class="ob-p">경과기록지와 회원 안내서의 서명 줄에 들어가요.</p>
    <label class="lg-f"><span>트레이너 이름</span><input data-d="ob-name" value="${esc(name||S.profile.name||'')}" placeholder="예: 윤 트레이너"></label>
    <label class="lg-f"><span>센터 이름 (선택)</span><input data-d="ob-gym" value="${esc(UI.draft.obGym||S.profile.gym||'')}" placeholder="예: ○○ 피트니스"></label>
    ${UI.cur.obMsg?`<div class="au-msg">${esc(UI.cur.obMsg)}</div>`:''}
    <div class="ob-nav"><span></span><button class="lg-b lg-go ob-next" data-act="obFinish">짐노트 시작하기</button></div>`;
  return `<div class="ob"><div class="ob-top"><div class="lp-brand">${kbIcon(26)}<b>짐노트</b></div><span></span><span class="tiny muted">${esc(AUTH.user?AUTH.user.email:'')}</span></div><div class="ob-body">${body}</div></div>`;
};

/* ---------- 안내 글 속 기호 (D132, 2026-11-30 이현아님: '기호는 앱 안 기호와 최대한 비슷하게, 어려우면 따옴표') ----------
   안내 글에 {{이름}}또는 {{이름:글자}}를 쓰면, 앱의 진짜 버튼·표시와 같은 클래스로 작게 그린다.
   그래서 두 디자인(기록부·애플)과 다크 모드에서도 화면에 보이는 모양과 같다. 눌리지는 않는다(.sy).
   앱에 없는 표시(경로 '›', 사파리 버튼 등)는 기호 대신 따옴표로 쓴다. */
const SYM={
 '?':()=>`<span class="sy sy-help">${NAV_IC.help}</span>`, nav:a=>`<span class="sy sy-help">${NAV_IC[a]||''}</span>`, bell:()=>`<span class="sy sy-help">${NAV_IC.bell}</span>`, msg:()=>`<span class="sy sy-help">${NAV_IC.msg}</span>`,
 '…':()=>'<span class="btn ghost more sy">…</span>',
 cal:()=>{const [y,m]=String((S&&S.today)||'').split('-');return `<span class="sy sy-cal"><i>‹</i>${y?`${+y}. ${+m}`:''}<i>›</i></span>`},
 dot:()=>'<span class="sy sy-day">12</span>',
 p:a=>`<span class="btn primary sy">${a}</span>`,
 s:a=>`<span class="btn small sy">${a}</span>`, b:a=>`<span class="btn sy">${a}</span>`, d:a=>`<span class="btn small danger sy">${a}</span>`,
 '⋯':()=>'<span class="btn ghost small setmore sy">⋯</span>',
 fold:()=>'<span class="btn ghost small sy">접기 ▴</span>',
 up:()=>'<span class="judge j-up sy">무게 ↑</span>', keep:()=>'<span class="judge j-keep sy">유지</span>', down:()=>'<span class="judge j-down sy">무게 ↓</span>', find:()=>'<span class="judge j-find sy">무게 찾기</span>',
 tag:a=>`<span class="tag sy">${a}</span>`,
 cond:a=>`<span class="setchip a-cond sy">${a}</span>`, live:a=>`<span class="setchip a-live sy">${a}</span>`,
 qkg:()=>'<span class="setchip nowt sy"><i class="qw">?</i>kg</span>'};
function symFill(s){return String(s).replace(/\{\{([^}:]+)(?::([^}]*))?\}\}/g,(m,k,a)=>SYM[k]?SYM[k](a):m)}

/* ---------- 화면 하나씩 짚어 보기 (D77 → D127) ----------
   예전에는 화면을 처음 열 때 저절로 여러 장이 나왔다. 2026-11-30 부터 처음에는 한 장(51-tut FIRST)만 나오고,
   이 여러 장은 ? 도움말의 '이 화면 하나씩 짚어 보기'를 눌렀을 때만 나온다. 글은 무엇을 누르면 무엇이 생기는지까지 쓴다(피드백 58·60번).
   q = 찾을 곳, has = 그 안 글자, up = 넓혀 밝힐 상자, pair = 제목과 바로 아래 칸을 같이, last = 마지막 것 */
const COACH={
 today:[
  {q:'.pl-mid',t:'오늘 수업',d:'오늘 잡힌 PT가 시간순으로 있어요. 수업 칸을 누르면 그 회원의 수업 준비 화면이 열려요.'},
  {q:'.pl-mid .blk .more',t:'수업 메뉴 {{…}}',d:'수업 칸 오른쪽의 {{…}} 버튼을 누르면 수업을 다른 날·시간으로 옮기거나, 취소나 미출석으로 남길 수 있어요. 고른 이유도 기록에 같이 남아요.'},
  {q:'.mcal',t:'캘린더',d:'날짜 아래에 {{dot}}처럼 점이 있으면 그날 PT가 잡혀 있다는 뜻이에요. 날짜를 누르면 그날 수업이 가운데에 나오고, 맨 위 {{cal}}의 양쪽 화살표로 지난달과 다음 달로 넘어가요.'},
  {q:'.rstat',t:'최근 30일 수업 현황',d:'최근 30일 동안 수업을 완료·취소·미출석한 횟수와 취소율이에요.'},
  {q:'.recent-sec',t:'최근 수업 기록',d:'최근 수업이 날짜순으로 있어요. 수업을 누르면 그날 기록이 바로 열려요. 위의 완료·취소·미출석·옮김 버튼을 누르면 그 상태의 수업만 남아요.'},
  {q:'.tabbar [data-v="members"]',t:'회원',d:'회원 탭에서 {{p:+ 회원}}으로 회원을 넣고, 회원 기록부에서 다음 PT를 잡아요.'}],
 members:[
  {q:'.btn',has:'+ 회원',t:'회원 넣기',d:'{{p:+ 회원}}을 누르고 회원 이름(또는 부르는 이름)과 목표를 적은 뒤 넣기를 눌러요. 넣으면 그 회원의 기록부가 바로 생겨요.'},
  {q:'.gp, .list',t:'회원 명부',d:'회원 이름을 누르면 그 회원의 기록부가 열려요. 다음 PT, 지난 수업, 총 수업 횟수, 주의사항 수를 한 줄로 봐요.'}],
 member:[
  {q:'.f-cap',has:'Ⅰ.',pair:1,t:'회원 정보',d:'첫 수업, 마지막 수업, 다음 PT, 총 수업 횟수와 회차를 한눈에 봐요.'},
  {q:'.f-cap',has:'Ⅱ.',pair:1,t:'특이사항 · 목표',d:'여기 적은 주의사항과 다음에 확인할 것은 수업 준비 화면 맨 위에 저절로 떠요. 확인한 것은 지워지지 않고 확인 완료로 남아요.'},
  {q:'.f-cap',has:'Ⅲ.',pair:1,t:'지난 PT 한눈에',d:'종목별로 최근 수업의 무게·횟수·세트를 직전 수업과 비교해요. 다음 PT 계획을 세울 때 참고해요.'},
  {q:'.rtsec',t:'무게 변화 그래프',d:'종목의 무게가 수업마다 어떻게 바뀌었는지 그래프로 봐요. 회원에게 첫 기록보다 얼마나 늘었는지 보여 줄 때 좋아요.'},
  {q:'.musmap',up:'.f-sec, .card',t:'인체도',d:'지난 PT나 최근 30일에 쓴 근육이 세트 수만큼 진하게 칠해져요. 어느 부위를 덜 했는지 볼 때 써요.'},
  {q:'.f-cap',has:'Ⅳ.',pair:1,t:'다음 PT 계획',d:'다음 PT 잡기로 날짜와 루틴을 고르면, 그 루틴의 종목이 다음 수업 준비에 미리 들어가요.'},
  {q:'.f-cap',has:'Ⅴ.',pair:1,t:'PT 일지',d:'수업을 누르면 그날 종목별 세트가 펼쳐져요. 펼친 수업에서 종목을 누르면 그 종목의 무게·횟수가 다음 PT 계획에 그대로 들어가요.'}],
 prep:[
  {q:'.pt-top',t:'수업 전에 볼 것',d:'주의사항, 다음에 확인할 것, 목표, 지난 수업 중 적혀 있는 것만 맨 위에 모여요. 14일 넘게 쉬었으면 \'n일 전\'이 주황색이에요.'},
  {q:'.prep-head',t:'표 읽는 순서',d:'왼쪽부터 지난 수업 → 오늘 → 세트(무게 × 횟수) 칸이에요. \'오늘\' 칸에는 지난번과 견준 {{up}} {{keep}} {{down}}이 보이고, 기록이 없으면 {{find}}예요.'},
  {q:'.pe-sets',t:'오늘 할 세트',d:'미리 채운 무게·횟수는 앱의 {{tag:제안}}이에요. 숫자를 누르면 고칠 수 있고, 고친 값이 오늘의 계획이 돼요.'},
  {q:'.plan-ex .judge',t:'근거',d:'\'오늘\' 칸을 누르면 제안이 어떤 기록에서 나왔는지, 계산을 자세히 봐요.'},
  {q:'.plan-ex .more',t:'종목 메뉴 {{…}}',d:'다른 종목으로 바꾸거나 역할을 바꿔요. 순서는 줄 왼쪽 ⠿를 잡고 끌어서, 빼기는 줄을 옆으로 밀어서 해요.'},
  {q:'.btn.primary',last:1,t:'수업 시작',d:'준비가 끝나면 이 버튼으로 수업 시작 화면에 가요.'}],
 start:[
  {q:'h2',has:'컨디션',up:'.card',t:'컨디션',d:'모두 평소로 골라져 있어요. 다를 때만 눌러요.'},
  {q:'h2',has:'오늘 무게·횟수',up:'.card',t:'오늘 무게·횟수',d:'수면 · 피로 · 근육통이 나쁨이면 메인 · 보조 종목의 제안이 {{cond:주황색}}으로 조금 가벼워져요. 통증은 숫자를 바꾸지 않아요.'},
  {q:'[data-act="startSession"]',t:'시작',d:'시작을 누른 시각부터 수업 시계가 가요.'}],
 live:[
  {q:'.sets',t:'세트 기록',d:'계획대로 했으면 그대로만 눌러요. 다르면 그 자리에서 숫자를 고쳐요. 앞 세트 결과로 남은 세트가 바뀌면 {{live:보라색}}이 되고, 누르면 원래 숫자로 돌릴 수 있어요.'},
  {q:'.timebar',t:'수업 시간',d:'왼쪽은 시작부터 흐른 시간(분:초), 오른쪽은 남은 세트를 다 하는 데 걸릴 예상 시간과 마무리 5분이에요. 수업 길이(설정 › 수업, 기본 60분)에서 여유가 5분보다 적으면 빨개지고, 뺄 수 있는 종목에 표시가 붙어요. 오른쪽 끝 X로 닫을 수 있어요.'},
  {q:'.next',t:'다음 종목',d:'이 종목이 끝나면 눌러서 다음 종목으로 가요. 위쪽 종목 버튼으로 아무 종목이나 골라도 돼요.'},
  {q:'.sw',t:'스톱워치',d:'휴식 시간이나 버티기 시간을 잴 때 써요. 랩을 누르면 아래에 쌓여요.'}],
 summary:[
  {q:'.gp',has:'수업 전',t:'수업 전',d:'수업 전에 고른 컨디션과 회원 말이에요.'},
  {q:'.gp',has:'한 것',t:'오늘 한 것',d:'오늘 한 세트를 지난번 같은 루틴과 나란히 봐요. 종목 줄을 누르면 고칠 수 있어요.'},
  {q:'.gp',has:'돌아보기',t:'돌아보기',d:'계획과 다른 것과 최고 기록이에요. 기대보다 덜 나온 세트는 까닭을 트레이너가 골라요.'},
  {q:'.btn.primary',last:1,t:'다음 PT 계획',d:'확인했으면 다음 PT 계획으로 넘어가요. 아무것도 안 눌러도 기록은 저장돼요.'}],
 nextplan:[
  {q:'h2',has:'1',up:'.card',t:'다음 목표',d:'목표를 넘은 종목에 표시가 있어요. 표시만 하니, 올릴 종목만 눌러요.'},
  {q:'h2',has:'다음 PT 날짜',up:'.card',t:'다음 PT 날짜',d:'다음 PT를 여기서 잡아요. 나중에 잡아도 돼요.'},
  {q:'h2',has:'확인할 것',up:'.card',t:'다음에 확인할 것',d:'다음 수업 때 확인할 것을 남기면 그 수업 준비 맨 위에 떠요.'},
  {q:'[data-act="finish"]',t:'끝내기',d:'끝내면 기록이 저장되고 다음 수업 준비가 미리 채워져요.'}],
 search:[
  {q:'.sx-box',t:'검색 칸',d:'회원·기간·종목을 섞어 말하듯 적고 찾기를 눌러요. 예: 김서연 지난달 벤치프레스, 김서연 9/15랑 9/22 비교, 지난번 하체'},
  {q:'.sx-sugg',t:'추천',d:'내 기록에서 고른 말이에요. 누르면 바로 찾아져요.'},
  {q:'.sq-row',t:'알아들은 조건',d:'문장을 회원·기간·종목·낱말로 어떻게 읽었는지예요. 생각과 다르면 문장을 고쳐 다시 찾아요. 아래 작은 글에 AI가 읽었는지, 기기 안에서 읽었는지 나와요.'},
  {q:'.fcount',up:'.scroll',t:'검색 결과',d:'저장된 기록 가운데 조건에 맞는 것만 있어요. 날짜·그날 세트·수첩에 적힌 원문이 같이 있고, 줄을 누르면 그날 수업 기록지가 열려요. 없으면 찾은 기록이 없다고만 나와요.'}],
 settings:[
  {q:'.st-prof',t:'내 계정',d:'이름은 서명 줄에 들어가요. 로그아웃도 여기 있어요.'},
  {q:'.st-row',has:'백업',t:'백업',d:'내 기록 전체를 백업 파일로 내려받거나 불러와요.'},
  {q:'.st-row',has:'세트 기준',t:'세트 기준',d:'역할마다 횟수, 여유 횟수, 세트, 휴식 시간 기준이에요. 지금 값은 기본값이에요. 트레이너 기준이 있으면 바꿔요.'},
  {q:'.st-row',has:'운동 종목',t:'운동 종목',d:'기구 눈금과 한쪽 무게, 종목의 다른 이름을 정해요. 다른 이름은 검색과 종목 고르기에서 같이 찾아요.'}]
};
const NO_COACH=['landing','auth','onboard'];
function coachKey(){const r=UI.route.name;if(r==='live'){const s=SES(UI.route.sid);return s&&s.status==='planned'?'start':'live'}return r}
function coachFind(app,st){
  let els=[...app.querySelectorAll(st.q)].filter(e=>!e.closest('.cm')&&e.getClientRects().length&&(!st.has||e.textContent.includes(st.has)));
  if(!els.length) return null; let el=st.last?els[els.length-1]:els[0];
  if(st.up&&el.closest(st.up)) el=el.closest(st.up);
  return el;
}
/* 한 화면 안에서 위아래로 옮길 때도 움직임으로 보여 준다 (D141, 15:43 '위아래 움직이는거도 애니메이션으로').
   자리는 바로 옮겨서(안내가 제자리를 재도록) 그리고, 그린 뒤 내용만 원래 자리에서 미끄러져 오게 한다(FLIP). 안내는 다 온 뒤 나타난다 */
function glideScroll(sc,dy){const b=sc.scrollTop;sc.scrollTop=b+dy;const moved=sc.scrollTop-b;if(!moved||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  Promise.resolve().then(()=>{const kids=[...sc.children];kids.forEach(k=>{k.style.transition='none';k.style.transform=`translateY(${moved}px)`});void sc.offsetHeight;
    document.querySelectorAll('#app>.tt,#app>.cm').forEach(t=>{t.classList.remove('glide');void t.offsetWidth;t.classList.add('glide')});
    requestAnimationFrame(()=>{kids.forEach(k=>{k.style.transition='transform 420ms cubic-bezier(.25,.8,.25,1)';k.style.transform=''});setTimeout(()=>kids.forEach(k=>k.style.transition=''),460)})})}
function guideAfter(){
  const app=document.getElementById('app'); app.querySelector('.cm')?.remove();
  ntPaint(); if(!UI.ntFirst&&ntOn()){UI.ntFirst=1;setTimeout(ntTick,1200)}
  // 화면이 밀려 들어오는 동안(0.38초)에는 안내를 그리지 않는다. 다 들어온 뒤 render 가 다시 부른다 (자리 재기가 어긋나지 않게)
  if(UI.rtBusy){app.querySelector(':scope>.tt')?.remove();return}
  // 첫 인사 · 따라 하기 · ? 도움말(51-tut)이 먼저. 따라 하는 동안에는 화면 안내를 띄우지 않는다
  if(tutAfter()||(S.profile&&S.profile.tut&&typeof S.profile.tut==='object')) return;
  if(!AUTH.user||S._fresh||NO_COACH.includes(UI.route.name)||UI.modal||!S.profile) return;
  const key=coachKey(); const steps=COACH[key]; S.profile.coach=S.profile.coach||{};
  if(UI.cm&&UI.cm.key!==key) UI.cm=null;
  if(UI.first&&UI.first.key!==key){clearTimeout(UI.first.t);UI.first=null}
  // 처음 여는 화면은 한 장만 (D127). 여러 장은 ? 에서 '이 화면 하나씩 짚어 보기'를 눌렀을 때만
  if(!UI.cm){if(!S.profile.coach[key]) drawFirst(key); return}
  if(!steps){UI.cm=null;return}
  const live=steps.map(st=>({st,el:coachFind(app,st)})).filter(x=>x.el);
  if(!live.length||UI.cm.i>=live.length){S.profile.coach[key]=true;save();UI.cm=null;return}
  const {st,el}=live[UI.cm.i];
  const sc=el.closest('[data-sk],.scroll');
  if(sc){const er=el.getBoundingClientRect(),sr=sc.getBoundingClientRect();if(er.top<sr.top||er.top>sr.bottom-80)glideScroll(sc,er.top-sr.top-16)}
  const ar=app.getBoundingClientRect(); const k=ar.width/app.offsetWidth||1;
  let r=el.getBoundingClientRect(); let L=r.left,T=r.top,R=r.right,B=r.bottom;
  if(st.pair&&el.nextElementSibling){const n=el.nextElementSibling.getBoundingClientRect();L=Math.min(L,n.left);R=Math.max(R,n.right);B=Math.max(B,n.bottom)}
  const W=app.offsetWidth,H=app.offsetHeight,P=6;
  let x=(L-ar.left)/k-P,y=(T-ar.top)/k-P,w=(R-L)/k+2*P,h=(B-T)/k+2*P;
  x=Math.max(4,x);y=Math.max(4,y);w=Math.min(W-4-x,w);h=Math.min(H-4-y,h);
  const CW=340,CH=170; let cx=Math.min(Math.max(12,x),W-CW-12), cy;
  if(y+h+12+CH<H) cy=y+h+12; else if(y-12-CH>0) cy=y-12-CH; else {cy=Math.max(12,Math.min(H-CH-12,y+h/2-CH/2));cx=x+w+12+CW<W?x+w+12:Math.max(12,x-12-CW)}
  const n=live.length,i=UI.cm.i;
  const div=document.createElement('div');div.className='cm';
  div.innerHTML=`<div class="cm-hole" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>
   <div class="cm-card" role="dialog" aria-label="화면 안내" style="left:${cx}px;top:${cy}px;width:${CW}px"><div class="cm-n">${i+1} / ${n}</div><b>${symFill(esc(st.t))}</b><p>${symFill(esc(st.d))}</p>
   <div class="cm-b"><button class="cm-skip" data-act="coachSkip">닫기</button><span></span>${i>0?'<button class="cm-prev" data-act="coachPrev">이전</button>':''}<button class="cm-next" data-act="coachNext">${i===n-1?'다 봤어요':'다음'}</button></div></div>`;
  app.appendChild(div);
}
ACT.coachNext=()=>{if(UI.cm)UI.cm.i++;render()};
ACT.coachPrev=()=>{if(UI.cm)UI.cm.i=Math.max(0,UI.cm.i-1);render()};
ACT.coachSkip=()=>{if(UI.cm){S.profile.coach[UI.cm.key]=true;save();UI.cm=null}render()};

/* ---------- 기록 찾기 AI (D129) ----------
   Supabase Edge Function 'jimnote-ask'(supabase/functions/jimnote-ask)가 Claude API 키를 서버 비밀값으로 들고 있다. 앱 코드에는 키가 없다.
   보내는 것: 문장(회원 이름은 검색마다 새로 섞어 매긴 '회원1' 같은 표시로 바꿈), 문장에 나온 표시 목록, 운동 종목 이름 목록, 오늘 날짜.
   보내지 않는 것: 회원 이름, 수업 기록, 메모. 돌려받은 찾기 조건은 표시를 다시 회원으로 바꾸고, 모르는 종목 id는 버린다. */
function searchAIReady(){return AUTH.mode==='cloud'&&!!AUTH.sb&&!!AUTH.user&&!AUTH.user.guest&&!AUTH.offline&&navigator.onLine!==false&&!!(AUTH.sb.functions&&AUTH.sb.functions.invoke)}
async function searchAI(q,fixedMid){
  try{
    const ids=S.members.map(m=>m.id).sort(()=>Math.random()-.5); const tag={},back={}; ids.forEach((id,i)=>{tag[id]='회원'+(i+1);back['회원'+(i+1)]=id});
    let qq=' '+q+' '; const used=[];
    for(const [k,m] of searchNameKeys()){if(qq.includes(k)){qq=qq.split(k).join(' '+tag[m.id]+' ');if(!used.includes(tag[m.id]))used.push(tag[m.id])}}
    const exercises=Object.entries(S.exercises).map(([id,e])=>({id,name:e.name,alias:e.alias||[]}));
    const {data,error}=await AUTH.sb.functions.invoke('jimnote-ask',{body:{q:qq.trim().replace(/\s+/g,' '),members:used,exercises,today:todayIso()}});
    if(error||!data||!data.ok||!data.cond) return null;
    const c=data.cond, okEx=a=>(Array.isArray(a)?a:[]).filter(id=>S.exercises[id]), okD=t=>/^\d{4}-\d{2}-\d{2}$/.test(t||'')?t:'';
    const mids=(c.members||[]).map(t=>back[t]).filter(Boolean); if(fixedMid&&!mids.length) mids.push(fixedMid);
    const exact=okEx(c.exact), similar=okEx(c.similar).filter(id=>!exact.includes(id));
    let said=String(c.note||''); for(const [t,id] of Object.entries(back).sort((a,b)=>b[0].length-a[0].length)) said=said.split(t).join(M(id).code);
    /* 서버 함수가 아직 days·parts·last 를 모르는 판(2026-12-02 전 배포)이면 그 셋은 기기 안 규칙으로 읽은 것을 쓴다 */
    const old=!('days' in c), rule=old?searchParse(q,fixedMid):null;
    const days=old?rule.days.slice():[...new Set((Array.isArray(c.days)?c.days:[]).map(okD).filter(Boolean))].slice(0,8);
    const parts=old?rule.parts.slice():(Array.isArray(c.parts)?c.parts:[]).filter(x=>S_PARTS.includes(x));
    const last=old?rule.last:c.last===true;
    const one=days.length===1?days[0]:'';
    return {mids:[...new Set(mids)],from:one||(days.length?'':okD(c.from)),to:one||(days.length?'':okD(c.to)||okD(c.from)),days:days.length>1?days:[],parts,last,exact,similar,words:(c.words||[]).map(String).filter(w=>w&&!/^회원\d+$/.test(w)&&!S_PARTS.includes(w)&&!(old&&(S_STOP.has(w)||/^(지난\s*번|저번|비교)/.test(w)||/\d{1,2}\s*\/\s*\d{1,2}|\d+\s*월\s*\d+\s*일/.test(w)))).slice(0,8),how:'ai',said};
  }catch(e){console.warn('searchAI',e);return null}
}

/* ---------- 알림 (D140, 2026-12-01 이현아님 레퍼런스) ----------
   맨 위 오른쪽 종 = 곧(30분 안) 시작할 PT. 아직 안 본 수를 빨간 숫자로. 메시지 = 아직 저장 안 된 PT(수업 중인 채로 둔 것,
   시작 시간 + 수업 시간이 지났는데 시작 안 한 것)가 있으면 빨간 점. 누르면 오른쪽에서 드로어가 나온다(15:43 '뱃지는 누르면 드로어로').
   새로 생긴 알림은 우측 하단에 잠깐(5초) 뜬다. 1개면 그 글, 2개 이상이면 '새 알림이 N개 있어요'. 따라 하는 동안은 띄우지 않는다.
   본 것·띄운 것은 이 기기에만 남긴다(localStorage 'jimnote-nt:'+계정). 나중에 폰·아이패드 알림으로 바꿀 자리 */
const NT_SOON=30;
const ntKey=()=>'jimnote-nt:'+(AUTH.user?AUTH.user.id:'x');
function ntState(){let o={};try{o=JSON.parse(LS.get(ntKey())||'{}')||{}}catch(e){}o.seen=o.seen||{};o.shown=o.shown||{};return o}
function ntStore(o){LS.set(ntKey(),JSON.stringify(o))}
function startAt(s){if(!s||!/^\d{4}-\d{2}-\d{2}$/.test(s.date||''))return null;const [y,mo,d]=s.date.split('-').map(Number);const [h,mi]=/^\d{1,2}:\d{2}$/.test(s.time||'')?s.time.split(':').map(Number):[23,59];return new Date(y,mo-1,d,h,mi)}
const ntOn=()=>!!(AUTH.user&&S&&!S._fresh&&S.sessions);
function ntSoon(){if(!ntOn())return [];const now=Date.now();
  return S.sessions.filter(s=>s.status==='planned'&&/^\d{1,2}:\d{2}$/.test(s.time||'')&&M(s.memberId)).map(s=>({s,min:Math.ceil((startAt(s)-now)/60000)})).filter(x=>x.min>=0&&x.min<=NT_SOON).sort((a,b)=>a.min-b.min)
    .map(({s,min})=>({id:`soon:${s.id}:${s.date}T${s.time}`,sid:s.id,k:'bell',text:`${M(s.memberId).code} PT가 ${min?min+'분 뒤에':'곧'} 시작해요`,sub:`${mdw(s.date)} ${s.time} · ${splitName(s)}`}))}
function ntUnsaved(){if(!ntOn())return [];const now=Date.now(),open=UI.route&&UI.route.sid;
  return S.sessions.filter(s=>M(s.memberId)&&s.id!==open&&(s.status==='in_progress'||(s.status==='planned'&&startAt(s)&&now-startAt(s)>classMin()*60000))).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0)
    .map(s=>({id:'uns:'+s.id,sid:s.id,k:'msg',text:`${M(s.memberId).code} PT ${s.status==='in_progress'?'기록을 끝내지 않았어요':'기록이 없어요'}`,sub:`${mdw(s.date)}${s.time?' '+s.time:''} · ${splitName(s)}`}))}
function ntBadges(){const st=ntState();return {bell:ntSoon().filter(x=>!st.seen[x.id]).length,msg:ntUnsaved().length}}
const tutBusy=()=>!!(S&&S.profile&&S.profile.tut&&typeof S.profile.tut==='object');
function ntTick(){
  if(!ntOn())return;
  const nav=document.querySelector('#app>nav .nav-r');if(nav&&typeof navExtra==='function'){const h=navExtra();if(nav.innerHTML!==h)nav.innerHTML=h}
  if(tutBusy()||UI.route.name==='live')return;
  const st=ntState();const fresh=[...ntSoon(),...ntUnsaved()].filter(x=>!st.shown[x.id]);
  if(!fresh.length)return;fresh.forEach(x=>st.shown[x.id]=1);ntStore(st);
  UI.nt={text:fresh.length===1?fresh[0].text:`새 알림이 ${fresh.length}개 있어요`,k:fresh.length===1?fresh[0].k:'bell',until:Date.now()+5000};ntPaint();
  clearTimeout(UI.ntT);UI.ntT=setTimeout(()=>{UI.nt=null;ntPaint()},5000)}
/* 우측 하단 알림: 다시 그려도(render) 남도록 guideAfter 에서 다시 붙인다. 누르면 드로어, 다른 곳을 누르면 사라진다 */
function ntPaint(){const app=document.getElementById('app');const old=app.querySelector(':scope>.nt-toast');const n=UI.nt&&Date.now()<UI.nt.until?UI.nt:null;
  if(!n){if(old){old.classList.add('out');setTimeout(()=>old.remove(),200)}return}
  const h=`<button class="nt-toast" data-act="ntOpen" data-v="${n.k}"><span class="nt-ic">${NAV_IC[n.k]}</span><span>${esc(n.text)}</span></button>`;
  if(old&&old.outerHTML===h)return;if(old)old.remove();app.insertAdjacentHTML('beforeend',h)}
ACT.ntOpen=d=>{UI.nt=null;const k=d.v==='msg'?'msg':'bell';if(k==='bell'){const st=ntState();ntSoon().forEach(x=>st.seen[x.id]=1);ntStore(st)}UI.modal={type:'ntDrawer',k};render()};
ACT.ntGo=d=>{const s=SES(d.sid);UI.modal=null;if(s)go(openSessionRoute(s),{sid:s.id});else render()};
MOD.ntDrawer=o=>{const bell=o.k!=='msg';const xs=bell?ntSoon():ntUnsaved();const b=ntBadges();
  return `<div class="dw-hd"><h3>알림</h3><button class="dw-x" data-act="closeModal" aria-label="닫기">✕</button></div>
  <div class="dw-tabs" role="tablist"><button role="tab" class="${bell?'on':''}" data-act="ntOpen" data-v="bell">곧 시작할 PT</button><button role="tab" class="${bell?'':'on'}" data-act="ntOpen" data-v="msg">저장 안 된 PT${b.msg?' <i></i>':''}</button></div>
  <div class="dw-list">${xs.map(x=>`<button class="dw-i" data-act="ntGo" data-sid="${x.sid}"><span class="dw-ic">${NAV_IC[x.k]}</span><span class="dw-t"><b>${esc(x.text)}</b><small>${esc(x.sub)}</small></span><span class="dw-go">›</span></button>`).join('')}</div>`};

/* ---------- 시작 ---------- */
function webBoot(){
  document.body.classList.add('full','web');
  let day=realToday(); S.today=day;
  UI.route={name:'landing'};
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
  authInit().then(()=>{if(AUTH.user)return enterAccount();if(LS.get('jimnote-guest-on')==='1')return enterGuest();if(/type=recovery/.test(location.hash))return;render({noSave:true})}).catch(e=>{console.error(e);render({noSave:true})});
  const roll=()=>{const t=realToday();if(t!==day){day=t;S.today=t;if(!S._fresh)save();if(!UI.modal&&!UI.edit)render()}};
  document.addEventListener('pointerdown',e=>{if(UI.nt&&!(e.target.closest&&e.target.closest('.nt-toast'))){UI.nt=null;ntPaint()}},true);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)roll();else if(AUTH.mode==='cloud'&&AUTH.user&&!AUTH.user.guest&&LS.get(dataKey(AUTH.user.id)+'-dirty')){clearTimeout(pushT);pushCloud()}});
  setInterval(()=>{roll();const a=document.activeElement;if(UI.route.name==='live'&&!UI.modal&&!UI.edit&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render();ntTick()},30000);
  document.getElementById('app').addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.matches&&ev.target.matches('[data-d^="au-"]')){const b=document.querySelector('#app [data-act="doAuth"],#app [data-act="setNewPw"]');if(b)b.click()}});
}
