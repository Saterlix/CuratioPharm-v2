import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import './SiteFooter.css';

export default function Footer() {
    return <footer className="site-footer"><div className="sf-wrap"><div className="sf-grid">
        <div className="sf-brand"><Link to="/" className="sf-logo">Curatio<span>Pharm</span></Link><p>С заботой о людях.<br />С вниманием к каждой поставке.</p><span className="sf-country">Фармацевтическая дистрибуция · Узбекистан</span></div>
        <div className="sf-links"><h2>Компания</h2><Link to="/about">О нас</Link><Link to="/products">Продукция</Link><Link to="/delivery">Доставка</Link><Link to="/cooperation">Сотрудничество</Link></div>
        <div className="sf-links"><h2>Партнёрам</h2><Link to="/login">Личный кабинет</Link><Link to="/register">Заявка на доступ</Link><Link to="/contacts">Обратная связь</Link><Link to="/contacts#office">Наш офис</Link></div>
        <div className="sf-contacts"><h2>Будем на связи</h2><a href="tel:+998712070152"><Phone size={16} strokeWidth={1.5} />+998 (71) 207-01-52</a><a href="mailto:info@cpharm.uz"><Mail size={16} strokeWidth={1.5} />info@cpharm.uz</a><Link to="/contacts"><MapPin size={18} strokeWidth={1.5} /><span>Ташкент, Юнус-Абадский район,<br />ул. Карим Зарипова, дом 3</span></Link></div>
    </div><div className="sf-bottom"><span>© {new Date().getFullYear()} CuratioPharm</span><span>Надёжность. В каждой поставке.</span><Link to="/contacts">Связаться с компанией</Link></div><div className="sf-wordmark" aria-hidden="true">CuratioPharm</div></div></footer>;
}
