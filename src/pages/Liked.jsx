import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { usePlayer } from '../hooks/usePlayer'
import SongRow from '../components/SongRow'
import { IconHeart, IconPlay } from '../components/Icons'

export default function Liked() {
  const { user } = useAuth()
  const { playSong } = usePlayer()
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [user])

  async function load() {
    const { data } = await supabase
      .from('likes')
      .select('songs(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setSongs((data || []).map(d => d.songs).filter(Boolean))
    setLoading(false)
  }

  async function unlike(songId, e) {
    e.stopPropagation()
    await supabase.from('likes').delete().eq('user_id', user.id).eq('song_id', songId)
    setSongs(prev => prev.filter(s => s.id !== songId))
  }

  if (loading) return <div className="main-inner"><div className="loading" /></div>

  return (
    <div className="main-inner">
      <div className="page-head" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h1 className="page-title">Liked songs</h1>
          <p className="page-sub">{songs.length} song{songs.length !== 1 ? 's' : ''}</p>
        </div>
        {songs.length > 0 && (
          <button className="btn btn-primary" onClick={() => playSong(songs, 0)}>
            <IconPlay size={14} /> Play all
          </button>
        )}
      </div>

      {songs.length === 0 ? (
        <div className="empty">
          <IconHeart size={48} style={{ color: 'var(--text3)', margin: '0 auto 12px' }} />
          <p style={{ fontSize: 16, fontWeight: 600 }}>No liked songs yet</p>
          <p>Heart songs on the Home or Search page to save them here</p>
        </div>
      ) : (
        <>
          <div className="list-header">
            <div>#</div><div>Title</div><div>Album</div><div style={{ textAlign: 'right' }}>Duration</div>
          </div>
          {songs.map((song, i) => (
            <SongRow
              key={song.id}
              song={song}
              index={i + 1}
              onClick={() => playSong(songs, i)}
              extra={
                <button
                  onClick={e => unlike(song.id, e)}
                  style={{ color: '#f472b6', fontSize: 14, padding: '2px 4px' }}
                  title="Unlike"
                >♥</button>
              }
            />
          ))}
        </>
      )}
    </div>
  )
}
