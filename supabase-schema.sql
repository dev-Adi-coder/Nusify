-- ====================================
-- NUSIFY — Supabase SQL Schema
-- Supabase > SQL Editor > New query > Run
-- ====================================

create table public.songs (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  artist text not null,
  album text,
  audio_url text not null,
  cover_url text,
  duration_secs integer,
  uploaded_by uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

create table public.likes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  song_id uuid references public.songs(id) on delete cascade,
  created_at timestamptz default now(),
  unique(user_id, song_id)
);

create table public.playlists (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

create table public.playlist_songs (
  id uuid default gen_random_uuid() primary key,
  playlist_id uuid references public.playlists(id) on delete cascade,
  song_id uuid references public.songs(id) on delete cascade,
  added_at timestamptz default now(),
  unique(playlist_id, song_id)
);

-- Enable RLS
alter table public.songs enable row level security;
alter table public.likes enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_songs enable row level security;

-- Songs: anyone logged in can read, only uploader can delete
create policy "read songs" on public.songs for select to authenticated using (true);
create policy "insert songs" on public.songs for insert to authenticated with check (auth.uid() = uploaded_by);
create policy "delete own songs" on public.songs for delete to authenticated using (auth.uid() = uploaded_by);

-- Likes
create policy "read likes" on public.likes for select to authenticated using (auth.uid() = user_id);
create policy "insert likes" on public.likes for insert to authenticated with check (auth.uid() = user_id);
create policy "delete likes" on public.likes for delete to authenticated using (auth.uid() = user_id);

-- Playlists
create policy "read playlists" on public.playlists for select to authenticated using (auth.uid() = user_id);
create policy "insert playlists" on public.playlists for insert to authenticated with check (auth.uid() = user_id);
create policy "delete playlists" on public.playlists for delete to authenticated using (auth.uid() = user_id);

-- Playlist songs
create policy "read playlist_songs" on public.playlist_songs for select to authenticated
  using (exists (select 1 from public.playlists where id = playlist_id and user_id = auth.uid()));
create policy "insert playlist_songs" on public.playlist_songs for insert to authenticated
  with check (exists (select 1 from public.playlists where id = playlist_id and user_id = auth.uid()));
create policy "delete playlist_songs" on public.playlist_songs for delete to authenticated
  using (exists (select 1 from public.playlists where id = playlist_id and user_id = auth.uid()));
