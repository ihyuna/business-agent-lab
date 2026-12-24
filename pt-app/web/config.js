/* GYMNOTE 웹앱 설정.
   Supabase 프로젝트의 Project URL 과 anon(public) 키를 넣으면, 트레이너마다 클라우드 계정으로 로그인하고
   어느 기기에서든 자기 기록만 봐요. 비워 두면 이 기기 안에서만 계정을 나눠요.
   anon 키는 공개해도 되는 키예요(기록은 supabase.sql 의 행 단위 보안으로 본인만 읽고 써요). service_role 키는 절대 넣지 마세요.
   2026-12-01 (D135): GYMNOTE Supabase 프로젝트 jimnote(서울)를 넣어 계정 저장을 켰어요. 테스트(test/web.js)는 이 파일 대신 빈 설정으로 '이 기기 계정'을 확인해요. */
window.JIMNOTE_CONFIG = {
  supabaseUrl: 'https://giljmybzemaeqhmiqgco.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdpbGpteWJ6ZW1hZXFobWlxZ2NvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNjA0ODMsImV4cCI6MjExMTYzNjQ4M30.1aa8YG0nj_5FyIxcEmuWSExgy05pRUKKRCFfh_eZd1s'
};
