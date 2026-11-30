import { publicAsset } from '../utils/publicAsset.js';
import { createElement, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Building2, PackageCheck, FileCheck2, Handshake, Mail, Phone, X, Copy, Check, MoveRight } from 'lucide-react';
import Navbar from './Navbar';
import ParcelTransit from '../components/ParcelTransit';
import { usePageStyle } from '../context/PageStyleContext';
import './CooperationPage.css';

const partnerEmail = 'partners@cpharm.uz';
const audiences = [
    { id: 'buyer', label: 'Аптекам и клиникам', eyebrow: 'Для покупателей', title: <>Нужный ассортимент.<br />Надёжный партнёр.</>, text: 'Для аптек, аптечных сетей и медицинских организаций, которым важны понятные условия и внимание к каждой поставке.',
        features: [
            { icon: PackageCheck, title: 'Ассортимент для вашей работы', text: 'Лекарственные средства, медицинские изделия и аптечная продукция в одном партнёрстве.' },
            { icon: FileCheck2, title: 'Понятные условия', text: 'Согласуем ассортимент, документы, порядок оплаты и график поставок до начала работы.' },
            { icon: Handshake, title: 'На связи с вами', text: 'Поможем с оформлением заказа, доставкой и вопросами по сотрудничеству.' }
        ] },
    { id: 'supplier', label: 'Производителям', eyebrow: 'Для производителей и поставщиков', title: <>Ваша продукция.<br />Новые возможности.</>, text: 'Рассматриваем предложения производителей и дистрибьюторов для развития ассортимента на рынке Узбекистана.',
        features: [
            { icon: Building2, title: 'Профессиональная аудитория', text: 'Сотрудничество в сегменте аптечных и медицинских организаций Узбекистана.' },
            { icon: PackageCheck, title: 'Бережная логистика', text: 'Обсудим требования к хранению, перевозке и сопровождению вашей продукции.' },
            { icon: FileCheck2, title: 'Диалог по существу', text: 'Изучим ассортимент, документы и коммерческие условия. Согласуем следующий шаг.' }
        ] }
];
const steps = [
    ['Знакомство', 'Расскажите о вашей организации и выберите направление сотрудничества.'],
    ['Согласование', 'Обсудим ассортимент, документы и условия, подходящие обеим сторонам.'],
    ['Оформление', 'Подготовим необходимые документы и порядок дальнейшей работы.'],
    ['Начало работы', 'Переходим к поставкам и остаёмся на связи по рабочим вопросам.']
];
const emptyForm = { company: '', contact: '', phone: '', email: '', products: '', message: '' };
function buildProposal(form) {
    return ['Предложение о сотрудничестве с CuratioPharm', '', 'Компания: ' + form.company.trim(), 'Контактное лицо: ' + form.contact.trim(), 'Телефон: ' + form.phone.trim(), 'Email: ' + form.email.trim(), 'Продукция: ' + (form.products.trim() || 'Уточним при обсуждении'), '', form.message.trim()].join('\n');
}

