import { useEffect, useState } from 'react';
import { Building2, ChevronDown, ShieldCheck } from 'lucide-react';
import { backend } from '../services/backend';
import './MembershipAccess.css';

export const membershipRoles = { network_manager: 'Управляющий сетью', buyer: 'Закупщик', viewer: 'Наблюдатель' };

export function CompanySwitcher({ user, refreshKey }) {
    const [memberships, setMemberships] = useState([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => {
        const c = new AbortController();
        backend('/account/memberships', { signal: c.signal }).then(d => { setMemberships(d.memberships); setError(''); }).catch(e => { if (e.name !== 'AbortError') setError(e.message); });
        return () => c.abort();
    }, [refreshKey]);
    const selected = memberships.find(m => m.id === user.membershipId);
    const change = async e => {
        const id = e.target.value;
        if (id === user.membershipId) return;
        setBusy(true); setError('');
        try { await backend('/account/membership', { method: 'POST', body: { membershipId: id } }); window.location.reload(); }
        catch (e) { setError(e.message); setBusy(false); }
    };
    return <section className="ma-company" aria-label="Текущая компания" aria-busy={busy}>
        <div className="ma-company-icon"><Building2 size={22} /></div>
        <div className="ma-company-main"><label htmlFor="ma-company-select">Вы работаете от имени</label>
            <div className="ma-select-wrap"><select id="ma-company-select" value={user.membershipId || ''} onChange={change} disabled={busy || !memberships.length}>
                {!memberships.length && <option value={user.membershipId || ''}>Загружаем компанию…</option>}
                {memberships.map(m => <option key={m.id} value={m.id} disabled={m.status !== 'active' || m.organizationStatus !== 'active'}>{m.organizationName} · ИНН {m.inn}{m.status !== 'active' || m.organizationStatus !== 'active' ? ' · доступ приостановлен' : ''}</option>)}
            </select><ChevronDown size={16} aria-hidden="true" /></div>
            {selected && <p>{selected.branchId ? `Точка: ${selected.branchName || 'назначенная аптека'}` : 'Все точки компании'}</p>}
        </div>
        <span className="ma-role"><ShieldCheck size={16} />{membershipRoles[user.membershipRole] || 'Клиент'}</span>
        {error && <p className="access-error" role="alert">{error}</p>}
    </section>;
}

function MemberEditor({ userId, organizations, refreshKey }) {
    const [items, setItems] = useState(null);
    const [branches, setBranches] = useState([]);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);
    const [branchesReady, setBranchesReady] = useState(false);
    const [revision, setRevision] = useState(0);
    const [form, setForm] = useState({ organizationId: '', branchId: '', role: 'viewer', status: 'active' });
    useEffect(() => {
        const c = new AbortController();
        backend(`/admin/users/${userId}/memberships`, { signal: c.signal }).then(d => setItems(d.memberships)).catch(e => { if (e.name !== 'AbortError') setError(e.message); });
        return () => c.abort();
    }, [userId, revision, refreshKey]);
    useEffect(() => {
        if (!form.organizationId) return;
        const c = new AbortController();
        backend(`/admin/organizations/${form.organizationId}/branches`, { signal: c.signal }).then(d => { setBranches(d.branches); setBranchesReady(true); }).catch(e => { if (e.name !== 'AbortError') setError(e.message); });
        return () => c.abort();
    }, [form.organizationId]);
    const choose = id => {
        const existing = items?.find(m => m.organizationId === id);
        setForm({ organizationId: id, branchId: existing?.branchId || '', role: existing?.role || 'viewer', status: existing?.status || 'active' });
        if (id !== form.organizationId) { setBranches([]); setBranchesReady(false); }
        setError(''); setNotice('');
    };
    const save = async e => {
        e.preventDefault(); setBusy(true); setError(''); setNotice('');
        try {
            await backend(`/admin/users/${userId}/memberships`, { method: 'PUT', body: { ...form, branchId: form.branchId || null } });
            setRevision(v => v + 1); setNotice('Доступ сохранён. Активные сессии этой компании завершены; пользователю потребуется войти заново.');
        } catch (e) { setError(e.message); } finally { setBusy(false); }
    };
    return <>
        {!items && !error && <p role="status">Загружаем доступ…</p>}
        <div className="ma-member-list">{items?.map(m => <button type="button" key={m.id} onClick={() => choose(m.organizationId)} disabled={busy} className="ma-member-item"><strong>{m.organizationName}</strong><span>{membershipRoles[m.role]} · {m.branchId ? m.branchName || 'Назначенная точка' : 'Все точки'}</span><small>{m.status === 'active' ? 'Доступ включён' : 'Доступ приостановлен'}{m.organizationStatus !== 'active' ? ' · компания не активна' : ''}</small></button>)}</div>
        <form className="ma-access-form" onSubmit={save}>
            <label>Компания<select required value={form.organizationId} onChange={e => choose(e.target.value)} disabled={busy}><option value="">Выберите компанию</option>{organizations.map(o => <option key={o.id} value={o.id}>{o.name} · {o.inn}</option>)}</select></label>
            <label>Роль<select value={form.role} disabled={busy} onChange={e => setForm(f => ({ ...f, role: e.target.value, branchId: e.target.value === 'network_manager' ? '' : f.branchId }))}>{Object.entries(membershipRoles).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
            <label>Область доступа<select value={form.branchId} disabled={busy || !branchesReady || form.role === 'network_manager'} onChange={e => setForm(f => ({ ...f, branchId: e.target.value }))}><option value="">Все точки компании</option>{branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
            <label>Состояние<select value={form.status} disabled={busy} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}><option value="active">Доступ включён</option><option value="suspended">Доступ приостановлен</option></select></label>
            <p className="ma-access-help">Наблюдатель только просматривает данные. Закупщик оформляет заказы и ведёт тестовый учёт. Управляющий также добавляет точки. Область доступа ограничивает данные выбранной компанией и точкой.</p>
            <button className="access-button" disabled={busy || !items || !form.organizationId || !branchesReady}>{busy ? 'Сохраняем…' : 'Сохранить доступ'}</button>
        </form>
        {error && <p className="access-error" role="alert">{error}</p>}{notice && <p role="status">{notice}</p>}
    </>;
}

export function AdminMemberships({ users, organizations, refreshKey }) {
    const [userId, setUserId] = useState('');
    return <section className="workspace-panel ma-admin"><div className="ma-admin-heading"><ShieldCheck size={22} /><div><h2>Доступ к компаниям</h2><p>Один сотрудник — несколько компаний, отдельная роль и область доступа в каждой.</p></div></div>
        <label className="ma-user-select">Пользователь<select value={userId} onChange={e => setUserId(e.target.value)}><option value="">Выберите клиента</option>{users.filter(u => u.role === 'client').map(u => <option key={u.id} value={u.id}>{u.fullName} · {u.username || u.email}</option>)}</select></label>
        {userId ? <MemberEditor key={userId} userId={userId} organizations={organizations} refreshKey={refreshKey} /> : <p>Выберите пользователя, чтобы посмотреть или изменить его доступ.</p>}
    </section>;
}
