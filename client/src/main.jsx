import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Auth from './Auth.jsx'
import { fetchProfile } from './api'
import './index.css'

function Root() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
    async function checkAuthentication() {
      const token = localStorage.getItem('token')

      if (!token) {
        setCheckingAuth(false)
        return
      }

      try {
        await fetchProfile()
        setIsAuthenticated(true)
      } catch {
        localStorage.removeItem('token')
        setIsAuthenticated(false)
      } finally {
        setCheckingAuth(false)
      }
    }

    checkAuthentication()
  }, [])

  function handleLogin() {
    setIsAuthenticated(true)
  }

  function handleLogout() {
    localStorage.removeItem('token')
    setIsAuthenticated(false)
  }

  if (checkingAuth) {
    return (
      <main style={{ textAlign: 'center', padding: '80px 20px' }}>
        Проверка авторизации...
      </main>
    )
  }

  if (!isAuthenticated) {
    return <Auth onLogin={handleLogin} />
  }

  return <App onLogout={handleLogout} />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)