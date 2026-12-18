create table public.ng_place_regular_hours (
 place_id uuid primary key,
 schedule jsonb not null check (schedule->>'version'='1' and schedule->>'timezone'='Asia/Seoul' and jsonb_typeof(schedule->'days')='object'),
 source_url text not null check (source_url ~ '^https://pcmap[.]place[.]naver[.]com/(place|restaurant)/[0-9]+'),
 scraped_at timestamptz not null,
 matched_name text not null,
 matched_address text not null,
 created_at timestamptz not null default now()
);
alter table public.ng_place_regular_hours enable row level security;
revoke all on public.ng_place_regular_hours from public,anon,authenticated;
grant select on public.ng_place_regular_hours to anon,authenticated;
grant all on public.ng_place_regular_hours to service_role;
create policy regular_hours_public_read on public.ng_place_regular_hours for select to anon,authenticated using (true);
comment on table public.ng_place_regular_hours is 'Identity-matched regular hours scraped from visible Naver Place pages. Not a live owner observation.';
