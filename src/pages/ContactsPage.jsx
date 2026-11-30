import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Clock3, Copy, Mail, MapPin, Navigation, Phone, X, Building2, PackageCheck, Handshake, MessageSquare } from 'lucide-react';
import Navbar from './Navbar';
import { usePageStyle } from '../context/PageStyleContext';
import './ContactsPage.css';

const address = 'Республика Узбекистан, г. Ташкент, Юнус-абадский район, ул. Карим Зарипова, дом 3';
const googleMapSrc = 'https://maps.google.com/maps?q=OOO%20%22CURATIO%20PHARM%22,%20Ташкент&hl=ru&z=17&output=embed';
const googleMapLink = 'https://maps.app.goo.gl/Ag7zAbE6xLXeDWXcA';
const topics = [
    { id: 'order', title: 'Заказ и поставка', detail: 'Ассортимент, условия, доставка', email: 'info@cpharm.uz', icon: PackageCheck },
    { id: 'partner', title: 'Сотрудничество', detail: 'Предложения производителей и поставщиков', email: 'partners@cpharm.uz', icon: Handshake },
    { id: 'question', title: 'Другой вопрос', detail: 'Поможем найти нужное направление', email: 'info@cpharm.uz', icon: MessageSquare }
];
const initialForm = { name: '', company: '', email: '', phone: '', message: '' };

