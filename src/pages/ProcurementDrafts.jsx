import { useCallback, useEffect, useState } from 'react';
import { FilePenLine, FolderOpen, RefreshCw } from 'lucide-react';
import { motion as Motion, useReducedMotion } from 'motion/react';
import { b2bApi } from '../services/b2b-api';
import { backend } from '../services/backend';
import './ProcurementDrafts.css';

export default function ProcurementDrafts({ onOpen, refreshKey }) {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [opening, setOpening] = useState('');
    const reduce = useReducedMotion();
    const load = useCallback(async signal => {
        try {
            const [result, locations] = await Promise.all([b2bApi.getDrafts({ signal }), backend('/branches', { signal })]);
            setData({ ...result, drafts: result.drafts.map(d => ({ ...d, branchName: locations.branches.find(b => b.id === d.branchId)?.name || 'Точка доставки' })) }); setError('');
        }
        catch (e) { if (e.name !== 'AbortError') setError(e.message); }
    }, []);
    useEffect(() => { const controller = new AbortController(); load(controller.signal); return () => controller.abort(); }, [load, refreshKey]);
    const open = async id => {
        if (opening) return;
        setOpening(id); setError('');
        try { const result = await b2bApi.getDraft(id); onOpen(result.draft); }
        catch (e) { setError(e.message); } finally { setOpening(''); }
    };
    return <section className="pr-drafts workspace-panel" aria-labelledby="pr-drafts-title">
        <header className="pr-drafts-heading"><div><span className="pd-eyebrow"><FilePenLine size={16} /> ПЛАНИРОВАНИЕ ЗАКУПОК</span><h2 id="pr-drafts-title">Работа начинается с заявки.</h2><p>Сохраните состав для нужной аптеки и вернитесь к нему, когда будете готовы оформить закупку.</p></div><button className="pd-outline-button" onClick={() => load()} aria-label="Обновить черновики"><RefreshCw size={16} /></button></header>
        <div className="pr-draft-info"><FilePenLine size={20} /><span>Черновик сохраняет товары и количество. Цены и наличие проверяются при оформлении; товар и лимит пока не резервируются.</span></div>
        {error && <p role="alert" className="access-error">{error}</p>}
        {!data && !error && <p role="status">Загружаем черновики…</p>}
        {data && !data.drafts.length && <div className="pr-drafts-empty"><FolderOpen size={30} /><div><h3>Ваши будущие поставки — здесь.</h3><p>Добавьте товары в спецификацию, выберите аптеку и нажмите «Сохранить черновик».</p></div></div>}
        <div className="pr-drafts-list">{data?.drafts.map((d, index) => <Motion.article key={d.id} initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : Math.min(index * .035, .2) }} className="pr-draft-row"><div className="pr-draft-symbol"><FilePenLine size={22} /></div><div className="pr-draft-text"><strong>{d.title}</strong><span>{d.branchName}</span><span>{d.items.length} поз. · {d.items.reduce((sum, item) => sum + item.quantity, 0)} уп. · версия {d.revision}</span><small>Изменён {new Date(d.updatedAt).toLocaleString('ru-RU')}</small></div><span className="pr-draft-status">Черновик</span><button className="pd-outline-button" disabled={Boolean(opening)} onClick={() => open(d.id)}>{opening === d.id ? 'Открываем…' : 'Продолжить'}</button></Motion.article>)}</div>
        {data?.hasMore && <p>Показаны 50 последних черновиков, доступных вашему кабинету.</p>}
    </section>;
}
