import { publicAsset } from '../utils/publicAsset.js';
import { useEffect, useState } from 'react';
import { Copy, Link2, ShieldCheck, Users } from 'lucide-react';
import { backend } from '../services/backend';
import { membershipRoles } from './MembershipAccess';
import './CompanyTeam.css';

const invitationNames = { pending: 'Ожидает принятия', accepted: 'Принято', revoked: 'Отменено', expired: 'Срок истёк' };

function TeamPanel({ user, organizationId, admin, refreshKey }) {
    const [data, setData] = useState(null);
    const [branches, setBranches] = useState([]);
    const [form, setForm] = useState({ username: '', role: 'viewer', branchId: '' });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [link, setLink] = useState(null);
    const [revision, setRevision] = useState(0);
    const suffix = admin ? '?organizationId=' + encodeURIComponent(organizationId) : '';
    useEffect(() => {
        const c = new AbortController();
        Promise.all([backend('/company/team' + suffix, { signal: c.signal }), backend(admin ? `/admin/organizations/${organizationId}/branches` : '/branches', { signal: c.signal })])
            .then(([team, points]) => { setData(team); setBranches(points.branches); setError(''); })
            .catch(e => { if (e.name !== 'AbortError') setError(e.message); });
        return () => c.abort();
    }, [suffix, admin, organizationId, revision, refreshKey]);
    const create = async e => {
        e.preventDefault(); setBusy(true); setError(''); setNotice(''); setLink(null);
        try {
            const d = await backend('/company/invitations' + suffix, { method: 'POST', body: { ...form, branchId: form.branchId || null } });
            setLink({ url: window.location.origin + publicAsset('/join') + '#' + d.token, expiresAt: d.expiresAt });
            setForm({ username: '', role: 'viewer', branchId: '' }); setRevision(v => v + 1);
        } catch (e) { setError(e.message); } finally { setBusy(false); }
    };
    const mutate = async (path, body, message) => {
        setBusy(true); setError(''); setNotice('');
        try { await backend(path + suffix, { method: 'POST', body }); setRevision(v => v + 1); setNotice(message); }
        catch (e) { setError(e.message); } finally { setBusy(false); }
    };
    const copy = async () => {
        try { await navigator.clipboard.writeText(link.url); setNotice('Ссылка скопирована. Передайте её только указанному сотруднику.'); }
        catch { setNotice('Не удалось скопировать автоматически. Выделите ссылку и скопируйте её вручную.'); }
    };
    return <div className="cteam">
        <div className="cteam-heading"><Users size={25} /><div><span className="cteam-eyebrow">КОМАНДА КОМПАНИИ</span><h2>Каждому — свой доступ.</h2><p>Приглашайте коллег и управляйте доступом к компании и её точкам.</p></div></div>
        {error && <p className="access-error" role="alert">{error}</p>}{notice && <p className="cteam-notice" role="status">{notice}</p>}
        <div className="cteam-layout"><section className="workspace-panel cteam-invite"><div className="cteam-section-title"><Link2 size={20} /><h3>Пригласить сотрудника</h3></div><p>Ссылка действует семь дней и принимается один раз. Новый сотрудник задаст пароль сам.</p>
            <form onSubmit={create} className="cteam-form"><fieldset disabled={busy || !data}><label>Логин сотрудника<input required minLength={3} maxLength={64} pattern="[a-zA-Z0-9][a-zA-Z0-9_.\-]{2,63}" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} placeholder="Например, pharmacy.buyer" autoComplete="off" /></label><small>Латиница, цифры, точка, дефис или подчёркивание. Если аккаунт уже есть, укажите его логин.</small>
            <label>Роль<select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value, branchId: e.target.value === 'network_manager' ? '' : f.branchId }))}>{Object.entries(membershipRoles).filter(([id]) => admin || id !== 'network_manager').map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
            <label>Область доступа<select value={form.branchId} disabled={form.role === 'network_manager'} onChange={e => setForm(f => ({ ...f, branchId: e.target.value }))}><option value="">Все точки компании</option>{branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
            <div className="cteam-role-note"><ShieldCheck size={18} /><span>{form.role === 'viewer' ? 'Просмотр товаров, заказов и остатков без изменений.' : form.role === 'buyer' ? 'Просмотр, оформление заказов и тестовый учёт в назначенной области.' : 'Все точки, закупки, учёт и приглашение сотрудников.'}</span></div>
            <button className="access-button" type="submit">{busy ? 'Создаём…' : 'Создать приглашение'}</button></fieldset></form>
            {link && <div className="cteam-link" role="status"><strong>Приглашение готово</strong><p>Действует до {new Date(link.expiresAt).toLocaleString('ru-RU')}. Ссылка отображается только сейчас; повторно получить её нельзя.</p><label>Ссылка приглашения<input readOnly value={link.url} onFocus={e => e.target.select()} /></label><button className="workspace-secondary" onClick={copy}><Copy size={16} /> Скопировать ссылку</button></div>}
        </section><section className="workspace-panel"><h3>Сотрудники</h3>{!data ? <p role="status">Загружаем команду…</p> : <><div className="cteam-members">{data.members.map(m => <article className="cteam-member" key={m.id}><div className="cteam-avatar" aria-hidden="true">{m.fullName.slice(0, 1).toUpperCase()}</div><div className="cteam-member-main"><strong>{m.fullName}{m.userId === user.id ? ' · вы' : ''}</strong><span>{m.username || 'Вход по email'} · {membershipRoles[m.role]}</span><small>{m.branchId ? m.branchName || 'Назначенная точка' : 'Все точки компании'}</small><small>{m.status === 'active' ? 'Доступ включён' : 'Доступ приостановлен'}</small></div>{m.userId !== user.id && m.role !== 'network_manager' && <button className="workspace-secondary" disabled={busy} onClick={() => mutate(`/company/members/${m.id}/status`, { status: m.status === 'active' ? 'suspended' : 'active' }, 'Доступ обновлён. Сессии сотрудника в этой компании завершены.')}>{m.status === 'active' ? 'Приостановить' : 'Возобновить'}</button>}</article>)}</div><p className="cteam-footnote">Изменение доступа к этой компании не блокирует остальные компании сотрудника. Доступ управляющих изменяет администратор.</p></>}</section></div>
        <section className="workspace-panel cteam-history"><h3>Приглашения</h3>{!data ? <p role="status">Загружаем приглашения…</p> : !data.invitations.length ? <p>Приглашений пока нет. Создайте первое, чтобы подключить коллегу.</p> : <div className="cteam-invitations">{data.invitations.map(i => <article key={i.id}><div><strong>{i.username}</strong><span>{membershipRoles[i.role]} · {invitationNames[i.status]}</span><small>До {new Date(i.expiresAt).toLocaleString('ru-RU')}{i.branchId ? ' · ' + (branches.find(b => b.id === i.branchId)?.name || 'Назначенная точка') : ' · Все точки компании'}</small></div>{i.status === 'pending' && <button disabled={busy} className="workspace-secondary" onClick={() => mutate(`/company/invitations/${i.id}/revoke`, {}, 'Приглашение отменено. Ссылка больше не выдаёт доступ.')}>Отменить приглашение</button>}</article>)}</div>}</section>
    </div>;
}

export default function CompanyTeam({ user, organizations = [], admin = false, refreshKey }) {
    const [selected, setSelected] = useState('');
    const organizationId = admin ? selected : user.organizationId;
    return <>{admin && <label className="cteam-company">Компания для управления сотрудниками<select value={selected} onChange={e => setSelected(e.target.value)}><option value="">Выберите компанию</option>{organizations.filter(o => o.status === 'active').map(o => <option key={o.id} value={o.id}>{o.name} · ИНН {o.inn}</option>)}</select></label>}{organizationId ? <TeamPanel key={organizationId} user={user} organizationId={organizationId} admin={admin} refreshKey={refreshKey} /> : <div className="workspace-panel"><p>Выберите активную компанию, чтобы управлять её сотрудниками.</p></div>}</>;
}
