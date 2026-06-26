# Nusify 🎵
A free Spotify-like music streaming app — React + Supabase + Cloudinary, hosted on GitHub Pages.

## Stack
| Layer | Service | Free tier |
|---|---|---|
| Frontend | React + Vite | Free |
| Database + Auth | Supabase | 500 MB + 50k users |
| Audio Storage | Cloudinary | 25 GB storage |
| Hosting | GitHub Pages | Free forever |

## Features
- 🔐 Email/password auth
- 🎵 Upload MP3/WAV/FLAC with cover art
- ▶ Full player — play, pause, seek, volume, shuffle, repeat
- ❤️ Like songs
- 📋 Playlists — create, add, remove songs
- 🔍 Search by title, artist, album
- 📚 Personal library with sort options
- 📱 Responsive design

## Setup

### 1. Install
```bash
npm install
```

### 2. Supabase
1. Create free project at supabase.com
2. SQL Editor → New query → paste `supabase-schema.sql` → Run
3. Settings → Data API → copy Project URL + anon key

### 3. Cloudinary
1. Sign up free at cloudinary.com
2. Settings → Upload → Upload presets → Add preset → set **Unsigned** → Save
3. Copy Cloud name + preset name

### 4. Environment
Create `.env` in project root:
```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_CLOUDINARY_CLOUD_NAME=yourname
VITE_CLOUDINARY_UPLOAD_PRESET=your_preset
```

### 5. Run locally
```bash
npm run dev
```

## Deploy to GitHub Pages

1. Create public GitHub repo named `nusify`
2. Push code:
```bash
git init && git add . && git commit -m "init"
git remote add origin https://github.com/YOUR/nusify.git
git push -u origin main
```
3. Repo → Settings → Secrets → Actions → add all 4 secrets
4. Repo → Settings → Pages → Source: **GitHub Actions**
5. Live at `https://YOUR.github.io/nusify/`

## Project structure
```
src/
  components/   PlayerBar, Sidebar, SongCard, SongRow, Icons
  hooks/        useAuth, usePlayer
  lib/          supabase.js
  pages/        Auth, Home, Search, Library, Liked, Upload, Playlist
```
