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
  if(/not authorized/i.test(m)) return '이 이메일로는 아직 메일을 보낼 수 없어요. GYMNOTE 관리자에게 알려 주세요';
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
    if(!st||st.v!==3||!Array.isArray(st.members)||!Array.isArray(st.sessions)||!st.exercises){toast('GYMNOTE 백업 파일이 아니에요');return}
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
       stItem(stIcon('upload'),'백업 파일 불러오기','GYMNOTE에서 받은 .json 파일로 기록을 바꿔요.',`<label class="btn small">불러오기<input type="file" accept="application/json,.json" data-on="importFile" style="display:none"></label>${before?btn('불러오기 전으로','undoImport',null,'small ghost'):''}`),
       '',cloud?'기록은 내 계정에만 저장돼요. 다른 트레이너는 볼 수 없어요.':'기록은 이 기기의 이 브라우저에만, 이 계정 몫으로 따로 저장돼요. 브라우저 기록을 지우거나 기기를 바꾸면 기록이 사라지니, 가끔 백업 파일을 받아 두세요.')+
     stGroup('',stItem(stIcon('trash','bad'),'내 기록 모두 지우기','이 계정의 회원과 수업 기록을 모두 지우고 처음 설정으로 가요. 되돌릴 수 없어요.',UI.confirmReset?`${btn('지우기','reset',null,'small danger')}${btn('아니요','confirmReset',{v:0},'small')}`:btn('지우기','confirmReset',{v:1},'small danger'),'danger'))},
   about:{ic:['info'],t:'앱 정보',sub:`GYMNOTE ${APP_VER}`,body:()=>
     stGroup('',stItem('','버전',`GYMNOTE ${APP_VER}`)+stItem('','화면 기준','아이패드 9세대 (1080 × 810)')+stItem('','인터넷 없이','한 번 연 뒤에는 인터넷 없이도 열려요'))},
   logout:{t:'로그아웃',head:()=>`<button class="st-row st-out" data-act="logout"><span class="st-tx"><b>로그아웃</b></span></button>`}
  };
  if(guest){ // 둘러보기 중: 계정 칸은 계정 만들기로, 로그아웃은 처음 화면으로
   o.account={ic:['user'],t:'내 계정',sub:'',
    head:on=>`<button class="st-prof${on?' on':''}" data-act="setSec" data-v="account"><span class="st-av st-kb">${kb1Char(30)}</span><span class="st-tx"><b>둘러보기 중</b><span>계정 없이 이 기기에 저장</span></span><span class="st-chev">›</span></button>`,
    body:()=>`<div class="st-hero"><span class="st-av big st-kb">${kb1Char(52)}</span><b>둘러보기 중</b>${S.members.length?`<span>${carryText(S.members.length,S.sessions.length,'이가')} 이 기기에 있어요</span>`:''}</div>`+
     stGroup('',stItem(stIcon('user'),'계정 만들기','계정을 만들면 지금까지 넣은 회원과 수업을 그대로 옮겨요. 다른 기기에서도 이어서 써요.',btn('계정 만들기','goAuth',{v:'signup'},'small primary'))+
       stItem(stIcon('user'),'이미 계정이 있어요','로그인하면 그 계정의 기록이 열려요. 둘러보며 넣은 기록은 이 기기에 그대로 남아요.',btn('로그인','goAuth',{v:'login'},'small')),'','둘러보기 기록은 이 기기의 이 브라우저에만 있어요.')};
   o.logout={t:'처음 화면으로',head:()=>`<button class="st-row st-out" data-act="logout"><span class="st-tx"><b>처음 화면으로</b></span></button>`}}
  return o;
}

/* ---------- 화면: 소개 ---------- */
/* 소개 페이지 (D148, 2026-12-02 이현아 "이부분을 이제 방금 레퍼런스처럼 바꿀거야"):
   Woday(woday.app) 실측 구조를 따른다 — 검은 바탕 + 폭 1200·모서리 60 흰 카드, 제품 화면이 카드 끝에서 잘림,
   회색 알약 칩, 작은 카드 3개, 오른쪽 FAQ(+ → ×), 나타날 때 아래 30px에서 올라옴(약 1초).
   Woday의 글·그림·캐릭터는 쓰지 않는다. 그림은 GYMNOTE 실제 화면(수첩 기록, 코드 이름, test/landing-img.js).
   GYMNOTE에 없는 것(상, 별점, 사용자 수, 가격, 연동)은 넣지 않는다.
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
  ['가입 없이 먼저 써 볼 수 있나요?','네. \'가입 없이 써 보기\'를 누르면 가입 없이 바로 시작합니다. 넣은 회원과 수업은 이 기기의 브라우저에 저장되고, 나중에 계정을 만들면 그대로 옮겨집니다.'],
  ['내 회원 기록은 누가 볼 수 있나요?','로그인한 트레이너 본인만 봅니다. 같은 센터의 트레이너라도 다른 계정이면 내 회원 기록을 볼 수 없습니다.'],
  ['아이패드에서 앱처럼 쓸 수 있나요?','아이패드 9세대 화면(1080 × 810)을 기준으로 만들었습니다. 사파리에서 공유(□↑) → \'홈 화면에 추가\'를 누르면 주소창 없이 앱처럼 열리고, 한 번 연 뒤에는 인터넷이 없어도 열립니다.'],
  ['다른 기기에서도 이어서 쓸 수 있나요?','같은 이메일로 로그인하면 아이패드와 노트북 어디서든 같은 기록이 열립니다. 방법은 설정 → 도움말 → \'다른 기기에서 사용하는 방법\'에 있습니다.'],
  ['기록을 따로 보관할 수 있나요?','설정 → 백업에서 \'내려받기\'를 누르면 회원과 수업 기록 전체가 .json 파일 하나로 저장됩니다. \'불러오기\'로 그 파일을 다시 넣을 수 있습니다.'],
  ['AI 검색은 어떻게 찾나요? 회원 기록이 AI로 가나요?','검색 칸에 \'김서연 지난달 벤치프레스\'처럼 말하듯 적으면 AI가 문장을 회원·기간·종목·부위 같은 찾기 조건으로만 바꿉니다. 회원 이름은 검색할 때마다 \'회원1\' 같은 표시로 바꿔 보내고, 수업 기록과 메모는 보내지 않습니다. 기록을 찾아 보여 주는 일은 기기 안에서 하므로, 저장된 기록만 나오고 없는 기록을 만들지 않습니다. AI에 연결되지 않을 때는 규칙으로 같은 조건을 찾습니다.'],
  ['종이 수첩 기록도 옮길 수 있나요?','네. 수첩에 적은 무게·횟수·메모를 수업 기록으로 옮기면, 그 기록이 다음 PT 초안의 근거가 됩니다. 기록에 없는 숫자를 지어내 채우지 않습니다.']];
/* 소개 페이지 v2 (2026-12-09 이현아: Woday에서 좋았던 다섯 부분을 보며 다시, 키컬러 회색).
   Woday의 빨간 캐릭터 자리 = 회색 GYMNOTE 케틀벨(앱 아이콘과 같은 픽셀 모양), 검은 버튼은 그대로 검정.
   첫 카드 = Woday 마지막 권유 카드 모양(가운데 제목·버튼, 큰 캐릭터 위로 실제 화면), 기능 카드 = Woday 기능 카드 모양(왼쪽 위 작은 제목, 칩, 아래로 잘린 화면; 12/09 15:49 이현아: 카드마다 케틀벨은 필요 없음),
   시작 카드 = Woday 가격 카드 모양(캐릭터가 카드 위로 고개를 내밂, 체크 목록. 가격은 없으니 넣지 않음), 자주 묻는 질문·아래 줄 = Woday 모양(아래 줄에서 큰 캐릭터가 올라옴). */
