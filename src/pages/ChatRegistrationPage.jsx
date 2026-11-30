import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Building2, LoaderCircle } from 'lucide-react';
import { usePageStyle } from '../context/PageStyleContext';
import { backend } from '../services/backend';
import Navbar from './Navbar';
import './AccessPages.css';

export default function ChatRegistrationPage() {
    const { isNatureStyle } = usePageStyle();
    const [form, setForm] = useState({ companyName: '', inn: '', fullName: '', username: '', email: '', phone: '', address: '', password: '', confirm: '' });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [accepted, setAccepted] = useState(false);
    const change = event => { const { name, value } = event.target; setForm(previous => ({ ...previous, [name]: value })); };
    const submit = async event => {
        event.preventDefault(); setError('');
        if (form.password !== form.confirm) { setError('Пароли не совпадают.'); return; }
        if (form.password.length < 12 || new TextEncoder().encode(form.password).length > 128) { setError('Пароль: минимум 12 символов, не более 128 байт.'); return; }
        setBusy(true);
        try { const body = { companyName: form.companyName, inn: form.inn, fullName: form.fullName, username: form.username, email: form.email, phone: form.phone, address: form.address, password: form.password }; await backend('/auth/register', { method: 'POST', body }); setForm(previous => ({ ...previous, password: '', confirm: '' })); setAccepted(true); }
        catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };
    return <><Navbar /><main className={'access-page' + (isNatureStyle ? ' access-page--dark' : '')}><div className="access-wrap access-register"><div className="access-intro"><span className="access-kicker">CURATIOPHARM / ДЛЯ ОРГАНИЗАЦИЙ</span><h1>Начнём<br /><em>с знакомства.</em></h1><p>Заявка для аптек, клиник и других организаций. После проверки реквизитов откроем доступ к рабочему кабинету.</p><ol className="access-steps"><li><b>01</b> Заполните данные организации</li><li><b>02</b> Дождитесь проверки заявки</li><li><b>03</b> Войдите в свой кабинет</li></ol><Link to="/cooperation">Условия сотрудничества <ArrowRight size={15} /></Link></div>
        <div className="access-card"><div className="access-card-top"><span>Curatio<span>Pharm</span></span><Building2 size={21} /></div>{accepted ? <div className="access-success"><Check size={34} /><h2>Заявка получена.</h2><p>Если реквизиты подходят для новой регистрации, заявка передана на проверку. Для уже зарегистрированной организации свяжитесь с отделом продаж.</p><Link className="access-button" to="/login">Ко входу <ArrowRight size={17} /></Link><Link to="/contacts">Контакты CuratioPharm</Link></div> : <><h2>Заявка на доступ.</h2><p className="access-subtitle">Реквизиты организации и контактное лицо.</p><form onSubmit={submit}>
            <div className="access-field"><label htmlFor="reg-company">Организация *</label><input id="reg-company" name="companyName" autoComplete="organization" maxLength="200" required value={form.companyName} onChange={change} /></div>
            <div className="access-field"><label htmlFor="reg-inn">ИНН организации · 9 цифр *</label><input id="reg-inn" name="inn" inputMode="numeric" pattern="[0-9]{9}" maxLength="9" minLength="9" required value={form.inn} onChange={change} /></div>
            <div className="access-field"><label htmlFor="reg-name">Контактное лицо *</label><input id="reg-name" name="fullName" autoComplete="name" maxLength="160" required value={form.fullName} onChange={change} /></div>
            <div className="access-field"><label htmlFor="reg-username">Логин · 3–64 символа *</label><input id="reg-username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} pattern="[a-zA-Z0-9][a-zA-Z0-9_.\-]{2,63}" minLength="3" maxLength="64" required value={form.username} onChange={change} /><p className="access-help">Латинские буквы, цифры, точка, дефис и подчёркивание. Регистр не имеет значения.</p></div>
            <div className="access-row"><div className="access-field"><label htmlFor="reg-email">Рабочий email · необязательно</label><input id="reg-email" name="email" type="email" autoComplete="email" maxLength="254" value={form.email} onChange={change} /></div><div className="access-field"><label htmlFor="reg-phone">Телефон *</label><input id="reg-phone" name="phone" type="tel" autoComplete="tel" maxLength="32" required value={form.phone} onChange={change} /></div></div>
            <div className="access-field"><label htmlFor="reg-address">Адрес организации</label><input id="reg-address" name="address" autoComplete="street-address" maxLength="500" value={form.address} onChange={change} /></div>
            <div className="access-row"><div className="access-field"><label htmlFor="reg-password">Пароль · от 12 символов *</label><input id="reg-password" name="password" type="password" autoComplete="new-password" minLength="12" maxLength="128" required value={form.password} onChange={change} /></div><div className="access-field"><label htmlFor="reg-confirm">Повторите пароль *</label><input id="reg-confirm" name="confirm" type="password" autoComplete="new-password" minLength="12" maxLength="128" required value={form.confirm} onChange={change} /></div></div>
            {error && <p className="access-error" role="alert">{error}</p>}
            <button className="access-button" type="submit" disabled={busy}>{busy ? <><LoaderCircle size={17} className="access-spin" /> Передаём заявку…</> : <>Подать заявку <ArrowRight size={17} /></>}</button><p className="access-help">Регистрация не открывает доступ автоматически. Организацию проверяет сотрудник CuratioPharm.</p>
        </form><div className="access-card-footer"><span>Уже есть доступ?</span><Link to="/login">Войти <ArrowRight size={14} /></Link></div></>}</div>
    </div></main></>;
}
