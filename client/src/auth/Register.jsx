import { useState } from 'react';
import {
    Link,
    Navigate,
    useNavigate
} from 'react-router-dom';

import { registerUser } from '../api';
import { useAuth } from './AuthContext';

import '../Auth.css';

function Register() {
    const { user, loading } = useAuth();

    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        setError('');

        if (!name.trim()) {
            setError('Введите ваше имя');
            return;
        }

        if (name.trim().length > 50) {
            setError('Имя не должно превышать 50 символов');
            return;
        }

        if (password !== confirmPassword) {
            setError('Пароли не совпадают');
            return;
        }

        setSubmitting(true);

        try {
            await registerUser(
                name.trim(),
                email.trim(),
                password
            );

            navigate('/login', {
                replace: true,
                state: {
                    message: 'Регистрация успешна. Теперь войдите в аккаунт.'
                }
            });

        } catch (error) {
            setError(
                error.response?.data?.error ||
                'Не удалось выполнить регистрацию'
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

                <h2>Регистрация</h2>

                <form onSubmit={handleSubmit}>

                    <label htmlFor="name">
                        Ваше имя
                    </label>

                    <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Как к вам обращаться?"
                        maxLength={50}
                        required
                    />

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

                    <label htmlFor="confirmPassword">
                        Повторите пароль
                    </label>

                    <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Повторите пароль"
                        required
                    />

                    <p className="auth-hint">
                        Пароль должен содержать минимум 8 символов,
                        заглавную и строчную букву, цифру и специальный символ.
                    </p>

                    {error && (
                        <p className="auth-error">{error}</p>
                    )}

                    <button type="submit" disabled={submitting}>
                        {submitting
                            ? 'Регистрация...'
                            : 'Зарегистрироваться'}
                    </button>

                </form>

                <p className="auth-switch">
                    Уже есть аккаунт?
                    {' '}
                    <Link to="/login">
                        Войти
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Register;