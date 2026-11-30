import { Package, FilePenLine, ClipboardList, Wallet, ShieldCheck, Boxes } from 'lucide-react';

export default function WorkspaceHome({ data, user, select, canOrder }) {
    const orders = data.orders || [];
    const reserved = orders.filter(o => o.reservation?.state === 'reserved');
    const review = orders.filter(o => o.reservation?.state === 'review_required');
    return <section className="ws-home" aria-label="Обзор кабинета">
        <div className="ws-welcome"><div><span className="pd-eyebrow">ВАШ РАБОЧИЙ ДЕНЬ</span><h2>Все задачи.<br />На своих местах.</h2><p>Закупки, условия сотрудничества и работа вашей сети — в отдельных разделах.</p><button className="ws-primary" onClick={() => select('catalog')}><Package size={18} />{canOrder ? 'Подобрать товары' : 'Посмотреть товары'}</button></div><div className="ws-welcome-aside"><span className="ws-welcome-symbol"><ShieldCheck size={30} /></span><strong>{data.organization?.name}</strong><p>{user.branchId ? 'Работа с назначенной точкой' : 'Управление юридическим лицом и точками'}</p><button onClick={() => select('organization')}>Карточка организации</button></div></div>
        <div className="ws-home-stats"><button onClick={() => select('orders', 'active')}><span><ClipboardList size={18} />Заказы в работе</span><strong>{orders.filter(o => !['cancelled', 'delivered'].includes(o.status)).length}</strong><small>Среди загруженных заказов</small></button><button onClick={() => select('orders', 'reserved')}><span><Boxes size={18} />Активные резервы</span><strong>{reserved.length}</strong><small>Состояние по данным сервера</small></button><button onClick={() => select('orders', 'review')}><span><ShieldCheck size={18} />На ручной проверке</span><strong>{review.length}</strong><small>Резервы с тестовым платежом</small></button></div>
        <div className="ws-section-heading"><h3>С чего начнём?</h3><p>Выберите задачу — откроется нужный раздел.</p></div><div className="ws-task-grid">{[
            ['catalog', Package, 'Товары и закупка', 'Ассортимент, поиск, цены и наличие', 'Открыть товары'],
            ...(canOrder && data.demoCommerce ? [['drafts', FilePenLine, 'Планы закупок', 'Сохранённые спецификации без резерва', 'Открыть черновики']] : []),
            ['finance', Wallet, 'Финансовый центр', 'Лимит, счета и сверка взаиморасчётов', 'Перейти к финансам'],
        ].map(([id, Icon, title, text, action]) => <button className="ws-task" key={id} onClick={() => select(id)}><span className="ws-task-icon"><Icon size={23} /></span><strong>{title}</strong><p>{text}</p><span className="ws-task-action">{action}</span></button>)}</div>
    </section>;
}
