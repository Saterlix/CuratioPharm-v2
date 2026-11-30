import { useEffect, useState } from 'react';
import { Clock3, ShieldCheck } from 'lucide-react';
import { b2bApi } from '../services/b2b-api';
import './OrderReservation.css';

const labels = { reserved: 'Товар в резерве', cancelled: 'Резерв отменён', expired: 'Срок резерва истёк', consumed: 'Передан в отгрузку', review_required: 'Требует проверки сотрудником' };
export const reservationLabel = order => labels[order.reservation?.state];
const date = value => new Date(value).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

export default function OrderReservation({ order, canCancel, scope, onChanged, compact = false }) {
    const r = order.reservation;
    const [now, setNow] = useState(Date.now());
    const storageKey = 'curatio-cancel-reserve:' + scope + ':' + order.id;
    const [pending, setPending] = useState(() => { try { return JSON.parse(sessionStorage.getItem(storageKey)); } catch { return null; } });
    const [confirm, setConfirm] = useState(Boolean(pending));
    const [reason, setReason] = useState(pending?.body.reason || 'Изменился план закупки');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => { if (r?.state !== 'reserved') return; const t = setInterval(() => setNow(Date.now()), 15000); return () => clearInterval(t); }, [r?.state]);
    if (!r) return null;
    const remaining = Math.max(0, new Date(r.expiresAt).getTime() - now);
    const totalMinutes = Math.ceil(remaining / 60000);
    const hours = Math.floor(totalMinutes / 60), minutes = totalMinutes % 60;
    const active = r.state === 'reserved';
    const cancel = async () => {
        if (busy || !reason.trim()) return;
        const attempt = pending || { key: crypto.randomUUID(), body: { reason: reason.trim() } };
        try { sessionStorage.setItem(storageKey, JSON.stringify(attempt)); } catch { setError('Не удалось сохранить запрос. Разрешите хранилище браузера и повторите.'); return; }
        setPending(attempt); setBusy(true); setError('');
        try {
            await b2bApi.cancelReservation(order.id, attempt.body, attempt.key);
            sessionStorage.removeItem(storageKey); setPending(null); setConfirm(false); await onChanged?.();
        } catch (e) {
            setError(e.message);
            if (e.status >= 400 && e.status < 500 && ![408, 429].includes(e.status)) {
                sessionStorage.removeItem(storageKey); setPending(null); await onChanged?.();
            }
        } finally { setBusy(false); }
    };
    return <section className={'order-reserve' + (compact ? ' order-reserve--compact' : '')} aria-label="Резерв заказа">
        <div className="order-reserve-heading"><span>{active ? <Clock3 size={17} /> : <ShieldCheck size={17} />}{labels[r.state]}</span>{active && <strong>{remaining ? `${hours} ч ${minutes} мин` : 'Обновляем статус…'}</strong>}</div>
        {active && <><div className="order-reserve-track"><span style={{ width: Math.min(100, remaining / 86400000 * 100) + '%' }} /></div><small>До {date(r.expiresAt)}</small></>}
        {!compact && <>
            <p>{active ? 'Доступный остаток и финансовый лимит заняты этим заказом. Неоплаченный резерв освободится автоматически.' : r.state === 'review_required' ? 'Срок истёк после тестового платежа. Товар удерживается до проверки сотрудником; автоматического возврата нет.' : r.state === 'consumed' ? 'Тестовая отгрузка проведена. Резерв не возвращается в доступный остаток.' : 'Неоплаченный резерв освобождён. Для новой закупки проверьте актуальные цены и наличие.'}</p>
            {canCancel && active && !confirm && <button className="pd-outline-button" onClick={() => setConfirm(true)}>Отменить резерв</button>}
            {canCancel && confirm && active && <div className="order-reserve-confirm"><label>Причина отмены<textarea value={reason} maxLength={300} disabled={busy || Boolean(pending)} onChange={e => setReason(e.target.value)} /></label><p>Заказ будет отменён, доступный остаток освободится. При наличии тестового платежа потребуется проверка сотрудником.</p><div><button className="pd-primary-button" disabled={busy || !reason.trim()} onClick={cancel}>{busy ? 'Проверяем…' : pending ? 'Проверить результат отмены' : 'Подтвердить отмену'}</button>{!pending && <button className="pd-outline-button" onClick={() => setConfirm(false)}>Оставить заказ</button>}</div>{pending && <small>Повторная отправка безопасна: используем тот же запрос.</small>}</div>}
            {error && <p role="alert" className="access-error">{error}</p>}
        </>}
    </section>;
}
