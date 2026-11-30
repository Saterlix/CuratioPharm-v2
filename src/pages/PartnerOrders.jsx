import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ClipboardList, Minus, Plus, Printer, ShoppingBag, Trash2, X } from 'lucide-react';
import { motion as Motion, useReducedMotion } from 'motion/react';
import { backend } from '../services/backend';
import { b2bApi } from '../services/b2b-api';
import './PartnerOrders.css';
import OrderReservation, { reservationLabel } from './OrderReservation';
import { agreementNumber } from './CompanyAgreements';
import { filterOrders, orderFilters } from '../services/workspace-actions';

const money = n => (Number(n) / 100).toLocaleString('ru-RU', { maximumFractionDigits: 2 });
const names = { confirmed: 'Принят', awaiting_1c: 'Ожидает 1С', shipped: 'Отправлен', delivered: 'Доставлен', cancelled: 'Отменён' };
function Modal({ children, close, title }) {
    const ref = useRef(null);
    useEffect(() => { const d = ref.current; d.showModal(); return () => d.close(); }, []);
    return <dialog ref={ref} className="pc-dialog" aria-label={title} onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}><div className="pc-dialog-body"><button className="pc-close" aria-label="Закрыть окно" onClick={close}><X size={20} /></button>{children}</div></dialog>;
}

