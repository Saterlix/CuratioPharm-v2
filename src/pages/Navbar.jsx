import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, X, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleHome, isBackofficeRole } from '../utils/roles';
import StyleToggle from '../components/StyleToggle';
import { preloadPage } from '../utils/pageLoaders';
import './Navbar.css';

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { user } = useAuth();
    const canAccessAdmin = isBackofficeRole(user?.role);
    const accountPath = user ? getRoleHome(user.role) : '/login';
    const productsPath = '/products';
    const location = useLocation();
    const isHomePage = location.pathname === '/';
    const navRef = useRef(null);
    const menuButtonRef = useRef(null);
    const reduced = useReducedMotion();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const closeMenuTimer = window.setTimeout(() => {
            setIsMobileMenuOpen(false);
        }, 0);
        return () => window.clearTimeout(closeMenuTimer);
    }, [location.pathname]);

    useEffect(() => {
        document.body.classList.toggle('mobile-menu-open', isMobileMenuOpen);
        if (!isMobileMenuOpen) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const keydown = event => {
            if (event.key === 'Escape') { setIsMobileMenuOpen(false); menuButtonRef.current?.focus(); }
            if (event.key === 'Tab') {
                const items = [...navRef.current.querySelectorAll('a,button')].filter(node => node.getClientRects().length);
                const first = items[0], last = items[items.length - 1];
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
            }
        };
        document.addEventListener('keydown', keydown);
        return () => { document.body.classList.remove('mobile-menu-open'); document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', keydown); };
    }, [isMobileMenuOpen]);

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    return (
        <>
            {/* Navbar */}
            <nav
                ref={navRef}
                className={`site-nav ${isScrolled || !isHomePage ? 'scrolled' : ''} ${isMobileMenuOpen ? 'menu-open' : ''}`}
                aria-label="Основная навигация"
            >
                <div className="site-nav-inner">
                    <Link to="/" className="site-logo" aria-label="CuratioPharm — главная">
                        <span className="logo-text">Curatio</span>
                        <span className="logo-highlight">Pharm</span>
                    </Link>

                    <div className="site-nav-links" onPointerOver={event => { const link = event.target.closest('a'); if (link) preloadPage(new URL(link.href).pathname); }} onFocus={event => { const link = event.target.closest('a'); if (link) preloadPage(new URL(link.href).pathname); }}>
                        <NavLink to="/about">О нас</NavLink><NavLink to={productsPath}>Продукция</NavLink><NavLink to="/delivery">Доставка</NavLink><NavLink to="/cooperation">Сотрудничество</NavLink><NavLink to="/contacts">Контакты</NavLink>
                        {canAccessAdmin && <NavLink to={accountPath}>Управление</NavLink>}
                    </div>

                    <div className="site-nav-actions">
                        <StyleToggle />
                        <Link to={accountPath} className="site-account"><UserRound size={16} strokeWidth={1.6} /><span>Личный кабинет</span></Link>
                        <button ref={menuButtonRef} type="button" className="site-menu-button" onClick={toggleMobileMenu} aria-label={isMobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={isMobileMenuOpen} aria-controls="site-mobile-menu">{isMobileMenuOpen ? <X size={23} strokeWidth={1.5} /> : <Menu size={23} strokeWidth={1.5} />}</button>
                    </div>
                </div>
                <AnimatePresence>{isMobileMenuOpen && <motion.div id="site-mobile-menu" className="site-mobile-menu" initial={reduced ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: .4, ease: [.22, 1, .36, 1] }}><div className="site-mobile-menu-inner"><span className="site-menu-caption">Добро пожаловать в CuratioPharm</span>{[['/about','О компании'],['/products','Продукция'],['/delivery','Доставка'],['/cooperation','Сотрудничество'],['/contacts','Контакты']].map(([to,label]) => <NavLink key={to} to={to} onClick={() => setIsMobileMenuOpen(false)}>{label}</NavLink>)}<Link to={accountPath} className="site-menu-account" onClick={() => setIsMobileMenuOpen(false)}><UserRound size={18} />{canAccessAdmin ? 'Панель управления' : 'Личный кабинет'}</Link><a className="site-menu-phone" href="tel:+998712070152">+998 (71) 207-01-52</a></div></motion.div>}</AnimatePresence>
            </nav>
        </>
    );
};

export default Navbar;
