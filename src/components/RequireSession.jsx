import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function RequireSession({ children, staff = false }) {
    const { user, loading } = useAuth();
    if (loading) return <div role="status" style={{ padding: '150px 24px', textAlign: 'center' }}>Проверяем сессию…</div>;
    if (!user) return <Navigate to="/login" replace />;
    if (staff && !['admin', 'operator', 'support'].includes(user.role)) return <Navigate to="/cabinet" replace />;
    return children;
}
