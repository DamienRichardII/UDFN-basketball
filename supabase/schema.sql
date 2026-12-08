-- UDFN Basketball: Supabase schema
-- Run once in Supabase > SQL Editor, then run seed.sql.
-- Public (publishable/anon key) can only READ published content and INSERT contact enquiries.
-- Nothing can be written publicly. Drafts are only readable with the secret key (server side, preview only).

create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  site_name text not null,
  slogan text,
  signature text,
  email text,
  instagram text,
  instagram_handle text,
  youtube text,
  youtube_handle text,
  ticket_tailor_widget_url text,
  ticket_tailor_fallback_url text,
  featured_trailer_id text,
  rulebook_pdf text,
  rulebook_text text,
  updated_at timestamptz not null default now()
);
alter table public.site_settings add column if not exists rulebook_pdf text;
alter table public.site_settings add column if not exists rulebook_text text;

create table if not exists public.properties (
  slug text primary key,
  name text not null,
  short_name text,
  tagline text,
  short text,
  intro text,
  image text,
  image_position text,
  event_type text not null,
  sort_order int not null default 0,
  stage text,
  trailer_id text,
  accent text check (accent in ('yellow','red','teal','gold')),
  videos jsonb not null default '[]'::jsonb  -- [{title, youtubeId}]
);

create table if not exists public.events (
  id text primary key,
  slug text not null unique,
  property text not null references public.properties(slug),
  title text not null,
  kicker text,
  date date not null,
  time text not null default '',
  venue text not null default '',
  entry text not null default 'free' check (entry in ('free','paid')),
  price_label text,
  cta_label text,
  booking_url text,
  summary text,
  image text,
  schedule text,
  matchups jsonb not null default '[]'::jsonb,  -- [{a, b}]
  matchups_complete boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz
);

create table if not exists public.players (
  slug text primary key,
  name text not null,
  eligible boolean not null default true,
  excluded boolean not null default false,
  sheet_colour text,
  portrait text default '',
  portrait_candidate text default '',
  portrait_file text default '',
  portrait_status text not null default 'missing' check (portrait_status in ('confirmed','pending','missing','none')),
  videos jsonb not null default '[]'::jsonb
);

create table if not exists public.matches (
  id text primary key,
  sort_order int not null,
  winner text not null references public.players(slug),
  loser text not null references public.players(slug),
  score text,
  event_type text not null
);

create table if not exists public.trailers (
  id text primary key,
  title text not null,
  property text references public.properties(slug),
  src text default '',
  youtube_id text default '',
  poster text,
  note text,
  sort_order int default 0
);
alter table public.trailers add column if not exists sort_order int default 0;

create table if not exists public.partners (
  name text primary key,
  logo text,
  url text,
  sort_order int not null default 0
);

create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  topic text check (char_length(topic) <= 80),
  message text not null check (char_length(message) between 1 and 4000)
);

-- Leaderboard view: W, L, win % (most wins first), eligible and non-excluded players only.
create or replace view public.leaderboard with (security_invoker = true) as
select p.slug, p.name,
       count(*) filter (where m.winner = p.slug) as wins,
       count(*) filter (where m.loser = p.slug)  as losses,
       case when count(m.id) = 0 then 0
            else round(100.0 * count(*) filter (where m.winner = p.slug) / count(m.id))::int end as win_pct
from public.players p
left join public.matches m on m.winner = p.slug or m.loser = p.slug
where p.eligible and not p.excluded
group by p.slug, p.name
order by wins desc, count(m.id) desc, p.name;  -- same rule as lib/leaderboard.ts: more games first on equal wins

-- Row Level Security
alter table public.site_settings     enable row level security;
alter table public.properties        enable row level security;
alter table public.events            enable row level security;
alter table public.players           enable row level security;
alter table public.matches           enable row level security;
alter table public.trailers          enable row level security;
alter table public.partners          enable row level security;
alter table public.contact_enquiries enable row level security;

drop policy if exists "public read" on public.site_settings;
drop policy if exists "public read" on public.properties;
drop policy if exists "public read published" on public.events;
drop policy if exists "public read" on public.players;
drop policy if exists "public read" on public.matches;
drop policy if exists "public read" on public.trailers;
drop policy if exists "public read" on public.partners;
drop policy if exists "public insert" on public.contact_enquiries;

create policy "public read" on public.site_settings for select to anon, authenticated using (true);
create policy "public read" on public.properties    for select to anon, authenticated using (true);
create policy "public read published" on public.events for select to anon, authenticated using (status = 'published');
create policy "public read" on public.players       for select to anon, authenticated using (true);
create policy "public read" on public.matches       for select to anon, authenticated using (true);
create policy "public read" on public.trailers      for select to anon, authenticated using (true);
create policy "public read" on public.partners      for select to anon, authenticated using (true);
-- Contact form: anyone may send an enquiry, nobody may read them back with the public key.
create policy "public insert" on public.contact_enquiries for insert to anon, authenticated with check (true);

-- Belt and braces: the public roles get read-only grants (plus insert on enquiries).
revoke insert, update, delete, truncate on all tables in schema public from anon, authenticated;
grant select on public.site_settings, public.properties, public.events, public.players,
                public.matches, public.trailers, public.partners, public.leaderboard to anon, authenticated;
grant insert on public.contact_enquiries to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Admin (page /admin). Run this whole file again after updating: it is idempotent.
-- Only emails listed in public.admins, signed in with Supabase Auth and with a confirmed email,
-- can write. Everyone else keeps the read-only rules above.
-- ---------------------------------------------------------------------------

-- Columns used by the site since the first schema.
alter table public.properties add column if not exists events_image text;
alter table public.properties add column if not exists events_image_position text;
alter table public.site_settings add column if not exists latest_games jsonb not null default '[]'::jsonb;  -- [{title, youtubeId}]
alter table public.site_settings add column if not exists interviews jsonb;                                 -- [{title, youtubeId}]
alter table public.contact_enquiries add column if not exists handled boolean not null default false;

create table if not exists public.admins (email text primary key check (email = lower(email)));
alter table public.admins enable row level security;  -- no policy: not readable or writable with the public key
insert into public.admins (email) values ('info@udfnbasketball.com') on conflict do nothing;

-- True only for a signed-in user whose confirmed email is in public.admins.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public, auth as $$
  select exists (
    select 1 from auth.users u join public.admins a on a.email = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['site_settings','properties','events','players','matches','trailers','partners','contact_enquiries'] loop
    execute format('drop policy if exists "admin all" on public.%I', t);
    execute format('create policy "admin all" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Images uploaded from the admin (event covers, partner logos): public bucket, admin-only writes.
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do update set public = true;
-- Trailer videos are uploaded here too: allow files up to 50 MB (the free plan's maximum).
update storage.buckets set file_size_limit = 52428800 where id = 'media';
drop policy if exists "media admin insert" on storage.objects;
drop policy if exists "media admin update" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());
