import { useCallback, useEffect, useRef, useState } from 'react';
import { Building2, CheckCheck, FileCheck2, FileText, Printer, ShieldCheck, X } from 'lucide-react';
import { motion as Motion, useReducedMotion } from 'motion/react';
import { backend } from '../services/backend';
import './CompanyAgreements.css';

const states = { requested: 'На согласовании', approved: 'Согласован в демо', declined: 'Отклонён', closed: 'Закрыт' };
const date = value => value ? new Date(value).toLocaleDateString('ru-RU') : '—';
export const agreementNumber = id => 'ДП-' + id.slice(0, 8).toUpperCase();

function AgreementDocument({ item, close }) {
    const ref = useRef(null);
    useEffect(() => { const dialog = ref.current; dialog.showModal(); return () => dialog.close(); }, []);
    const t = item.terms;
    return <dialog ref={ref} className="ca-document" aria-label="Демонстрационный договор поставки" onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}><div className="ca-paper"><button className="ca-close" onClick={close} aria-label="Закрыть договор"><X /></button><span className="ca-kicker">CURATIOPHARM / ДОГОВОРНАЯ РАБОТА</span><h2>Договор поставки</h2><strong>{agreementNumber(item.id)} · версия {item.revision}</strong><div className="ca-disclaimer">Демонстрационный образец · без юридической силы и ЭЦП. Не является основанием для оплаты или отгрузки.</div><dl className="ca-requisites"><div><dt>Поставщик</dt><dd>{t.sellerName}</dd></div><div><dt>Покупатель</dt><dd>{t.buyerName}<br />ИНН {t.buyerINN}<br />{t.buyerAddress || 'Адрес не указан'}</dd></div><div><dt>Состояние</dt><dd>{states[item.status]}</dd></div><div><dt>Срок согласования</dt><dd>{date(item.decidedAt)} — {date(item.validUntil)}</dd></div></dl>{[['Предмет поставки', t.subject], ['Цены и спецификации', t.pricing], ['Расчёты', t.payment], ['Доставка', t.delivery], ['Подписание', t.signature]].map(([title, text]) => <section key={title}><h3>{title}</h3><p>{text}</p></section>)}{item.requestNote && <section><h3>Комментарий к заявке</h3><p>{item.requestNote}</p></section>}{item.decisionNote && <section><h3>Решение сотрудника</h3><p>{item.decisionNote}</p></section>}<button className="pd-primary-button ca-print" onClick={() => window.print()}><Printer size={17} /> Печать / сохранить PDF</button></div></dialog>;
}

export function ProcurementStart({ onAgreements, onProducts, onOrders }) {
    return <div className="ca-procurement"><div><span className="ca-kicker">ЗАКУПКИ ДЛЯ ВАШЕГО БИЗНЕСА</span><h2>От условий — к поставке.</h2><p>Договорная работа, спецификации и история закупок вашей организации.</p></div><div className="ca-shortcuts">{[[FileCheck2, 'Договоры и условия', 'Заявки и согласование', onAgreements], [Building2, 'Спецификация закупки', 'Ассортимент, цены и точка поставки', onProducts], [FileText, 'Заказы и документы', 'Состав и условия каждой закупки', onOrders]].map(([Icon, title, text, action]) => <button key={title} onClick={action}><Icon size={22} /><strong>{title}</strong><span>{text}</span></button>)}</div></div>;
}

