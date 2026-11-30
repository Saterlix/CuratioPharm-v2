import { publicAsset } from '../utils/publicAsset.js';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import { Snowflake, ShieldCheck, PackageCheck, Building2, HeartHandshake, FileCheck2, Thermometer, Truck, ChevronLeft, ChevronRight } from 'lucide-react';
import Navbar from './Navbar';
import Hero from './Hero';
import ParcelTransit from '../components/ParcelTransit';
import { usePageStyle } from '../context/PageStyleContext';
import './HomePage.css';

const ease = [.22, 1, .36, 1];
function Reveal({ children, className = '' }) {
    const reduced = useReducedMotion();
    return <motion.div className={className} initial={reduced ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .12 }} transition={{ duration: .75, ease }}>{children}</motion.div>;
}
function Metric({ value, label }) {
    const ref = useRef(null);
    const seen = useInView(ref, { once: true, amount: .5 });
    const reduced = useReducedMotion();
    const [display, setDisplay] = useState(value);
    useEffect(() => {
        if (!seen || reduced) return;
        const control = animate(0, value, { duration: 1.6, ease, onUpdate: n => setDisplay(Math.round(n)) });
        return () => control.stop();
    }, [seen, reduced, value]);
    return <div ref={ref} className="lp-metric"><strong aria-label={`${value}+`}><span aria-hidden="true">{new Intl.NumberFormat('ru-RU').format(display)}<sup>+</sup></span></strong><span>{label}</span></div>;
}
const capabilities = [
    { Icon: Snowflake, title: 'Холодовая цепь', note: '+2…+8°C', text: 'Бережно сохраняем свойства термолабильной продукции на пути к вам.' },
    { Icon: ShieldCheck, title: 'Внимание к качеству', note: 'Стандарт GDP', text: 'Проверяем происхождение продукции и сопроводительные документы.' },
    { Icon: PackageCheck, title: 'Продуманная логистика', note: 'От склада до клиента', text: 'Согласуем маршрут, условия перевозки и дату получения заранее.' },
];
function HeroBenefits() {
    const strip = useRef(null), drag = useRef(null), suppressContext = useRef(0);
    const reduced = useReducedMotion();
    const scroll = direction => strip.current?.scrollBy({ left: strip.current.clientWidth * direction * .85, behavior: reduced ? 'instant' : 'smooth' });
    const stop = event => { drag.current = null; if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); event.currentTarget.classList.remove('dragging'); };
    return <div className="lp-benefits-wrap"><div className="lp-benefits" ref={strip} tabIndex={0} role="region" aria-label="Наш подход к поставкам. Листайте пальцем, мышью или стрелками клавиатуры."
        onPointerDown={event => { if (event.pointerType !== 'mouse' || ![0, 2].includes(event.button) || strip.current.scrollWidth <= strip.current.clientWidth + 1) return; event.preventDefault(); drag.current = { x: event.clientX, left: strip.current.scrollLeft }; suppressContext.current = Date.now() + 900; event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.classList.add('dragging'); }}
        onPointerMove={event => { if (drag.current) { strip.current.scrollLeft = drag.current.left + drag.current.x - event.clientX; suppressContext.current = Date.now() + 900; } }}
        onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={() => { drag.current = null; strip.current?.classList.remove('dragging'); }}
        onContextMenu={event => { if (Date.now() < suppressContext.current) event.preventDefault(); }}
        onKeyDown={event => { if (['ArrowLeft', 'ArrowRight'].includes(event.key)) { event.preventDefault(); scroll(event.key === 'ArrowRight' ? 1 : -1); } }}>
        {capabilities.map(({ Icon, title, note, text }) => <article key={title}><span className="lp-benefit-icon"><Icon size={25} strokeWidth={1.4} /></span><div><small>{note}</small><h2>{title}</h2><p>{text}</p></div></article>)}
    </div><div className="lp-benefit-controls"><span>Качество в каждой детали</span><div><button aria-label="Предыдущее преимущество" onClick={() => scroll(-1)}><ChevronLeft size={18} /></button><button aria-label="Следующее преимущество" onClick={() => scroll(1)}><ChevronRight size={18} /></button></div></div></div>;
}
const focusItems = [
    { title: 'Продукция для вашей работы', text: 'Лекарственные средства, медицинские изделия и аптечный ассортимент. Поможем подобрать подходящее направление.', link: '/products', cta: 'Изучить направления', image: publicAsset('/images/products/hero.jpg'), Icon: PackageCheck, label: 'Ассортимент' },
    { title: 'Партнёрство с перспективой', text: 'Соединяем производителей с аптеками и клиниками. Строим отношения на понятных условиях и внимании к деталям.', link: '/cooperation', cta: 'Начать сотрудничество', image: publicAsset('/images/cooperation/team.jpg'), Icon: HeartHandshake, label: 'Сотрудничество' },
];
const quality = [
    { Icon: Thermometer, title: 'Температурный контроль', text: 'Соблюдаем условия хранения с учётом требований к продукции.' },
    { Icon: FileCheck2, title: 'Сопроводительные документы', text: 'Проверяем документы для прозрачной и понятной поставки.' },
    { Icon: Building2, title: 'Продуманная инфраструктура', text: 'Склад, подготовка заказа и логистика работают как единая система.' },
];
export default function HomePage() {
    const { isNatureStyle } = usePageStyle();
    return <><Navbar /><main id="main-content" className={`landing${isNatureStyle ? ' landing--dark' : ''}`}>
        <Hero />
        <div className="lp-wrap"><HeroBenefits /></div>
        <section className="lp-section lp-intro" id="approach"><div className="lp-wrap">
            <Reveal className="lp-section-head"><div><span className="lp-eyebrow">Ближе к тому, что важно</span><h2>За каждой поставкой —<br /><em>забота о человеке.</em></h2></div><p>Мы помогаем качественной фармацевтической продукции быть там, где она нужна. Вовремя, с вниманием к условиям и ответственностью за результат.</p></Reveal>
            <Reveal className="lp-metrics"><Metric value={15} label="лет опыта в отрасли" /><Metric value={1200} label="аптек и медицинских организаций" /><Metric value={5000} label="наименований продукции" /><div className="lp-metric"><strong>GDP</strong><span>надлежащая дистрибьюторская практика</span></div></Reveal>
            <div className="lp-focus-grid">{focusItems.map(({ title, text, link, cta, image, Icon, label }) => <Reveal className="lp-focus-card" key={title}><div className="lp-focus-photo"><img src={image} alt={`Тестовая фотография: ${label.toLowerCase()}`} loading="lazy" decoding="async" width="900" height="600" /><span>Тестовая фотография</span></div><div className="lp-focus-copy"><div className="lp-focus-label"><Icon size={20} strokeWidth={1.5} />{label}</div><h3>{title}</h3><p>{text}</p><Link className="lp-text-link" to={link}>{cta}</Link></div></Reveal>)}</div>
        </div></section>
        <section className="lp-section lp-storage"><div className="lp-wrap lp-storage-grid"><Reveal className="lp-storage-photo"><img src={publicAsset('/images/about/warehouse.jpg')} alt="Складской комплекс — тестовая фотография" loading="lazy" decoding="async" width="1200" height="900" /><span className="lp-photo-label">Тестовая фотография</span><div className="lp-temperature"><Snowflake size={26} strokeWidth={1.4} /><div><small>Холодовая цепь</small><strong>+2…+8°C</strong></div></div></Reveal><Reveal className="lp-storage-copy"><span className="lp-eyebrow">Система заботы о качестве</span><h2>Условия важны.<br /><em>Каждая деталь — тоже.</em></h2><p>Фармацевтическая продукция требует особого внимания. От приёмки на склад до передачи клиенту.</p><div className="lp-quality-list">{quality.map(({ Icon, title, text }) => <div key={title}><Icon size={23} strokeWidth={1.4} /><div><h3>{title}</h3><p>{text}</p></div></div>)}</div><Link className="lp-text-link" to="/about">Больше о нашей работе</Link></Reveal></div></section>
        <section className="lp-section lp-dispatch"><div className="lp-wrap lp-dispatch-grid"><Reveal><span className="lp-eyebrow">Логистика без неопределённости</span><h2>До 12:00 — заказ.<br /><em>Сегодня — отправка.</em></h2><p>Заказы, оформленные до 12:00, отправляем в тот же день. Дату получения согласуем с учётом вашего региона и маршрута.</p><Link to="/delivery" className="lp-button">Как устроена доставка</Link></Reveal><Reveal className="lp-dispatch-panel"><div className="lp-dispatch-head"><span>Ваш заказ</span><Truck size={21} strokeWidth={1.5} /></div><strong className="lp-dispatch-time">12:00</strong><span className="lp-dispatch-time-caption">Время имеет значение</span><ParcelTransit variant="dispatch" /><div className="lp-dispatch-steps"><div><strong>Оформите до 12:00</strong><span>Передайте заявку менеджеру</span></div><div><strong>Отправим сегодня</strong><span>Получение — по согласованному маршруту</span></div></div></Reveal></div></section>
        <section className="lp-section lp-partner"><div className="lp-wrap"><Reveal className="lp-partner-inner"><div><span className="lp-eyebrow">Начнём с разговора</span><h2>Хорошие отношения.<br /><em>Большие возможности.</em></h2><p>Обсудим ассортимент, поставки и ваш формат сотрудничества.</p></div><div className="lp-partner-actions"><Link className="lp-button" to="/contacts">Связаться с нами</Link><a href="tel:+998712070152">+998 (71) 207-01-52</a></div></Reveal></div></section>
    </main></>;
}
