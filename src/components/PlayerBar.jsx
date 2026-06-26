import { useState } from 'react'
import { usePlayer } from '../hooks/usePlayer'
import {
  IconPlay, IconPause, IconNext, IconPrev,
  IconShuffle, IconRepeat, IconVolume, IconVolumeMute, IconNote
} from './Icons'

function fmt(s) {
  if (!s || isNaN(s)) return '0:00'
  const t = Math.floor(s)
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

export default function PlayerBar() {
  const {
    song, isPlaying, elapsed, duration, volume, shuffle, repeat,
    setIsPlaying, setVolume, setShuffle, setRepeat,
    handleNext, handlePrev, seek
  } = usePlayer()

  const [muted, setMuted] = useState(false)
  const [prevVol, setPrevVol] = useState(0.8)

  const pct = duration ? (elapsed / duration) * 100 : 0

  function handleSeek(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    seek((e.clientX - rect.left) / rect.width)
  }

  function toggleMute() {
    if (muted) { setVolume(prevVol); setMuted(false) }
    else { setPrevVol(volume); setVolume(0); setMuted(true) }
  }

  return (
    <div className="player-bar">

      {/* Left — now playing */}
      <div className="player-left">
        <div className={`now-thumb ${isPlaying && song ? 'playing' : ''}`}>
          {song?.cover_url
            ? <img src={song.cover_url} alt={song.title} />
            : <IconNote size={20} style={{ color: 'var(--text3)' }} />}
        </div>
        {song ? (
          <div className="now-info">
            <div className="now-title">{song.title}</div>
            <div className="now-artist">{song.artist}</div>
          </div>
        ) : (
          <div className="now-artist" style={{ color: 'var(--text3)' }}>Nothing playing yet</div>
        )}
      </div>

      {/* Center — controls + seek */}
      <div className="player-center">
        <div className="ctrl-row">
          <button className={`ctrl ${shuffle ? 'on' : ''}`} onClick={() => setShuffle(!shuffle)} title="Shuffle">
            <IconShuffle size={16} />
          </button>
          <button className="ctrl" onClick={handlePrev} title="Previous">
            <IconPrev size={18} />
          </button>
          <button
            className="play-btn"
            onClick={() => setIsPlaying(!isPlaying)}
            disabled={!song}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <IconPause size={16} /> : <IconPlay size={16} />}
          </button>
          <button className="ctrl" onClick={handleNext} title="Next">
            <IconNext size={18} />
          </button>
          <button className={`ctrl ${repeat ? 'on' : ''}`} onClick={() => setRepeat(!repeat)} title="Repeat">
            <IconRepeat size={16} />
          </button>
        </div>

        <div className="seek-row">
          <span className="seek-time">{fmt(elapsed)}</span>
          <div className="seek-track" onClick={handleSeek}>
            <div className="seek-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="seek-time">{fmt(duration)}</span>
        </div>
      </div>

      {/* Right — volume */}
      <div className="player-right">
        <div className="vol-row">
          <button className="ctrl" onClick={toggleMute} title="Mute">
            {muted || volume === 0 ? <IconVolumeMute size={18} /> : <IconVolume size={18} />}
          </button>
          <input
            type="range"
            className="vol-slider"
            min="0" max="1" step="0.01"
            value={muted ? 0 : volume}
            onChange={e => { setVolume(parseFloat(e.target.value)); setMuted(false) }}
          />
        </div>
      </div>

    </div>
  )
}
