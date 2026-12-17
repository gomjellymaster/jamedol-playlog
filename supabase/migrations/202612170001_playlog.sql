-- JAMEDOL PLAYLOG shared family library
-- Run this migration, add exactly two email addresses to family_members, then invite those users in Supabase Auth.

create extension if not exists pgcrypto;

create table if not exists public.family_members (
  email text primary key,
  display_name text not null,
  player_key text not null unique check (player_key in ('SUJIN', 'SISTER'))
);

-- Add the two approved emails here before inviting accounts. Example:
-- insert into public.family_members (email, display_name, player_key) values
--   ('sujin@example.com', '수진', 'SUJIN'),
--   ('sister@example.com', '언니', 'SISTER');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null,
  player_key text not null unique check (player_key in ('SUJIN', 'SISTER')),
  created_at timestamptz not null default now()
);

create or replace function public.is_family_member()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()))
$$;

create or replace function public.create_family_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
declare member_row public.family_members%rowtype;
begin
  select * into member_row from public.family_members where lower(email) = lower(new.email);
  if found then
    insert into public.profiles (id, email, display_name, player_key)
    values (new.id, lower(new.email), member_row.display_name, member_row.player_key)
    on conflict (id) do update set email = excluded.email, display_name = excluded.display_name, player_key = excluded.player_key;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_family_profile on auth.users;
create trigger on_auth_user_created_family_profile after insert on auth.users
for each row execute procedure public.create_family_profile();

