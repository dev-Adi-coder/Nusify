import { usePlayer } from '../hooks/usePlayer'
import { IconNote } from './Icons'

function fmt(s) {
  if (!s || isNaN(s)) return '—'
  const t = Math.floor(s)
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

export default function SongRow({ song, index, onClick, extra }) {
  const { song: current, isPlaying } = usePlayer()
  const active = current?.id === song.id

  return (
    <div className={`song-row${active ? ' playing' : ''}`} onClick={onClick}>
      <div className="row-num">
        {active && isPlaying
          ? <span style={{ fontSize: 10 }}>▶▶</span>
          : index}
      </div>
      <div className="row-info">
        <div className="row-thumb">
          {song.cover_url
            ? <img src={song.cover_url} alt={song.title} />
            : <IconNote size={16} style={{ color: 'var(--text3)' }} />}
        </div>
        <div>
          <div className="row-title">{song.title}</div>
          <div className="row-artist">{song.artist}</div>
        </div>
      </div>
      <div className="row-album">{song.album || '—'}</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 }}>
        {extra}
        <div className="row-dur">{fmt(song.duration_secs)}</div>
      </div>
    </div>
  )
}