/* 소개 페이지 v6 (D180, 2026-12-10 이현아 '넣어줘'): 깔린 홈페이지 스킬 + copywriting 스킬로 다시. 'AI'는 실제로 AI를 쓰는 기록 검색에만,
   회원 유형별 첫 중량(D175) 카드 추가(그림 img/landing/type.jpg = jimnote/첫운동중량-D175/src/cap.js 05번, 사진용 '예시 회원'), 첫 화면 버튼 하나 + 근거 한 줄(수첩 기록 157회·회원 6명),
   큰 한 줄 문장 '기억 대신 기록으로', 케틀벨 작게 */
const LW_GRAY='#868e96';
const lwChar=(px,cls='')=>kb1Char(px,'lw-char'+(cls?' '+cls:''));  /* D184: 홈페이지 캐릭터 = 새 K1 케틀벨 */
const lwIcon=px=>kb1Icon(px);  /* D184: 홈페이지 로고 = 새 앱 아이콘(K1) */
/* 소개 페이지 v7 (D185 시안, 2026-12-11 이현아 'cue 홈페이지처럼'): cue.im/ko 2026-12-11 실측을 따른다.
   흰 바탕, 본문 폭 1032, 구역 위아래 80, 큰 제목 64/590, 구역 제목 40/590 #34322d, 작은 설명 16 #858481,
   타일·영상·마지막 권유 칸 #f4f4f4 모서리 24, 예시 카드 320×209 흰색·테두리 rgba(0,0,0,.12)·모서리 24, 세 줄이 270~283초에 한 바퀴씩 옆으로 흐름(가운데 줄은 반대로).
   영상 자리는 이현아가 모션그래픽을 따로 넣음(지금은 빈 칸). 캐릭터 = K1 케틀벨(D184), 마지막 칸 무더기 색 = 설정의 키 색상 7가지(D165). */
const CU_EX={
 prep:['수업 준비',[['🏋️','다음 수업 종목마다 지난번 무게·횟수로 오늘 세트를 채워 주세요.'],['📚','채운 숫자마다 어떤 기록과 어떤 연구를 근거로 했는지 같이 보여 주세요.'],['📅','마지막 수업이 2주 넘게 지난 회원은 따로 표시해 주세요.'],['🧪','처음 온 회원이에요. 5회 시험 세트로 첫 무게를 찾을게요.'],['⏱️','오늘 수업이 몇 분 걸릴지 미리 계산해 주세요.'],['⚠️','주의사항이랑 지난번 메모를 수업 전에 한 번에 보여 주세요.']]],
 live:['수업 중',[['😴','수면·피로·근육통·통증을 고르면 오늘 숫자를 맞춰 주세요.'],['🔁','앞 세트 결과로 남은 세트를 다시 맞춰 주세요.'],['✅','이 세트는 계획 그대로 했어요. 바로 확정할게요.'],['🩹','어깨가 아프대요. 이 세트에 통증 표시해 주세요.'],['🚫','기구가 없어서 이 종목은 빼요. 이유도 남겨 주세요.'],['🎯','시험 세트 끝났어요. 남은 세트에 후보 무게를 채워 주세요.']]],
 done:['마무리',[['🗒️','오늘 종목마다 계획이랑 실제를 한 표로 정리해 주세요.'],['📈','지난번보다 오른 것, 내린 것, 같은 것을 표시해 주세요.'],['🙋','회원에게 오늘 수업 기록을 보여 줄게요.'],['🗓️','다음 PT를 다음 주 화요일 저녁 7시로 잡아 주세요.'],['➡️','오늘 한 종목을 전부 다음 PT에 넣어 주세요.'],['📄','수업 기록지를 회원 기록부 양식으로 보여 주세요.']]],
 find:['기록 찾기',[['🔍','9/15랑 9/22 수업 나란히 비교해 줘.'],['🦵','지난번 하체 뭐 했지?'],['🏋️','지난달 벤치프레스 기록 찾아 줘.'],['🔤','덤벨 벤치를 다른 이름으로 적은 기록도 같이 찾아 줘.'],['🗂️','이번 달에 등 운동 한 날만 모아 줘.']]],
 mem:['회원 관리',[['🪪','첫 수업일, 회차, 마지막 수업을 회원 기록부 맨 위에 보여 주세요.'],['📌','무릎 수술 이력은 특이사항에 넣어 둘게요.'],['📊','최근 30일 출석·미출석·취소를 한눈에 보여 주세요.'],['📒','수첩에 적어 둔 지난 기록을 옮길게요. 다음 PT 근거로 써 주세요.'],['💾','회원 기록을 파일로 내려받아 따로 보관할게요.'],['💻','아이패드랑 노트북에서 같은 기록을 열게요.']]]};