create table if not exists public.games (
  id text primary key,
  title text not null,
  cover_path text,
  genre text not null default '',
  platform text not null default '',
  description text not null default '',
  recommended_by text not null default 'SUJIN' check (recommended_by in ('SUJIN', 'SISTER', 'BOTH')),
  recommendation_reason text not null default '',
  status text not null default 'WANT_TO_PLAY' check (status in ('WANT_TO_PLAY', 'PLANNED', 'PLAYING', 'CLEARED', 'DROPPED')),
  legacy_metadata jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.monthly_playlists (
  id uuid primary key default gen_random_uuid(),
  month date not null unique check (extract(day from month) = 1),
  title text not null,
  subtitle text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.playlist_games (
  id uuid primary key default gen_random_uuid(),
  playlist_id uuid not null references public.monthly_playlists(id) on delete cascade,
  game_id text not null references public.games(id) on delete cascade,
  sort_order integer not null default 0,
  added_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (playlist_id, game_id)
);

create table if not exists public.game_comments (
  id uuid primary key default gen_random_uuid(),
  game_id text not null references public.games(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.game_comments(id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.game_reviews (
  id uuid primary key default gen_random_uuid(),
  game_id text not null references public.games(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  rating numeric(2,1) not null check (rating between 1 and 5),
  one_line text not null default '',
  body text not null default '',
  quote text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (game_id, author_id)
);

create table if not exists public.play_sessions (
  id uuid primary key default gen_random_uuid(),
  game_id text not null references public.games(id) on delete cascade,
  started_on date,
  finished_on date,
  duration text not null default '',
  platform text not null default '',
  players text not null default '',
  status text not null default 'CLEARED',
  created_at timestamptz not null default now()
);

create table if not exists public.game_moments (
  id text primary key,
  game_id text not null references public.games(id) on delete cascade,
  screenshot_path text not null default '',
  played_on date,
  caption text not null default '',
  player_tag text not null default 'BOTH' check (player_tag in ('SUJIN', 'SISTER', 'BOTH'))
);

create index if not exists playlist_games_order_idx on public.playlist_games (playlist_id, sort_order, created_at);
create index if not exists comments_game_date_idx on public.game_comments (game_id, created_at);
create index if not exists reviews_game_date_idx on public.game_reviews (game_id, created_at);
create unique index if not exists legacy_sessions_unique on public.play_sessions (game_id, started_on, finished_on);
create unique index if not exists legacy_reviews_per_member_game on public.game_reviews (game_id, author_name) where author_id is null;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists touch_games_updated_at on public.games;
create trigger touch_games_updated_at before update on public.games for each row execute procedure public.touch_updated_at();
drop trigger if exists touch_comments_updated_at on public.game_comments;
create trigger touch_comments_updated_at before update on public.game_comments for each row execute procedure public.touch_updated_at();
drop trigger if exists touch_reviews_updated_at on public.game_reviews;
create trigger touch_reviews_updated_at before update on public.game_reviews for each row execute procedure public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.monthly_playlists enable row level security;
alter table public.playlist_games enable row level security;
alter table public.game_comments enable row level security;
alter table public.game_reviews enable row level security;
alter table public.play_sessions enable row level security;
alter table public.game_moments enable row level security;
alter table public.family_members enable row level security;

drop policy if exists "family can view profiles" on public.profiles;
create policy "family can view profiles" on public.profiles for select to authenticated using (public.is_family_member());
drop policy if exists "family can view games" on public.games;
create policy "family can view games" on public.games for select to authenticated using (public.is_family_member());
drop policy if exists "family can add games" on public.games;
create policy "family can add games" on public.games for insert to authenticated with check (public.is_family_member() and created_by = (select auth.uid()));
drop policy if exists "family can edit games" on public.games;
create policy "family can edit games" on public.games for update to authenticated using (public.is_family_member()) with check (public.is_family_member());
drop policy if exists "family can delete games" on public.games;
create policy "family can delete games" on public.games for delete to authenticated using (public.is_family_member());
drop policy if exists "family can read playlists" on public.monthly_playlists;
create policy "family can read playlists" on public.monthly_playlists for select to authenticated using (public.is_family_member());
drop policy if exists "family can create playlists" on public.monthly_playlists;
create policy "family can create playlists" on public.monthly_playlists for insert to authenticated with check (public.is_family_member() and created_by = (select auth.uid()));
drop policy if exists "family can edit playlists" on public.monthly_playlists;
create policy "family can edit playlists" on public.monthly_playlists for update to authenticated using (public.is_family_member()) with check (public.is_family_member());
drop policy if exists "family can delete playlists" on public.monthly_playlists;
create policy "family can delete playlists" on public.monthly_playlists for delete to authenticated using (public.is_family_member());
drop policy if exists "family can read playlist games" on public.playlist_games;
create policy "family can read playlist games" on public.playlist_games for select to authenticated using (public.is_family_member());
drop policy if exists "family can manage playlist games" on public.playlist_games;
create policy "family can manage playlist games" on public.playlist_games for all to authenticated using (public.is_family_member()) with check (public.is_family_member() and added_by = (select auth.uid()));
drop policy if exists "family can read comments" on public.game_comments;
create policy "family can read comments" on public.game_comments for select to authenticated using (public.is_family_member());
drop policy if exists "family can add own comments" on public.game_comments;
create policy "family can add own comments" on public.game_comments for insert to authenticated with check (public.is_family_member() and author_id = (select auth.uid()));
drop policy if exists "authors can edit comments" on public.game_comments;
create policy "authors can edit comments" on public.game_comments for update to authenticated using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
drop policy if exists "authors can delete comments" on public.game_comments;
create policy "authors can delete comments" on public.game_comments for delete to authenticated using (author_id = (select auth.uid()));
drop policy if exists "family can read reviews" on public.game_reviews;
create policy "family can read reviews" on public.game_reviews for select to authenticated using (public.is_family_member());
drop policy if exists "members can add own reviews" on public.game_reviews;
create policy "members can add own reviews" on public.game_reviews for insert to authenticated with check (public.is_family_member() and author_id = (select auth.uid()));
drop policy if exists "authors can edit reviews" on public.game_reviews;
create policy "authors can edit reviews" on public.game_reviews for update to authenticated using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
drop policy if exists "authors can delete reviews" on public.game_reviews;
create policy "authors can delete reviews" on public.game_reviews for delete to authenticated using (author_id = (select auth.uid()));
drop policy if exists "family can view play sessions" on public.play_sessions;
create policy "family can view play sessions" on public.play_sessions for select to authenticated using (public.is_family_member());
drop policy if exists "family can manage play sessions" on public.play_sessions;
create policy "family can manage play sessions" on public.play_sessions for all to authenticated using (public.is_family_member()) with check (public.is_family_member());
drop policy if exists "family can view moments" on public.game_moments;
create policy "family can view moments" on public.game_moments for select to authenticated using (public.is_family_member());
drop policy if exists "family can manage moments" on public.game_moments;
create policy "family can manage moments" on public.game_moments for all to authenticated using (public.is_family_member()) with check (public.is_family_member());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('game-covers', 'game-covers', false, 8388608, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = false, file_size_limit = 8388608, allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif'];

drop policy if exists "family can view covers" on storage.objects;
create policy "family can view covers" on storage.objects for select to authenticated using (bucket_id = 'game-covers' and public.is_family_member());
drop policy if exists "family can upload covers" on storage.objects;
create policy "family can upload covers" on storage.objects for insert to authenticated with check (bucket_id = 'game-covers' and public.is_family_member());
drop policy if exists "family can update covers" on storage.objects;
create policy "family can update covers" on storage.objects for update to authenticated using (bucket_id = 'game-covers' and public.is_family_member()) with check (bucket_id = 'game-covers' and public.is_family_member());
drop policy if exists "family can delete covers" on storage.objects;
create policy "family can delete covers" on storage.objects for delete to authenticated using (bucket_id = 'game-covers' and public.is_family_member());

-- Preserve the five games and ten reviews already in src/data/games.ts.
insert into public.games (id,title,cover_path,genre,platform,description,recommended_by,recommendation_reason,status,created_at)
values
('little-nightmares-2','LITTLE NIGHTMARES II','seed/little-nightmares-2.jpg','PUZZLE-ADVENTURE','SWITCH','A terrifying, beautiful journey of two children through a distorted world.','SUJIN','둘이서 엔딩까지 함께 플레이한 기록을 보존합니다.','CLEARED','2026-08-15T00:00:00Z'),
('little-nightmares-1','LITTLE NIGHTMARES I','seed/little-nightmares-1.jpg','PUZZLE-ADVENTURE','SWITCH','A terrifying, beautiful journey of two children through a distorted world.','SUJIN','함께한 Little Nightmares 기록을 보존합니다.','CLEARED','2026-08-15T00:00:00Z'),
('reanimal','REANIMAL','seed/reanimal.jpg','DARK CO-OP ADVENTURE','SWITCH','A terrifying, beautiful journey through a twisted zoo of grotesque creatures.','SUJIN','둘이 함께한 협동 플레이 기록을 보존합니다.','CLEARED','2026-08-18T00:00:00Z'),
('limbo','LIMBO','seed/limbo.jpg','PUZZLE-PLATFORMER','PC','A monochromatic, minimalist world filled with danger.','SUJIN','함께 퍼즐을 풀며 플레이한 기록을 보존합니다.','PLAYING','2026-06-30T00:00:00Z'),
('inside','INSIDE','seed/inside.jpg','PUZZLE-PLATFORMER','PC','A monochromatic, minimalist world filled with danger.','SUJIN','엔딩의 여운을 함께 나눈 기록을 보존합니다.','CLEARED','2026-07-30T00:00:00Z')
on conflict (id) do nothing;

update public.games set legacy_metadata = jsonb_build_object('subtitle','DISTORTED REALITY','vibe','A terrifying, beautiful journey of two children through a distorted world.','isFavorite',true,'lastPlayed','2026.08.15') where id = 'little-nightmares-2' and legacy_metadata = '{}'::jsonb;
update public.games set legacy_metadata = jsonb_build_object('subtitle','THE MAW','vibe','A terrifying, beautiful journey of two children through a distorted world.','isFavorite',true,'lastPlayed','2026.08.15') where id = 'little-nightmares-1' and legacy_metadata = '{}'::jsonb;
update public.games set legacy_metadata = jsonb_build_object('subtitle','DISTORTED ECHOES OF BEASTS','vibe','A terrifying, beautiful journey through a twisted zoo of grotesque creatures.','isFavorite',true,'lastPlayed','2026.08.18') where id = 'reanimal' and legacy_metadata = '{}'::jsonb;
update public.games set legacy_metadata = jsonb_build_object('subtitle','TWISTED REALITY','vibe','A monochromatic, minimalist world filled with danger.','isFavorite',false,'lastPlayed','2026.06.30') where id = 'limbo' and legacy_metadata = '{}'::jsonb;
update public.games set legacy_metadata = jsonb_build_object('subtitle','TWISTED REALITY','vibe','A monochromatic, minimalist world filled with danger.','isFavorite',true,'lastPlayed','2026.07.30') where id = 'inside' and legacy_metadata = '{}'::jsonb;

insert into public.play_sessions (id,game_id,started_on,finished_on,duration,platform,players,status)
values
('00000000-0000-4000-8000-000000000201','little-nightmares-2','2026-08-10','2026-08-15','8h 15m','SWITCH','2 PLAYERS','CLEARED'),
('00000000-0000-4000-8000-000000000202','little-nightmares-1','2026-08-10','2026-08-15','8h 15m','SWITCH','2 PLAYERS','CLEARED'),
('00000000-0000-4000-8000-000000000203','reanimal','2026-08-15','2026-08-18','6h 40m','SWITCH','2 PLAYERS','CLEARED'),
('00000000-0000-4000-8000-000000000204','limbo','2026-06-20','2026-06-30','18h 10m','PC','2 PLAYERS','CLEARED'),
('00000000-0000-4000-8000-000000000205','inside','2026-07-25','2026-07-30','6h 10m','PC','2 PLAYERS','CLEARED')
on conflict (game_id,started_on,finished_on) do nothing;

insert into public.game_moments (id,game_id,screenshot_path,played_on,caption,player_tag)
values
('ln2-m1','little-nightmares-2','/images/moment-tv.jpg','2026-08-12','Tv맨 피해 좁은 환풍구로 들어갔는데, 언니가 날 밀어버림.','SISTER'),
('ln2-m2','little-nightmares-2','/images/moment-night.jpg','2026-08-15','드디어 탈출 성공! 엔딩 크레딧 올라갈 때 둘 다 말문 막힘.','BOTH'),
('ln1-m1','little-nightmares-1','/images/moment-tv.jpg','2026-08-12','숨바꼭질 하다가 진짜 심장 멈추는 줄 알았음.','SISTER'),
('ln1-m2','little-nightmares-1','/images/moment-night.jpg','2026-08-15','드디어 탈출 성공! 엔딩 크레딧 올라갈 때 둘 다 말문 막힘.','BOTH'),
('ac-m1','reanimal','/images/moment-stars.jpg','2026-04-15','별똥별 떨어질 때 소원 빌기! 둘 다 같은 포즈로 서 있음.','BOTH'),
('oc2-m1','limbo','/images/moment-kitchen.jpg','2026-06-25','불난 주방에서 끝까지 썰기만 하던 내 모습.','SISTER'),
('inside-m1','inside','/images/moment-kitchen.jpg','2026-07-28','둘이서 6시간 동안 멍 때리다가 간신히 한 구간 클리어함.','SISTER')
on conflict (id) do nothing;

insert into public.games (id,title,cover_path,genre,platform,description,recommended_by,recommendation_reason,status,created_at)
values
('moss-the-forgotten-relic','Moss: The Forgotten Relic','seed/moss-the-forgotten-relic.jpg','액션 어드벤처 · 퍼즐 플랫폼','PC · PS5 · Xbox · Switch','동화책 속 작은 생쥐 퀼과 함께하는 서정적인 모험. 로컬 협동 플레이를 지원합니다.','BOTH','작은 생쥐와 동화책 세계를 함께 누비며 퍼즐을 풀어보고 싶어요.','WANT_TO_PLAY','2026-12-01T00:00:00Z'),
('split-fiction','Split Fiction','seed/split-fiction.jpg','협동 액션 어드벤처','PC · PS5 · Xbox Series · Switch 2','서로 다른 SF와 판타지 세계를 오가며 두 작가가 탈출하는 2인 협동 모험.','BOTH','매번 달라지는 세계를 둘이 함께 헤쳐 나가는 협동 플레이가 기대돼요.','WANT_TO_PLAY','2026-12-01T00:00:00Z'),
('it-takes-two','It Takes Two','seed/it-takes-two.jpg','협동 액션 어드벤처 · 플랫폼','PC · PS · Xbox · Switch','두 명이 함께해야만 진행할 수 있는 스토리 중심 협동 어드벤처.','BOTH','서로 힘을 합쳐야 풀리는 다양한 협동 스테이지를 같이 즐기고 싶어요.','WANT_TO_PLAY','2026-12-01T00:00:00Z'),
('overcooked-all-you-can-eat','Overcooked! All You Can Eat','seed/overcooked-all-you-can-eat.jpg','협동 요리 · 파티','PC · PS · Xbox · Switch','정신없이 주문을 처리하는 협동 요리 게임 모음.','BOTH','함께 요리하고 호흡을 맞추는 신나는 파티 게임을 해보고 싶어요.','WANT_TO_PLAY','2026-12-01T00:00:00Z'),
('biped','Biped','seed/biped.jpg','협동 퍼즐 · 플랫폼','PC · PS · Xbox · Switch','두 로봇의 움직임을 함께 조율해 퍼즐을 푸는 2인 협동 게임.','BOTH','둘이 움직임을 맞춰 퍼즐을 푸는 협동 방식을 기대하고 있어요.','WANT_TO_PLAY','2026-12-01T00:00:00Z'),
('brothers-remake','Brothers: A Tale of Two Sons Remake','seed/brothers-remake.jpg','어드벤처 · 퍼즐','PC · PS5 · Xbox Series · Switch','두 형제가 함께 여정을 떠나는 감성 어드벤처의 리메이크.','BOTH','두 형제의 여정을 나란히 따라가며 이야기를 나눠보고 싶어요.','WANT_TO_PLAY','2026-12-01T00:00:00Z')
on conflict (id) do nothing;

insert into public.game_reviews (game_id,author_id,author_name,rating,one_line,body,quote,created_at)
values
('little-nightmares-2',null,'수진',4.8,'갑자기 줌아웃하면서 어선 보여주는 장면 소름','','Dark, depressing, and completely unforgettable.','2026-08-15T00:00:00Z'),
('little-nightmares-2',null,'언니',4.5,'둘이 있으면 무섭기보다 웃겼어','이 게임은 공포물인데, 우리 둘이 있으면 너무 웃겨서 무섭지 않았어.','It''s horror, but it was so funny with us that it wasn''t scary.','2026-08-15T00:00:00Z'),
('little-nightmares-1',null,'수진',4.8,'어선 장면이 소름','','Dark, depressing, and completely unforgettable.','2026-08-15T00:00:00Z'),
('little-nightmares-1',null,'언니',4.5,'또 집에 오고 싶다...','','레전드 네버 다이','2026-08-15T00:00:00Z'),
('reanimal',null,'수진',4.5,'섬 꾸미느라 내 현실 방은 엉망진창임. 무주식 대박 났을 때의 짜릿함은 잊을 수 없다.','','My island is my true home.','2026-08-18T00:00:00Z'),
('reanimal',null,'언니',4.0,'언니는 노가다 뛰고 나는 낚시만 함. 가끔 언니가 꾸며놓은 꽃밭 밟아서 난리 나는 게 하루 일과.','','Fishing is the only peace here.','2026-08-18T00:00:00Z'),
('limbo',null,'수진',4.2,'어두운 맵때문에 자매 구분이 안감.','','Where is my sister????','2026-06-30T00:00:00Z'),
('limbo',null,'언니',4.5,'죽는건 너무 익숙한데 언니가 20분 동안 날 살리러 안 왔을 때 배신감은 최고조.','','I never felt so alone. LOL','2026-06-30T00:00:00Z'),
('inside',null,'수진',4.9,'엔딩을 이해하는 데만 3일 걸림. 근데 그 여운이 1년은 간다.','','What did we just witness????','2026-07-30T00:00:00Z'),
('inside',null,'언니',5.0,'그냥 계속 따라다님. 멍하니 있다가 툭 치면 움직임. 제일 비극적인 건 나였다.','','I never felt so alone. LOL','2026-07-30T00:00:00Z')
on conflict do nothing;

insert into public.monthly_playlists (month,title,subtitle)
values ('2026-12-01','DECEMBER PLAYLIST','Games we want to play this December.')
on conflict (month) do nothing;

insert into public.playlist_games (playlist_id,game_id,sort_order)
select p.id, g.id, g.sort_order
from public.monthly_playlists p
cross join (values
  ('moss-the-forgotten-relic',1),('split-fiction',2),('it-takes-two',3),
  ('overcooked-all-you-can-eat',4),('biped',5),('brothers-remake',6)
) as g(id,sort_order)
where p.month = '2026-12-01'
on conflict (playlist_id,game_id) do nothing;

grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.games, public.monthly_playlists, public.playlist_games, public.game_comments, public.game_reviews to authenticated;
grant select, insert, update, delete on public.play_sessions, public.game_moments to authenticated;

-- Realtime is optional for persistence but keeps both devices in sync when enabled.
do $$ begin alter publication supabase_realtime add table public.games; exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.monthly_playlists; exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.playlist_games; exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.game_comments; exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.game_reviews; exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.play_sessions; exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.game_moments; exception when duplicate_object then null; when undefined_object then null; end $$;
