create table public.pinkprint_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username is null or username ~ '^[a-z0-9_.]{3,24}$'),
  display_name text not null default '' check (char_length(display_name) <= 40),
  about text not null default '' check (char_length(about) <= 1000),
  interests text not null default '' check (char_length(interests) <= 600),
  goals text not null default '' check (char_length(goals) <= 600),
  avatar_path text check (avatar_path is null or (char_length(avatar_path) <= 180 and avatar_path like user_id::text || '/%')),
  appearance jsonb not null default '{}'::jsonb check (jsonb_typeof(appearance) = 'object' and octet_length(appearance::text) <= 8192),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.pinkprint_profiles enable row level security;
alter table public.pinkprint_profiles force row level security;
revoke all on public.pinkprint_profiles from public, anon, authenticated;
grant select, insert, update, delete on public.pinkprint_profiles to authenticated;
create policy "pinkprint_profile_select_own" on public.pinkprint_profiles for select to authenticated
using ((select auth.uid()) = user_id and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
create policy "pinkprint_profile_insert_own" on public.pinkprint_profiles for insert to authenticated
with check ((select auth.uid()) = user_id and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
create policy "pinkprint_profile_update_own" on public.pinkprint_profiles for update to authenticated
using ((select auth.uid()) = user_id and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false')
with check ((select auth.uid()) = user_id and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
create policy "pinkprint_profile_delete_own" on public.pinkprint_profiles for delete to authenticated
using ((select auth.uid()) = user_id and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pinkprint-avatars', 'pinkprint-avatars', false, 5242880, array['image/jpeg','image/png','image/webp']);
create policy "pinkprint_avatar_read_own" on storage.objects for select to authenticated
using (bucket_id = 'pinkprint-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
create policy "pinkprint_avatar_insert_own" on storage.objects for insert to authenticated
with check (bucket_id = 'pinkprint-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
create policy "pinkprint_avatar_update_own" on storage.objects for update to authenticated
using (bucket_id = 'pinkprint-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false')
with check (bucket_id = 'pinkprint-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
create policy "pinkprint_avatar_delete_own" on storage.objects for delete to authenticated
using (bucket_id = 'pinkprint-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text and coalesce((select auth.jwt())->>'is_anonymous','false') = 'false');