const CU_FLOW=[['today','일정','오늘 수업과 최근 30일 출석·미출석·취소를 봅니다.','today'],['members','회원 기록부','지난 수업마다 종목별 세트와 다음 PT 계획이 표로 있습니다.','member'],['class','수업','앞 세트를 마치면 남은 세트 숫자가 다시 맞춰집니다.','live'],['done','마무리','계획한 무게와 실제로 한 무게를 한 표에 남깁니다.','summary'],['search','기록 검색','\'9/15랑 9/22 비교\'처럼 적으면 두 날짜를 나란히 놓습니다.','search']];
/* D193 시안: 소개 영상(M5)과 같은 케틀벨 색 (청록·보라·분홍·노랑·주황·파랑 + GYMNOTE 회색) */
const HP_KB=['#0b7a80','#9b51e0','#e5486f','#e0a100','#d97706','#2f7fe0','#868e96'];
const CU_IC={'🔒':'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5"/>','📱':'<rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="M11 18h2"/>','🏋️':'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>','📚':'<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>','📅':'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M12 13.5v3"/>','🧪':'<path d="M9 3h6M10 3v6l-5.2 8.8A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-3.2L14 9V3"/><path d="M7.5 15h9"/>','⏱️':'<circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.5l2 1.5M10 3h4"/>','⚠️':'<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2v.3"/>','😴':'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>','🔁':'<path d="M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3"/>','✅':'<circle cx="12" cy="12" r="8.5"/><path d="m8 12.3 2.7 2.7L16 9.5"/>','🩹':'<path d="M19.5 12.5 12 20l-7.5-7.5A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 7.5 6.1z"/><path d="M8 12.5h2.5l1.2-2.5 1.6 5 1.2-2.5H16"/>','🚫':'<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>','🎯':'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>','🗒️':'<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>','📈':'<path d="M3.5 20.5h17"/><path d="m4.5 16 5-5 3.5 3.5L20 7.5M15 7.5h5v5"/>','🙋':'<circle cx="12" cy="8" r="3.5"/><path d="M5 20.5a7 7 0 0 1 14 0"/>','🗓️':'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 12.5v5M9.5 15h5"/>','➡️':'<path d="M4 12h15M13 6l6 6-6 6"/>','📄':'<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/>','🔍':'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>','🦵':'<path d="M8 3.5h8M8 9h8M8 14.5h8M8 20h5"/><circle cx="4.5" cy="3.5" r=".6"/><circle cx="4.5" cy="9" r=".6"/><circle cx="4.5" cy="14.5" r=".6"/>','🔤':'<path d="m4 19 5-14 5 14M5.8 14h6.4M16 12.5h4M16 16.5h4"/>','🗂️':'<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>','🪪':'<rect x="3" y="5.5" width="18" height="13" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.8 16a2.8 2.8 0 0 1 5.4 0M14 10h4M14 13.5h4"/>','📌':'<path d="M9 3.5h6l-1 5 3.5 3.5h-11L10 8.5zM12 12v8.5"/>','📊':'<path d="M3.5 20.5h17M7 17v-5M12 17V7M17 17v-8"/>','📒':'<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 3.5v17M12 8h4M12 11.5h4"/>','💾':'<path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5M4 17v2.5h16V17"/>','💻':'<rect x="4.5" y="5" width="15" height="10.5" rx="1.5"/><path d="M2.5 19h19"/>'};
const CU_TABC={prep:1,live:2,done:3,find:6,mem:0}; /* 탭마다 색 하나 (기능 구역 색과 같게) */
/* D195 v2 (12/12 19:01 이현아 '케틀벨이 너무 많아 무서워 아이콘으로, 요소를 누르면 다른 것들이 떠야 해'): 고른 단계의 카드만 3 × 2 칸에. 아이콘 = 선 아이콘 */
const cuCards=k=>{ /* 12/12 19:08 이현아 'cue 레퍼런스처럼': cue와 같이 세 줄이 옆으로 흐르고(가운데 줄 반대), 고른 단계의 카드만 줄마다 다른 순서로 흐른다 */
  const L=CU_EX[k][1], c=HP_KB[CU_TABC[k]];
  return [0,2,4].map((o,r)=>{const row=[...L.slice(o),...L.slice(0,o)];return `<div class="cu-row"><div class="cu-track${r===1?' rev':''}">${[...row,...row].map(([e,t])=>`<div class="cu-ex" style="--k:${c}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${CU_IC[e]||''}</svg></i><p>${t}</p></div>`).join('')}</div></div>`}).join('')};
/* D195 시안 (2026-12-12 이현아 '구체안에 맞춰 홈페이지 만들어줘'): cue처럼 영상 순서 = 페이지 순서.
   구역마다 [작은 케틀벨 + 기능 이름] → 기능 설명 제목 → 모눈종이 위 흰 아이패드(실제 화면, 사진용 임시 이름) → 기능 카드 3~4개.
   첫 문장 = 마지막 문장 = 영상 끝 문장. 앱에 없는 기능·숫자는 넣지 않는다. */
/* 12/12 19:15 이현아 '흐름에 따라 요소들이 이어지게': 구역 순서 = 트레이너가 하루를 쓰는 순서(일정 → 수업 준비 → 수업 중 → 기록지 → 안내서 → 기록부 → 검색).
   구역 사이에 다음 화면으로 넘어가는 실제 버튼·동작(nx)을 적고, 화면 번호는 위에서 아래 순서 */
const CU_SEC=[
 {id:'today',k:5,eb:'일정',h:'오늘 수업할 회원이 시간 순서대로 나옵니다',p:'일정에서 회원을 눌러 수업 준비를 시작합니다.',img:[['today','일정'],['members','회원 목록']],nx:'회원을 누르면',
  pts:[['오늘 PT 수업',[0,40,30],'시간 순서로 놓이고, 마지막 수업이 며칠 전인지 함께 나옵니다.'],['최근 30일',[0,88,23],'완료·취소·미출석과 출석률을 옆에서 봅니다.'],['회원 목록',[1,32,30],'회원마다 목표, 다음 PT, 마지막 수업이 한 줄입니다.']]},
 {id:'prep',k:1,eb:'수업 준비',h:'지난 기록으로 오늘 세트를 채워 둡니다',p:'종목마다 지난 수업 기록이 옆에 있고, 오늘 할 세트가 미리 들어가 있습니다.',say:'제안은 GYMNOTE가, 확정은 트레이너가.',img:[['prep','수업 준비'],['basis','무게·횟수 근거']],nx:'\'수업 시작\'을 누르면',
  pts:[['오래 쉰 회원',[0,33,24],'마지막 수업이 14일 넘게 지났으면 날짜가 주황색으로 표시됩니다.'],['처음 하는 종목',[0,93,31],'기록이 없는 종목은 무게를 지어내지 않고 5회 시험 세트를 넣습니다.'],['근거 보기',[1,50,58],'칸을 누르면 어느 기록과 어느 연구 기준으로 이 숫자를 냈는지 나옵니다.']]},
 {id:'live',k:2,eb:'수업 중',h:'세트마다 한 번 누르면 기록이 됩니다',p:'계획대로 했으면 \'그대로\'를 누르고, 다르게 했으면 숫자만 고칩니다.',img:[['live','수업 중'],['type','시험 세트']],nx:'\'끝내기\'를 누르면',
  pts:[['컨디션',[0,10,22],'수면·피로·근육통·통증을 고르면 오늘 숫자가 맞춰집니다.'],['남은 세트',[0,80,32],'앞 세트 결과에 따라 남은 세트 숫자가 다시 맞춰집니다.'],['종목 빼기',[0,62,42],'옆으로 밀면 빠지고, 이유(시간·컨디션·통증·기타)를 남길 수 있습니다.'],['시험 세트',[1,10,32],'5회 시험 세트를 마치면 남은 세트에 후보 무게가 채워집니다.']]},
 {id:'next',k:3,eb:'수업 기록지',h:'오늘 기록이 다음 수업 준비로 이어집니다',p:'종목마다 계획과 실제가 한 표에 남고, 다음 수업 준비의 \'지난 수업\' 칸이 이 표에서 채워집니다.',img:[['summary','수업 기록지'],['prep','다음 수업 준비']],arrow:1,nx:'\'회원에게 보여 주기\'를 누르면',
  pts:[['다음 PT에 넣기',[0,88,42],'종목 하나씩, 또는 전체를 다음 PT에 넣습니다.'],['계획과 실제',[0,57,58],'계획한 무게, 실제로 한 무게, 메모가 세트마다 남습니다.']]},
 {id:'show',k:4,eb:'회원 안내서',h:'회원에게 보여 줄 결과 안내서가 따로 있습니다',p:'오늘 한 세트를 지난번 같은 세트와 견줘, 바뀐 것만 표시합니다.',img:[['show','PT 운동 결과 안내서']],nx:'수업이 끝날 때마다',
  pts:[['오늘의 결과',[0,50,46],'종목·세트마다 오늘 무게와 지난번 무게가 나란히 나옵니다.'],['운동 기록',[0,40,80],'종목별 무게 흐름을 1개월부터 전체까지 봅니다.'],['넣지 않는 것',null,'메모, 주의사항, 트레이너 판단은 안내서에 넣지 않습니다.']]},
 {id:'chart',k:0,eb:'회원 기록부',h:'회원 한 명의 기록이 한 장에 쌓입니다',p:'회원 정보, 특이사항, 목표, 지난 PT가 회원 기록부 한 장에 모입니다.',img:[['member','회원 기록부']],nx:'지난 기록이 필요할 때',
  pts:[['회원 정보',[0,40,25],'첫 수업일, 회차, 마지막 수업, 다음 PT가 맨 위에 있습니다.'],['특이사항·목표',[0,13,43],'적어 둔 주의할 점과 목표는 수업 준비 맨 위에 다시 나옵니다.'],['PT 일지',[0,50,74],'지난 수업마다 종목, 세트, 바뀐 점, 다음 PT 계획이 한 줄씩 쌓입니다.'],['다음 PT 잡기',null,'날짜와 시간을 고르면 수업 길이(30·50·60·90분)에 맞춰 끝나는 시간이 정해집니다.'],['루틴 틀',null,'자주 하는 종목 묶음을 틀로 두고, 분할 순서대로 돌립니다.']]},
 {id:'search',k:6,eb:'기록 검색',h:'기록을 말하듯 적어 찾습니다',p:'위 막대의 검색에서 \'9/15랑 9/22 비교\'처럼 적으면 두 날짜의 기록을 나란히 놓습니다.',img:[['search','기록 검색']],
  pts:[['말하듯 적기',[0,36,20],'회원 이름은 \'회원1\'처럼 바꿔 보내고, 수업 기록과 메모는 보내지 않습니다.'],['알아들은 조건',[0,12,34],'AI는 적은 문장을 회원·기간·종목·부위 조건으로만 바꿉니다.'],['있는 기록만',[0,50,52],'찾기는 기기 안에서 하므로 저장된 기록만 나옵니다.']]}];
const CU_TRUST=[['🙋','가입 없이 써 보기','이메일 없이 바로 시작합니다. 나중에 계정을 만들면 그동안 넣은 회원과 수업이 계정으로 옮겨집니다.'],['🔒','나만 보는 기록','회원 기록은 로그인한 트레이너 본인만 볼 수 있습니다. 같은 센터 트레이너도 열 수 없습니다.'],['📱','아이패드 홈 화면에','홈 화면에 추가하면 주소창 없이 앱처럼 열리고, 한 번 연 뒤에는 인터넷이 끊겨도 열립니다.'],['💾','파일로 백업','설정 → 백업에서 회원과 수업 기록 전체를 파일 하나로 내려받고, 다시 불러옵니다.']];
const CU_FAQ=[
 [LW_FAQ[0][0],LW_FAQ[0][1]+' \'그대로\'를 누르거나 숫자를 고친 세트만 기록이 됩니다.'],
 [LW_FAQ[1][0],'회원을 넣을 때 고른 유형(처음 운동, 쉬다가 다시, 꾸준히 운동, 고령·몸 기능 확인)에 따라 세트와 횟수가 달라집니다. 무게는 같은 종목의 최근 기록이나 그날 5회 시험 세트에서만 냅니다. 시험 세트를 마치면 남은 세트에 후보 무게가 채워지고, 통증을 표시한 세트에서는 후보를 내지 않습니다. 트레이너는 근거를 확인해 최종 확정합니다.'],
 ['수업 중에 계획과 다르게 하면 어떻게 되나요?','그 세트의 무게·횟수만 고치면 실제로 한 숫자로 남고, 남은 세트가 다시 맞춰집니다. 수업 기록지에는 계획과 실제가 함께 남습니다.'],
 LW_FAQ[2],
 ['내 회원 기록은 누가 보고, 어디서 열 수 있나요?',LW_FAQ[3][1]+' '+LW_FAQ[5][1]],
 LW_FAQ[4],LW_FAQ[6],LW_FAQ[8]];
/* 12/31 13:31 이현아 '유형을 누르면 자주 묻는 질문의 유형별 답으로: 근거를 고른 이유, 근거 내용, 어떻게 적용되는지'. 내용은 10-data.js TYPE_PLAN·SPLIT_NOTE·BASE_ROUTINES 주석, D175 문서와 같게 */
const tyA=(why,what,how)=>`<dl class="cu-tyqa"><dt>고른 이유</dt><dd>${why}</dd><dt>근거 내용</dt><dd>${what}</dd><dt>적용</dt><dd>${how}</dd></dl>`;
const CU_TYFAQ=[
 ['new','처음 운동',tyA('처음 근력 운동을 시작하는 사람의 기준을 따로 내놓은 미국심장협회(AHA) 2023 과학 성명과, 미국스포츠의학회(ACSM) 2026 근력 운동 지침을 씁니다.','처음에는 한 종목 8~12회, 1~3세트, 1RM의 40~60% 강도로 시작합니다(AHA 2023). 종목당 2세트 이상, 힘이 2~3회 남았을 때 멈춥니다(ACSM 2026).','2세트 · 8~12회로 채우고 여유를 1회 더 둡니다. 루틴은 주 2~3회 전신 2분할입니다(ACSM 2009, WHO 2020).')],
 ['back','쉬다가 다시',tyA('쉰 기간만으로 세트·횟수를 정하는 공인 기준을 찾지 못했습니다. 그래서 숫자를 지어내 바꾸지 않습니다.','쉰 이유와 지금 증상을 먼저 확인하고, 그날 시험 세트로 다시 정합니다.','세트·횟수는 그대로 두고, 무게는 최근 기록이나 5회 시험 세트로 정합니다. 루틴은 전신 2분할입니다.')],
 ['steady','꾸준히 운동',tyA('운동 경험에 따라 처음·중급·상급의 분할을 나눠 제시한 ACSM 2009 입장문을 씁니다.','중급은 주 3회 전신 또는 주 4회 상·하체로 나눠 합니다(ACSM 2009).','유형으로 바꾸는 숫자는 없고 지난 기록을 그대로 따라갑니다. 루틴은 상·하체 2분할입니다.')],
 ['older','고령·몸 기능 확인',tyA('고령자의 근력 운동 기준을 따로 정리한 미국체력관리학회(NSCA) 2019 입장문과 ACSM 2026을 씁니다.','10~15회, 실패까지 가지 않게 하고, 처음에는 1RM의 20~30%로 시작합니다. 처음이거나 몸이 약한 고령자는 머신이 좋습니다(NSCA 2019).','1세트부터 10~15회, 힘이 3회 이상 남게 채웁니다. 루틴은 전신 2분할에 머신 위주입니다.')]];
const cuPad=([f,a],c='',mk='')=>`<div class="cu-ipad${c}"><div class="cu-scr"><img src="img/landing/${f}.jpg" alt="GYMNOTE ${a} 화면" loading="lazy" decoding="async">${mk}</div></div>`;
const cuMk=(o,i)=>o.pts.map(([t,m],j)=>m&&m[0]===i?`<span class="cu-mk" data-n="${j+1}" style="left:${m[1]}%;top:${m[2]}%" aria-hidden="true">${j+1}</span>`:'').join('');
const cuFeat=o=>`<div class="cu-slide cu-f" id="lw-${o.id}" style="--k:${HP_KB[o.k]}"><div class="cu-head"><span class="cu-eb">${kb1Char(22,'','base',HP_KB[o.k])}${String(CU_SEC.indexOf(o)+1).padStart(2,'0')} · ${o.eb}</span><h2>${o.h}</h2><p>${o.p}</p>${o.say?`<p class="cu-say">${o.say}</p>`:''}</div>
  <div class="cu-stage co${o.img.length>1?' two':''}${o.arrow?' arr':''}">${cuPad(o.img[0],' a',cuMk(o,0))}${o.img[1]?(o.arrow?'<span class="cu-arrow" aria-hidden="true"><svg viewBox="0 0 40 24"><path d="M2 12h32M26 4l8 8-8 8"/></svg></span>':'')+cuPad(o.img[1],' b',cuMk(o,1)):''}<svg class="cu-lines" aria-hidden="true"></svg>${o.pts.map(([t,m,d],j)=>`<div class="cu-co${m?'':' free'}" data-n="${j+1}" aria-hidden="true"><b><span class="cu-no">${j+1}</span>${t}</b><p>${d}</p></div>`).join('')}</div>
  <ol class="cu-pts n${o.pts.length}">${o.pts.map(([t,m,d],j)=>`<li class="cu-pt${m?' mk':''}"><span class="cu-no">${j+1}</span><b>${t}</b><p>${d}</p></li>`).join('')}</ol>${o.nx?(()=>{const n=CU_SEC[CU_SEC.indexOf(o)+1];return `<div class="cu-nx" style="--k2:${HP_KB[n.k]}"><i></i><span>${o.nx}</span><b>${n.eb}</b><i></i></div>`})():''}</div>`;
/* 회원 유형별 근거 (2026-12-30 이현아 '요소 페이지 하나 만들어서 인포그래픽 느낌으로'): 기능 구역과 같은 머리(케틀벨 + 이름, 제목, 설명) + 모눈 칸 안에 네 유형 카드와 무게 흐름.
   숫자·출처는 10-data.js TYPE_PLAN·TYPE_SPLIT·SPLIT_NOTE와 같게 (D175·D199·D200) */
const CU_TYPES=[
 {id:'new',c:0,t:'처음 운동',src:['AHA 2023','ACSM 2026'],app:'2세트 · 8~12회'},
 {id:'back',c:4,t:'쉬다가 다시',src:['공인 기준 없음'],app:'숫자는 그대로, 시험 세트로 확인'},
 {id:'steady',c:5,t:'꾸준히 운동',src:['ACSM 2009'],app:'지난 기록 그대로 · 상·하체 2분할'},
 {id:'older',c:1,t:'고령·몸 기능 확인',src:['NSCA 2019','ACSM 2026'],app:'1세트부터 · 10~15회'}];
const CU_TY_W=[['최근 같은 종목 기록','14일 안, 10회 이하 세트로 추정 1RM'],['없으면 5회 시험 세트','남은 세트에 후보 무게'],['트레이너가 확정','확인한 숫자만 기록']];
const cuTypes=()=>{
 const head=`<div class="cu-head lw-in"><span class="cu-eb">${kb1Char(22,'','base',HP_KB[6])}회원 유형</span><h2>회원 유형마다 따르는 기준이 다릅니다</h2><p>무게는 지난 기록이나 시험 세트로 정합니다.</p></div>`;
 const flow=`<ol class="cu-tyf">${CU_TY_W.map(([a,b],k)=>`<li${k===2?' class="dk"':''}><span>${k+1}</span><div><b>${a}</b><i>${b}</i></div></li>`).join('')}</ol><p class="cu-tyfi">첫 강도: 1RM의 40~60% (AHA 2023), 고령은 20~30% (NSCA 2019)</p>`;
 return `<section class="cu-sec cu-f cu-ty tya" id="lw-type" style="--k:${HP_KB[6]}">${head}
  <div class="cu-tybox lw-in"><div class="cu-tya">${CU_TYPES.map(o=>`<button class="cu-tac" data-act="lwType" data-v="${o.id}" style="--k:${HP_KB[o.c]}"><div class="tp">${kb1Char(28,'','base',HP_KB[o.c])}<b>${o.t}</b></div><div class="bd">${o.src.map(x=>`<em>${x}</em>`).join('')}<p>${o.app}</p></div><span class="mo">근거 자세히 보기 ›</span></button>`).join('')}</div>${flow}</div></section>`};
V.landing=()=>{
  const tab=UI.cur.cuTab||'prep';
  const pile=[[1,'base',120,0,-30,-3],[6,'base',120,110,-30,2],[2,'base',120,220,-30,-2],[0,'base',120,330,-30,3],[3,'base',120,55,50,4],[5,'base',120,165,50,-3],[4,'base',120,275,50,2]]; /* D195 v2 (12/12 19:04 이현아): 크기 모두 같게, 아래 넷 위에 셋이 얹힌 무더기. [색, 표정, 크기, 왼쪽, 아래, 기울기] */
  return `<div class="lw lwc scroll" data-sk="lp">
  <header class="cu-top"><div class="cu-bar"><div class="cu-brand">${lwIcon(28)}<b>GYMNOTE</b><span>for PT 트레이너</span></div><span class="sp"></span>
    <button class="cu-link" data-act="lwAuth" data-v="login">로그인</button><button class="cu-pill sm" data-act="lwAuth" data-v="signup">계정 만들기</button></div></header>
  <section class="cu-sec cu-hero">
    <p class="cu-kick lw-in">1:1 PT 트레이너를 위한 수업 기록 앱</p>
    <h1 class="lw-in">회원마다 다른 수업,<br>GYMNOTE에서.</h1>
    <div class="lp-btns cu-btns lw-in"><button class="cu-pill" data-act="tryGuest">가입 없이 써 보기</button><button class="cu-pill o" data-act="goAuth" data-v="signup">계정 만들기</button></div>
    <div class="cu-video lw-in" data-slot="motion"><iframe src="motion.html?embed" title="GYMNOTE 소개 영상" loading="lazy"></iframe></div>
  </section>
  <section class="cu-sec cu-car" id="lw-flow" aria-roledescription="carousel" aria-label="하루 수업 흐름"><nav class="cu-cnav lw-in">${CU_SEC.map((o,i)=>`<button data-i="${i}" style="--k:${HP_KB[o.k]}">${o.eb}</button>`).join('')}</nav><div class="cu-cbar lw-in"><i></i></div>
    <div class="cu-cars lw-in">${CU_SEC.map(cuFeat).join('')}<div class="cu-cflow" aria-hidden="true"><i></i><span></span><b></b><i></i></div></div>
    <div class="cu-cbtn lw-in"><button data-d="-1" aria-label="이전">‹</button><button class="nxt" data-d="1"><span></span><b></b></button><button data-d="1" aria-label="다음">›</button></div></section>
  ${cuTypes()}
  <section class="cu-sec cu-exs" id="lw-feat"><div class="cu-head lw-in"><h2>트레이너는 GYMNOTE에<br>이런 일을 시킵니다</h2><p>수업 준비부터 회원 관리까지, 단계를 고르면 그때 하는 일이 나옵니다.</p></div>
    <div class="cu-tabs lw-in" role="tablist">${Object.keys(CU_EX).map(k=>`<button role="tab" aria-selected="${k===tab}" class="${k===tab?'on':''}" data-act="cuTab" data-v="${k}">${CU_EX[k][0]}</button>`).join('')}</div>
    <div class="cu-rows lw-in">${cuCards(tab)}</div></section>
  <section class="cu-sec cu-faq" id="lw-faq"><div class="cu-head lw-in"><h2>자주 묻는 질문</h2></div>
    <div class="cu-qs">${[CU_FAQ[3],CU_FAQ[5],CU_FAQ[0],['회원 유형마다 어떤 근거를 쓰나요?',`<p class="cu-subin">무게는 유형과 상관없이 같은 종목의 최근 기록이나 그날 5회 시험 세트에서만 냅니다. 세트·횟수와 기본 루틴은 유형마다 다른 근거를 따릅니다.</p><div class="cu-subq">${CU_TYFAQ.map(([id,q,a])=>`<div class="lw-q sub" id="lw-faq-${id}"><button class="lw-qb" data-act="lwFaq" aria-expanded="false">${q}<i></i></button><div class="lw-a"><div>${a}</div></div></div>`).join('')}</div>`,'type'],CU_FAQ[2],CU_FAQ[7],CU_FAQ[4],CU_FAQ[6]].map(([q,a,id])=>`<div class="lw-q${id?' ty':''}"${id?` id="lw-faq-${id}"`:''}><button class="lw-qb" data-act="lwFaq" aria-expanded="false">${q}<i></i></button><div class="lw-a"><div>${id?a:`<p>${a}</p>`}</div></div></div>`).join('')}</div></section>
  <section class="cu-sec"><div class="cu-cta lw-in"><div class="cu-ctxt"><h2>회원마다 다른 수업,<br><b>GYMNOTE</b>에서.</h2>
    <div class="cu-btns"><button class="cu-pill" data-act="tryGuest">가입 없이 써 보기</button><button class="cu-pill g" data-act="goAuth" data-v="signup">계정 만들기</button><button class="cu-pill g" data-act="goAuth" data-v="login">로그인</button></div></div>
    <div class="cu-pile" aria-hidden="true">${pile.map(([c,f,px,x,y,r])=>`<span style="left:${x}px;bottom:${y}px;transform:rotate(${r}deg)">${kb1Char(px,'',f,HP_KB[c])}</span>`).join('')}</div></div></section>
  <footer class="cu-foot"><div class="cu-f1"><span>© 2026 GYMNOTE · 26-2 프로젝트학기제</span><span class="sp"></span><span class="cu-ver">버전 ${APP_VER}</span></div>
    <div class="cu-f2"><button data-act="tryGuest">가입 없이 써 보기</button><button data-act="goAuth" data-v="signup">계정 만들기</button><button data-act="goAuth" data-v="login">로그인</button><button data-act="lwGo" data-v="faq">자주 묻는 질문</button></div></footer>
  </div>`;
};
ACT.cuTab=d=>{UI.cur.cuTab=d.v;const r=document.querySelector('.cu-rows'),t=document.querySelector('.cu-tabs');if(!r||!t)return render();r.innerHTML=cuCards(d.v);t.querySelectorAll('button').forEach(b=>{const on=b.dataset.v===d.v;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)})};
ACT.cuFlow=d=>{const i=+d.v;UI.cur.cuFlow=i;const box=document.querySelector('.cu-conn');if(!box)return render();box.querySelectorAll('.cu-list button').forEach((b,j)=>b.classList.toggle('on',j===i));const im=box.querySelector('.cu-cimg img');if(im){im.src=`img/landing/${CU_FLOW[i][3]}.jpg`;im.alt=`GYMNOTE ${CU_FLOW[i][1]} 화면`}};
ACT.lwGo=d=>{const c=document.querySelector('.cu-car'),k=CU_SEC.findIndex(o=>o.id===d.v);const t=c&&k>=0?c:document.getElementById('lw-'+d.v);if(t){t.scrollIntoView({block:'start'});if(c&&k>=0&&c._go)c._go(k);const tp=document.querySelector('.lw-top');if(tp)tp.classList.remove('open')}};
ACT.lwAuth=d=>ACT.goAuth(d); // 위 줄·펼친 메뉴의 버튼 (본문 버튼과 구분)
ACT.lwMenu=()=>{const t=document.querySelector('.lw-top');if(t)t.classList.toggle('open')};
ACT.lwType=d=>{const q=document.getElementById('lw-faq-'+d.v);if(!q)return;const big=document.getElementById('lw-faq-type');if(big){big.classList.add('open');const bb=big.querySelector(':scope>.lw-qb');if(bb)bb.setAttribute('aria-expanded','true')}q.parentNode.querySelectorAll('.lw-q.sub.open').forEach(x=>{if(x!==q){x.classList.remove('open');x.querySelector('.lw-qb').setAttribute('aria-expanded','false')}});q.classList.add('open');const b=q.querySelector('.lw-qb');if(b)b.setAttribute('aria-expanded','true');setTimeout(()=>q.scrollIntoView({block:'center',behavior:'smooth'}),80)};
ACT.lwFaq=(d,el)=>{const q=el.closest('.lw-q');const on=!q.classList.contains('open');q.classList.toggle('open',on);el.setAttribute('aria-expanded',on)};
/* 나타남: 화면 아래쪽 45%를 넘어 들어오면 한 번만 (Woday 실측: 약 40~50% 보일 때, 다시 숨지 않음). 움직임 줄이기면 바로 보임 */
/* D195 v2 (12/12 19:09 이현아 '화면 안 번호에 선을 그어 좌우로 설명'): 번호 → 선 → 화면 옆 설명. 넓은 화면에서만, 좁으면 아래 목록 */
function cuCallouts(root){root.querySelectorAll('.cu-stage.co').forEach(st=>{
  const svg=st.querySelector('.cu-lines'),cos=[...st.querySelectorAll('.cu-co')];if(!svg)return;svg.innerHTML='';
  if(getComputedStyle(svg).display==='none'||!cos.length)return;
  const R=st.getBoundingClientRect(),W=R.width,mid=W/2,arr=st.classList.contains('arr'),pad=20,cw=Math.min(210,W*.2);
  const items=cos.filter(c=>!c.classList.contains('free')).map(c=>{const m=st.querySelector(`.cu-mk[data-n="${c.dataset.n}"]`);if(!m)return null;const r=m.getBoundingClientRect();
    const mx=r.left+r.width/2-R.left,my=r.top+r.height/2-R.top;return {c,mx,my,side:(arr||mx<mid)?'l':'r'}}).filter(Boolean);
  cos.filter(c=>c.classList.contains('free')).forEach(c=>items.push({c,my:R.height,side:arr?'l':'r',free:1}));
  /* 12/12 19:15: 읽는 순서 = 왼쪽 위→아래, 그다음 오른쪽 위→아래. 번호를 그 순서로 다시 매겨 화면 번호와 설명 번호를 맞춘다 */
  let no=0;for(const sd of ['l','r'])items.filter(i=>i.side===sd).sort((a,b)=>a.my-b.my).forEach(i=>{no++;i.c.querySelector('.cu-no').textContent=no;const m=st.querySelector(`.cu-mk[data-n="${i.c.dataset.n}"]`);if(m)m.textContent=no});
  for(const sd of ['l','r']){const g=items.filter(i=>i.side===sd).sort((a,b)=>a.my-b.my);let y=pad;
    g.forEach(i=>{i.c.style.width=cw+'px';i.c.style.left=sd==='l'?pad+'px':(W-pad-cw)+'px';i.h=i.c.offsetHeight;i.t=Math.max(y,i.my-i.h/2);y=i.t+i.h+14;i.ex=sd==='l'?pad+cw:W-pad-cw});
    let lim=R.height-pad;for(let k=g.length-1;k>=0;k--){const i=g[k];i.t=Math.max(pad,Math.min(i.t,lim-i.h));lim=i.t-14}
    g.forEach(i=>{i.c.style.top=i.t+'px';i.ly=i.t+22});}
  svg.setAttribute('viewBox',`0 0 ${W} ${R.height}`);
  svg.innerHTML=items.filter(i=>!i.free).map(i=>{return `<polyline points="${i.ex},${i.ly} ${i.mx},${i.ly} ${i.mx},${i.my}"/>`}).join('');
  st.classList.add('laid')})}
/* 기능 흐름 겹친 카드 (2026-12-30 이현아 '옆으로 넘기면 나오게, 저절로 좀 빠르게, 한 번이라도 넘기면 약 10초 멈추고 다시, 남은 것·넘긴 것 겹쳐 보이게, 홈페이지 길이 줄이기') */
function cuCar(root){const c=root.querySelector('.cu-car');if(!c||c._on)return;c._on=1;
  const sl=[...c.querySelectorAll('.cu-slide')],n=sl.length,nav=[...c.querySelectorAll('.cu-cnav button')],bar=c.querySelector('.cu-cbar i'),box=c.querySelector('.cu-cars');
  const fl=c.querySelector('.cu-cflow'),nx=c.querySelector('.cu-cbtn .nxt'),txt=o=>(o.nx||'').replace(/\\'/g,"'");
  const flowTo=(a,b)=>{const o=CU_SEC[b],n=CU_SEC[b+1];if(nx){nx.style.visibility=n?'':'hidden';if(n){nx.querySelector('span').textContent=txt(o);nx.querySelector('b').textContent=n.eb;nx.style.setProperty('--k2',HP_KB[n.k])}}
    if(fl&&Math.abs(b-a)===1&&!rm){const lo=CU_SEC[Math.min(a,b)],hi=CU_SEC[Math.max(a,b)];fl.querySelector('span').textContent=txt(lo);fl.querySelector('b').textContent=hi.eb;fl.style.setProperty('--k2',HP_KB[hi.k]);fl.classList.remove('show');void fl.offsetWidth;fl.classList.add('show')}};
  const D=4500,HOLD=10000,rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;let i=0,hold=0,vis=false,lt=0,el=0;
  const set=k=>{const pv=i;i=Math.max(0,Math.min(n-1,k));const dir=i>pv?1:-1;const st=c.clientWidth<760?12:34,sc=c.clientWidth<760?.03:.045;
    sl.forEach((s,j)=>{const o=j-i,a=Math.min(Math.abs(o),3);s.style.transform=o?`translateX(${Math.sign(o)*a*st}px) scale(${1-a*sc})`:'none';s.style.zIndex=20-Math.abs(o);s.style.opacity=Math.abs(o)>3?0:1;s.classList.toggle('on',!o);s.toggleAttribute('inert',!!o);s.classList.remove('in','out','rin','rout');if(i!==pv&&!rm){if(j===i){void s.offsetWidth;s.classList.add(dir>0?'in':'rin')}else if(j===pv){void s.offsetWidth;s.classList.add(dir>0?'out':'rout');s.style.zIndex=25}}});
    nav.forEach((b,j)=>b.classList.toggle('on',j===i));el=0;flowTo(pv,i);clearTimeout(lt);lt=setTimeout(()=>cuCallouts(c),420)};
  const user=k=>{set(k);hold=performance.now()+HOLD};c._go=user;
  nav.forEach((b,j)=>b.addEventListener('click',()=>user(j)));c.querySelectorAll('.cu-cbtn button').forEach(b=>b.addEventListener('click',()=>user(i+ +b.dataset.d)));
  /* 12/30 15:07 이현아 '옆으로 내가 넘길 수 있게': 마우스로 끌기(카드가 손을 따라옴) + 터치 밀기 + 트랙패드 옆 스크롤 */
  box.addEventListener('dragstart',e=>e.preventDefault());
  let x0=null,y0=0,dx=0,pid=null;const cur=()=>sl[i];
  box.addEventListener('pointerdown',e=>{if(e.button>0)return;x0=e.clientX;y0=e.clientY;dx=0;pid=e.pointerId;hold=performance.now()+HOLD});
  box.addEventListener('pointermove',e=>{if(x0===null||e.pointerId!==pid)return;dx=e.clientX-x0;const dy=e.clientY-y0;
    if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){if(!box.hasPointerCapture(pid))try{box.setPointerCapture(pid)}catch(_){}box.classList.add('drag');const s=cur();s.classList.remove('in','out','rin','rout');s.style.transition='none';s.style.transform=`translateX(${dx}px) rotate(${dx/60}deg)`;hold=performance.now()+HOLD}});
  const end=e=>{if(x0===null)return;const s=cur();s.style.transition='';box.classList.remove('drag');x0=null;
    if(Math.abs(dx)>60){const k=i+(dx<0?1:-1);if(k>=0&&k<n){user(k);return}}s.style.transform='none';dx=0};
  box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
  box.addEventListener('click',e=>{if(Math.abs(dx)>8){e.preventDefault();e.stopPropagation()}},true);
  let wx=0,wt=0;box.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();const now=performance.now();if(now<wt){wx=0;return}wx+=e.deltaX;
    if(Math.abs(wx)>50){user(i+(wx>0?1:-1));wx=0;wt=now+700}},{passive:false});
  if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>{vis=e.isIntersecting}),{root,threshold:.35}).observe(box);else vis=true;
  let last=performance.now();const loop=now=>{if(!c.isConnected)return;const dt=Math.min(100,now-last);last=now;if(!rm&&vis&&now>=hold){el+=dt;if(el>=D){set(i+1<n?i+1:0)}}if(bar)bar.style.width=Math.min(100,el/D*100)+'%';requestAnimationFrame(loop)};
  set(0);requestAnimationFrame(loop)}