export default function CooperationPage() {
    const { isNatureStyle } = usePageStyle();
    const [audienceId, setAudienceId] = useState('buyer');
    const [form, setForm] = useState(emptyForm);
    const [draft, setDraft] = useState(null);
    const [copyStatus, setCopyStatus] = useState('');
    const [formError, setFormError] = useState('');
    const pageRef = useRef(null);
    const dialogRef = useRef(null);
    const tabRefs = useRef([]);
    const audience = audiences.find(item => item.id === audienceId);

    useEffect(() => {
        if (!('IntersectionObserver' in window)) return;
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-seen'); observer.unobserve(entry.target); } });
        }, { threshold: .08 });
        pageRef.current.querySelectorAll('.cp-reveal').forEach(element => observer.observe(element));
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!draft) return;
        const dialog = dialogRef.current;
        const previousOverflow = document.body.style.overflow;
        dialog.showModal();
        document.body.style.overflow = 'hidden';
        return () => { dialog.close(); document.body.style.overflow = previousOverflow; };
    }, [draft]);

    const updateField = event => { const { name, value } = event.target; setForm(previous => ({ ...previous, [name]: value })); setFormError(''); };
    const prepareProposal = event => {
        event.preventDefault();
        if (['company', 'contact', 'phone', 'email'].some(key => !form[key].trim())) {
            setFormError('Заполните название компании и контактные данные.');
            return;
        }
        setCopyStatus('');
        setDraft({ company: form.company.trim(), text: buildProposal(form) });
    };
    const changeTab = (event, index) => {
        let next;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') next = (index + 1) % audiences.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = audiences.length - 1;
        else return;
        event.preventDefault(); setAudienceId(audiences[next].id); tabRefs.current[next].focus();
    };
    const copyProposal = async () => {
        try { await navigator.clipboard.writeText(draft.text); setCopyStatus('Текст скопирован. Его можно вставить в письмо.'); }
        catch { setCopyStatus('Не удалось скопировать автоматически. Выделите текст предложения и скопируйте его.'); }
    };

    return <><Navbar /><main id="top" ref={pageRef} className={`cooperation-page${isNatureStyle ? ' cooperation-page--dark' : ''}`}>
        <section className="cp-hero">
            <div className="cp-wrap cp-hero-grid">
                <div className="cp-hero-copy">
                    <div className="cp-eyebrow">CuratioPharm / Сотрудничество</div>
                    <h1>Сильнее.<br /><em>В партнёрстве.</em></h1>
                    <p>Объединяем опыт, ассортимент и возможности, чтобы качественная фармацевтическая продукция была ближе к людям.</p>
                    <div className="cp-hero-actions"><a className="cp-button" href="#partnership">Найти свой формат <ArrowRight size={17} /></a><a className="cp-quiet-link cp-proposal-button" href="#proposal">Предложить сотрудничество <ArrowUpRight size={15} /></a></div>
                    <div className="cp-hero-caption"><span className="cp-live-dot" /> Аптеки. Клиники. Производители.</div>
                </div>
                <div className="cp-hero-photo">
                    <img src={publicAsset('/images/cooperation/team.jpg')} width="1200" height="900" fetchPriority="high" decoding="async" alt="Обсуждение проекта в команде — тестовая фотография" />
                    <span className="cp-photo-marker">Тестовая фотография</span>
                    <div className="cp-photo-caption"><span>ОБЩЕЕ ДЕЛО — ОБЩИЙ РЕЗУЛЬТАТ</span><strong>От первого контакта.<br />До долгого сотрудничества.</strong></div>
                    <span className="cp-photo-seal" aria-hidden="true"><Handshake size={25} strokeWidth={1.2} /></span>
                </div>
            </div>
            <div className="cp-wrap"><div className="cp-connection" aria-label="Связываем производителей с аптеками и клиниками"><div className="cp-network-endpoint"><Building2 size={21} strokeWidth={1.35} /><span>Производители</span></div><ParcelTransit variant="letter" delay={-1} /><strong className="cp-network-brand">Curatio<span>Pharm</span><small>Дистрибуция</small></strong><ParcelTransit delay={-5} /><div className="cp-network-endpoint"><PackageCheck size={21} strokeWidth={1.35} /><span>Аптеки и клиники</span></div></div></div>
        </section>

        <section className="cp-section" id="partnership"><div className="cp-wrap">
            <div className="cp-heading cp-reveal"><div><div className="cp-eyebrow">Два направления. Один подход.</div><h2>Ваши задачи.<br />Наши возможности.</h2></div><p>Выберите формат — и посмотрите,<br />с чего начать совместную работу.</p></div>
            <p className="cp-tab-hint">Выберите, кого вы представляете</p><div className="cp-audience-tabs" role="tablist" aria-label="Направления сотрудничества">{audiences.map((item, index) => <button key={item.id} type="button" ref={element => { tabRefs.current[index] = element; }} role="tab" aria-label={item.label} id={`cp-tab-${item.id}`} aria-controls="cp-audience-panel" aria-selected={audienceId === item.id} tabIndex={audienceId === item.id ? 0 : -1} onClick={() => setAudienceId(item.id)} onKeyDown={event => changeTab(event, index)}><span className="cp-tab-number">0{index + 1}</span><span className="cp-tab-label">{item.label}<small>{item.id === 'buyer' ? 'Покупка продукции' : 'Предложение поставок'}</small></span><span className="cp-tab-choice">{audienceId === item.id ? <Check size={17} /> : <ArrowRight size={17} />}<small>{audienceId === item.id ? 'Выбрано' : 'Выбрать'}</small></span></button>)}</div>
            <div id="cp-audience-panel" role="tabpanel" aria-labelledby={`cp-tab-${audienceId}`} tabIndex="0" className="cp-audience-panel">
                <div className="cp-audience-intro" key={audienceId}><div className="cp-eyebrow">{audience.eyebrow}</div><h3>{audience.title}</h3><p>{audience.text}</p></div>
                <div className="cp-audience-features">{audience.features.map(({ icon, title, text }) => <article key={title}>{createElement(icon, { size: 25, strokeWidth: 1.3, 'aria-hidden': true })}<div><h4>{title}</h4><p>{text}</p></div></article>)}</div>
                <div className="cp-audience-bottom">{audienceId === 'buyer' ? <><span>Первый шаг — регистрация вашей организации.</span><Link className="cp-button" to="/register">Стать клиентом <ArrowUpRight size={17} /></Link></> : <><span>Начнём с вашего ассортимента и предложения.</span><a className="cp-button" href="#proposal">Предложить продукцию <ArrowUpRight size={17} /></a></>}</div>
            </div>
        </div></section>

        <section className="cp-section cp-trust"><div className="cp-wrap cp-trust-grid">
            <div className="cp-reveal"><div className="cp-eyebrow">Принципы партнёрства</div><h2>Доверие.<br />В основе<br /><em>отношений.</em></h2><p>Для нас сотрудничество начинается с открытого разговора и продолжается в ежедневной работе.</p><Link className="cp-quiet-link" to="/about">Больше о CuratioPharm <ArrowUpRight size={17} /></Link></div>
            <div className="cp-trust-list">
                <article className="cp-reveal"><span>01 /</span><div><h3>Условия, которые понятны</h3><p>Согласуем ожидания, обязанности и порядок работы. Важные договорённости закрепляем в документах.</p></div><FileCheck2 size={24} strokeWidth={1.2} /></article>
                <article className="cp-reveal"><span>02 /</span><div><h3>Внимание к качеству</h3><p>Происхождение продукции, сопровождающие документы и требования к хранению — часть рабочего процесса.</p></div><PackageCheck size={24} strokeWidth={1.2} /></article>
                <article className="cp-reveal"><span>03 /</span><div><h3>Партнёр, который на связи</h3><p>От обсуждения ассортимента до передачи поставки — помогаем решать вопросы по существу.</p></div><Handshake size={24} strokeWidth={1.2} /></article>
            </div>
        </div></section>

        <section className="cp-section"><div className="cp-wrap">
            <div className="cp-heading cp-reveal"><div><div className="cp-eyebrow">Начать проще, чем кажется</div><h2>От знакомства —<br />к совместной работе.</h2></div><p>Четыре понятных шага.<br />Без лишней сложности.</p></div>
            <div className="cp-start-steps">{steps.map(([title, text], index) => <article className="cp-reveal" key={title}><span className="cp-step-index">0{index + 1}</span><MoveRight size={22} strokeWidth={1} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}</div>
            <div className="cp-delivery-link"><div><PackageCheck size={20} strokeWidth={1.3} /><span>Условия поставки — часть хорошего партнёрства.</span></div><Link to="/delivery">Как организована доставка <ArrowUpRight size={15} /></Link></div>
        </div></section>

        <section className="cp-section cp-proposal" id="proposal"><div className="cp-wrap cp-proposal-grid">
            <div className="cp-proposal-copy cp-reveal"><div className="cp-eyebrow">Для производителей и поставщиков</div><h2>Давайте обсудим<br /><em>ваше предложение.</em></h2><p>Расскажите о компании и продукции. Это поможет начать разговор с того, что действительно важно.</p>
                <div className="cp-proposal-checklist"><div><Check size={16} /> Ассортимент и направления</div><div><Check size={16} /> Условия и возможности поставок</div><div><Check size={16} /> Документы на продукцию</div></div>
                <div className="cp-contacts"><a href={`mailto:${partnerEmail}`}><Mail size={18} strokeWidth={1.4} /><span><small>Для предложений</small>{partnerEmail}</span><ArrowUpRight size={14} /></a><a href="tel:+998712078899"><Phone size={18} strokeWidth={1.4} /><span><small>Отдел продаж</small>+998 71 207 88 99</span><ArrowUpRight size={14} /></a></div>
                <div className="cp-buyer-note">Вы представляете аптеку или клинику?<br /><Link to="/register">Перейти к регистрации организации <ArrowUpRight size={13} /></Link></div>
            </div>
            <form className="cp-proposal-form" onSubmit={prepareProposal}>
                <div className="cp-form-heading"><span>Знакомство начинается здесь</span><small>* Обязательные поля</small></div>
                <div className="cp-field"><label htmlFor="cp-company">Компания *</label><input id="cp-company" name="company" autoComplete="organization" maxLength="160" required value={form.company} onChange={updateField} placeholder="Название вашей организации" /></div>
                <div className="cp-form-row"><div className="cp-field"><label htmlFor="cp-contact">Контактное лицо *</label><input id="cp-contact" name="contact" autoComplete="name" maxLength="100" required value={form.contact} onChange={updateField} placeholder="Как к вам обращаться" /></div><div className="cp-field"><label htmlFor="cp-phone">Телефон *</label><input id="cp-phone" name="phone" type="tel" autoComplete="tel" minLength="7" maxLength="30" required value={form.phone} onChange={updateField} placeholder="+998 __ ___ __ __" /></div></div>
                <div className="cp-field"><label htmlFor="cp-email">Рабочий email *</label><input id="cp-email" name="email" type="email" autoComplete="email" maxLength="160" required value={form.email} onChange={updateField} placeholder="name@company.uz" /></div>
                <div className="cp-field"><label htmlFor="cp-products">Продукция / направление</label><input id="cp-products" name="products" maxLength="250" value={form.products} onChange={updateField} placeholder="Например, лекарственные средства" /></div>
                <div className="cp-field"><label htmlFor="cp-message">О чём хотите рассказать?</label><textarea id="cp-message" name="message" rows="3" maxLength="1000" value={form.message} onChange={updateField} placeholder="Ассортимент, условия поставок или ваш вопрос" /></div>
                {formError && <p className="cp-form-error" role="alert">{formError}</p>}
                <button type="submit" className="cp-button">Подготовить предложение <ArrowRight size={17} /></button>
                <p className="cp-form-help">Сначала покажем текст для проверки. Затем вы сможете открыть письмо в своём почтовом приложении и отправить его.</p>
            </form>
        </div></section>

        <section className="cp-section cp-faq"><div className="cp-wrap cp-faq-grid"><div className="cp-reveal"><div className="cp-eyebrow">Перед началом работы</div><h2>Ответы.<br />По существу.</h2><p>Остальные детали обсудим лично.</p></div><div className="cp-faq-list cp-reveal">
            <details open><summary>Как аптеке или клинике стать клиентом?</summary><p>Начните с регистрации организации. При согласовании сотрудничества уточним реквизиты, необходимые документы и условия работы.</p><Link to="/register">Зарегистрировать организацию <ArrowUpRight size={14} /></Link></details>
            <details><summary>Как предложить продукцию?</summary><p>Подготовьте краткую информацию о компании, ассортименте и условиях поставки. Форма на этой странице поможет составить письмо в адрес отдела по работе с партнёрами.</p></details>
            <details><summary>Какие документы понадобятся?</summary><p>Перечень зависит от формата сотрудничества и категории продукции. Уточним реквизиты организации и необходимые документы при обсуждении предложения.</p></details>
            <details><summary>Где узнать цены и условия доставки?</summary><p>Коммерческие условия согласуются индивидуально. На странице доставки можно посмотреть общий порядок отправки и выбрать интересующий регион.</p><Link to="/delivery">Посмотреть доставку <ArrowUpRight size={14} /></Link></details>
        </div></div></section>
        <div className="cp-photo-credit">Тестовая фотография: <a href="https://unsplash.com" target="_blank" rel="noopener">Unsplash</a>. Не является фотографией команды CuratioPharm.</div>

        <dialog ref={dialogRef} className="cp-draft-dialog" aria-labelledby="cp-draft-title" onClose={() => setDraft(null)} onClick={event => {
            if (event.target !== event.currentTarget) return;
            const rect = event.currentTarget.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) setDraft(null);
        }}>
            {draft && <><button className="cp-close-dialog" type="button" onClick={() => setDraft(null)} aria-label="Закрыть предложение"><X size={22} /></button><div className="cp-eyebrow">Перед отправкой</div><h2 id="cp-draft-title">Проверим детали.</h2><p className="cp-draft-lead">Предложение ещё не отправлено. Откройте письмо, проверьте его и отправьте из своей почты.</p><div className="cp-draft-recipient"><span>Кому</span><strong>{partnerEmail}</strong></div><pre className="cp-draft-text">{draft.text}</pre><div className="cp-draft-actions"><a className="cp-button" href={`mailto:${partnerEmail}?subject=${encodeURIComponent('Предложение о сотрудничестве: ' + draft.company)}&body=${encodeURIComponent(draft.text)}`}>Открыть письмо <ArrowUpRight size={17} /></a><button type="button" className="cp-copy-button" onClick={copyProposal}><Copy size={15} /> Скопировать текст</button></div><p role="status" className="cp-copy-status">{copyStatus}</p></>}
        </dialog>
    </main></>;
}