export default function CompanyAgreements({ user, admin, organizations, refreshKey }) {
    const [org, setOrg] = useState('');
    const [items, setItems] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [note, setNote] = useState('');
    const [decision, setDecision] = useState({});
    const [selected, setSelected] = useState(null);
    const [message, setMessage] = useState('');
    const reduce = useReducedMotion();
    const query = admin ? '?organizationId=' + org : '';
    const pendingAgreement = items?.find(item => item.status === 'requested');
    const canRequest = admin || user.membershipRole === 'network_manager';
    const load = useCallback(async signal => {
        if (admin && !org) { setItems(null); return; }
        const result = await backend('/company/agreements' + (admin ? '?organizationId=' + org : ''), { signal });
        setItems(result.agreements);
    }, [admin, org]);
    useEffect(() => { const controller = new AbortController(); setItems(null); setError(''); load(controller.signal).catch(e => { if (e.name !== 'AbortError') setError(e.message); }); return () => controller.abort(); }, [load, refreshKey]);
    const mutate = async (path, body) => {
        if (busy) return;
        setBusy(true); setError(''); setMessage('');
        try { await backend(path + query, { method: 'POST', body }); await load(); setNote(''); setMessage('Изменения сохранены.'); }
        catch (e) { setError(e.message); }
        finally { setBusy(false); }
    };
    return <div className="ca-workspace"><header className="ca-heading"><div><span className="ca-kicker">ПАРТНЁРСТВО НА ПОНЯТНЫХ УСЛОВИЯХ</span><h2>Договоры и условия.</h2><p>Заявка, согласование, спецификация — единая история сотрудничества.</p></div><ShieldCheck size={40} /></header><div className="ca-disclaimer">Демо договорного процесса. Согласование не заменяет подписание. Реальные документы, ЭЦП, платежи и отсрочка пока не подключены.</div>{admin && <label className="ca-field">Юридическое лицо<select value={org} disabled={busy} onChange={e => { setOrg(e.target.value); setMessage(''); }}><option value="">Выберите компанию</option>{organizations?.filter(o => o.status === 'active').map(o => <option key={o.id} value={o.id}>{o.name} · ИНН {o.inn}</option>)}</select></label>}{error && <p role="alert" className="access-error">{error}</p>}{message && <p role="status">{message}</p>}{!items && !error && (!admin || org) && <p role="status">Загружаем договоры…</p>}{items && <><div className="ca-process">{[['Заявка', 'Реквизиты юридического лица'], ['Согласование', 'Условия проверяет сотрудник'], ['Закупка', 'Спецификация к договору']].map(([title, text]) => <div key={title}><CheckCheck size={18} /><strong>{title}</strong><span>{text}</span></div>)}</div><div className="ca-layout"><section className="workspace-panel ca-list"><h3>Документы организации</h3>{!items.length && <div className="ca-empty"><FileText size={34} /><h3>Начните с условий сотрудничества.</h3><p>Управляющий сетью подаёт заявку от юридического лица. После согласования тестовый договор можно выбрать при оформлении закупки.</p></div>}{items.map((item, index) => <Motion.article key={item.id} initial={{ opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : Math.min(index * .04, .2) }} className="ca-card"><div className="ca-card-top"><FileCheck2 size={23} /><span className={'ca-status ca-status--' + item.status}>{item.status === 'approved' && new Date(item.validUntil) <= new Date() ? 'Срок истёк' : states[item.status]}</span></div><h3>{agreementNumber(item.id)}</h3><p>Договор оптовой поставки · {item.terms.buyerName}</p><dl><div><dt>Заявка от</dt><dd>{date(item.createdAt)}</dd></div><div><dt>Действует до</dt><dd>{date(item.validUntil)}</dd></div><div><dt>Версия</dt><dd>{item.revision}</dd></div></dl><button className="pd-outline-button" onClick={() => setSelected(item)}><FileText size={16} /> Открыть образец</button>{admin && ['requested', 'approved'].includes(item.status) && <form className="ca-decision" onSubmit={e => e.preventDefault()}><label className="ca-field">Комментарий сотрудника<textarea maxLength={1000} value={decision[item.id]?.note || ''} onChange={e => setDecision(prev => ({ ...prev, [item.id]: { ...prev[item.id], note: e.target.value } }))} /></label>{item.status === 'requested' && <label className="ca-field">Срок в днях<input type="number" min="1" max="365" value={decision[item.id]?.days ?? 90} onChange={e => setDecision(prev => ({ ...prev, [item.id]: { ...prev[item.id], days: e.target.value } }))} /></label>}<div className="ca-actions">{(item.status === 'requested' ? [['approve', 'Согласовать в демо'], ['decline', 'Отклонить']] : [['close', 'Закрыть договор']]).map(([action, label]) => <button key={action} disabled={busy || (action !== 'approve' && !decision[item.id]?.note?.trim())} className={action === 'approve' ? 'pd-primary-button' : 'pd-outline-button'} onClick={() => mutate('/company/agreements/' + item.id + '/decision', { action, note: decision[item.id]?.note || '', revision: item.revision, validDays: Number(decision[item.id]?.days ?? 90) })}>{label}</button>)}</div></form>}</Motion.article>)}</section><aside className="workspace-panel ca-request"><FileCheck2 size={28} /><h3>{pendingAgreement ? "Заявка на согласовании" : "Новая заявка на договор"}</h3><p>Общие условия для юридического лица и его точек. Цены и состав поставки фиксируются отдельно в каждом заказе.</p>{canRequest ? pendingAgreement ? <div className="ca-pending"><p>Заявка {agreementNumber(pendingAgreement.id)} уже отправлена. Условия проверяет сотрудник CuratioPharm. Повторная заявка сейчас не нужна.</p><button className="pd-outline-button" onClick={() => setSelected(pendingAgreement)}>Открыть отправленную заявку</button></div> : <form onSubmit={e => { e.preventDefault(); mutate('/company/agreements', { note }); }}><label className="ca-field">Пожелания к сотрудничеству<textarea maxLength={1000} rows={4} value={note} onChange={e => setNote(e.target.value)} placeholder="Удобный график поставок, контакт ответственного…" disabled={busy} /></label><button className="pd-primary-button" disabled={busy || items.some(i => i.status === 'requested')}>{busy ? 'Сохраняем…' : items.some(i => i.status === 'requested') ? 'Заявка на согласовании' : 'Отправить заявку'}</button></form> : <p>Заявку подаёт управляющий сетью. Вам доступны условия и согласованные договоры.</p>}<div className="ca-request-foot">Без автоматического списания средств. Коммерческие обязательства в демо не возникают.</div></aside></div></>}{selected && <AgreementDocument item={selected} close={() => setSelected(null)} />}</div>;
}
