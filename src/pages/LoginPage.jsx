import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, LoaderCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePageStyle } from '../context/PageStyleContext';
import { getRoleHome } from '../utils/roles';
import Navbar from './Navbar';
import './AccessPages.css';

export default function LoginPage() {
    const { user, loading: checking, login } = useAuth();
    const { isNatureStyle } = usePageStyle();
    const navigate = useNavigate();
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [visible, setVisible] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => { if (user) navigate(getRoleHome(user.role), { replace: true }); }, [user, navigate]);
    const submit = async event => {
        event.preventDefault(); setBusy(true); setError('');
        const result = await login(identifier.trim(), password);
        if (!result.success) setError(result.error);
        setBusy(false);
    };
    return <><Navbar /><main className={'access-page' + (isNatureStyle ? ' access-page--dark' : '')}>
        <div className="access-wrap"><div className="access-intro"><span className="access-kicker">CURATIOPHARM / ЛИЧНЫЙ КАБИНЕТ</span><h1>Ваша работа.<br /><em>Ваше пространство.</em></h1><p>Вход для партнёров и сотрудников CuratioPharm. Доступ к данным определяется вашей ролью и организацией.</p><div className="access-note"><LockKeyhole size={20} strokeWidth={1.3} /><span>Личные данные и доступ<br />подтверждаются на сервере.</span></div><Link to="/contacts">Помощь со входом <ArrowRight size={15} /></Link></div>
            <div className="access-card"><div className="access-card-top"><span>Curatio<span>Pharm</span></span><LockKeyhole size={20} /></div><h2>Рады видеть вас.</h2><p className="access-subtitle">Войдите с логином или email и паролем.</p>
                {checking ? <p role="status">Проверяем сессию…</p> : <form onSubmit={submit}>
                    <div className="access-field"><label htmlFor="login-identifier">Логин или email</label><input id="login-identifier" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength="254" required value={identifier} onChange={e => setIdentifier(e.target.value)} placeholder="Ваш логин или email" disabled={busy} /></div>
                    <div className="access-field"><label htmlFor="login-password">Пароль</label><div className="access-password"><input id="login-password" type={visible ? 'text' : 'password'} autoComplete="current-password" maxLength="128" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Ваш пароль" disabled={busy} /><button type="button" aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'} onClick={() => setVisible(value => !value)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></div>
                    {error && <p role="alert" className="access-error">{error}</p>}
                    <button className="access-button" disabled={busy} type="submit">{busy ? <><LoaderCircle size={17} className="access-spin" /> Входим…</> : <>Войти <ArrowRight size={17} /></>}</button>
                </form>}
                <div className="access-card-footer"><span>Новая организация?</span><Link to="/register">Заявка на доступ <ArrowRight size={14} /></Link></div>
                <p className="access-help">Доступ организации открывается после проверки заявки. Если вы забыли пароль, свяжитесь с отделом продаж.</p>
            </div>
        </div>
    </main></>;
}
