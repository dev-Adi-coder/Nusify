import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { usePlayer } from '../hooks/usePlayer'
import { useAuth } from '../hooks/useAuth'
import SongRow from '../components/SongRow'
import { IconSearch } from '../components/Icons'

export default function Search() {
  const { user } = useAuth()
  const { playSong } = usePlayer()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searched, setSearched] = useState(false)
  const [likedIds, setLikedIds] = useState(new Set())

  async function handleSearch(e) {
    const val = e.target.value
    setQuery(val)
    if (!val.trim()) { setResults([]); setSearched(false); return }
    const [{ data: songs }, { data: likes }] = await Promise.all([
      supabase.from('songs').select('*').or(`title.ilike.%${val}%,artist.ilike.%${val}%,album.ilike.%${val}%`).limit(40),
      supabase.from('likes').select('song_id').eq('user_id', user.id)
    ])
    setResults(songs || [])
    setLikedIds(new Set((likes || []).map(l => l.song_id)))
    setSearched(true)
  }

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

  return (
    <div className="main-inner">
      <div className="page-head">
        <h1 className="page-title">Search</h1>
        <p className="page-sub">Find songs, artists or albums</p>
      </div>

      <div className="search-wrap">
        <IconSearch size={16} className="search-icon" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', pointerEvents: 'none' }} />
        <input
          className="search-input"
          type="text"
          placeholder="What do you want to listen to?"
          value={query}
          onChange={handleSearch}
          autoFocus
        />
      </div>

      {searched && results.length === 0 && (
        <div className="empty">
          <p style={{ fontSize: 16, fontWeight: 600 }}>No results for "{query}"</p>
          <p>Try a different keyword or artist name</p>
        </div>
      )}

      {results.length > 0 && (
        <>
          <div className="section-label">{results.length} result{results.length !== 1 ? 's' : ''}</div>
          <div className="list-header">
            <div>#</div><div>Title</div><div>Album</div><div style={{ textAlign: 'right' }}>Duration</div>
          </div>
          {results.map((song, i) => (
            <SongRow
              key={song.id}
              song={song}
              index={i + 1}
              onClick={() => playSong(results, i)}
              extra={
                <button
                  onClick={e => toggleLike(song.id, e)}
                  style={{ color: likedIds.has(song.id) ? '#f472b6' : 'var(--text3)', fontSize: 14, padding: '2px 4px' }}
                  title={likedIds.has(song.id) ? 'Unlike' : 'Like'}
                >♥</button>
              }
            />
          ))}
        </>
      )}

      {!searched && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12, marginTop: 8 }}>
          {['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Jazz', 'Classical', 'R&B', 'Lo-fi'].map((genre, i) => {
            const colors = ['#c084fc','#818cf8','#38bdf8','#34d399','#fb923c','#f472b6','#a78bfa','#60a5fa']
            return (
              <div
                key={genre}
                onClick={() => { setQuery(genre); handleSearch({ target: { value: genre } }) }}
                style={{
                  padding: '22px 16px',
                  borderRadius: 'var(--radius)',
                  background: `linear-gradient(135deg, ${colors[i]}22, ${colors[i]}11)`,
                  border: `1px solid ${colors[i]}33`,
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 15,
                  color: colors[i],
                  transition: 'transform .15s',
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = ''}
              >
                {genre}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
