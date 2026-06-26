import { useState, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { IconUpload, IconImage } from '../components/Icons'

const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

async function toCloudinary(file, type = 'auto') {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('upload_preset', PRESET)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/${type}/upload`, { method: 'POST', body: fd })
  const data = await res.json()
  if (data.error) throw new Error(data.error.message)
  return data.secure_url
}

function getDuration(file) {
  return new Promise(res => {
    const a = new Audio()
    a.src = URL.createObjectURL(file)
    a.onloadedmetadata = () => res(Math.floor(a.duration))
    a.onerror = () => res(null)
  })
}

export default function Upload() {
  const { user } = useAuth()
  const audioRef = useRef()
  const coverRef = useRef()
  const [audioFile, setAudioFile] = useState(null)
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState(null)
  const [form, setForm] = useState({ title: '', artist: '', album: '' })
  const [status, setStatus] = useState(null)
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)

  function onAudio(e) {
    const f = e.target.files?.[0]
    if (!f) return
    setAudioFile(f)
    if (!form.title) setForm(p => ({ ...p, title: f.name.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ') }))
  }

  function onCover(e) {
    const f = e.target.files?.[0]
    if (!f) return
    setCoverFile(f)
    setCoverPreview(URL.createObjectURL(f))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!audioFile) return setStatus({ type: 'error', msg: 'Please select an audio file.' })
    if (!form.title.trim() || !form.artist.trim()) return setStatus({ type: 'error', msg: 'Title and artist are required.' })

    setUploading(true); setProgress(10)
    setStatus({ type: 'loading', msg: 'Uploading audio to Cloudinary...' })

    try {
      const audioUrl = await toCloudinary(audioFile, 'video')
      setProgress(55)

      let coverUrl = null
      if (coverFile) {
        setStatus({ type: 'loading', msg: 'Uploading cover art...' })
        coverUrl = await toCloudinary(coverFile, 'image')
      }
      setProgress(80)

      setStatus({ type: 'loading', msg: 'Saving to database...' })
      const duration = await getDuration(audioFile)

      const { error } = await supabase.from('songs').insert({
        title: form.title.trim(),
        artist: form.artist.trim(),
        album: form.album.trim() || null,
        audio_url: audioUrl,
        cover_url: coverUrl,
        duration_secs: duration,
        uploaded_by: user.id,
      })
      if (error) throw error

      setProgress(100)
      setStatus({ type: 'success', msg: `"${form.title}" uploaded successfully! 🎉` })
      setForm({ title: '', artist: '', album: '' })
      setAudioFile(null); setCoverFile(null); setCoverPreview(null)
      if (audioRef.current) audioRef.current.value = ''
      if (coverRef.current) coverRef.current.value = ''
    } catch (err) {
      setStatus({ type: 'error', msg: 'Upload failed: ' + err.message })
    }
    setUploading(false); setProgress(0)
  }

  return (
    <div className="main-inner">
      <div className="page-head">
        <h1 className="page-title">Upload music</h1>
        <p className="page-sub">Add songs to your Nusify library</p>
      </div>

      <div style={{ maxWidth: 540 }}>
        <form onSubmit={handleSubmit}>
          {/* Audio drop zone */}
          <div
            className={`upload-zone${audioFile ? ' has-file' : ''}`}
            onClick={() => audioRef.current?.click()}
          >
            <IconUpload size={36} className="upload-zone-icon" />
            <div className="upload-zone-text">
              {audioFile ? audioFile.name : 'Click to select audio file'}
            </div>
            <div className="upload-zone-sub">MP3, WAV, FLAC, M4A supported</div>
            <input ref={audioRef} type="file" accept="audio/*" style={{ display: 'none' }} onChange={onAudio} />
          </div>

          {/* Cover art */}
          <div className="cover-picker">
            <div className="cover-preview" onClick={() => coverRef.current?.click()}>
              {coverPreview
                ? <img src={coverPreview} alt="Cover" />
                : <IconImage size={28} style={{ color: 'var(--text3)' }} />}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>Cover art</div>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 10 }}>Optional · JPG or PNG</div>
              <button type="button" className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: 12 }} onClick={() => coverRef.current?.click()}>
                {coverPreview ? 'Change image' : 'Choose image'}
              </button>
            </div>
            <input ref={coverRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onCover} />
          </div>

          {/* Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
            <div className="field">
              <label className="field-label">Song title *</label>
              <input className="field-input" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Enter song title" />
            </div>
            <div className="field">
              <label className="field-label">Artist *</label>
              <input className="field-input" value={form.artist} onChange={e => setForm(p => ({ ...p, artist: e.target.value }))} placeholder="Artist name" />
            </div>
            <div className="field">
              <label className="field-label">Album <span style={{ color: 'var(--text3)', fontWeight: 400 }}>(optional)</span></label>
              <input className="field-input" value={form.album} onChange={e => setForm(p => ({ ...p, album: e.target.value }))} placeholder="Album name" />
            </div>
          </div>

          {/* Progress */}
          {uploading && (
            <div className="progress-bar" style={{ marginBottom: 12 }}>
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          )}

          {/* Status */}
          {status && (
            <div className={`status-msg ${status.type}`}>{status.msg}</div>
          )}

          <button type="submit" className="btn btn-primary" disabled={uploading} style={{ width: '100%', justifyContent: 'center', padding: '12px' }}>
            {uploading ? 'Uploading...' : 'Upload song'}
          </button>
        </form>
      </div>
    </div>
  )
}
