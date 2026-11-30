import { publicAsset } from '../utils/publicAsset.js';
import React, { useEffect, useRef } from 'react';
import { ArrowRight, PlayCircle, Snowflake, ShieldCheck, Clock, CalendarCheck, Pill, MapPin, Users } from 'lucide-react';
import './Hero.css';

const Hero = () => {
    const heroRef = useRef(null);
    const dragRef = useRef(null);
    const contextBlockUntil = useRef(0);
    const startCardDrag = (event) => {
        const strip = event.currentTarget;
        if (event.pointerType !== 'mouse' || ![0, 2].includes(event.button) || strip.scrollWidth <= strip.clientWidth + 1) return;
        event.preventDefault();
        dragRef.current = { pointer: event.pointerId, x: event.clientX, scroll: strip.scrollLeft };
        if (event.button === 2) contextBlockUntil.current = Date.now() + 800;
        strip.setPointerCapture(event.pointerId);
        strip.classList.add('is-dragging');
    };
    const moveCardDrag = (event) => {
        const drag = dragRef.current;
        if (!drag || drag.pointer !== event.pointerId) return;
        event.currentTarget.scrollLeft = drag.scroll + drag.x - event.clientX;
        if ((event.buttons & 2) !== 0) contextBlockUntil.current = Date.now() + 800;
    };
    const stopCardDrag = (event) => {
        if (dragRef.current?.pointer !== event.pointerId) return;
        dragRef.current = null;
        event.currentTarget.classList.remove('is-dragging');
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    };
    const cardKeys = (event) => {
        const strip = event.currentTarget;
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || strip.scrollWidth <= strip.clientWidth + 1) return;
        event.preventDefault();
        strip.scrollBy({ left: (event.key === 'ArrowRight' ? 1 : -1) * strip.clientWidth * .8, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    };

    useEffect(() => {
        const hero = heroRef.current;
        if (!hero) return;
        let visible = true;
        const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
        const update = () => {
            hero.dataset.effectsPaused = String(!visible || document.hidden || Boolean(motion?.matches));
        };
        const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            update();
        });
        observer?.observe(hero);
        document.addEventListener('visibilitychange', update);
        motion?.addEventListener?.('change', update);
        update();
        return () => {
            observer?.disconnect();
            document.removeEventListener('visibilitychange', update);
            motion?.removeEventListener?.('change', update);
        };
    }, []);

    return (
        <section className="hero-section-new" ref={heroRef}>
            {/* Background */}
            <div className="hero-bg-layer">
                <div className="nature-photo"></div>
                <div className="hero-bg-base"></div>

                {/* Animated glowing text */}
                <div className="bg-text-layer">
                    <div className="bg-text-item">С заботой о ближнем!</div>
                    <div className="bg-text-item">Здоровье — наша миссия</div>
                    <div className="bg-text-item">Качество. Надёжность. Забота.</div>
                </div>

                <div className="light-rays">
                    <div className="ray ray-1" style={{ '--r': '-15deg' }}></div>
                    <div className="ray ray-2" style={{ '--r': '5deg' }}></div>
                    <div className="ray ray-3" style={{ '--r': '-8deg' }}></div>
                    <div className="ray ray-4" style={{ '--r': '12deg' }}></div>
                </div>
                
                <div className="organic-shapes">
                    <div className="organic org-leaf o1"></div>
                    <div className="organic org-drop o2"></div>
                    <div className="organic org-mol o3"></div>
                    <div className="organic org-cross o4"></div>
                    <div className="organic org-leaf o5"></div>
                    <div className="organic org-drop o6"></div>
                    <div className="organic org-mol o7"></div>
                    <div className="organic org-cross o8"></div>
                    <div className="organic org-leaf o9"></div>
                    <div className="organic org-drop o10"></div>
                </div>
                <div className="dust-container" aria-hidden="true"><span className="dust-field dust-field-back" /><span className="dust-field dust-field-front" /></div>
                <div className="vignette"></div>
            </div>
            
            <div className="hero-overlay-new"></div>

            {/* Main Content */}
            <div className="hero-main">
                <div className="hero-inner">
                    <div className="hero-text">
                        <div className="hero-tag">
                            <span className="dot"></span>
                            Фармацевтическая дистрибуция
                        </div>

                        <div className="hero-brand">
                            <span className="brand-curatio">Curatio</span><span className="brand-pharm">Pharm</span>
                            <span className="brand-dot"></span>
                        </div>

                        <h1 className="hero-title">
                            Поставляем <em>здоровье</em><br />по всему Узбекистану
                        </h1>

                        <p className="hero-subtitle">
                            <span className="hero-copy-desktop">Институциональный дистрибьютор лекарственных средств. Прямые контракты с мировыми производителями, собственная логистика с соблюдением холодовой цепи и доставка день-в-день.</span><span className="hero-copy-mobile">Фармпродукция для аптек и клиник. Поставки по Узбекистану.</span>
                        </p>

                        <div className="hero-cta-group">
                            <a href={publicAsset('/cooperation')} className="btn-primary-new">
                                Стать партнёром
                                <ArrowRight size={18} />
                            </a>
                            <a href={publicAsset('/about')} className="btn-secondary-new">
                                <PlayCircle size={18} />
                                О компании
                            </a>
                        </div>
                    </div>

                    <div className="hero-cards" role="region" aria-label="Информация о поставках. Используйте свайп, перетаскивание мышью или стрелки клавиатуры." tabIndex={0} onPointerDown={startCardDrag} onPointerMove={moveCardDrag} onPointerUp={stopCardDrag} onPointerCancel={stopCardDrag} onLostPointerCapture={stopCardDrag} onKeyDown={cardKeys} onContextMenu={event => { if (Date.now() < contextBlockUntil.current) event.preventDefault(); }}>
                        <div className="info-card">
                            <div className="info-card-icon"><Snowflake size={20} /></div>
                            <div className="info-card-content">
                                <h4>Холодовая цепь +2...+8°C</h4>
                                <p><span className="hero-copy-desktop">Полный контроль температуры от склада до клиента. Рефрижераторный автопарк 20+ машин.</span><span className="hero-copy-mobile">Перевозка с температурным контролем.</span></p>
                            </div>
                            <div className="card-glow"></div>
                        </div>
                        <div className="info-card">
                            <div className="info-card-icon"><ShieldCheck size={20} /></div>
                            <div className="info-card-content">
                                <h4>Стандарт GDP</h4>
                                <p><span className="hero-copy-desktop">Международные сертификаты качества. Каждая партия проходит многоступенчатую проверку.</span><span className="hero-copy-mobile">Контроль качества каждой партии.</span></p>
                            </div>
                            <div className="card-glow"></div>
                        </div>
                        <div className="info-card">
                            <div className="info-card-icon"><Clock size={20} /></div>
                            <div className="info-card-content">
                                <h4>Доставка день-в-день</h4>
                                <p><span className="hero-copy-desktop">Заказ до 12:00 — получение сегодня. Оперативная логистика по городу и области.</span><span className="hero-copy-mobile">Заказ до 12:00 — доставка сегодня.</span></p>
                            </div>
                            <div className="card-glow"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Trust Bar */}
            <div className="hero-bottom">
                <div className="trust-bar">
                    <div className="trust-item">
                        <div className="trust-icon"><CalendarCheck size={18} /></div>
                        <div className="trust-text">
                            <span className="trust-value">15+</span>
                            <span className="trust-label">Лет на рынке</span>
                        </div>
                    </div>
                    <div className="trust-item">
                        <div className="trust-icon"><Pill size={18} /></div>
                        <div className="trust-text">
                            <span className="trust-value">5 000+</span>
                            <span className="trust-label">Наименований</span>
                        </div>
                    </div>
                    <div className="trust-item">
                        <div className="trust-icon"><MapPin size={18} /></div>
                        <div className="trust-text">
                            <span className="trust-value">7+</span>
                            <span className="trust-label">Регионов</span>
                        </div>
                    </div>
                    <div className="trust-item">
                        <div className="trust-icon"><Users size={18} /></div>
                        <div className="trust-text">
                            <span className="trust-value">1 200+</span>
                            <span className="trust-label">Клиентов</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Black Ribbon Divider */}
            <div className="hero-ribbon-divider"></div>
        </section>
    );
};

export default Hero;




