import { createElement, useEffect, useId, useState } from 'react';
import { animate, motion as Motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, Boxes, Building2, Check, CircleAlert, PackageCheck, ShoppingBag, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import { backend } from '../services/backend';

const number = value => Number(value).toLocaleString('ru-RU');
const money = value => (Number(value) / 100).toLocaleString('ru-RU', { maximumFractionDigits: 2 });
const dayLabel = value => new Date(value + 'T12:00:00+05:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });

function Counter({ value }) {
    const reduce = useReducedMotion();
    const count = useMotionValue(0);
    const label = useTransform(count, value => number(Math.round(value)));
    useEffect(() => { const control = animate(count, value, { duration: reduce ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }); return () => control.stop(); }, [count, value, reduce]);
    return <Motion.span>{label}</Motion.span>;
}

function ChartTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return <div className="pd-tooltip"><strong>{dayLabel(label)}</strong>{payload.map(item => <span key={item.dataKey}><i style={{ background: item.color }} />{item.name}<b>{number(item.value)} уп.</b></span>)}</div>;
}

export default function PartnerDashboard({ user, organization, onProducts, onInventory, onOrders, refreshKey }) {
    const [data, setData] = useState(null);
    const [days, setDays] = useState(30);
    const [branch, setBranch] = useState(user.branchId || '');
    const [branches, setBranches] = useState([]);
    const [chart, setChart] = useState('stock');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [attempt, setAttempt] = useState(0);
    const reduce = useReducedMotion();
    const gradient = useId().replaceAll(':', '');
    useEffect(() => {
        const controller = new AbortController();
        backend('/branches', { signal: controller.signal }).then(result => setBranches(result.branches)).catch(err => { if (err.name !== 'AbortError') setError(err.message); });
        return () => controller.abort();
    }, [refreshKey]);
    useEffect(() => {
        const controller = new AbortController(); setLoading(true); setError('');
        backend('/dashboard?days=' + days + (branch ? '&branchId=' + encodeURIComponent(branch) : ''), { signal: controller.signal })
            .then(setData).catch(err => { if (err.name !== 'AbortError') setError(err.message); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [days, branch, refreshKey, attempt]);
    const s = data?.summary;
    const good = s ? s.positions - s.lowStock : 0;
    const health = s?.positions ? Math.round(good / s.positions * 100) : null;
    const ring = s?.positions ? [{ name: 'В норме', value: good, fill: 'var(--pd-green)' }, { name: 'Для пополнения', value: s.lowStock, fill: 'var(--pd-peach)' }] : [{ name: 'Нет данных', value: 1, fill: 'var(--ac-line)' }];
    const enter = { initial: { opacity: 0, y: reduce ? 0 : 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: reduce ? 0 : 0.45 } };
    return <div className="partner-dashboard">
        <div className="pd-heading"><div><span className="pd-eyebrow"><Activity size={14} /> ВАША СЕТЬ В ДЕТАЛЯХ</span><h2>Всё важное. На виду.</h2><p>{organization?.name} · {user.branchId ? 'Ваша точка' : 'Обзор аптек и заказов'}</p></div><span className="pd-test-label"><Sparkles size={14} /> Тестовый учёт</span></div>
        <div className="pd-filters"><label className="pd-branch"><Building2 size={17} /><span className="sr-only">Точка для аналитики</span><select aria-label="Точка для аналитики" value={branch} disabled={Boolean(user.branchId)} onChange={event => setBranch(event.target.value)}>{!user.branchId && <option value="">Вся сеть</option>}{branches.map(point => <option key={point.id} value={point.id}>{point.name}</option>)}</select></label><div className="pd-period" role="group" aria-label="Период аналитики">{[7, 30, 90].map(period => <button key={period} aria-pressed={days === period} onClick={() => setDays(period)}>{period} дней</button>)}</div><span className="pd-freshness" role="status">{loading ? 'Обновляем…' : data ? 'Обновлено ' + new Date(data.updatedAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent' }) : ''}</span></div>
        {error && <div className="access-error" role="alert">{error} <button onClick={() => setAttempt(previous => previous + 1)}>Повторить загрузку</button></div>}
        {loading && !data ? <div className="pd-loading" role="status"><Activity size={24} /><span>Собираем обзор вашей сети…</span></div> : s && <Motion.div {...enter} key={data.updatedAt} aria-busy={loading} style={{ opacity: loading ? 0.5 : 1, pointerEvents: loading ? 'none' : undefined }}>
            <div className="pd-metrics">
                {[{ label: 'Запас в аптеках', value: s.quantity, unit: 'уп.', icon: Boxes, color: 'green', detail: 'Всего на выбранных точках' }, { label: 'Пора пополнить', value: s.lowStock, unit: 'поз.', icon: CircleAlert, color: 'peach', detail: 'Товаров на точках с малым запасом' }, { label: 'Заказы за период', value: s.orders, icon: ShoppingBag, color: 'blue', detail: `${s.activeOrders} в работе за всё время` }, { label: 'Точки под контролем', value: s.branches, icon: Building2, color: 'lilac', detail: user.branchId ? 'Данные только вашей аптеки' : 'Единый обзор аптечной сети' }].map(({ label, value, unit, icon: Icon, color, detail }) => <article className={'pd-metric pd-tone-' + color} key={label}><div className="pd-metric-top"><span>{label}</span><span className="pd-metric-icon">{createElement(Icon, { size: 20, strokeWidth: 1.6 })}</span></div><div className="pd-metric-value"><Counter value={value} />{unit && <small>{unit}</small>}</div><p>{detail}</p></article>)}
            </div>
            <div className="pd-chart-grid">
                <section className="pd-card pd-main-chart" aria-label="График движения аптечных запасов"><div className="pd-card-heading"><div><span className="pd-eyebrow">ДИНАМИКА ЗА {days} ДНЕЙ</span><h3>Движение запасов</h3></div><div className="pd-chart-switch" role="group" aria-label="Вид графика"><button aria-pressed={chart === 'stock'} onClick={() => setChart('stock')}>Остаток</button><button aria-pressed={chart === 'flow'} onClick={() => setChart('flow')}>Операции</button></div></div><p className="pd-chart-caption">{chart === 'stock' ? 'Количество упаковок на конец каждого дня' : 'Приходы, продажи и списания по дням'} · время Ташкента</p>
                    <div className="pd-chart" role="img" aria-label={chart === 'stock' ? `Остаток на сегодня: ${s.quantity} упаковок` : `За период: приход ${s.receipts}, продажи ${s.sales}, списания ${s.writeoffs} упаковок`}>
                        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                            {chart === 'stock' ? <AreaChart data={data.daily} margin={{ top: 15, right: 12, left: -20, bottom: 0 }} accessibilityLayer><defs><linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--pd-green)" stopOpacity={0.26} /><stop offset="100%" stopColor="var(--pd-green)" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid stroke="var(--ac-line)" strokeDasharray="3 6" vertical={false} /><XAxis dataKey="date" tickFormatter={dayLabel} axisLine={false} tickLine={false} minTickGap={45} tick={{ fill: 'var(--ac-muted)', fontSize: 12 }} dy={9} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--ac-muted)', fontSize: 12 }} /><Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--pd-green)', strokeDasharray: '4 4' }} /><Area type="monotone" dataKey="quantity" name="Остаток" stroke="var(--pd-green)" strokeWidth={3} fill={`url(#${gradient})`} activeDot={{ r: 6, stroke: 'var(--ac-card)', strokeWidth: 3 }} isAnimationActive={!reduce} animationDuration={1100} /></AreaChart> : <BarChart data={data.daily} margin={{ top: 15, right: 12, left: -20, bottom: 0 }} accessibilityLayer><CartesianGrid stroke="var(--ac-line)" strokeDasharray="3 6" vertical={false} /><XAxis dataKey="date" tickFormatter={dayLabel} minTickGap={45} axisLine={false} tickLine={false} tick={{ fill: 'var(--ac-muted)', fontSize: 12 }} dy={9} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--ac-muted)', fontSize: 12 }} /><Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--ac-pale)' }} /><Bar dataKey="receipts" name="Приход" fill="var(--pd-green)" radius={[4, 4, 0, 0]} isAnimationActive={!reduce} /><Bar dataKey="sales" name="Продажи" fill="var(--pd-blue)" radius={[4, 4, 0, 0]} isAnimationActive={!reduce} /><Bar dataKey="writeoffs" name="Списания" fill="var(--pd-peach)" radius={[4, 4, 0, 0]} isAnimationActive={!reduce} /></BarChart>}
                        </ResponsiveContainer>
                    </div>
                    <div className="pd-flow-summary"><div><span><TrendingUp size={15} /> Приход</span><strong>{number(s.receipts)} <small>уп.</small></strong></div><div><span><TrendingDown size={15} /> Продажи</span><strong>{number(s.sales)} <small>уп.</small></strong></div><div><span><PackageCheck size={15} /> Списания</span><strong>{number(s.writeoffs)} <small>уп.</small></strong></div></div>
                    <details className="pd-chart-data"><summary>Данные графика таблицей</summary><div className="workspace-table-wrap"><table><thead><tr><th>Дата</th><th>Остаток, уп.</th><th>Приход</th><th>Продажи</th><th>Списания</th></tr></thead><tbody>{data.daily.map(day => <tr key={day.date}><td>{dayLabel(day.date)}</td><td>{day.quantity}</td><td>{day.receipts}</td><td>{day.sales}</td><td>{day.writeoffs}</td></tr>)}</tbody></table></div></details>
                </section>
                <section className="pd-card pd-health"><span className="pd-eyebrow">БАЛАНС АССОРТИМЕНТА</span><h3>Здоровье запасов</h3><div className="pd-ring"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={ring} innerRadius="76%" outerRadius="94%" dataKey="value" startAngle={90} endAngle={-270} paddingAngle={s.positions && good && s.lowStock ? 5 : 0} stroke="none" isAnimationActive={!reduce} animationDuration={1100}>{ring.map(item => <Cell key={item.name} fill={item.fill} />)}</Pie></PieChart></ResponsiveContainer><div className="pd-ring-center"><strong>{health === null ? '—' : health + '%'}</strong><span>{health === null ? 'Нет остатков' : 'позиций в норме'}</span></div></div><div className="pd-health-legend"><span><i />В норме <b>{good}</b></span><span><i />Пора пополнить <b>{s.lowStock}</b></span></div><p>Позиция — один товар на одной точке. Порог пополнения задаётся в учёте.</p><button className="pd-outline-button" onClick={onInventory}>Посмотреть остатки</button></section>
            </div>
            <div className="pd-bottom-grid"><section className="pd-card pd-attention"><div className="pd-card-heading"><div><span className="pd-eyebrow">ФОКУС НА СЕГОДНЯ</span><h3>Стоит обратить внимание</h3></div><span className="pd-count-badge">{s.lowStock}</span></div>{data.attention.length ? <div className="pd-attention-list">{data.attention.map(item => <div className="pd-attention-item" key={item.branchId + item.productId}><span className="pd-item-icon"><Boxes size={20} /></span><div><strong>{item.productName}</strong><span>{item.branchName}</span></div><span className="pd-remaining">{item.quantity} <small>уп.</small></span><button onClick={() => onProducts(item.productName)} aria-label={'Найти товар ' + item.productName}>Найти товар</button></div>)}{s.lowStock > data.attention.length && <button className="pd-outline-button" onClick={onInventory}>Все позиции для пополнения ({s.lowStock})</button>}</div> : <div className="pd-calm-empty"><Check size={26} /><strong>{s.positions ? 'Запас в порядке' : 'Начнём с учёта'}</strong><p>{s.positions ? 'Товаров с малым остатком на выбранных точках нет.' : 'Добавьте точку и первый тестовый приход — здесь появятся подсказки.'}</p><button className="pd-outline-button" onClick={onInventory}>Открыть остатки</button></div>}</section>
                <section className="pd-card pd-orders-card"><span className="pd-eyebrow">ЗАКАЗЫ ЗА {days} ДНЕЙ</span><ShoppingBag className="pd-orders-art" size={78} strokeWidth={0.8} /><h3>Всё о поставках</h3><div className="pd-order-total">{money(s.orderTotalMinor)} <small>сум</small></div><p>Сумма заказов без отменённых. Это не оплаченная выручка.</p><div className="pd-order-facts"><span>Создано заказов <b>{s.orders}</b></span><span>Сейчас в работе <b>{s.activeOrders}</b></span></div><button className="pd-outline-button" onClick={onOrders}>История заказов</button></section>
            </div>
            <div className="pd-footnote"><span><Activity size={14} /> Данные вашей организации · {data.timezone}</span><span>Аптечные остатки рассчитаны по тестовым операциям</span></div>
        </Motion.div>}
    </div>;
}