export function useOrderCart({ user, data, reload, onProducts }) {
    const storageKey = 'curatio-pending-order-' + user.id + ':' + user.organizationId + ':' + (user.membershipId || 'default');
    const [attempt, setAttempt] = useState(() => { try { return JSON.parse(sessionStorage.getItem(storageKey)); } catch { return null; } });
    const [items, setItems] = useState(() => attempt?.body.items || []);
    const [branch, setBranch] = useState(() => attempt?.body.branchId || user.branchId || '');
    const [branches, setBranches] = useState([]);
    const [agreements, setAgreements] = useState([]);
    const [agreementId, setAgreementId] = useState(() => attempt?.body.agreementId || '');
    const [agreementError, setAgreementError] = useState('');
    const [open, setOpen] = useState(Boolean(attempt));
    const [quote, setQuote] = useState(null);
    const [quoteRevision, setQuoteRevision] = useState(0);
    const [quoting, setQuoting] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [success, setSuccess] = useState(null);
    const [notice, setNotice] = useState('');
    const [draft, setDraft] = useState(null);
    const [draftTitle, setDraftTitle] = useState('Плановая закупка');
    const [draftMessage, setDraftMessage] = useState('');
    const [draftPending, setDraftPending] = useState(null);
    const reduce = useReducedMotion();
    useEffect(() => { if (!open || user.role !== 'client') return; const controller = new AbortController(); setAgreementError(''); b2bApi.getContracts({ signal: controller.signal }).then(d => setAgreements(d.agreements.filter(a => a.status === 'approved' && new Date(a.validUntil) > new Date()))).catch(e => { if (e.name !== 'AbortError') setAgreementError(e.message); }); return () => controller.abort(); }, [open, user.role]);
    useEffect(() => { if (user.role !== 'client') return; const controller = new AbortController(); backend('/branches', { signal: controller.signal }).then(d => { setBranches(d.branches); if (d.branches.length === 1) setBranch(prev => prev || d.branches[0].id); }).catch(e => { if (e.name !== 'AbortError') setError(e.message); }); return () => controller.abort(); }, [open, user.role, data?.branches]);
    useEffect(() => {
        if (!user.permissions?.includes('orders.create') || !open || !items.length || !branch || attempt) return;
        const controller = new AbortController();
        setQuote(null); setQuoting(true); setError('');
        const timer = setTimeout(() => b2bApi.validateCreditLimit({ items, branchId: branch }, { signal: controller.signal }).then(next => { if (!controller.signal.aborted) setQuote(next); }).catch(e => { if (e.name !== 'AbortError') setError(e.message); }).finally(() => { if (!controller.signal.aborted) setQuoting(false); }), 200);
        return () => { clearTimeout(timer); controller.abort(); };
    }, [open, items, branch, attempt, user.permissions, quoteRevision]);
    const changeItems = next => { setNotice(''); setDraftMessage(''); setItems(next); setQuote(null); setError(''); setSuccess(null); };
    const add = product => {
        if (attempt || busy || draftPending) { setOpen(true); return; }
        const current = items.find(i => i.productId === product.id);
        if ((current?.quantity || 0) >= product.stock) { setNotice('Достигнут доступный остаток'); return; }
        changeItems(current ? items.map(i => i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i) : [...items, { productId: product.id, quantity: 1 }]);
        setNotice(product.name + ' добавлен в спецификацию');
    };
    const quantity = (id, next) => { if (!attempt && !busy && !draftPending) changeItems(next <= 0 ? items.filter(i => i.productId !== id) : items.map(i => i.productId === id ? { ...i, quantity: next } : i)); };
    const place = async () => {
        if (busy || draftPending || (!attempt && (quoting || !items.length || !branch || !quote || quote.creditCheck?.allowed === false || (agreementId && !agreements.some(a => a.id === agreementId))))) return;
        const pending = attempt || { key: crypto.randomUUID(), body: { items, branchId: branch, quoteHash: quote.quoteHash, ...(agreementId ? { agreementId } : {}) } };
        // Keep the exact request and key across an ambiguous network failure/reload.
        try { sessionStorage.setItem(storageKey, JSON.stringify(pending)); } catch { setError('Браузер не разрешил сохранить номер запроса. Разрешите хранилище и повторите оформление.'); return; } setAttempt(pending); setBusy(true); setError('');
        try {
            const result = await b2bApi.createOrder(pending.body, pending.key);
            sessionStorage.removeItem(storageKey); setAttempt(null); setNotice('Тестовый заказ №' + result.id.slice(0, 8) + ' принят.'); setSuccess(result); setDraft(null); setDraftMessage(''); setItems([]); setQuote(null); await reload();
        } catch (e) {
            setError(e.message);
            if (e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429) { sessionStorage.removeItem(storageKey); setAttempt(null); setQuote(null); await reload(); }
        } finally { setBusy(false); }
    };
    const repeat = async id => {
        if (attempt || busy || draftPending) { setOpen(true); return; }
        setBusy(true); setError('');
        try {
            const d = await backend('/orders/' + id);
            const next = d.items.map(i => { const p = data.products.find(p => p.id === i.productId); return p?.stockKnown && p.stock > 0 ? { productId: i.productId, quantity: Math.min(i.quantity, p.stock, 10000) } : null; }).filter(Boolean);
            setDraft(null); setDraftTitle('Повторная закупка'); setAgreementId(d.agreement?.id || ''); changeItems(next); setBranch(user.branchId || d.order.branchId || branch); setNotice(next.length === d.items.length ? 'Корзина собрана по текущему наличию. Проверьте цены.' : 'Недоступные товары исключены. Проверьте состав и количество.'); setOpen(true);
        } catch (e) { setError(e.message); } finally { setBusy(false); }
    };
    const saveDraft = async () => {
        if (busy || attempt || !items.length || !branch || !draftTitle.trim()) return;
        const pending = draftPending || { id: draft?.id || crypto.randomUUID(), body: { title: draftTitle.trim(), branchId: branch, agreementId, revision: draft?.revision || 0, items: items.map(({ productId, quantity }) => ({ productId, quantity })) } };
        setDraftPending(pending); setBusy(true); setError(''); setDraftMessage('');
        try {
            const result = await b2bApi.saveDraft(pending.id, pending.body);
            setDraft(result.draft); setDraftMessage('Черновик сохранён в кабинете. Версия ' + result.draft.revision + '.'); await reload(); setDraftPending(null);
        } catch (e) {
            setError(e.message);
            if (e.status >= 400 && e.status < 500 && ![408, 429].includes(e.status)) setDraftPending(null);
        } finally { setBusy(false); }
    };
    const resumeDraft = saved => {
        if (busy || attempt || draftPending) { setOpen(true); return; }
        if (items.length && !window.confirm('Заменить текущую спецификацию сохранённым черновиком? Несохранённые изменения будут потеряны.')) return;
        setDraft(saved); setDraftTitle(saved.title);
        changeItems(saved.items.map(({ productId, quantity }) => ({ productId, quantity })));
        setBranch(user.branchId || saved.branchId); setAgreementId(saved.agreementId || ''); setDraftMessage('Открыта сохранённая версия ' + saved.revision + '. Цены и наличие проверяются заново.'); setOpen(true);
    };
    const lines = quote?.items || items.map(i => ({ ...i, name: data?.products?.find(p => p.id === i.productId)?.name || 'Товар' }));
    const panel = open && <Modal close={() => setOpen(false)} title={success ? 'Закупка оформлена' : 'Спецификация закупки'}>{success ? <Motion.div initial={{ opacity: 0, scale: reduce ? 1 : .96 }} animate={{ opacity: 1, scale: 1 }} className="pc-success"><CheckCircle2 size={52} /><span className="pd-eyebrow">ЗАКАЗ ПРИНЯТ</span><h2>Всё готово.</h2><p>Заказ №{success.id.slice(0, 8)}</p><strong>{money(success.totalMinor)} сум</strong>{success.reservation && <OrderReservation compact order={{ reservation: success.reservation, id: success.id }} />}<div className="pc-demo-note">Тестовое оформление. Средства не списывались. Создан демонстрационный документ в симуляторе, реальная 1С не изменялась.</div><button className="pd-primary-button" onClick={() => setOpen(false)}>Продолжить работу</button></Motion.div> : <><span className="pd-eyebrow"><ShoppingBag size={16} /> ВАШ ЗАКАЗ</span><h2>Спецификация закупки.</h2><p>Состав поставки для юридического лица. Цены и наличие проверяет сервер.</p><label className="pc-branch">Основание закупки<select aria-label="Договор для закупки" value={agreementId} disabled={busy || Boolean(attempt) || Boolean(draftPending)} onChange={e => setAgreementId(e.target.value)}><option value="">Разовая тестовая заявка · без договора</option>{agreementId && !agreements.some(a => a.id === agreementId) && <option value={agreementId} disabled>Выбранный договор недоступен — выберите основание заново</option>}{agreements.map(a => <option key={a.id} value={a.id}>{agreementNumber(a.id)} · до {new Date(a.validUntil).toLocaleDateString("ru-RU")}</option>)}</select></label>{agreementError && <p role="alert">Договоры не загружены: {agreementError}</p>}<small className="pc-bottom-note">Согласованный тестовый договор доступен в разделе «Договоры и условия». Это не подписание и не оплата.</small>{notice && <p role="status">{notice}</p>}<label className="pc-branch">Куда доставить<select aria-label="Точка доставки заказа" value={branch} disabled={busy || Boolean(attempt) || Boolean(draftPending) || Boolean(user.branchId)} onChange={e => { setBranch(e.target.value); setQuote(null); setError(''); }}><option value="">Выберите аптеку</option>{branches.map(b => <option key={b.id} value={b.id}>{b.name} · {b.address || 'Адрес не указан'}</option>)}</select></label>{!branches.length && <p>Сначала добавьте точку в разделе «Остатки аптек».</p>}<div className="pc-lines">{lines.map(i => <div className="pc-line" key={i.productId}><div><strong>{i.name}</strong><small>{i.priceMinor !== undefined ? money(i.priceMinor) + ' сум / уп.' : 'Пересчитываем цену…'}</small></div><div className="pc-quantity"><button disabled={busy || Boolean(attempt) || Boolean(draftPending)} aria-label={'Уменьшить ' + i.name} onClick={() => quantity(i.productId, i.quantity - 1)}><Minus size={15} /></button><input aria-label={'Количество ' + i.name} type="number" min="1" max="10000" value={i.quantity} disabled={busy || Boolean(attempt) || Boolean(draftPending)} onChange={e => quantity(i.productId, Math.max(1, Math.min(10000, Number(e.target.value) || 1)))} /><button disabled={busy || Boolean(attempt) || Boolean(draftPending)} aria-label={'Увеличить ' + i.name} onClick={() => quantity(i.productId, i.quantity + 1)}><Plus size={15} /></button></div><button className="pc-remove" disabled={busy || Boolean(attempt) || Boolean(draftPending)} aria-label={'Убрать ' + i.name} onClick={() => quantity(i.productId, 0)}><Trash2 size={17} /></button></div>)}</div>{!items.length && <div><p>В спецификации пока нет товаров.</p><button className="pd-outline-button" onClick={() => { setOpen(false); onProducts?.(); }}>Выбрать товары</button></div>}{items.length > 0 && !attempt && <button className="pd-outline-button" disabled={busy || quoting || Boolean(draftPending) || !branch} onClick={() => { setQuote(null); setQuoteRevision(v => v + 1); }}>{quoting ? "Проверяем цены и наличие…" : "Проверить цены и наличие"}</button>}{error && <p role="alert" className="access-error">{error}</p>}{attempt && <p role="status">Проверяем результат оформления. Повторная отправка использует тот же номер запроса и не создаст второй заказ.</p>}{quote?.creditCheck?.allowed === false && <div className="pc-demo-note" role="alert"><strong>Оформление приостановлено</strong><p>{quote.creditCheck.reason}</p><small>Тестовая проверка финансовых условий. Гарантийные письма пока не принимаются автоматически.</small></div>}<div className="pc-total"><span>Итого</span><strong>{quote ? money(quote.totalMinor) : '—'} <small>сум</small></strong></div><button className="pd-primary-button pc-place" disabled={busy || Boolean(draftPending) || (!attempt && (quoting || !quote || quote.creditCheck?.allowed === false || (agreementId && !agreements.some(a => a.id === agreementId))))} onClick={place}>{busy && !draftPending ? 'Оформляем…' : attempt ? 'Проверить и завершить' : 'Оформить тестовый заказ'}</button><small className="pc-bottom-note">Цена рассчитывается сервером. Наличие проверяется повторно при оформлении.</small><div className="pc-draft-controls"><label>Название черновика<input maxLength={120} value={draftTitle} disabled={busy || Boolean(attempt) || Boolean(draftPending)} onChange={e => { setDraftTitle(e.target.value); setDraftMessage(''); }} placeholder="Например, закупка на следующую неделю" /></label><button className="pd-outline-button" disabled={busy || Boolean(attempt) || !items.length || !branch || !draftTitle.trim()} onClick={saveDraft}>{busy && draftPending ? 'Сохраняем…' : draftPending ? 'Повторить сохранение' : 'Сохранить черновик'}</button>{draftMessage && <p role="status">{draftMessage}</p>}{draftPending && <p role="status">Результат сохранения ещё не подтверждён. Повтор использует тот же номер черновика и не создаст копию.</p>}<small className="pc-bottom-note">Сохранение не резервирует товар и не занимает кредитный лимит.</small></div></>}</Modal>;
    return { add, repeat, resumeDraft, panel, count: items.reduce((n, i) => n + i.quantity, 0), open: () => { setSuccess(null); setOpen(true); }, notice };
}

