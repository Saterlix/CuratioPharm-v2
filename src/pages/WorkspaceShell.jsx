import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { LayoutDashboard, ChartNoAxesCombined, Package, FilePenLine, ClipboardList, Boxes, Wallet, FileCheck2, Building2, UsersRound, LockKeyhole, Plug, ShieldCheck, House, LogOut, Menu, X, RefreshCw, Headphones, ShoppingBag, Sun, Moon } from 'lucide-react';

const icons = { overview: LayoutDashboard, analytics: ChartNoAxesCombined, catalog: Package, drafts: FilePenLine, orders: ClipboardList, inventory: Boxes, finance: Wallet, agreements: FileCheck2, organization: Building2, users: UsersRound, team: UsersRound, password: LockKeyhole, integrations: Plug, security: ShieldCheck };
const clientGroups = [
    ['Рабочий стол', ['overview', 'analytics']],
    ['Закупки', ['catalog', 'drafts', 'orders', 'inventory']],
    ['Финансы и условия', ['finance', 'agreements']],
    ['Управление', ['organization', 'team', 'password']],
];
const staffGroups = [['Работа', ['overview', 'catalog', 'agreements', 'finance']], ['Управление', ['users', 'team', 'integrations', 'security', 'password']]];

export default function WorkspaceShell({ children, tabs, tab, user, busy, signOut, refresh, refreshing, updatedAt, canOrder, commerce, isDemo }) {
    const { isDark, toggleTheme } = useTheme();
    const [menuOpen, setMenuOpen] = useState(false);
    const dialog = useRef(null);
    const groups = user.role === 'client' ? clientGroups : staffGroups;
    const currentGroup = groups.find(([, ids]) => ids.includes(tab))?.[0] || 'Кабинет';
    const title = tabs.find(([id]) => id === tab)?.[1] || 'Обзор';
    useEffect(() => {
        if (!menuOpen) return;
        const d = dialog.current;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden'; d.showModal();
        return () => { d.close(); document.body.style.overflow = previous; };
    }, [menuOpen]);
    const navigation = <nav className="ws-nav" aria-label="Разделы кабинета">{groups.map(([label, ids]) => {
        const items = tabs.filter(([id]) => ids.includes(id)).sort((a, b) => ids.indexOf(a[0]) - ids.indexOf(b[0]));
        return items.length > 0 && <div className="ws-nav-group" key={label}><span className="ws-nav-label">{label}</span>{items.map(([id, text]) => {
            const Icon = icons[id] || LayoutDashboard;
            return <Link key={id} to={'?section=' + id} aria-current={tab === id ? 'page' : undefined} onClick={() => setMenuOpen(false)}><Icon size={18} aria-hidden="true" /><span>{text}</span></Link>;
        })}</div>;
    })}</nav>;
    const footer = <div className="ws-sidebar-footer"><Link to="/contacts"><Headphones size={18} />Связаться с компанией</Link><div><Link to="/" aria-label="На главную страницу сайта"><House size={17} />На сайт</Link><button disabled={busy} onClick={signOut} aria-label="Выйти из аккаунта"><LogOut size={17} />Выйти</button></div></div>;
    return <div className="ws-shell">
        <aside className="ws-sidebar"><Link className="ws-brand" to="?section=overview"><strong>Curatio<span>Pharm</span><i /></strong><small>{user.role === 'client' ? 'Кабинет партнёра' : 'Рабочая панель'}</small></Link>{navigation}{footer}</aside>
        <dialog ref={dialog} className="ws-mobile-menu" aria-label="Меню кабинета" onCancel={() => setMenuOpen(false)} onClick={e => { if (e.target === e.currentTarget) setMenuOpen(false); }}><div className="ws-mobile-inner"><div className="ws-mobile-heading"><strong>Разделы кабинета</strong><button onClick={() => setMenuOpen(false)} aria-label="Закрыть меню"><X size={22} /></button></div>{navigation}{footer}</div></dialog>
        <div className="ws-main workspace-wrap">
            <header className="ws-topbar"><div className="ws-location"><button className="ws-menu-toggle" onClick={() => setMenuOpen(true)} aria-haspopup="dialog" aria-expanded={menuOpen}><Menu size={20} /><span>Разделы</span></button><div><span className="ws-breadcrumb">Кабинет / {currentGroup}</span><h1>{title}</h1></div></div><div className="ws-person"><button className="ws-theme" onClick={toggleTheme} aria-label={isDark ? "Включить светлую тему" : "Включить тёмную тему"} title={isDark ? "Светлая тема" : "Тёмная тема"}>{isDark ? <Sun size={18} /> : <Moon size={18} />}</button><span>{user.fullName}</span><span className="ws-avatar" aria-hidden="true">{user.fullName?.slice(0, 1).toUpperCase() || 'C'}</span></div></header>
            <div className="ws-content">
                <div className="ws-actionbar"><p>{tab === 'catalog' ? 'Выберите товары и соберите спецификацию' : tab === 'drafts' ? 'Подготовьте закупку и продолжите в удобное время' : tab === 'orders' ? 'Проверяйте резервы, состав и документы заказов' : 'Рабочее пространство вашей организации'}</p><div><button className="ws-refresh" disabled={refreshing} aria-busy={refreshing} title={updatedAt ? "Последний запрос обновления: " + updatedAt.toLocaleTimeString("ru-RU") : "Обновить данные текущего раздела"} onClick={() => refresh()}><RefreshCw size={17} className={refreshing ? "access-spin" : ""} />{refreshing ? "Обновляем…" : "Обновить раздел"}</button>{canOrder && isDemo && ['overview', 'catalog', 'drafts', 'orders'].includes(tab) && <button className="ws-primary" onClick={commerce.open}><ShoppingBag size={18} /><span>{commerce.count ? 'Спецификация' : 'Открыть спецификацию'}</span>{commerce.count > 0 && <b>{commerce.count}</b>}</button>}</div></div>
                {children}
            </div>
        </div>
    </div>;
}
