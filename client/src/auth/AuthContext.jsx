import {
    createContext,
    useContext,
    useEffect,
    useState
} from 'react';

import {
    loginUser,
    fetchProfile
} from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Проверка сохранённой авторизации при запуске
    useEffect(() => {
        async function checkAuth() {
            const token = sessionStorage.getItem('token');

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await fetchProfile();
                setUser(response.data.user);
            } catch (error) {
                sessionStorage.removeItem('token');
                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        checkAuth();
    }, []);

    // Вход пользователя
    async function login(email, password) {
        const response = await loginUser(email, password);

        const token = response.data.token;

        if (!token) {
            throw new Error('Сервер не вернул токен авторизации');
        }

        sessionStorage.setItem('token', token);

        try {
            const profileResponse = await fetchProfile();

            setUser(profileResponse.data.user);
        } catch (error) {
            sessionStorage.removeItem('token');
            setUser(null);
            throw error;
        }
    }

    // Выход пользователя
    function logout() {
        sessionStorage.removeItem('token');
        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                logout,
                isAuthenticated: Boolean(user)
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth должен использоваться внутри AuthProvider'
        );
    }

    return context;
}