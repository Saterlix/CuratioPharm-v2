import { createElement } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Target, Award, Thermometer, Snowflake, Shield, ShieldCheck, FileCheck2, Handshake, Clock, Truck, ArrowRight, CheckCircle } from 'lucide-react';

const company = [
    { Icon: Building2, label: 'КОМПАНИЯ', title: 'Наша Компания', text: 'MCHJ «Curatio Pharm» — институциональный импортер, осуществляющий оптовую торговлю лекарственными средствами в соответствии со стандартами GDP.' },
    { Icon: Target, label: 'МИССИЯ', title: 'Наша Миссия', text: 'Обеспечить доступность качественных лекарственных средств для каждого.' },
    { Icon: Award, label: 'ПРИНЦИПЫ', title: 'Наши Ценности', text: 'Качество, надежность и ответственность — основа нашей работы.' },
];
const storage = [
    { Icon: Thermometer, label: 'КЛИМАТ-КОНТРОЛЬ', title: 'Температурный контроль', text: 'Постоянный мониторинг температуры во всех зонах хранения.', badge: '+15°C до +25°C', type: 'ambient' },
    { Icon: Snowflake, label: 'ХОЛОДОВАЯ ЦЕПЬ', title: 'Холодильные камеры', text: 'Специальные холодильные камеры для термолабильных препаратов.', badge: '+2°C до +8°C', type: 'cold' },
    { Icon: Shield, label: 'ЗАЩИТА', title: 'Безопасность', text: 'Круглосуточная охрана, видеонаблюдение и противопожарная система.', badge: '24/7', type: 'security' },
];
export function HomeFeatureCards({ kind }) {
    const items = kind === 'storage' ? storage : company;
    return <div className={`home-feature-grid home-feature-grid--${kind}`}>
        {items.map(({ Icon, label, title, text, badge, type }, index) => <article className={`home-feature home-feature--${type || index}`} key={title}>
            <div className="home-feature-top"><span className="home-feature-icon">{createElement(Icon, { size: 27, strokeWidth: 1.6 })}</span><span className="home-feature-index">0{index + 1}</span></div>
            <span className="home-feature-label">{label}</span>
            <h3>{title}</h3><p>{text}</p>
            {badge ? <div className="home-measure"><span className="home-measure-dot" />{badge}</div> : <div className="home-feature-line" aria-hidden="true"><span /></div>}
            {kind === 'storage' && <div className="home-storage-pattern" aria-hidden="true"><Icon size={135} strokeWidth={.55} /></div>}
        </article>)}
    </div>;
}
export function HomeDelivery({ dark = false }) {
    return <section className={dark ? 'dp-section' : 'section delivery-demo-section'}><div className={dark ? 'dp-container' : 'container'}>
        <div className="home-dispatch">
            <div className="home-dispatch-copy"><span className="home-section-label"><Truck size={17} />ЛОГИСТИКА БЕЗ НЕОПРЕДЕЛЁННОСТИ</span>
                <h2>Заказ до 12:00.<br /><em>Отправка сегодня.</em></h2>
                <p>Заказы, оформленные до 12:00, отправляем в тот же день. Срок получения зависит от маршрута доставки.</p>
                <div className="home-dispatch-notes"><span><CheckCircle size={16} />Соблюдение условий перевозки</span><span><CheckCircle size={16} />Сопроводительные документы</span></div>
                <Link to="/delivery" className="btn-primary home-action">Подробнее о доставке <ArrowRight size={18} /></Link>
            </div>
            <div className="home-dispatch-visual"><span className="home-dispatch-caption">ЗАКАЗ ОФОРМЛЕН</span><div className="home-cutoff"><Clock size={23} strokeWidth={1.5} /><span>до <strong>12:00</strong></span></div><div className="home-dispatch-connection" aria-hidden="true"><span /><ArrowRight size={22} /><span /></div><div className="home-dispatch-result"><span className="home-truck-icon"><Truck size={29} strokeWidth={1.5} /></span><div><span>ОТПРАВКА</span><strong>В тот же день</strong></div><CheckCircle size={23} /></div><p>Речь об отправке заказа.<br />Дату получения согласуем отдельно.</p></div>
        </div>
    </div></section>;
}
export function HomeTrust({ dark = false }) {
    return <section className={dark ? 'dp-section home-trust-section' : 'section home-trust-section'}><div className={dark ? 'dp-container' : 'container'}>
        <div className="home-trust"><div className="home-trust-intro"><span className="home-section-label"><ShieldCheck size={18} />ОТВЕТСТВЕННОСТЬ В ДЕТАЛЯХ</span><h2>Доверие строится<br /><em>на открытой работе.</em></h2><p>Лицензированная деятельность, сертифицированная продукция и прозрачные условия сотрудничества.</p><Link className="btn-primary home-action" to="/contacts">Запросить документы <ArrowRight size={18} /></Link><div className="home-trust-seal" aria-hidden="true"><ShieldCheck size={72} strokeWidth={1} /><span>CURATIO PHARM</span></div></div>
        <div className="home-trust-details">{[
            { Icon: FileCheck2, title: 'Работаем с лицензией', text: 'Лицензионные документы можно запросить у нашей команды.' },
            { Icon: Award, title: 'Подтверждаем качество', text: 'Сертификаты и сопроводительные документы на продукцию.' },
            { Icon: Handshake, title: 'Договариваемся прозрачно', text: 'Ассортимент, стоимость и условия поставки согласуем заранее.' },
        ].map(({ Icon, title, text }) => <article key={title}><span>{createElement(Icon, { size: 25, strokeWidth: 1.6 })}</span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></div>
        <div className="home-trust-foot"><span><CheckCircle size={16} />Прямые контракты с производителями</span><span><CheckCircle size={16} />Соблюдение холодовой цепи</span><span><CheckCircle size={16} />Персональный менеджер</span></div>
    </div></section>;
}