function lwAfter(app){const root=app.querySelector('.lw');if(!root||root._io)return;root._io=1;cuCar(root);
  const els=root.querySelectorAll('.lw-in');
  if(!('IntersectionObserver' in window)||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){els.forEach(e=>e.classList.add('on'));root.classList.add('ready');requestAnimationFrame(()=>cuCallouts(root));return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{root,rootMargin:'0px 0px -45% 0px'});
  els.forEach(e=>io.observe(e));requestAnimationFrame(()=>root.classList.add('ready'));
  const lay=()=>cuCallouts(root);lay();root.querySelectorAll('.cu-stage.co img').forEach(im=>{if(!im.complete)im.addEventListener('load',lay,{once:true})});if(!root._ro&&'ResizeObserver' in window){root._ro=new ResizeObserver(()=>requestAnimationFrame(lay));root._ro.observe(root)}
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
  if(tab==='newpw') return `<div class="lg"><div class="lg-col"><div class="lg-logo">${appLogo(40)}<span>GYMNOTE</span></div><div class="lg-sub">새 비밀번호를 정해 주세요</div>${inp('au-pw','새 비밀번호','password','8자 이상','new-password',{eye:1})}${m}<button class="lg-b lg-go" data-act="setNewPw">비밀번호 바꾸기</button></div></div>`;
  const gc=guestCount();
  return `<div class="lg">${gc?'<button class="au-back" data-act="tryGuest">‹ 둘러보기로 돌아가기</button>':'<button class="au-back" data-act="goLanding">‹ GYMNOTE 소개</button>'}<div class="lg-col">
    <div class="lg-logo">${appLogo(40)}<span>GYMNOTE</span></div>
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
const A2HS_STEPS=`<ol class="ob-steps" id="help-a2hs"><li>사파리에서 GYMNOTE를 연 채로 위쪽 <b>공유</b> 버튼(□↑)을 눌러요.</li><li><b>홈 화면에 추가</b>를 누르고 '추가'를 눌러요.</li><li>홈 화면의 GYMNOTE 아이콘으로 열면 주소창 없이 꽉 찬 화면으로 열려요.</li></ol>`;
function otherDevHTML(){
  return `<div class="od"><p>어떤 기기에서든 상관없이 인터넷 주소로 열립니다.</p>
    <p>${AUTH.mode==='cloud'?'기록은 계정에 저장되므로 같은 이메일로 로그인하면 이어서 쓸 수 있습니다.':'지금은 기록이 이 기기에만 저장됩니다. 기기를 바꿀 때는 설정 → 백업에서 백업 파일을 옮겨 주세요.'}</p>
    <p class="od-note">※ 아이패드 홈 화면에 GYMNOTE 아이콘을 두는 방법은 <button class="od-link" data-act="a2hs" aria-expanded="${UI.cur.a2hs?'true':'false'}">여기를</button> 클릭</p>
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
    <div class="ob-nav"><span></span><button class="lg-b lg-go ob-next" data-act="obFinish">GYMNOTE 시작하기</button></div>`;
  return `<div class="ob"><div class="ob-top"><div class="lp-brand">${appLogo(26)}<b>GYMNOTE</b></div><span></span><span class="tiny muted">${esc(AUTH.user?AUTH.user.email:'')}</span></div><div class="ob-body">${body}</div></div>`;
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
  {q:'.f-cap',has:'Ⅴ.',pair:1,t:'PT 일지',d:'수업마다 종목이 한 줄씩, 세트가 한 칸씩 보여요. 수업을 누르면 그날 수업 기록지가 열려요.'}],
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
