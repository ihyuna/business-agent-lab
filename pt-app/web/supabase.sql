-- GYMNOTE: Supabase SQL Editor 에 붙여 넣고 Run. (2026-12-01 D135: GYMNOTE 프로젝트 jimnote 에 이미 넣었다. 다시 넣어도 된다)
-- 트레이너 계정마다 기록 한 줄(data = 앱 상태 전체 JSON). 행 단위 보안으로 본인 줄만 읽고 쓸 수 있다.
create table if not exists public.notebooks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.notebooks enable row level security;
drop policy if exists "own notebook select" on public.notebooks;
drop policy if exists "own notebook insert" on public.notebooks;
drop policy if exists "own notebook update" on public.notebooks;
drop policy if exists "own notebook delete" on public.notebooks;
create policy "own notebook select" on public.notebooks for select to authenticated using ((select auth.uid()) = user_id);
create policy "own notebook insert" on public.notebooks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own notebook update" on public.notebooks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own notebook delete" on public.notebooks for delete to authenticated using ((select auth.uid()) = user_id);

-- 기록 찾기 AI (D129, 2026-11-30): 트레이너마다 하루 사용 횟수. Edge Function 'jimnote-ask' 가 부를 때마다 1씩 센다.
-- 표에는 정책이 없어 직접 읽고 쓸 수 없고, 아래 함수만 자기 줄을 센다.
create table if not exists public.ask_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  n int not null default 0,
  primary key (user_id, day)
);
alter table public.ask_usage enable row level security;
create or replace function public.jimnote_ask_tick() returns int
language plpgsql security definer set search_path = public as $$
declare c int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  insert into public.ask_usage (user_id, day, n) values (auth.uid(), current_date, 1)
  on conflict (user_id, day) do update set n = public.ask_usage.n + 1
  returning n into c;
  return c;
end $$;
revoke all on function public.jimnote_ask_tick() from public, anon;
grant execute on function public.jimnote_ask_tick() to authenticated;
