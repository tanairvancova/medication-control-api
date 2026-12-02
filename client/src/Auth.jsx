import { useState } from 'react'
import { registerUser, loginUser } from './api'
import './Auth.css'

function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')
    setLoading(true)

    try {
      if (isRegister) {
        await registerUser(email, password)

        setMessage('Регистрация успешна. Теперь войдите в аккаунт.')
        setIsRegister(false)
        setPassword('')
      } else {
        const response = await loginUser(email, password)
        const token = response.data.token

        localStorage.setItem('token', token)

        onLogin()
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Не удалось выполнить запрос. Попробуйте ещё раз.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Контроль приёма лекарств</h1>

        <h2>{isRegister ? 'Регистрация' : 'Вход в систему'}</h2>

        <form onSubmit={handleSubmit}>
          <label htmlFor="auth-email">Электронная почта</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Введите email"
            required
          />

          <label htmlFor="auth-password">Пароль</label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Введите пароль"
            required
          />

          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-message">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading
              ? 'Подождите...'
              : isRegister
                ? 'Зарегистрироваться'
                : 'Войти'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Уже есть аккаунт?' : 'Ещё нет аккаунта?'}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister)
              setError('')
              setMessage('')
            }}
          >
            {isRegister ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default Auth