export default function ContactsPage() {
    const { isNatureStyle } = usePageStyle();
    const [topicId, setTopicId] = useState('order');
    const [form, setForm] = useState(initialForm);
    const [draft, setDraft] = useState(null);
    const [copyMessage, setCopyMessage] = useState('');
    const [addressCopied, setAddressCopied] = useState(false);
    const [error, setError] = useState('');
    const pageRef = useRef(null);
    const dialogRef = useRef(null);
    const topic = topics.find(item => item.id === topicId);

    useEffect(() => {
        if (!('IntersectionObserver' in window)) return;
        const observer = new IntersectionObserver(entries => entries.forEach(entry => {
            if (entry.isIntersecting) { entry.target.classList.add('ct-seen'); observer.unobserve(entry.target); }
        }), { threshold: .08 });
        pageRef.current.querySelectorAll('.ct-reveal').forEach(element => observer.observe(element));
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!draft) return;
        const dialog = dialogRef.current;
        const overflow = document.body.style.overflow;
        dialog.showModal();
        document.body.style.overflow = 'hidden';
        return () => { dialog.close(); document.body.style.overflow = overflow; };
    }, [draft]);

    const updateField = event => { const { name, value } = event.target; setForm(previous => ({ ...previous, [name]: value })); setError(''); };
    const prepareMessage = event => {
        event.preventDefault();
        if (['name', 'email', 'message'].some(key => !form[key].trim())) { setError('Укажите ваше имя, email и текст сообщения.'); return; }
        const text = ['Обращение в CuratioPharm', 'Тема: ' + topic.title, '', 'Имя: ' + form.name.trim(), ...(form.company.trim() ? ['Компания: ' + form.company.trim()] : []), 'Email: ' + form.email.trim(), ...(form.phone.trim() ? ['Телефон: ' + form.phone.trim()] : []), '', form.message.trim()].join('\n');
        setCopyMessage('');
        setDraft({ text, email: topic.email, subject: topic.title + ' — ' + (form.company.trim() || form.name.trim()) });
    };
    const copyAddress = async () => {
        try { await navigator.clipboard.writeText(address); setAddressCopied(true); }
        catch { setAddressCopied(false); }
    };
    const copyDraft = async () => {
        try { await navigator.clipboard.writeText(draft.text); setCopyMessage('Текст скопирован. Вставьте его в письмо.'); }
        catch { setCopyMessage('Выделите текст сообщения и скопируйте его вручную.'); }
    };

    return <><Navbar /><main id="top" ref={pageRef} className={`contacts-page${isNatureStyle ? ' contacts-page--dark' : ''}`}>
        <section className="ct-hero"><div className="ct-wrap ct-hero-grid">
            <div className="ct-hero-copy"><div className="ct-eyebrow">CuratioPharm / Контакты</div><h1>Рядом.<br /><em>На связи.</em></h1><p>Обсудим поставку, ответим на вопросы и поможем начать сотрудничество. Выберите удобный способ связаться с нами.</p><div className="ct-hero-actions"><a className="ct-button" href="tel:+998712078899"><Phone size={16} /> Позвонить нам <ArrowUpRight size={17} /></a><a className="ct-outline-button" href="#office">Как добраться <Navigation size={17} /></a></div><a href="#write" className="ct-under-link">Предпочитаете написать? <ArrowRight size={14} /></a></div>
            <div className="ct-contact-desk">
                <div className="ct-desk-top"><span>Curatio<span>Pharm</span></span><small>ТАШКЕНТ · УЗБЕКИСТАН</small></div>
                <div className="ct-desk-primary"><span>ОТДЕЛ ПРОДАЖ</span><a href="tel:+998712078899">+998 71 207 88 99<ArrowUpRight size={22} /></a><p>Ассортимент, заказы и условия поставки</p></div>
                <div className="ct-desk-row"><div><small>Офис</small><a href="tel:+998712070152">+998 71 207 01 52</a></div><Phone size={18} strokeWidth={1.2} /></div>
                <div className="ct-desk-row"><div><small>Общие вопросы</small><a href="mailto:info@cpharm.uz">info@cpharm.uz</a></div><Mail size={19} strokeWidth={1.2} /></div>
                <div className="ct-desk-hours"><Clock3 size={17} strokeWidth={1.4} /><div><strong>Пн–Пт · 09:00 — 18:00</strong><span>По времени Ташкента · Сб–Вс — выходные</span></div></div>
            </div>
        </div><div className="ct-wrap"><div className="ct-hero-strip"><div><MapPin size={19} strokeWidth={1.3} /><span>Ташкент, Юнус-абадский район</span></div><div><Building2 size={19} strokeWidth={1.3} /><span>Для аптек, клиник и производителей</span></div><div><MessageSquare size={19} strokeWidth={1.3} /><span>Обсудим ваш вопрос в рабочее время</span></div></div></div></section>

        <section className="ct-section ct-write" id="write"><div className="ct-wrap ct-write-grid">
            <div className="ct-write-copy ct-reveal"><div className="ct-eyebrow">Начнём с вашего вопроса</div><h2>Напишите.<br />Разберёмся вместе.</h2><p>Выберите тему, чтобы письмо сразу попало по нужному адресу.</p>
                <div className="ct-topic-list" role="group" aria-label="Тема обращения">{topics.map(item => {
                    const Icon = item.icon;
                    return <button type="button" key={item.id} aria-pressed={topicId === item.id} onClick={() => setTopicId(item.id)} className="ct-topic"><Icon size={22} strokeWidth={1.3} /><span><strong>{item.title}</strong><small>{item.detail}</small></span>{topicId === item.id ? <Check size={17} /> : <ArrowRight size={17} />}</button>;
                })}</div>
                <div className="ct-topic-destination"><span>Ваше письмо</span><ArrowRight size={13} /><a href={`mailto:${topic.email}`}>{topic.email}</a></div>
                <div className="ct-existing-partner">Уже работаете с CuratioPharm?<br /><Link to="/login">Перейти в личный кабинет <ArrowUpRight size={13} /></Link></div>
            </div>
            <form className="ct-form" onSubmit={prepareMessage}>
                <div className="ct-form-head"><span>{topic.title}</span><small>* Обязательные поля</small></div>
                <div className="ct-form-row"><div className="ct-field"><label htmlFor="ct-name">Ваше имя *</label><input id="ct-name" name="name" autoComplete="name" value={form.name} onChange={updateField} maxLength="100" required placeholder="Как к вам обращаться" /></div><div className="ct-field"><label htmlFor="ct-company">Организация</label><input id="ct-company" name="company" autoComplete="organization" value={form.company} onChange={updateField} maxLength="160" placeholder="Название компании" /></div></div>
                <div className="ct-field"><label htmlFor="ct-email">Email для ответа *</label><input id="ct-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={updateField} maxLength="160" placeholder="name@company.uz" /></div>
                <div className="ct-field"><label htmlFor="ct-phone">Телефон</label><input id="ct-phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={updateField} maxLength="30" placeholder="+998 __ ___ __ __" /></div>
                <div className="ct-field"><label htmlFor="ct-message">Ваш вопрос *</label><textarea id="ct-message" name="message" required rows="5" value={form.message} onChange={updateField} maxLength="1500" placeholder="Расскажите, чем мы можем помочь" /></div>
                {error && <p className="ct-form-error" role="alert">{error}</p>}
                <button className="ct-button" type="submit">Подготовить письмо <ArrowRight size={17} /></button><p className="ct-form-help">Покажем текст для проверки. Затем вы сможете открыть письмо и отправить его из своего почтового приложения.</p>
            </form>
        </div></section>

        <section className="ct-section ct-office" id="office"><div className="ct-wrap">
            <div className="ct-section-heading ct-reveal"><div><div className="ct-eyebrow">Наш офис</div><h2>Встречаемся<br /><em>в Ташкенте.</em></h2></div><p>Перед визитом свяжитесь с нами —<br />согласуем время и детали встречи.</p></div>
            <div className="ct-office-grid">
                <div className="ct-address-card ct-reveal"><span className="ct-office-kicker"><MapPin size={18} strokeWidth={1.4} /> CURATIOPHARM</span><address><strong>Ташкент</strong><span>Юнус-абадский район,<br />ул. Карим Зарипова, дом 3</span></address>
                    <button className="ct-copy-address" type="button" onClick={copyAddress}>{addressCopied ? <Check size={14} /> : <Copy size={14} />}{addressCopied ? 'Адрес скопирован' : 'Скопировать адрес'}</button>
                    <div className="ct-office-detail"><span>Плюс-код Google</span><strong>9832+99 Ташкент</strong></div>
                    <div className="ct-office-detail"><span>Часы работы</span><strong>Пн–Пт · 09:00 — 18:00</strong><small>Суббота и воскресенье — выходные</small></div>
                    <a className="ct-button" href={googleMapLink} target="_blank" rel="noopener noreferrer">Открыть маршрут <Navigation size={16} /></a><p className="ct-address-feedback" role="status">{addressCopied ? 'Полный адрес скопирован в буфер обмена.' : ''}</p>
                </div>
                <div className="ct-map-card ct-reveal">
                    <iframe src={googleMapSrc} title="CuratioPharm — карта офиса в Ташкенте" width="100%" height="100%" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
                    <div className="ct-map-footer"><span>Офис CuratioPharm</span><a href={googleMapLink} target="_blank" rel="noopener noreferrer">Открыть в Google Картах <ArrowUpRight size={14} /></a></div>
                </div>
            </div>
        </div></section>
        <section className="ct-bottom"><div className="ct-wrap ct-bottom-inner"><div><div className="ct-eyebrow">Начните с CuratioPharm</div><h2>Хороший разговор —<br />начало партнёрства.</h2></div><Link className="ct-outline-button" to="/cooperation">Узнать о сотрудничестве <ArrowUpRight size={17} /></Link></div></section>

        <dialog ref={dialogRef} className="ct-draft" aria-labelledby="ct-draft-title" onClose={() => setDraft(null)} onClick={event => {
            if (event.target !== event.currentTarget) return;
            const rect = event.currentTarget.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) setDraft(null);
        }}>{draft && <><button type="button" className="ct-close" aria-label="Закрыть письмо" onClick={() => setDraft(null)}><X size={22} /></button><div className="ct-eyebrow">Перед отправкой</div><h2 id="ct-draft-title">Всё верно?</h2><p className="ct-draft-intro">Письмо ещё не отправлено. Проверьте данные и отправьте его из своей почты.</p><div className="ct-recipient"><span>Кому</span><strong>{draft.email}</strong></div><pre>{draft.text}</pre><div className="ct-draft-actions"><a className="ct-button" href={`mailto:${draft.email}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.text)}`}>Открыть письмо <ArrowUpRight size={17} /></a><button type="button" className="ct-copy-draft" onClick={copyDraft}><Copy size={14} /> Скопировать текст</button></div><p className="ct-copy-status" role="status">{copyMessage}</p></>}</dialog>
    </main></>;
}
