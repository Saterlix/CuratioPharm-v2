import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePageStyle } from '../context/PageStyleContext';
import { backend } from '../services/backend';
import './AccessPages.css';
import PharmacyInventory from './PharmacyInventory';
import PartnerDashboard from './PartnerDashboard';
import PartnerProducts from './PartnerProducts';
import { useOrderCart, OrderHistory } from './PartnerOrders';
import './PartnerWorkspace.css';
import './WorkspaceNavigation.css';
import { CompanySwitcher, AdminMemberships, membershipRoles } from './MembershipAccess';
import CompanyTeam from './CompanyTeam';
import CompanyAgreements from './CompanyAgreements';
import FinanceCenter from './FinanceCenter';
import ProcurementDrafts from './ProcurementDrafts';
import WorkspaceShell from './WorkspaceShell';
import WorkspaceHome from './WorkspaceHome';
import { availableSections, orderFilters } from '../services/workspace-actions';

const roleNames = { client: 'Клиент', admin: 'Администратор', operator: 'Оператор', support: 'Поддержка' };
const statuses = { pending: 'На проверке', active: 'Активна', suspended: 'Приостановлена', awaiting_1c: 'Ожидает 1С', confirmed: 'Подтверждён', shipped: 'Отправлен', delivered: 'Доставлен', cancelled: 'Отменён' };
export default function WorkspacePage(props) {
    const { user } = useAuth();
    return <WorkspaceContent key={user?.membershipId || user?.id} {...props} />;
}
function WorkspaceContent({ administration = false }) {
    const { user, logout, changePassword } = useAuth();
    const { isNatureStyle } = usePageStyle();
    const [data, setData] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const requestedTab = searchParams.get('section') || 'overview';
    const allowedTabs = availableSections(user, administration);
    const tab = allowedTabs.includes(requestedTab) ? requestedTab : 'overview';
    const orderFilter = Object.hasOwn(orderFilters, searchParams.get('filter')) ? searchParams.get('filter') : 'all';
    const setTab = (id, filter) => setSearchParams({ section: id, ...(id === 'orders' && filter && filter !== 'all' ? { filter } : {}) });
    const [refreshing, setRefreshing] = useState(false);
    const [updatedAt, setUpdatedAt] = useState(null);
    const refreshingRef = useRef(false);
    const loadSequence = useRef(0);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);
    const [revision, setRevision] = useState(0);
    const [productsQuery, setProductsQuery] = useState('');
    const [passwords, setPasswords] = useState({ current: '', next: '' });
    const [link, setLink] = useState({ organizationId: '', externalId: '' });
    const admin = administration && user.role === 'admin';
    const canOrder = user.permissions?.includes('orders.create');
    const reload = useCallback(async signal => {
        const sequence = ++loadSequence.current;
        setError('');
        try {
            const account = await backend('/account', { signal });
            if (admin) {
                const [organizations, users, security, integrations, catalog] = await Promise.all(['/admin/organizations', '/admin/users', '/admin/security-events', '/admin/integrations', '/admin/catalog'].map(path => backend(path, { signal })));
                if (sequence !== loadSequence.current) return;
                setData({ ...account, ...organizations, ...users, ...security, ...integrations, ...catalog });
            } else if (user.role === 'client') {
                const [orders, catalog] = await Promise.all(['/orders', '/catalog'].map(path => backend(path, { signal })));
                if (sequence !== loadSequence.current) return;
                setData({ ...account, ...orders, ...catalog });
            } else { if (sequence !== loadSequence.current) return; setData(account); }
            setRevision(previous => previous + 1);
        } catch (err) { if (err.name !== 'AbortError' && sequence === loadSequence.current) setError(err.message); }
    }, [admin, user.role]);
    const refreshSection = async () => {
        if (refreshingRef.current) return;
        refreshingRef.current = true; setRefreshing(true);
        try { await reload(); setUpdatedAt(new Date()); }
        finally { refreshingRef.current = false; setRefreshing(false); }
    };
    useEffect(() => { const controller = new AbortController(); reload(controller.signal); return () => controller.abort(); }, [reload]);
    useEffect(() => { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }, [tab]);
    useEffect(() => {
        if (tab !== 'orders' || user.role !== 'client') return;
        const controller = new AbortController();
        const timer = setInterval(() => { if (!document.hidden) reload(controller.signal); }, 30000);
        return () => { clearInterval(timer); controller.abort(); };
    }, [tab, user.role, reload]);
    const commerce = useOrderCart({ user, data, reload, onProducts: () => setTab('catalog') });
    const bindTelegram = async () => { if (busy) return; setBusy(true); setError(''); setNotice(''); try { const initData = window.Telegram?.WebApp?.initData; if (!initData) { setError('Откройте этот кабинет внутри Telegram-бота для привязки.'); return; } await backend('/account/telegram', { method: 'POST', body: { initData } }); setNotice('Telegram привязан. При следующем открытии Mini App вход будет автоматическим.'); } catch (e) { setError(e.message); } finally { setBusy(false); } };
    const mutate = async (path, body) => { setBusy(true); setError(''); try { await backend(path, { method: 'POST', body }); await reload(); } catch (err) { setError(err.message); } finally { setBusy(false); } };
    const signOut = async () => { setBusy(true); const result = await logout(); if (!result.success) setError(result.error); setBusy(false); };
    const updatePassword = async event => { event.preventDefault(); setBusy(true); const result = await changePassword(passwords.current, passwords.next); if (!result.success) setError(result.error); setBusy(false); };
    if (!administration && user.role !== 'client') return <Navigate to="/admin" replace />;
    const tabs = admin ? [['overview', 'Организации'], ['catalog', 'Каталог 1С'], ['users', 'Пользователи'], ['agreements', 'Договоры'], ['finance', 'Финансы'], ['integrations', 'Интеграции'], ['security', 'Журнал'], ['password', 'Безопасность']] : user.role === 'client' ? [['overview', 'Обзор'], ['finance', 'Финансовый центр'], ['analytics', 'Аналитика аптек'], ['catalog', 'Товары'], ['inventory', 'Остатки аптек'], ...(canOrder ? [['drafts', 'Черновики закупок']] : []), ['orders', 'Заказы и документы'], ['agreements', 'Договоры и условия'], ['organization', 'Организация'], ['password', 'Безопасность']] : [['overview', 'Мой доступ'], ['password', 'Безопасность']];
    if (admin || user.permissions?.includes('team.manage')) tabs.splice(tabs.length - 1, 0, ['team', 'Сотрудники']);
    return <><main className={'access-page workspace-page workspace-page--standalone workspace-app' + (user.role === 'client' ? ' partner-workspace' : '') + (isNatureStyle ? ' access-page--dark' : '')}><WorkspaceShell tabs={tabs} tab={tab} user={user} busy={busy} signOut={signOut} refresh={refreshSection} refreshing={refreshing} updatedAt={updatedAt} canOrder={user.role === 'client' && canOrder} commerce={commerce} isDemo={data?.demoCommerce}>
        {user.role === 'client' && <CompanySwitcher user={user} refreshKey={revision} />}
        {error && <p className="access-error" role="alert">{error}</p>}{notice && <p className="pc-demo-note" role="status">{notice}</p>}
        {data?.demoCommerce && <div className="pc-demo-banner"><span>Демонстрационный режим</span><p>Тестовый склад и заказы · без оплаты и реальной отгрузки</p><small>{data.telegramReady ? "Telegram оператора подключён" : "Чат оператора ещё не подключён"}</small></div>}{commerce.notice && <p className="pc-notice" role="status">{commerce.notice}</p>}
        {!data ? <div className="workspace-panel" role="status">Загружаем данные{error ? ' не удалось.' : '…'}</div> : <>
            {tab === 'finance' && admin && <FinanceCenter user={user} admin organizations={data.organizations} refreshKey={revision} />}
            {tab === 'finance' && user.role === 'client' && <FinanceCenter user={user} refreshKey={revision} onContracts={() => setTab('agreements')} />}
            {tab === 'agreements' && (admin || user.role === 'client') && <CompanyAgreements refreshKey={revision} user={user} admin={admin} organizations={data.organizations} />}
            {tab === 'overview' && user.role === 'client' && <WorkspaceHome data={data} user={user} select={setTab} canOrder={canOrder} />}
            {tab === 'team' && (admin || user.permissions?.includes('team.manage')) && <CompanyTeam refreshKey={revision} user={user} organizations={data.organizations} admin={admin} />}
            {tab === 'analytics' && user.role === 'client' && <PartnerDashboard user={user} organization={data.organization} refreshKey={revision} onProducts={query => { setProductsQuery(query || ''); setTab('catalog'); }} onInventory={() => setTab('inventory')} onOrders={() => setTab('orders')} />}
            {tab === 'catalog' && user.role === 'client' && <PartnerProducts key={productsQuery} products={data.products} initialQuery={productsQuery} demoCommerce={data.demoCommerce} canOrder={canOrder} onAdd={commerce.add} />}
            {tab === 'inventory' && user.role === 'client' && <PharmacyInventory refreshKey={revision} user={user} products={data.products} onCatalog={query => { setProductsQuery(query || ''); setTab('catalog'); }} />}
            {((tab === 'overview' && user.role !== 'client') || (tab === 'organization' && user.role === 'client')) && (admin ? <div className="workspace-panel"><h2>Организации и заявки</h2><p>Подтверждайте реквизиты перед открытием доступа.</p>{data.organizations.length ? <div className="workspace-table-wrap"><table><thead><tr><th>Организация / ИНН</th><th>Состояние</th><th>Действие</th></tr></thead><tbody>{data.organizations.map(org => <tr key={org.id}><td><strong>{org.name}</strong><small>{org.inn}</small></td><td>{statuses[org.status]}</td><td><button disabled={busy} onClick={() => mutate('/admin/organizations/' + org.id + '/status', { status: org.status === 'active' ? 'suspended' : 'active' })}>{org.status === 'active' ? 'Приостановить' : 'Подтвердить'}</button></td></tr>)}</tbody></table></div> : <div className="workspace-empty">Новых заявок пока нет.</div>}</div> : <div className="workspace-panel"><ShieldCheck size={28} className="workspace-accent" /><h2>{data.organization?.name || roleNames[user.role]}</h2>{user.role === "client" && <button className="pd-outline-button" disabled={busy} onClick={bindTelegram}>Привязать Telegram</button>}<dl className="workspace-details"><div><dt>Логин</dt><dd>{user.username || user.email}</dd></div><div><dt>Email</dt><dd>{user.email || 'Не указан'}</dd></div>{data.organization && <><div><dt>ИНН</dt><dd>{data.organization.inn}</dd></div><div><dt>Адрес</dt><dd>{data.organization.address || 'Не указан'}</dd></div><div><dt>Доступ организации</dt><dd>{statuses[data.organization.status]}</dd></div></>}</dl><p>{user.role === 'client' ? 'Здесь отображаются данные и заказы только вашей организации.' : 'Ваша роль подтверждена сервером. Управление организациями доступно администратору.'}</p><Link className="workspace-text-link" to="/contacts">Связаться с CuratioPharm <ArrowRight size={14} /></Link></div>)}
            {tab === 'users' && admin && <div className="workspace-panel"><h2>Пользователи</h2><p>Пароли не отображаются и не передаются браузеру. Роли сотрудников создаются отдельной локальной командой.</p><div className="workspace-table-wrap"><table><thead><tr><th>Пользователь</th><th>Роль</th><th>Статус</th><th>Действие</th></tr></thead><tbody>{data.users.map(item => <tr key={item.id}><td><strong>{item.fullName}</strong><small>{item.username || item.email}</small></td><td>{roleNames[item.role]}</td><td>{statuses[item.status]}</td><td>{item.role === 'client' && item.status !== 'pending' && <button disabled={busy} onClick={() => mutate('/admin/users/' + item.id + '/status', { status: item.status === 'active' ? 'suspended' : 'active' })}>{item.status === 'active' ? 'Приостановить' : 'Включить'}</button>}</td></tr>)}</tbody></table></div></div>}
            {tab === 'users' && admin && <AdminMemberships refreshKey={revision} users={data.users} organizations={data.organizations} />}
            {tab === 'integrations' && admin && <div className="workspace-panel"><h2>Интеграции</h2>{data.integrations.map(item => <div key={item.provider} className="workspace-integration"><strong>1С · {item.mode === 'odata' ? 'Каталог через OData' : item.enabled ? 'Обмен включён' : 'Не подключена'}</strong>{item.mode === 'odata' && <><p>{item.connected ? 'Синхронизация работает' : 'Проверяем подключение'} · Товаров: {item.itemCount || 0}</p><p>Последнее обновление: {item.lastSuccess ? new Date(item.lastSuccess).toLocaleString('ru-RU') : 'Ожидается'}</p>{item.lastError && <p role="alert">Ошибка синхронизации: {item.lastError}. Сохранён предыдущий каталог.</p>}<p>В опубликованной базе доступны товары и цены. Остатки и отправка заказов пока не подключены.</p></>}<p>Сопоставлено организаций: {item.linkedOrganizations} · В очереди: {item.pending} · Требуют разбора: {item.dead}</p></div>)}{data.integrations.some(item => item.writeEnabled) && <><h3>Сопоставление контрагента 1С</h3><p>Укажите внешний идентификатор только после проверки контрагента в 1С.</p><form className="workspace-link-form" onSubmit={event => { event.preventDefault(); mutate('/admin/integrations/1c/links', link); }}><label>Организация<select aria-label="Организация для 1С" required value={link.organizationId} onChange={event => setLink(previous => ({ ...previous, organizationId: event.target.value }))}><option value="">Выберите подтверждённую организацию</option>{data.organizations.filter(org => org.status === 'active').map(org => <option key={org.id} value={org.id}>{org.name} · {org.inn}</option>)}</select></label><label>Идентификатор контрагента<input aria-label="Идентификатор контрагента 1С" required maxLength="128" value={link.externalId} onChange={event => setLink(previous => ({ ...previous, externalId: event.target.value }))} /></label><button className="access-button" disabled={busy}>Сопоставить <ArrowRight size={16} /></button></form></>}</div>}
            {tab === 'security' && admin && <div className="workspace-panel"><h2>Журнал безопасности</h2><div className="workspace-table-wrap"><table><thead><tr><th>Время</th><th>Событие</th><th>Объект</th></tr></thead><tbody>{data.events.map(item => <tr key={item.id}><td>{new Date(item.createdAt).toLocaleString('ru-RU')}</td><td>{item.action}</td><td><small>{item.organizationId || item.actorId || '—'}</small></td></tr>)}</tbody></table></div></div>}
            {tab === 'catalog' && admin && <div className="workspace-panel"><h2>{admin ? 'Каталог из 1С' : 'Каталог организации'}</h2>{data.products.length ? <div className="workspace-table-wrap"><table><thead><tr><th>Продукция</th><th>Цена, сум</th><th>Остаток</th></tr></thead><tbody>{data.products.map(item => <tr key={item.id}><td>{item.name}<small>{item.form} {item.pack}</small></td><td>{(item.priceMinor / 100).toLocaleString('ru-RU')}</td><td>{item.stockKnown ? item.stock : 'Уточняется'}</td></tr>)}</tbody></table></div> : <div className="workspace-empty">Каталог появится после синхронизации с 1С. Тестовые товары с публичной страницы сюда не подставляются.</div>}<p>Заказы и окончательные условия поставки подтверждаются после обмена с 1С.</p></div>}
            {tab === 'drafts' && user.role === 'client' && canOrder && data.demoCommerce && <ProcurementDrafts key={user.membershipId || user.organizationId} refreshKey={revision} onOpen={commerce.resumeDraft} />}
            {tab === 'orders' && user.role === 'client' && <OrderHistory filter={orderFilter} onFilter={filter => setTab('orders', filter)} orders={data.orders} repeat={canOrder ? commerce.repeat : null} organization={data.organization} canCancel={canOrder} scope={user.id + ":" + user.membershipId} onChanged={reload} />}
            {tab === 'password' && <div className="workspace-panel"><h2>Изменение пароля</h2><p>После изменения потребуется войти заново на всех устройствах.</p><form className="workspace-password-form" onSubmit={updatePassword}><div className="access-field"><label htmlFor="account-current">Текущий пароль</label><input id="account-current" type="password" autoComplete="current-password" required value={passwords.current} onChange={event => setPasswords(previous => ({ ...previous, current: event.target.value }))} /></div><div className="access-field"><label htmlFor="account-next">Новый пароль · от 12 символов</label><input id="account-next" type="password" autoComplete="new-password" minLength="12" maxLength="128" required value={passwords.next} onChange={event => setPasswords(previous => ({ ...previous, next: event.target.value }))} /></div><button className="access-button" disabled={busy}>Изменить пароль <ArrowRight size={16} /></button></form></div>}
        </>}
    {user.role === "client" && commerce.panel}</WorkspaceShell></main></>;
}
