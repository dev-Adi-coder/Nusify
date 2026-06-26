import { NavLink, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import {
  IconHome, IconSearch, IconLibrary, IconHeart,
  IconUpload, IconLogout, IconPlus, IconNote
} from './Icons'

export default function Sidebar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [playlists, setPlaylists] = useState([])

  useEffect(() => {
    if (!user) return
    loadPlaylists()
  }, [user])

  async function loadPlaylists() {
    const { data } = await supabase
      .from('playlists')
      .select('id, name')
      .eq('user_id', user.id)
      .order('created_at')
    if (data) setPlaylists(data)
  }

  async function createPlaylist() {
    const name = prompt('Playlist name:')
    if (!name?.trim()) return
    const { data } = await supabase
      .from('playlists')
      .insert({ name: name.trim(), user_id: user.id })
      .select()
      .single()
    if (data) setPlaylists(p => [...p, data])
  }

  async function handleSignOut() {
    await signOut()
    navigate('/auth')
  }

  const navClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`
  const initials = user?.email?.[0]?.toUpperCase() || 'U'

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        {/* Logo */}
        <div className="logo">
          <div className="logo-icon">
            <IconNote size={18} style={{ color: 'white' }} />
          </div>
          <span className="logo-text">Nusify</span>
        </div>

        {/* Nav */}
        <nav className="nav">
          <NavLink to="/" end className={navClass}>
            <IconHome size={18} className="nav-icon" /> Home
          </NavLink>
          <NavLink to="/search" className={navClass}>
            <IconSearch size={18} className="nav-icon" /> Search
          </NavLink>
          <NavLink to="/library" className={navClass}>
            <IconLibrary size={18} className="nav-icon" /> Library
          </NavLink>
          <NavLink to="/liked" className={navClass}>
            <IconHeart size={18} className="nav-icon" /> Liked songs
          </NavLink>
          <NavLink to="/upload" className={navClass}>
            <IconUpload size={18} className="nav-icon" /> Upload
          </NavLink>
        </nav>
      </div>

      {/* Playlists */}
      <div className="sidebar-scroll">
        <div className="sidebar-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Playlists
          <button onClick={createPlaylist} title="New playlist" style={{ color: 'var(--a1)', lineHeight: 1 }}>
            <IconPlus size={15} />
          </button>
        </div>

        {playlists.length === 0 && (
          <p style={{ fontSize: 12, color: 'var(--text3)', padding: '4px 4px' }}>No playlists yet</p>
        )}

        {playlists.map(p => (
          <NavLink
            key={p.id}
            to={`/playlist/${p.id}`}
            className={({ isActive }) => `playlist-link${isActive ? ' active' : ''}`}
          >
            <span className="playlist-dot" />
            {p.name}
          </NavLink>
        ))}
      </div>

      {/* User footer */}
      <div className="sidebar-footer">
        <div className="user-row">
          <div className="user-avatar">{initials}</div>
          <span className="user-email">{user?.email}</span>
          <button className="signout-btn" onClick={handleSignOut} title="Sign out">
            <IconLogout size={17} />
          </button>
        </div>
      </div>
    </aside>
  )
}
