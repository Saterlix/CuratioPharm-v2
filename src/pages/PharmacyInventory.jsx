import { useCallback, useEffect, useRef, useState } from 'react';
import { backend } from '../services/backend';

const kinds = { test_receipt: 'Тестовый приход', test_sale: 'Тестовая продажа', test_writeoff: 'Тестовое списание' };

export default function PharmacyInventory({ user, products, onCatalog, refreshKey }) {
    const storageKey = 'curatio-inventory-attempt:' + user.id + ':' + user.organizationId + ':' + user.membershipId;
    const [pending, setPending] = useState(() => { try { const v = JSON.parse(sessionStorage.getItem(storageKey)); return v?.key && v?.body?.branchId && v?.body?.productId ? v : null; } catch { return null; } });
    const [branches, setBranches] = useState([]);
    const [branch, setBranch] = useState(pending?.body.branchId || user.branchId || '');
    const [inventory, setInventory] = useState([]);
    const [movements, setMovements] = useState([]);
    const [testMode, setTestMode] = useState(false);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const branchStorageKey = storageKey + ':branch';
    const [branchAttempt, setBranchAttempt] = useState(() => { try { const v = JSON.parse(sessionStorage.getItem(branchStorageKey)); return v?.key && v?.body?.name ? v : null; } catch { return null; } });
    const [newBranch, setNewBranch] = useState({ name: '', address: '' });
    const [movement, setMovement] = useState({ productId: '', kind: 'test_receipt', quantity: 1, note: '' });
    const submitting = useRef(false);
    const load = useCallback(async (signal, selectedBranch = branch) => {
        setLoading(true);
        const filter = selectedBranch ? '?branchId=' + encodeURIComponent(selectedBranch) : '';
        try {
            const [points, balances, history] = await Promise.all([
                backend('/branches', { signal }), backend('/pharmacy/inventory' + filter, { signal }), backend('/pharmacy/movements' + filter, { signal })
            ]);
            setBranches(points.branches); setTestMode(points.testOperations);
            setInventory(balances.inventory); setMovements(history.movements);
        } finally { if (!signal?.aborted) setLoading(false); }
    }, [branch]);
    useEffect(() => {
        const controller = new AbortController(); setError('');
        load(controller.signal).catch(err => { if (err.name !== 'AbortError') setError(err.message); });
        return () => controller.abort();
    }, [load, refreshKey]);
    const createPoint = async event => {
        event.preventDefault(); if (submitting.current || pending) return;
        const attempt = branchAttempt || { key: crypto.randomUUID(), body: { name: newBranch.name.trim(), address: newBranch.address.trim() } };
        try { sessionStorage.setItem(branchStorageKey, JSON.stringify(attempt)); }
        catch { setError('Браузер не разрешил сохранить номер запроса. Разрешите хранилище и повторите.'); return; }
        submitting.current = true; setBranchAttempt(attempt); setBusy(true); setError(''); setNotice('');
        try {
            const result = await backend('/branches', { method: 'POST', body: attempt.body, headers: { 'Idempotency-Key': attempt.key } });
            sessionStorage.removeItem(branchStorageKey); setBranchAttempt(null); setNewBranch({ name: '', address: '' });
            setBranch(result.branch.id); setNotice('Точка добавлена.');
            await load(undefined, result.branch.id);
        } catch (err) {
            setError(err.message);
            if (err.status >= 400 && err.status < 500 && ![408, 429].includes(err.status)) { sessionStorage.removeItem(branchStorageKey); setBranchAttempt(null); }
        } finally { submitting.current = false; setBusy(false); }
    };
    const record = async event => {
        event.preventDefault(); if (submitting.current) return;
        const attempt = pending || { key: crypto.randomUUID(), body: { ...movement, branchId: branch, quantity: Number(movement.quantity) } };
        try { sessionStorage.setItem(storageKey, JSON.stringify(attempt)); }
        catch { setError('Браузер не разрешил сохранить номер операции. Разрешите хранилище и повторите.'); return; }
        submitting.current = true; setPending(attempt); setBusy(true); setError(''); setNotice('');
        try {
            const result = await backend('/pharmacy/movements', { method: 'POST', body: attempt.body, headers: { 'Idempotency-Key': attempt.key } });
            sessionStorage.removeItem(storageKey); setPending(null);
            setNotice('Тестовая операция записана. Остаток: ' + result.resultingQuantity + ' уп.');
            await load();
        } catch (err) {
            setError(err.message);
            if (err.status >= 400 && err.status < 500 && ![408, 429].includes(err.status)) { sessionStorage.removeItem(storageKey); setPending(null); }
        } finally { submitting.current = false; setBusy(false); }
    };
    const update = event => setMovement(previous => ({ ...previous, [event.target.name]: event.target.value }));
    return <div className="workspace-panel pharmacy-inventory">
        <h2>Остатки аптек</h2>
        <p>Учёт тестовых приходов, продаж и списаний. Это остатки вашей аптеки; наличие на складе CuratioPharm показано отдельно в каталоге.</p>
        {error && <p className="access-error" role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        <div className="workspace-link-form"><label>Точка сети<select value={branch} disabled={busy || Boolean(pending) || Boolean(user.branchId)} onChange={event => { setBranch(event.target.value); setNotice(''); }}>
            {!user.branchId && <option value="">Все точки сети</option>}
            {branches.map(point => <option key={point.id} value={point.id}>{point.name}</option>)}
        </select></label></div>
        {loading ? <p role="status">Обновляем остатки…</p> : <>
            {inventory.length ? <div className="workspace-table-wrap"><table><thead><tr><th>Точка / товар</th><th>Остаток, уп.</th><th>Состояние</th><th>Пополнение</th></tr></thead><tbody>{inventory.map(item => <tr key={item.branchId + item.productId}><td><strong>{item.productName}</strong><small>{item.branchName}</small></td><td>{item.quantity}</td><td>{item.lowStock ? <span className="pharmacy-low">Пора пополнить · порог {item.lowThreshold} уп.</span> : 'Достаточно'}</td><td><button onClick={() => onCatalog(products.find(p => p.id === item.productId)?.name || item.productName)}>Найти товар</button></td></tr>)}</tbody></table></div> : <div className="workspace-empty">Движений пока нет. Выберите точку и добавьте тестовый приход из каталога CuratioPharm.</div>}
            {inventory.some(item => item.lowStock) && <button className="workspace-secondary" onClick={() => onCatalog('')}>Открыть каталог CuratioPharm</button>}
            <p>Показано до 500 остатков и 100 последних операций.</p>
        </>}
        {branchAttempt && <div className="pc-demo-note" role="status"><strong>Проверяем создание точки «{branchAttempt.body.name}»</strong><p>Повтор использует прежний запрос и не создаст вторую точку.</p><button className="pd-outline-button" disabled={busy || Boolean(pending)} onClick={createPoint}>Проверить результат создания точки</button></div>}
        {pending && <div className="pc-demo-note" role="status"><strong>Проверка сохранённой операции</strong><p>Результат ещё не подтверждён. Проверьте прежний запрос перед новой операцией — повтор не изменит остаток дважды.</p><button className="pd-outline-button" disabled={busy} onClick={record}>{busy ? 'Проверяем…' : 'Проверить результат операции'}</button></div>}
        {testMode && user.permissions?.includes('inventory.write') && <><h3>Тестовая операция</h3><p>Операция меняет только тестовый аптечный учёт. Заказ, оплату и документ в 1С она не создаёт.</p>
            <form className="workspace-link-form" onSubmit={record}><fieldset disabled={busy || loading || !branch || Boolean(pending) || Boolean(branchAttempt)}><legend>{branch ? 'Операция для выбранной точки' : 'Для операции выберите конкретную точку'}</legend>
                <label>Товар<select name="productId" required value={movement.productId} onChange={update}><option value="">Выберите товар</option>{products.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
                <label>Тип операции<select name="kind" value={movement.kind} onChange={update}>{Object.entries(kinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
                <label>Количество упаковок<input name="quantity" type="number" min="1" max="100000" step="1" required value={movement.quantity} onChange={update} /></label>
                <label>Комментарий<input name="note" maxLength="500" value={movement.note} onChange={update} /></label>
                <button className="access-button" disabled={busy || loading || !branch}>Записать тестовую операцию</button>
            </fieldset></form></>}
        {!testMode && <p>Ввод тестовых операций отключён на сервере.</p>}
        <h3>История движений</h3>
        {movements.length ? <div className="workspace-table-wrap"><table><thead><tr><th>Время / точка</th><th>Товар / операция</th><th>Количество</th><th>Остаток после</th></tr></thead><tbody>{movements.map(item => <tr key={item.id}><td>{new Date(item.createdAt).toLocaleString('ru-RU')}<small>{item.branchName}</small></td><td>{item.productName}<small>{kinds[item.kind]}{item.note ? ' · ' + item.note : ''}</small></td><td>{item.kind === 'test_receipt' ? '+' : '−'}{item.quantity}</td><td>{item.resultingQuantity}</td></tr>)}</tbody></table></div> : <p>История операций появится здесь.</p>}
        {user.permissions?.includes('branches.create') && !user.branchId && <details className="pharmacy-add-point"><summary>Добавить точку сети</summary><form className="workspace-link-form" onSubmit={createPoint}><label>Название точки<input disabled={busy || Boolean(branchAttempt)} required maxLength="200" value={newBranch.name} onChange={event => setNewBranch(previous => ({ ...previous, name: event.target.value }))} /></label><label>Адрес<input disabled={busy || Boolean(branchAttempt)} maxLength="500" value={newBranch.address} onChange={event => setNewBranch(previous => ({ ...previous, address: event.target.value }))} /></label><button className="access-button" disabled={busy || Boolean(pending) || Boolean(branchAttempt)}>Добавить точку</button></form></details>}
    </div>;
}
