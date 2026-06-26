import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { usePlayer } from '../hooks/usePlayer'
import SongRow from '../components/SongRow'
import { IconNote, IconPlay } from '../components/Icons'

export default function Library() {
  const { user } = useAuth()
  const { playSong } = usePlayer()
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState('newest')

  useEffect(() => { load() }, [user, sort])

  async function load() {
    setLoading(true)
    let q = supabase.from('songs').select('*').eq('uploaded_by', user.id)
    if (sort === 'newest') q = q.order('created_at', { ascending: false })
    else if (sort === 'oldest') q = q.order('created_at', { ascending: true })
    else if (sort === 'az') q = q.order('title', { ascending: true })
    const { data } = await q
    setSongs(data || [])
    setLoading(false)
  }

  async function deleteSong(id, e) {
    e.stopPropagation()
    if (!confirm('Delete this song?')) return
    await supabase.from('songs').delete().eq('id', id)
    setSongs(prev => prev.filter(s => s.id !== id))
  }

  if (loading) return <div className="main-inner"><div className="loading" /></div>

  return (
    <div className="main-inner">
      <div className="page-head" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h1 className="page-title">Your library</h1>
          <p className="page-sub">{songs.length} song{songs.length !== 1 ? 's' : ''} uploaded</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            style={{ background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text2)', borderRadius: 'var(--radius-sm)', padding: '7px 12px', fontSize: 12, fontFamily: 'var(--font)', outline: 'none', cursor: 'pointer' }}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="az">A → Z</option>
          </select>
          {songs.length > 0 && (
            <button className="btn btn-primary" onClick={() => playSong(songs, 0)}>
              <IconPlay size={14} /> Play all
            </button>
          )}
        </div>
      </div>

      {songs.length === 0 ? (
        <div className="empty">
          <IconNote size={48} style={{ color: 'var(--text3)', margin: '0 auto 12px' }} />
          <p style={{ fontSize: 16, fontWeight: 600 }}>No uploads yet</p>
          <p>Head to Upload to add your first song</p>
          <a href="/upload" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-flex' }}>Upload now</a>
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
                  onClick={e => deleteSong(song.id, e)}
                  style={{ color: 'var(--text3)', fontSize: 18, padding: '0 4px', lineHeight: 1 }}
                  title="Delete song"
                >×</button>
              }
            />
          ))}
        </>
      )}
    </div>
  )
}
