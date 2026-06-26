import { usePlayer } from '../hooks/usePlayer'
import { IconPlay, IconPause, IconNote } from './Icons'

export default function SongCard({ song, onClick, songs, index }) {
  const { song: current, isPlaying, playSong } = usePlayer()
  const active = current?.id === song.id

  function handleClick() {
    if (songs) playSong(songs, index)
    else if (onClick) onClick()
  }

  return (
    <div className={`song-card${active ? ' playing' : ''}`} onClick={handleClick}>
      <div className="card-cover">
        {song.cover_url
          ? <img src={song.cover_url} alt={song.title} />
          : <div className="card-cover-placeholder"><IconNote size={32} style={{ color: 'var(--text3)' }} /></div>}
        <div className="card-overlay">
          <div className="card-play-btn">
            {active && isPlaying ? <IconPause size={18} /> : <IconPlay size={18} />}
          </div>
        </div>
      </div>
      <div className="card-title">{song.title}</div>
      <div className="card-artist">{song.artist}</div>
    </div>
  )
}
