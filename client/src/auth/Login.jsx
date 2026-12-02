import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from './AuthContext';

import '../Auth.css';

function Login() {
    const { login, user, loading } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const successMessage = location.state?.message;

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        setError('');
        setSubmitting(true);

        try {
            await login(email.trim(), password);

            navigate('/', { replace: true });
        } catch (error) {
            setError(
                error.response?.data?.error ||
                error.response?.data?.message ||
                error.message ||
                'Не удалось выполнить вход'
            );
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return <div className="auth-loading">Загрузка...</div>;
    }

    if (user) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h1>Контроль приёма лекарств</h1>

                <h2>Вход в систему</h2>

                <form onSubmit={handleSubmit}>

                    <label htmlFor="email">
                        Электронная почта
                    </label>

                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Введите email"
                        required
                    />

                    <label htmlFor="password">
                        Пароль
                    </label>

                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Введите пароль"
                        required
                    />

                    {successMessage && (
                        <p className="auth-message">{successMessage}</p>
                    )}

                    {error && (
                        <p className="auth-error">{error}</p>
                    )}

                    <button type="submit" disabled={submitting}>
                        {submitting ? 'Вход...' : 'Войти'}
                    </button>

                </form>

                <p className="auth-switch">
                    Ещё нет аккаунта?
                    {' '}
                    <Link to="/register">
                        Зарегистрироваться
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Login;