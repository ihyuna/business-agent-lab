/* GYMNOTE 웹앱 서비스 워커: 한 번 연 뒤에는 인터넷 없이도 열리게 한다.
   늘 네트워크를 먼저 쓰고(새 버전이 바로 보이게), 안 되면 저장해 둔 파일을 쓴다. 기록 자체는 localStorage에 있다. */
const C='jimnote-web-v20';
const FILES=['./','./index.html','./config.js','./motion.html','./manifest.webmanifest','./icon.svg','./icon-180.png','./icon-192.png','./icon-512.png','./img/coach/today.jpg','./img/coach/goal.jpg','./img/coach/prep.jpg','./img/coach/tpl.jpg','./img/landing/today.jpg','./img/landing/member.jpg','./img/landing/prep.jpg','./img/landing/live.jpg','./img/landing/summary.jpg','./img/landing/show.jpg','./img/landing/basis.jpg','./img/landing/members.jpg','./img/landing/search.jpg','./img/landing/type.jpg','./fonts/Galmuri14.woff2','./fonts/Galmuri11.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  if(new URL(r.url).origin!==location.origin) return;
  // 브라우저에 남은 옛 파일을 건너뛰고 늘 서버에 새 버전을 물어본다(바뀌지 않았으면 304로 가볍게).
  // GitHub Pages는 파일을 10분 동안 브라우저에 두게 해서, 합친 뒤에도 폰에 옛 화면이 보였다 (2026-11-30, D133)
  const net=r.mode==='navigate'?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r,{cache:'no-cache'});
  e.respondWith(net.then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})
    .catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):undefined))));
});
