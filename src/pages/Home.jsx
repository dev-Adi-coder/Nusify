import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { usePlayer } from '../hooks/usePlayer'
import { useAuth } from '../hooks/useAuth'
import SongCard from '../components/SongCard'
import SongRow from '../components/SongRow'
import { IconPlay, IconNote } from '../components/Icons'

export default function Home() {
  const { user } = useAuth()
  const { playSong, song: currentSong, isPlaying, setIsPlaying } = usePlayer()
  const [recent, setRecent] = useState([])
  const [liked, setLiked] = useState([])
  const [likedIds, setLikedIds] = useState(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: songs }, { data: likes }] = await Promise.all([
        supabase.from('songs').select('*').order('created_at', { ascending: false }).limit(24),
        supabase.from('likes').select('song_id').eq('user_id', user.id)
      ])
      setRecent(songs || [])
      const ids = new Set((likes || []).map(l => l.song_id))
      setLikedIds(ids)
      if (songs) setLiked(songs.filter(s => ids.has(s.id)).slice(0, 6))
      setLoading(false)
    }
    load()
  }, [user])

  async function toggleLike(songId, e) {
    e.stopPropagation()
    if (likedIds.has(songId)) {
      await supabase.from('likes').delete().eq('user_id', user.id).eq('song_id', songId)
      setLikedIds(prev => { const s = new Set(prev); s.delete(songId); return s })
    } else {
      await supabase.from('likes').insert({ user_id: user.id, song_id: songId })
      setLikedIds(prev => new Set([...prev, songId]))
    }
  }

  if (loading) return <div className="main-inner"><div className="loading" /></div>

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="main-inner">
      {/* Hero */}
      <div className="hero-strip">
        <div className="hero-text">
          <div className="hero-eyebrow">✦ Nusify</div>
          <div className="hero-title">{greeting()}, {user.email.split('@')[0]} 👋</div>
          <div className="hero-sub">{recent.length} songs in your library — what are we playing today?</div>
          {recent.length > 0 && (
            <button
              className="btn btn-primary"
              style={{ marginTop: 16 }}
              onClick={() => {
                if (currentSong) setIsPlaying(!isPlaying)
                else playSong(recent, 0)
              }}
            >
              <IconPlay size={15} />
              {isPlaying && currentSong ? 'Pause' : 'Play all'}
            </button>
          )}
        </div>
        <div style={{ flexShrink: 0, display: 'flex', gap: 8 }}>
          {recent.slice(0, 3).map(s => (
            <div
              key={s.id}
              onClick={() => playSong(recent, recent.indexOf(s))}
              style={{
                width: 60, height: 60, borderRadius: 10,
                background: 'var(--bg5)',
                overflow: 'hidden', cursor: 'pointer',
                border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              {s.cover_url
                ? <img src={s.cover_url} alt={s.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <IconNote size={20} style={{ color: 'var(--text3)' }} />}
            </div>
          ))}
        </div>
      </div>

      {/* Liked quick row */}
      {liked.length > 0 && (
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div className="section-label">❤ Liked songs</div>
            <a href="/liked" style={{ fontSize: 12, color: 'var(--text2)' }}>See all</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {liked.map((song, i) => (
              <SongRow
                key={song.id}
                song={song}
                index={i + 1}
                onClick={() => playSong(liked, i)}
                extra={
                  <button
                    onClick={e => toggleLike(song.id, e)}
                    style={{ color: likedIds.has(song.id) ? '#f472b6' : 'var(--text3)', fontSize: 14, padding: '2px 4px' }}
                    title="Unlike"
                  >♥</button>
                }
              />
            ))}
          </div>
        </div>
      )}

      {/* All songs grid */}
      {recent.length === 0 ? (
        <div className="empty">
          <IconNote size={48} className="empty-icon" style={{ color: 'var(--text3)', margin: '0 auto 12px' }} />
          <p style={{ fontSize: 16, fontWeight: 600 }}>No songs yet</p>
          <p>Go to Upload and add your first song!</p>
          <a href="/upload" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-flex' }}>Upload music</a>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div className="section-label">Recently added</div>
            <a href="/library" style={{ fontSize: 12, color: 'var(--text2)' }}>See all</a>
          </div>
          <div className="songs-grid">
            {recent.slice(0, 12).map((song, i) => (
              <SongCard key={song.id} song={song} songs={recent} index={i} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
