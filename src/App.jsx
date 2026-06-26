import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { PlayerProvider } from './hooks/usePlayer'
import Sidebar from './components/Sidebar'
import PlayerBar from './components/PlayerBar'
import Auth from './pages/Auth'
import Home from './pages/Home'
import Search from './pages/Search'
import Library from './pages/Library'
import Liked from './pages/Liked'
import Upload from './pages/Upload'
import Playlist from './pages/Playlist'

function Layout() {
  const { user, loading } = useAuth()

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)', color: 'var(--text3)', gap: 10, fontSize: 14 }}>
      <div style={{ width: 18, height: 18, border: '2px solid var(--border2)', borderTopColor: 'var(--a1)', borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
      Loading Nusify...
    </div>
  )

  if (!user) return <Navigate to="/auth" replace />

  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/library" element={<Library />} />
          <Route path="/liked" element={<Liked />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/playlist/:id" element={<Playlist />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <PlayerBar />
    </div>
  )
}

function AuthPage() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to="/" replace />
  return <Auth />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PlayerProvider>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/*" element={<Layout />} />
          </Routes>
        </PlayerProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
