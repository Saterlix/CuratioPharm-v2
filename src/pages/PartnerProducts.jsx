import { createElement, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion, useReducedMotion } from 'motion/react';
import { Boxes, Check, ChevronDown, FlaskConical, Grid2X2, Info, List, Package, Pill, Search, SlidersHorizontal, Sparkles, Stethoscope, X } from 'lucide-react';

const categories = { other: { label: 'Прочее', Icon: Package, tone: 'lilac' }, med: { label: 'Лекарства', Icon: Pill, tone: 'green' }, device: { label: 'Медизделия', Icon: Stethoscope, tone: 'blue' }, vit: { label: 'Витамины', Icon: Sparkles, tone: 'peach' }, care: { label: 'Уход', Icon: FlaskConical, tone: 'lilac' } };
const price = value => (Number(value) / 100).toLocaleString('ru-RU', { maximumFractionDigits: 2 });
const availability = product => !product.stockKnown ? 'unknown' : product.stock > 0 ? 'available' : 'unavailable';

function ProductArt({ product }) {
    const { Icon, tone } = categories[product.categoryId] || categories.other;
    return <div className={'pp-art pd-tone-' + tone} aria-hidden="true"><div className="pp-art-orbit" /><div className="pp-package"><div className="pp-package-face"><span>Curatio<span>Pharm</span></span><Icon size={31} strokeWidth={1.2} /><i /><i /><small>{(categories[product.categoryId] || categories.other).label}</small></div></div><span className="pp-art-caption">CURATIOPHARM · АССОРТИМЕНТ</span></div>;
}

function ProductDetail({ product, onClose, demoCommerce, onAdd, canOrder }) {
    const ref = useRef(null);
    const id = useId();
    const cat = categories[product.categoryId] || categories.other;
    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { dialog.close(); document.body.style.overflow = previous; };
    }, []);
    return <dialog ref={ref} className="pp-dialog" aria-labelledby={id} onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}><div className="pp-dialog-inner"><button className="pp-close" aria-label="Закрыть карточку товара" onClick={onClose}><X size={20} /></button><ProductArt product={product} /><div className="pp-detail-body"><span className="pd-eyebrow">{cat.label}</span><h2 id={id}>{product.name}</h2><span className={'pp-stock pp-stock--' + availability(product)}>{product.stockKnown ? product.stock > 0 ? `На складе: ${product.stock} уп.` : 'Нет в наличии' : 'Наличие уточняется'}</span><dl><div><dt>Форма</dt><dd>{product.form || 'Не указана'}</dd></div><div><dt>Упаковка</dt><dd>{product.pack || 'Не указана'}</dd></div><div><dt>Производитель</dt><dd>{product.manufacturer || 'Не указан'}</dd></div><div><dt>Цена за упаковку</dt><dd>{price(product.priceMinor)} сум</dd></div></dl><p><Info size={16} />{demoCommerce ? "Демонстрационный товар. Добавьте в корзину: сервер проверит цену и наличие при оформлении." : product.stockKnown && product.stock > 0 ? 'Наличие и цена отображаются по последним данным учёта. Онлайн-оформление станет доступно после подключения заказов.' : 'Оформление недоступно, пока наличие не подтверждено. Условия поставки можно уточнить у компании.'}</p>{demoCommerce && canOrder ? <button className="pd-primary-button" disabled={!product.stockKnown || product.stock < 1} onClick={() => { onAdd(product); onClose(); }}>В корзину</button> : <a className="pd-primary-button" href="/contacts">Связаться с CuratioPharm</a>}<small className="pp-art-disclaimer">Иллюстрация обозначает категорию товара и не является изображением его упаковки.</small></div></div></dialog>;
}

