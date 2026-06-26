import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { usePlayer } from '../hooks/usePlayer'
import SongRow from '../components/SongRow'
import { IconPlay, IconPlus, IconNote } from '../components/Icons'

export default function Playlist() {
  const { id } = useParams()
  const { user } = useAuth()
  const { playSong } = usePlayer()
  const [playlist, setPlaylist] = useState(null)
  const [songs, setSongs] = useState([])
  const [allSongs, setAllSongs] = useState([])
  const [showAdd, setShowAdd] = useState(false)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => { fetchPlaylist() }, [id])

  async function fetchPlaylist() {
    const [{ data: pl }, { data: items }] = await Promise.all([
      supabase.from('playlists').select('*').eq('id', id).single(),
      supabase.from('playlist_songs').select('songs(*)').eq('playlist_id', id).order('added_at')
    ])
    setPlaylist(pl)
    setSongs((items || []).map(i => i.songs).filter(Boolean))
    setLoading(false)
  }

  async function openAdd() {
    const { data } = await supabase.from('songs').select('*').order('title')
    setAllSongs(data || [])
    setShowAdd(true)
  }

  async function addSong(songId) {
    await supabase.from('playlist_songs').insert({ playlist_id: id, song_id: songId })
    fetchPlaylist()
  }

  async function removeSong(songId, e) {
    e.stopPropagation()
    await supabase.from('playlist_songs').delete().eq('playlist_id', id).eq('song_id', songId)
    setSongs(prev => prev.filter(s => s.id !== songId))
  }

  if (loading) return <div className="main-inner"><div className="loading" /></div>
  if (!playlist) return <div className="main-inner"><div className="empty"><p>Playlist not found.</p></div></div>

  const songIds = new Set(songs.map(s => s.id))
  const filteredAll = allSongs.filter(s => !songIds.has(s.id) &&
    (s.title.toLowerCase().includes(search.toLowerCase()) || s.artist.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="main-inner">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--a1)', marginBottom: 6 }}>Playlist</div>
          <h1 className="page-title">{playlist.name}</h1>
          <p className="page-sub">{songs.length} song{songs.length !== 1 ? 's' : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {songs.length > 0 && (
            <button className="btn btn-primary" onClick={() => playSong(songs, 0)}>
              <IconPlay size={14} /> Play all
            </button>
          )}
          <button className="btn btn-ghost" onClick={showAdd ? () => setShowAdd(false) : openAdd}>
            <IconPlus size={14} /> {showAdd ? 'Done' : 'Add songs'}
          </button>
        </div>
      </div>

      {/* Add songs panel */}
      {showAdd && (
        <div className="add-songs-panel">
          <input
            className="field-input"
            placeholder="Search songs to add..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ marginBottom: 12 }}
          />
          {filteredAll.length === 0 && (
            <p style={{ fontSize: 13, color: 'var(--text3)', textAlign: 'center', padding: 12 }}>
              {allSongs.length === 0 ? 'No songs in library' : 'All songs already added'}
            </p>
          )}
          {filteredAll.map(song => (
            <div
              key={song.id}
              onClick={() => addSong(song.id)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'background .15s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg4)'}
              onMouseLeave={e => e.currentTarget.style.background = ''}
            >
              <div style={{ width: 36, height: 36, borderRadius: 6, background: 'var(--bg5)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {song.cover_url ? <img src={song.cover_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <IconNote size={14} style={{ color: 'var(--text3)' }} />}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)' }}>{song.artist}</div>
              </div>
              <span style={{ fontSize: 12, color: 'var(--a1)', fontWeight: 600 }}>+ Add</span>
            </div>
          ))}
        </div>
      )}

      {/* Song list */}
      {songs.length === 0 ? (
        <div className="empty">
          <IconNote size={48} style={{ color: 'var(--text3)', margin: '0 auto 12px' }} />
          <p style={{ fontSize: 16, fontWeight: 600 }}>Empty playlist</p>
          <p>Click "Add songs" to fill it up</p>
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
                  onClick={e => removeSong(song.id, e)}
                  style={{ color: 'var(--text3)', fontSize: 18, padding: '0 4px', lineHeight: 1 }}
                  title="Remove"
                >×</button>
              }
            />
          ))}
        </>
      )}
    </div>
  )
}
