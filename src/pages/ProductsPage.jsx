import { publicAsset } from '../utils/publicAsset.js';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pill, Stethoscope, FlaskConical, Leaf, Package, Search, LockKeyhole } from 'lucide-react';
import Navbar from './Navbar';
import ProductImage from '../components/ProductImage';
import { usePageStyle } from '../context/PageStyleContext';
import { publicProductCategories } from '../data/demoPublicProducts';
import { publicProductsSource } from '../services/publicProducts';
import './ProductsPage.css';

const categoryIcons = { med: Pill, device: Stethoscope, vit: FlaskConical, care: Leaf };

export default function ProductsPage() {
    const { isNatureStyle } = usePageStyle();
    const [catalog, setCatalog] = useState({ products: [], isDemo: publicProductsSource.isDemo });
    const [status, setStatus] = useState('loading');
    const [retry, setRetry] = useState(0);
    const [query, setQuery] = useState('');
    const [categoryId, setCategoryId] = useState('all');
    const [sortAscending, setSortAscending] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const pageRef = useRef(null);
    const catalogRef = useRef(null);
    const searchRef = useRef(null);
    const dialogRef = useRef(null);
    const { products, isDemo } = catalog;

    useEffect(() => {
        const controller = new AbortController();
        let active = true;
        setStatus('loading');
        publicProductsSource.load({ signal: controller.signal }).then(result => {
            if (!active) return;
            setCatalog(result);
            setStatus('ready');
        }).catch(error => {
            if (active && error.name !== 'AbortError') setStatus('error');
        });
        return () => { active = false; controller.abort(); };
    }, [retry]);

    useEffect(() => {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.06 });
        pageRef.current.querySelectorAll('.reveal').forEach(element => observer.observe(element));
        return () => observer.disconnect();
    }, [products]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!selectedProduct) return;
        dialog.showModal();
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            dialog.close();
            document.body.style.overflow = previousOverflow;
        };
    }, [selectedProduct]);

    const categories = [...publicProductCategories];
    products.forEach(product => {
        if (!categories.some(category => category.id === product.categoryId)) {
            categories.push({ id: product.categoryId, name: product.category, description: 'Продукция этого направления' });
        }
    });
    const term = query.trim().toLocaleLowerCase('ru');
    const visibleProducts = products.filter(product =>
        (categoryId === 'all' || product.categoryId === categoryId) &&
        [product.name, product.dose, product.category, product.form, product.manufacturer].join(' ').toLocaleLowerCase('ru').includes(term)
    );
    if (sortAscending) visibleProducts.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    const hasFilters = categoryId !== 'all' || Boolean(term);
    const resetFilters = () => { setQuery(''); setCategoryId('all'); };
    const chooseCategory = id => {
        setCategoryId(id);
        setQuery('');
        catalogRef.current.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    const closeDialog = () => setSelectedProduct(null);

    return (
        <>
            <Navbar />
            <main id="top" ref={pageRef} className={`products-page js${isNatureStyle ? ' products-page--dark' : ''}`}>
<section className="hero"><div className="wrap hero-grid"><div><div className="eyebrow">CuratioPharm / Продукция</div><h1>Ассортимент<br />для вашей<br /><em>работы.</em></h1><p className="lead">Лекарственные средства, медицинские изделия и аптечный ассортимент для профессионалов здравоохранения.</p><div className="hero-actions"><a className="button" href="#catalog">Посмотреть продукцию <span className="arrow">↓</span></a><a className="login-link" href="#access">Получить доступ ↗</a></div></div><div className="product-hero-photo"><img src={publicAsset('/images/products/hero.jpg')} width="1400" height="1000" alt="Тестовая фотография лекарственных препаратов" fetchPriority="high" decoding="async" /><span className="photo-marker">Тестовая фотография</span><div className="product-photo-tag"><div><small>ФАРМАЦЕВТИЧЕСКАЯ ДИСТРИБУЦИЯ</small><strong>Для аптек.<br />Для клиник. Для людей.</strong></div><span className="round-icon">↗</span></div></div></div></section>
                <section className="assortment" id="directions">
                    <div className="wrap">
                        <div className="section-head reveal">
                            <div><div className="eyebrow">Направления ассортимента</div><h2>Всё необходимое.<br />В одном партнёрстве.</h2></div>
                            <p>Ключевые направления для аптечных и медицинских организаций.</p>
                        </div>
                        <div className="category-grid">
                            {categories.map((category, index) => {
                                const Icon = categoryIcons[category.id] || Package;
                                return (
                                    <button key={category.id} className="category-tile reveal" onClick={() => chooseCategory(category.id)} aria-label={`Показать: ${category.name}`}>
                                        <div className="tile-top"><Icon aria-hidden="true" strokeWidth={1.3} /><span>{String(index + 1).padStart(2, '0')}</span></div>
                                        <h3>{category.name}</h3><p>{category.description}</p><span className="tile-arrow">↗</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>
                <section className="catalog-section" id="catalog" ref={catalogRef} aria-busy={status === 'loading'}>
                    <div className="wrap">
                        <div className="section-head reveal">
                            <div><div className="eyebrow">Витрина продукции</div><h2>Найдите нужное<br />направление</h2></div>
                            <div className="catalog-note">
                                {isDemo ? <>Демонстрационные карточки.<br /></> : <>Продукция из актуального каталога.<br /></>}
                                Актуальные цены и наличие — в личном кабинете.
                            </div>
                        </div>
                        <div className="catalog-toolbar">
                            <div className="search-wrap">
                                <Search aria-hidden="true" />
                                <input ref={searchRef} type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label="Поиск продукции" placeholder="Название, категория или форма выпуска" />
                                {query && <button className="clear-search" aria-label="Очистить поиск" onClick={() => { setQuery(''); searchRef.current.focus(); }}>×</button>}
                            </div>
                            <button className="sort" aria-label="Сортировать по названию" aria-pressed={sortAscending} onClick={() => setSortAscending(value => !value)}>По названию <span>↕</span></button>
                        </div>
                        <div className="filters" role="group" aria-label="Категории продукции">
                            <button className="filter" aria-pressed={categoryId === 'all'} onClick={() => setCategoryId('all')}>Все направления</button>
                            {categories.map(category => <button key={category.id} className="filter" aria-pressed={categoryId === category.id} onClick={() => setCategoryId(category.id)}>{category.name}</button>)}
                        </div>
                        {status === 'loading' && <div className="catalog-status" role="status">Загружаем продукцию…</div>}
                        {status === 'error' && <div className="empty" role="alert"><h3>Не удалось загрузить продукцию</h3><p>Попробуйте ещё раз немного позже.</p><button onClick={() => setRetry(value => value + 1)}>Повторить загрузку</button></div>}
                        {status === 'ready' && (
                            <>
                                <div className="results-row"><span aria-live="polite">Показано: {visibleProducts.length} из {products.length}</span>{hasFilters && <button className="reset" onClick={resetFilters}>Сбросить фильтры</button>}</div>
                                {visibleProducts.length ? (
                                    <div className="catalog-grid">
                                        {visibleProducts.map((product, index) => (
                                            <article key={product.id} className="catalog-card">
                                                <div className="product-art">{isDemo && <span className="example-label">Тестовый пример</span>}<ProductImage product={product} /><span className="card-number">{String(index + 1).padStart(2, '0')}</span></div>
                                                <div className="product-info">
                                                    <span className="product-category">{product.category}</span><h3>{product.name}</h3><span className="dose">{product.dose}</span>
                                                    <div className="card-bottom"><span>{product.form}</span><button className="detail" aria-label={`Подробнее: ${product.name}`} onClick={() => setSelectedProduct(product)}>↗</button></div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="empty">
                                        <h3>{products.length ? 'Ничего не найдено' : 'Каталог пока пуст'}</h3>
                                        <p>{products.length ? 'Попробуйте другое название или выберите все направления.' : 'Продукция появится здесь после обновления ассортимента.'}</p>
                                        {hasFilters && <button onClick={resetFilters}>Сбросить поиск</button>}
                                    </div>
                                )}
                            </>
                        )}
                        <div className="catalog-bottom"><LockKeyhole aria-hidden="true" /><span>{isDemo ? 'Реальный ассортимент и работа с заказами доступны зарегистрированным партнёрам.' : 'Цены, остатки и работа с заказами доступны зарегистрированным партнёрам.'}</span></div>
                    </div>
                </section>
<section className="assurance"><div className="wrap assurance-grid"><div className="reveal"><div className="eyebrow">Качество в деталях</div><h2>Важно не только что.<br />Важно — как.</h2><p>Проверяем происхождение продукции, уделяем внимание документам и соблюдению условий хранения. Сопровождаем заказ до передачи клиенту.</p><Link className="text-link" to="/about">Подробнее о компании <span>↗</span></Link></div><div className="quality-list"><div className="quality-row reveal"><span>01 /</span><div><h3>Документы на продукцию</h3><p>Информация о происхождении и сопровождающие документы для партнёров.</p></div></div><div className="quality-row reveal"><span>02 /</span><div><h3>Бережное хранение</h3><p>Условия хранения с учётом требований к каждой категории продукции.</p></div></div><div className="quality-row reveal"><span>03 /</span><div><h3>Понятное сотрудничество</h3><p>Согласование ассортимента, условий поставки и дальнейшее сопровождение.</p></div></div></div></div></section>
<section className="access" id="access"><div className="wrap"><div className="access-box reveal"><div><div className="eyebrow">Для профессионалов</div><h2>Полный каталог —<br />в вашем кабинете</h2><p>Запросите регистрацию компании, чтобы работать с актуальным ассортиментом и оформлять заказы.</p><div className="access-steps"><span><b>01</b> Заявка</span><span><b>02</b> Подтверждение</span><span><b>03</b> Доступ к каталогу</span></div></div><div className="access-actions"><Link className="button" to="/register">Запросить регистрацию <span className="arrow">↗</span></Link><Link className="access-login" to="/login">Уже есть доступ? Войти в кабинет →</Link></div></div></div></section>
<div className="photo-credits">Тестовая фотография: <a href="https://unsplash.com/photos/-eFPTYvfMxY" target="_blank" rel="noopener">Brett Jordan / Unsplash</a>. Упаковки в витрине — условные иллюстрации.</div>
                <dialog ref={dialogRef} aria-labelledby="product-modal-title" onClose={closeDialog} onClick={event => {
                    if (event.target !== event.currentTarget) return;
                    const rect = event.currentTarget.getBoundingClientRect();
                    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog();
                }}>
                    {selectedProduct && <>
                        <button className="close-modal" aria-label="Закрыть карточку" onClick={closeDialog}>×</button>
                        <div className="modal-layout">
                            <div className="modal-art"><ProductImage product={selectedProduct} /></div>
                            <div className="modal-copy">
                                <span className="modal-note">{isDemo ? 'Демонстрационная карточка' : selectedProduct.category}</span>
                                <h2 id="product-modal-title">{selectedProduct.name}</h2><span className="modal-dose">{selectedProduct.dose}</span>
                                <dl className="specs">
                                    <div><dt>Категория</dt><dd>{selectedProduct.category}</dd></div>
                                    <div><dt>Форма</dt><dd>{selectedProduct.form || 'Не указана'}</dd></div>
                                    <div><dt>Упаковка</dt><dd>{selectedProduct.pack || 'Не указана'}</dd></div>
                                    <div><dt>Производитель</dt><dd>{selectedProduct.manufacturer || 'Указывается в каталоге'}</dd></div>
                                </dl>
                                <p className="modal-notice">{isDemo ? 'Пример оформления карточки. Характеристики условные, цена и наличие не указаны.' : 'Цены, наличие и оформление заказа доступны в личном кабинете.'}</p>
                                <Link className="button" to="/register">Получить доступ к каталогу <span>↗</span></Link>
                            </div>
                        </div>
                    </>}
                </dialog>
            </main>
        </>
    );
}