export default function PartnerProducts({ products, initialQuery = '', onAdd, demoCommerce = false, canOrder = true }) {
    const [query, setQuery] = useState(initialQuery);
    const [category, setCategory] = useState('all');
    const [stock, setStock] = useState('all');
    const [sort, setSort] = useState('name');
    const [view, setView] = useState('grid');
    const [selected, setSelected] = useState(null);
    const reduce = useReducedMotion();
    const filtered = useMemo(() => products.filter(product => {
        const text = [product.name, product.manufacturer, product.form, product.pack].join(' ').toLocaleLowerCase('ru');
        return text.includes(query.trim().toLocaleLowerCase('ru')) && (category === 'all' || category === product.categoryId) && (stock === 'all' || availability(product) === stock);
    }).sort((a, b) => sort === 'priceAsc' ? a.priceMinor - b.priceMinor || a.name.localeCompare(b.name, 'ru') : sort === 'priceDesc' ? b.priceMinor - a.priceMinor || a.name.localeCompare(b.name, 'ru') : a.name.localeCompare(b.name, 'ru')), [products, query, category, stock, sort]);
    const reset = () => { setQuery(''); setCategory('all'); setStock('all'); setSort('name'); };
    return <div className="partner-products">
        <div className="pd-heading"><div><span className="pd-eyebrow"><Boxes size={14} /> АССОРТИМЕНТ CURATIOPHARM</span><h2>Товары для вашей работы.</h2><p>Цены, наличие и детали — в одном месте.</p></div><div className="pp-product-count"><strong>{products.length}</strong><span>товаров в ассортименте</span></div></div>
        <div className="pp-toolbar"><label className="pp-search"><Search size={19} /><span className="sr-only">Поиск товаров</span><input aria-label="Поиск товаров" type="search" placeholder="Название, форма или производитель" value={query} onChange={event => setQuery(event.target.value)} />{query && <button aria-label="Очистить поиск" onClick={() => setQuery('')}><X size={16} /></button>}</label><label className="pp-sort"><span className="sr-only">Сортировка товаров</span><select aria-label="Сортировка товаров" value={sort} onChange={event => setSort(event.target.value)}><option value="name">По названию</option><option value="priceAsc">Сначала дешевле</option><option value="priceDesc">Сначала дороже</option></select><ChevronDown size={15} /></label><div className="pp-view" role="group" aria-label="Вид товаров"><button aria-label="Карточки" aria-pressed={view === 'grid'} onClick={() => setView('grid')}><Grid2X2 size={18} /></button><button aria-label="Список" aria-pressed={view === 'list'} onClick={() => setView('list')}><List size={19} /></button></div></div>
        <div className="pp-filter-row"><div className="pp-categories" role="group" aria-label="Категория товаров"><button aria-pressed={category === 'all'} onClick={() => setCategory('all')}>Все товары <span>{products.length}</span></button>{Object.entries(categories).filter(([key]) => products.some(product => product.categoryId === key)).map(([key, { label, Icon }]) => <button key={key} aria-pressed={category === key} onClick={() => setCategory(key)}>{createElement(Icon, { size: 15 })}{label}<span>{products.filter(p => p.categoryId === key).length}</span></button>)}</div><label className="pp-availability"><SlidersHorizontal size={15} /><select aria-label="Наличие товара" value={stock} onChange={event => setStock(event.target.value)}><option value="all">Любое наличие</option><option value="available">В наличии</option><option value="unknown">Наличие уточняется</option><option value="unavailable">Нет в наличии</option></select><ChevronDown size={14} /></label></div>
        <div className="pp-result-line" role="status"><span>Найдено товаров: <b>{filtered.length}</b></span><span><Check size={14} /> {demoCommerce ? "Тестовый ассортимент" : "Ассортимент из учётной системы"}</span></div>
        {filtered.length ? <div className={'pp-grid pp-grid--' + view}>{filtered.map((product, index) => <Motion.article key={product.id} initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.35, delay: reduce ? 0 : Math.min(index * 0.035, 0.2) }} className="pp-card"><ProductArt product={product} /><div className="pp-card-body"><div className="pp-card-category">{(categories[product.categoryId] || categories.other).label}<span className={'pp-stock pp-stock--' + availability(product)}>{!product.stockKnown ? 'Уточняется' : product.stock > 0 ? product.stock + ' уп.' : 'Нет в наличии'}</span></div><h3>{product.name}</h3><p>{[product.form, product.pack].filter(Boolean).join(' · ') || 'Подробности в карточке товара'}</p>{product.manufacturer && <span className="pp-manufacturer">{product.manufacturer}</span>}{demoCommerce && product.promoQuantity > 0 && <p className="pc-promo">От {product.promoQuantity} уп. — {price(product.promoPriceMinor)} сум / уп.</p>}<div className="pp-card-bottom"><div><small>Цена за упаковку</small><strong>{price(product.priceMinor)} <span>сум</span></strong></div><button onClick={() => setSelected(product)} aria-label={'Подробнее: ' + product.name}>Подробнее</button></div>{demoCommerce && canOrder && <button className="pd-primary-button pc-add" disabled={!product.stockKnown || product.stock < 1} onClick={() => onAdd(product)}>{product.stock > 0 ? "В корзину" : "Нет в наличии"}</button>}</div></Motion.article>)}</div> : <div className="pp-empty"><Package size={36} strokeWidth={1.2} /><h3>{products.length ? 'Ничего не нашлось' : 'Ассортимент скоро появится'}</h3><p>{products.length ? 'Попробуйте другое название или измените фильтры.' : 'Товары появятся после синхронизации учётной системы.'}</p>{products.length > 0 && <button className="pd-outline-button" onClick={reset}>Показать все товары</button>}</div>}
        <div className="pp-info"><Info size={17} /><p>Наличие на складе CuratioPharm отличается от остатков вашей аптеки. Иллюстрации обозначают категории, а не реальные упаковки. {demoCommerce ? "Демонстрационный склад. Заказы тестовые, оплаты и реальной отгрузки нет." : "Оформление заказов подключается отдельно."}</p></div>
        <AnimatePresence>{selected && <ProductDetail key={selected.id} product={selected} demoCommerce={demoCommerce} canOrder={canOrder} onAdd={onAdd} onClose={() => setSelected(null)} />}</AnimatePresence>
    </div>;
}
