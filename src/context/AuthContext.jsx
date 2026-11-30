import { createContext, useContext, useEffect, useState } from 'react';
import { backend, clearBackendSession } from '../services/backend';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    useEffect(() => {
        const controller = new AbortController();
        const endSession = () => setUser(null);
        window.addEventListener('curatio-session-ended', endSession);
        const companyChanged = () => window.location.reload();
        window.addEventListener('curatio-company-changed', companyChanged);
        ['token', 'user', 'isAdmin', 'cp_reg_session'].forEach(key => localStorage.removeItem(key));
        backend('/auth/session', { signal: controller.signal }).then(data => setUser(data.user)).catch(err => {
            if (err.status === 401 && window.Telegram?.WebApp?.initData) { return backend('/auth/telegram', { method: 'POST', body: { initData: window.Telegram.WebApp.initData }, signal: controller.signal }).then(data => { window.Telegram.WebApp.ready(); setUser(data.user); }).catch(e => { if (e.name !== 'AbortError') setError(e.message); }); }
            if (err.name !== 'AbortError' && err.status !== 401) setError('Не удалось проверить сессию. Повторите вход.');
        }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => { controller.abort(); window.removeEventListener('curatio-session-ended', endSession); window.removeEventListener('curatio-company-changed', companyChanged); };
    }, []);
    const login = async (login, password) => {
        setError('');
        try { const data = await backend('/auth/login', { method: 'POST', body: { login, password } }); setUser(data.user); return { success: true, user: data.user }; }
        catch (err) { setError(err.message); return { success: false, error: err.message }; }
    };
    const logout = async () => {
        try { await backend('/auth/logout', { method: 'POST', body: {} }); }
        catch (err) { if (err.status !== 401) { setError(err.message); return { success: false, error: err.message }; } }
        clearBackendSession(); setUser(null); return { success: true };
    };
    const changePassword = async (currentPassword, newPassword) => {
        try { await backend('/auth/password', { method: 'POST', body: { currentPassword, newPassword } }); clearBackendSession(); setUser(null); return { success: true }; }
        catch (err) { return { success: false, error: err.message }; }
    };
    return <AuthContext.Provider value={{ user, loading, error, isAuthenticated: Boolean(user), isAdmin: user?.role === 'admin', isDeveloper: false, mustChangePassword: false, login, logout, changePassword }}>{children}</AuthContext.Provider>;
};
