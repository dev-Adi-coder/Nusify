import { useState, useEffect, useRef, createContext, useContext } from 'react'

const PlayerContext = createContext(null)

export function PlayerProvider({ children }) {
  const [queue, setQueue] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const audioRef = useRef(new Audio())

  const song = queue[currentIndex] || null

  useEffect(() => {
    const audio = audioRef.current
    if (!song) return
    audio.src = song.audio_url
    audio.volume = volume
    setElapsed(0)
    setDuration(0)
    if (isPlaying) audio.play().catch(() => {})
  }, [currentIndex, queue])

  useEffect(() => {
    const audio = audioRef.current
    isPlaying ? audio.play().catch(() => {}) : audio.pause()
  }, [isPlaying])

  useEffect(() => {
    audioRef.current.volume = volume
  }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    const onTime = () => setElapsed(audio.currentTime)
    const onLoad = () => setDuration(audio.duration)
    const onEnd = () => handleNext()
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onLoad)
    audio.addEventListener('ended', onEnd)
    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onLoad)
      audio.removeEventListener('ended', onEnd)
    }
  }, [shuffle, repeat, currentIndex, queue])

  function playSong(songs, index = 0) {
    setQueue(songs)
    setCurrentIndex(index)
    setIsPlaying(true)
  }

  function handleNext() {
    if (repeat) {
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(() => {})
      return
    }
    if (queue.length === 0) return
    const next = shuffle
      ? Math.floor(Math.random() * queue.length)
      : (currentIndex + 1) % queue.length
    setCurrentIndex(next)
    setIsPlaying(true)
  }

  function handlePrev() {
    if (elapsed > 3) { audioRef.current.currentTime = 0; return }
    if (queue.length === 0) return
    setCurrentIndex((currentIndex - 1 + queue.length) % queue.length)
  }

  function seek(pct) {
    const t = pct * duration
    audioRef.current.currentTime = t
    setElapsed(t)
  }

  return (
    <PlayerContext.Provider value={{
      song, queue, currentIndex, isPlaying, elapsed, duration,
      volume, shuffle, repeat,
      setIsPlaying, setVolume, setShuffle, setRepeat,
      playSong, handleNext, handlePrev, seek
    }}>
      {children}
    </PlayerContext.Provider>
  )
}

export const usePlayer = () => useContext(PlayerContext)
