-- ============================================================
-- 💕 커플 사이트 · Supabase 스키마 (supabase-schema.sql)
-- ------------------------------------------------------------
-- 사용 방법
--   1. supabase.com 에서 무료 프로젝트를 만듭니다.
--   2. 왼쪽 메뉴 → SQL Editor → New query 를 엽니다.
--   3. 이 파일 내용을 통째로 붙여넣고 Run(실행)을 누릅니다.
--   4. 두 번 실행해도 안전합니다 (if not exists / on conflict).
--
-- 만드는 것
--   · 테이블 4개 : couple_settings, anniversaries, daily_logs, photos
--   · 저장소 버킷 1개 : couple-photos (사진 파일)
--   · 기본값 1줄 : 이름 '나' / '너' (시작일·생일은 비어 있음 — 사이트 [설정]에서 입력)
--   · anon 키로 읽고 쓰기 위한 RLS 정책
-- ============================================================

-- ------------------------------------------------------------
-- 1) 테이블
-- ------------------------------------------------------------

-- 커플 설정 한 줄 (이름, 시작일, 생일, 잠금 비밀번호 해시 등)
create table if not exists public.couple_settings (
  id         text primary key default 'main',
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 우리만의 기념일
create table if not exists public.anniversaries (
  id         text primary key,
  title      text not null,
  date       date not null,
  yearly     boolean not null default true,   -- 매년 반복 여부
  icon       text not null default '',
  memo       text not null default '',
  created_at timestamptz not null default now()
);

-- 하루 일과 기록
create table if not exists public.daily_logs (
  id         text primary key,
  date       date not null,
  author     text not null check (author in ('A', 'B')),  -- A = 내 이름, B = 상대 이름
  mood       text not null default '',
  title      text not null default '',
  memo       text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 사진 메타데이터 (파일 자체는 Storage 버킷 couple-photos 에 있어요)
create table if not exists public.photos (
  id           text primary key,
  caption      text not null default '',
  taken_date   date,
  tag          text not null default '',
  source       text not null default 'gallery' check (source in ('gallery', 'log')),
  log_id       text references public.daily_logs(id) on delete set null,
  width        integer,
  height       integer,
  storage_path text not null,
  created_at   timestamptz not null default now()
);

create index if not exists daily_logs_date_idx on public.daily_logs (date desc);
create index if not exists photos_log_id_idx on public.photos (log_id);
create index if not exists photos_source_idx on public.photos (source);

-- ------------------------------------------------------------
-- 2) 기본값 (이름만 기본 제공 — 날짜는 사이트 [설정]에서 채워요)
--    이미 설정이 있으면 덮어쓰지 않아요 (on conflict do nothing).
-- ------------------------------------------------------------
insert into public.couple_settings (id, data)
values (
  'main',
  '{
    "nameA": "나",
    "nameB": "너",
    "startDate": "",
    "birthdayA": "",
    "birthdayB": "",
    "passcodeEnabled": false,
    "passcodeHash": "",
    "passcodeSalt": "",
    "updatedAt": ""
  }'::jsonb
)
on conflict (id) do nothing;

-- ------------------------------------------------------------
-- 3) RLS 정책 (로그인 없이 anon 키로 동작하는 2인용 사이트)
-- ------------------------------------------------------------
-- ⚠️ 중요:
--   이 사이트는 별도 로그인 없이 "anon public key" 하나로 동작합니다.
--   아래 정책은 anon(사이트 방문자)에게 4개 테이블의 읽기/쓰기를 허용해요.
--   = 사이트 주소를 아는 사람이 API로 데이터를 읽을 수 있다는 뜻입니다.
--   사이트 안의 잠금 비밀번호는 화면을 가리는 용도이고,
--   데이터 자체를 보호하지는 않아요. 자세한 내용은 DEPLOY.md 의
--   "보안 한계" 를 꼭 읽어 주세요.

alter table public.couple_settings enable row level security;
alter table public.anniversaries  enable row level security;
alter table public.daily_logs     enable row level security;
alter table public.photos         enable row level security;

drop policy if exists "couple_settings anon all" on public.couple_settings;
create policy "couple_settings anon all" on public.couple_settings
  for all to anon using (true) with check (true);

drop policy if exists "anniversaries anon all" on public.anniversaries;
create policy "anniversaries anon all" on public.anniversaries
  for all to anon using (true) with check (true);

drop policy if exists "daily_logs anon all" on public.daily_logs;
create policy "daily_logs anon all" on public.daily_logs
  for all to anon using (true) with check (true);

drop policy if exists "photos anon all" on public.photos;
create policy "photos anon all" on public.photos
  for all to anon using (true) with check (true);

grant usage on schema public to anon;
grant select, insert, update, delete on public.couple_settings, public.anniversaries, public.daily_logs, public.photos to anon;

-- ------------------------------------------------------------
-- 4) Storage 버킷 (couple-photos)
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('couple-photos', 'couple-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "couple-photos anon read"   on storage.objects;
drop policy if exists "couple-photos anon insert" on storage.objects;
drop policy if exists "couple-photos anon update" on storage.objects;
drop policy if exists "couple-photos anon delete" on storage.objects;

create policy "couple-photos anon read" on storage.objects
  for select to anon using (bucket_id = 'couple-photos');

create policy "couple-photos anon insert" on storage.objects
  for insert to anon with check (bucket_id = 'couple-photos');

create policy "couple-photos anon update" on storage.objects
  for update to anon using (bucket_id = 'couple-photos') with check (bucket_id = 'couple-photos');

create policy "couple-photos anon delete" on storage.objects
  for delete to anon using (bucket_id = 'couple-photos');

-- ------------------------------------------------------------
-- (선택) 잠금 비밀번호를 잊었을 때 — 아래 주석을 지우고 실행하면 잠금이 꺼져요
-- ------------------------------------------------------------
-- update public.couple_settings
--    set data = jsonb_set(jsonb_set(jsonb_set(data, '{passcodeEnabled}', 'false'::jsonb),
--                                   '{passcodeHash}', '""'::jsonb),
--                         '{passcodeSalt}', '""'::jsonb)
--  where id = 'main';
