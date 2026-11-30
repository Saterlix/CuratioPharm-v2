import { publicAsset } from '../utils/publicAsset.js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck } from 'lucide-react';
import Navbar from './Navbar';
import { useAuth } from '../context/AuthContext';
import { backend } from '../services/backend';
import { membershipRoles } from './MembershipAccess';
import { usePageStyle } from '../context/PageStyleContext';
import './AccessPages.css';
import './CompanyTeam.css';

export default function InvitationPage() {
    const { user, loading, login, logout } = useAuth();
    const { isNatureStyle } = usePageStyle();
    const [token] = useState(() => window.location.hash.slice(1));
    const [invitation, setInvitation] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [existing, setExisting] = useState(false);
    const [fullName, setFullName] = useState('');
    const [password, setPassword] = useState('');
    useEffect(() => {
        const c = new AbortController();
        backend('/auth/invitations/preview', { method: 'POST', body: { token }, signal: c.signal }).then(setInvitation).catch(e => { if (e.name !== 'AbortError') setError(e.message); });
        return () => c.abort();
    }, [token]);
    const accept = async e => {
        e.preventDefault(); setBusy(true); setError('');
        try {
            if (user) {
                const d = await backend('/account/invitations/accept', { method: 'POST', body: { token } });
                await backend('/account/membership', { method: 'POST', body: { membershipId: d.membershipId } });
                window.location.assign(publicAsset('/cabinet'));
            } else if (existing) {
                const result = await login(invitation.username, password);
                if (!result.success) throw new Error(result.error);
                setPassword('');
            } else {
                await backend('/auth/invitations/register', { method: 'POST', body: { token, fullName, password } });
                const result = await login(invitation.username, password);
                setPassword('');
                if (!result.success) { window.location.assign(publicAsset('/login')); return; }
                window.location.assign(publicAsset('/cabinet'));
            }
        } catch (e) { setError(e.message); } finally { setBusy(false); }
    };
    const signOut = async () => { setBusy(true); const result = await logout(); if (!result.success) setError(result.error); setBusy(false); };
    return <><Navbar /><main className={'access-page cteam-join' + (isNatureStyle ? ' access-page--dark' : '')}><section className="workspace-panel cteam-join-card"><span className="cteam-eyebrow"><Building2 size={18} /> CURATIOPHARM · ПРИГЛАШЕНИЕ</span><h1>Присоединиться к команде.</h1>
        {!invitation && !error && <p role="status">Проверяем приглашение…</p>}
        {invitation && <><h2>{invitation.organizationName}</h2><div className="cteam-role-note"><ShieldCheck size={20} /><span>{membershipRoles[invitation.role]} · {invitation.branchId ? invitation.branchName || 'Назначенная точка' : 'Все точки компании'}</span></div><p>Логин: <strong>{invitation.username}</strong></p><p>Действует до {new Date(invitation.expiresAt).toLocaleString('ru-RU')}.</p>
            {loading ? <p role="status">Проверяем ваш аккаунт…</p> : user && user.username !== invitation.username ? <><p>Сейчас вы вошли как {user.username || user.email}. Для принятия нужен логин из приглашения.</p><button disabled={busy} className="workspace-secondary" onClick={signOut}>Выйти и сменить аккаунт</button></> : <form className="cteam-form" onSubmit={accept}><fieldset disabled={busy}>
                {!user && <><div className="cteam-auth-options" role="group" aria-label="Аккаунт сотрудника"><button type="button" aria-pressed={!existing} onClick={() => { setExisting(false); setError(''); }}>Новый аккаунт</button><button type="button" aria-pressed={existing} onClick={() => { setExisting(true); setError(''); }}>Уже есть аккаунт</button></div>{!existing && <label>Ваше имя<input required maxLength={160} value={fullName} onChange={e => setFullName(e.target.value)} autoComplete="name" /></label>}<label>{existing ? 'Пароль аккаунта' : 'Придумайте пароль'}<input type="password" required minLength={existing ? undefined : 12} maxLength={128} value={password} onChange={e => setPassword(e.target.value)} autoComplete={existing ? 'current-password' : 'new-password'} /></label></>}
                <button className="access-button" type="submit">{busy ? 'Подождите…' : user ? 'Принять приглашение' : existing ? 'Войти для принятия' : 'Создать аккаунт и присоединиться'}</button>
            </fieldset></form>}</>}
        {error && <p className="access-error" role="alert">{error}</p>}<p className="cteam-footnote">Если приглашение уже принято, войдите в кабинет. Если ссылка истекла, попросите управляющего выдать новую.</p><Link className="workspace-text-link" to="/cabinet">Перейти в кабинет</Link>
    </section></main></>;
}