export function OrderHistory({ orders, repeat, organization, canCancel, scope, onChanged, filter = 'all', onFilter }) {
    const [detail, setDetail] = useState(null);
    const [error, setError] = useState('');
    const [opening, setOpening] = useState('');
    const openSequence = useRef(0);
    const visibleOrders = filterOrders(orders, filter);
    const detailId = detail?.order.id;
    useEffect(() => () => { openSequence.current++; }, []);
    useEffect(() => {
        if (!detailId) return;
        const controller = new AbortController();
        const timer = setInterval(() => {
            if (document.hidden) return;
            backend('/orders/' + detailId, { signal: controller.signal }).then(setDetail).catch(e => { if (e.name !== 'AbortError') setError(e.message); });
        }, 30000);
        return () => { clearInterval(timer); controller.abort(); };
    }, [detailId]);
    const open = async id => { const sequence = ++openSequence.current; setOpening(id); setError(''); try { const next = await backend('/orders/' + id); if (sequence === openSequence.current) setDetail(next); } catch (e) { if (sequence === openSequence.current) setError(e.message); } finally { if (sequence === openSequence.current) setOpening(''); } };
    return <div className="pc-history"><div className="pd-heading"><div><span className="pd-eyebrow"><ClipboardList size={15} /> ВАШИ ПОСТАВКИ</span><h2>Закупки и документы.</h2><p>Состав, условия и статус — всё сохранено.</p></div></div>{error && <p role="alert" className="access-error">{error}</p>}<div className="pc-history-filters" role="group" aria-label="Фильтр заказов">{Object.entries(orderFilters).map(([id, label]) => <button key={id} aria-pressed={filter === id} onClick={() => onFilter?.(id)}>{label}<span>{filterOrders(orders, id).length}</span></button>)}</div><p className="pc-bottom-note">Показано {visibleOrders.length} из {orders.length} загруженных заказов.</p>{orders.length > 0 && !visibleOrders.length && <div className="workspace-panel"><h3>Заказов в этой категории нет.</h3><button className="pd-outline-button" onClick={() => onFilter?.('all')}>Показать все заказы</button></div>}{!orders.length && <div className="workspace-panel"><h3>Начнём с первого заказа.</h3><p>Выберите товары, соберите спецификацию и укажите точку доставки.</p></div>}<div className="pc-history-grid">{visibleOrders.map(o => <article className="workspace-panel pc-order" key={o.id}><div className="pc-order-top"><span>№{o.id.slice(0, 8)}</span><span className="pc-status">{reservationLabel(o) || names[o.status] || o.status}</span></div><small>{new Date(o.createdAt).toLocaleString('ru-RU')}</small><h3>{money(o.totalMinor)} <small>сум</small></h3><p>{o.isDemo ? 'Демонстрационный заказ' : 'Заказ организации'}</p><OrderReservation compact order={o} /><div className="pc-order-actions"><button className="pd-outline-button" disabled={Boolean(opening)} onClick={() => open(o.id)}>{opening === o.id ? "Открываем…" : "Заказ и документы"}</button>{o.isDemo && repeat && <button className="pd-primary-button" onClick={() => repeat(o.id)}>Повторить заказ</button>}</div></article>)}</div>{detail && <Modal close={() => setDetail(null)} title="Состав заказа"><div className="pc-invoice"><span className="pd-eyebrow">CURATIOPHARM · {detail.order.isDemo ? 'ТЕСТОВЫЙ БЛАНК' : 'СОСТАВ ЗАКАЗА'}</span><h2>Заказ №{detail.order.id.slice(0, 8)}</h2><p>{organization?.name} · ИНН {organization?.inn}</p><OrderReservation key={detail.order.id} order={detail.order} canCancel={canCancel} scope={scope} onChanged={async () => { await onChanged(); await open(detail.order.id); }} />{detail.agreement && <div className="pc-demo-note"><strong>Основание: {agreementNumber(detail.agreement.id)}</strong><p>Версия {detail.agreement.revision} · {detail.agreement.terms.buyerName}<br />{detail.agreement.terms.payment}</p><small>Условия сохранены на момент оформления. Демо без ЭЦП.</small></div>}<p>{detail.order.isDemo && 'Демонстрационный документ. Не является счётом, договором или основанием для оплаты.'}</p>{detail.items.map(i => <div className="pc-line" key={i.productId}><div><strong>{i.name}</strong><small>{i.quantity} уп. × {money(i.priceMinor)} сум</small></div><strong>{money(i.priceMinor * i.quantity)} сум</strong></div>)}<div className="pc-total"><span>Итого</span><strong>{money(detail.order.totalMinor)} сум</strong></div>{detail.order.isDemo && <p>Симулятор: {detail.order.demoDocument}. Реальная 1С не изменялась.</p>}</div><button className="pd-outline-button pc-print" onClick={() => window.print()}><Printer size={17} /> Печать / сохранить PDF</button></Modal>}</div>;
}
