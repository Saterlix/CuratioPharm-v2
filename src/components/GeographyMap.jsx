import { useEffect, useRef, useState, useCallback, useId } from 'react';
import { MountainSnow as Mountains, RotateCcw, Plus, Minus, Move, Layers3, MapPin, ChevronDown } from 'lucide-react';
import { usePageStyle } from '../context/PageStyleContext';
import { mapCities } from '../data/mapGeography';
import './GeographyMap.css';

export default function GeographyMap({ selectedCity, onSelectCity, purpose = 'company' }) {
    const { isNatureStyle } = usePageStyle();
    const wrapper = useRef(null), canvas = useRef(null), engine = useRef(null), viewport = useRef(null);
    const focusTimer = useRef(null), previousCity = useRef(selectedCity), ready = useRef(false), pendingCity = useRef(null), focusHandler = useRef(null);
    const pickerId = useId();
    const revealAndRun = useCallback(action => {
        focusTimer.current?.();
        const bounds = viewport.current?.getBoundingClientRect();
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const reveal = bounds && (bounds.top < 84 || bounds.bottom > window.innerHeight - 12);
        if (!reveal || reduced) {
            if (reveal) viewport.current.scrollIntoView({ block: 'center', behavior: 'auto' });
            action(); return;
        }
        let idle, deadline;
        const cleanup = () => { clearTimeout(idle); clearTimeout(deadline); window.removeEventListener('scroll', onScroll); focusTimer.current = null; };
        const run = () => { cleanup(); action(); };
        const onScroll = () => { clearTimeout(idle); idle = setTimeout(run, 100); };
        focusTimer.current = cleanup;
        window.addEventListener('scroll', onScroll, { passive: true });
        viewport.current.scrollIntoView({ block: 'center', behavior: 'smooth' });
        idle = setTimeout(run, 180); deadline = setTimeout(run, 1400);
    }, []);
    const focusCity = useCallback(name => {
        if (!ready.current) { pendingCity.current = name; return; }
        revealAndRun(() => engine.current?.focus(name));
    }, [revealAndRun]);
    focusHandler.current = focusCity;
    useEffect(() => () => focusTimer.current?.(), []);
    const selectedRef = useRef(selectedCity), selectRef = useRef(onSelectCity), darkRef = useRef(isNatureStyle);
    const [near, setNear] = useState(false), [status, setStatus] = useState('loading'), [retry, setRetry] = useState(0);
    const [threeD, setThreeD] = useState(true), [terrainWarning, setTerrainWarning] = useState(false);
    const [terrainEnabled, setTerrainEnabled] = useState(true);
    const [needsReset, setNeedsReset] = useState(false), [routeInfo, setRouteInfo] = useState(null);
    selectedRef.current = selectedCity; selectRef.current = onSelectCity; darkRef.current = isNatureStyle;
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); observer.disconnect(); } }, { rootMargin: '250px' });
        observer.observe(wrapper.current); return () => observer.disconnect();
    }, []);
    useEffect(() => {
        if (!near) return;
        let cancelled = false, instance;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const timer = setTimeout(() => { if (!cancelled) setStatus(value => value === 'loading' ? 'slow' : value); }, 18000);
        import('./TerrainMapEngine').then(module => {
            if (cancelled) return null;
            return module.createTerrainMap({ container: canvas.current, dark: darkRef.current, reduced,
                onSelect: name => { if (name === selectedRef.current) focusHandler.current(name); selectRef.current(name); },
                onViewChange: setThreeD,
                onResetChange: setNeedsReset,
                onRouteChange: setRouteInfo,
                onReady: () => { if (!cancelled) { ready.current = true; setStatus('ready'); engine.current?.select(selectedRef.current); if (pendingCity.current) { focusHandler.current(pendingCity.current); pendingCity.current = null; } } },
                onFailure: () => { if (!cancelled) setStatus('error'); },
                onTerrainFailure: () => { if (!cancelled) setTerrainWarning(true); },
                onTerrainChange: setTerrainEnabled,
            });
        }).then(value => { instance = value; if (cancelled) value?.destroy(); else { engine.current = value; value?.select(selectedRef.current); } })
          .catch(() => { if (!cancelled) setStatus('error'); });
        return () => { cancelled = true; ready.current = false; clearTimeout(timer); focusTimer.current?.(); instance?.destroy(); engine.current = null; };
    }, [near, retry]);
    useEffect(() => {
        engine.current?.select(selectedCity);
        if (previousCity.current !== selectedCity) focusCity(selectedCity);
        previousCity.current = selectedCity;
    }, [selectedCity, focusCity]);
    useEffect(() => { engine.current?.theme(isNatureStyle); }, [isNatureStyle]);
    const chooseCity = name => {
        onSelectCity(name);
        if (name === selectedCity) focusCity(name);
    };
    const reset = () => revealAndRun(() => { engine.current?.country(); setThreeD(true); });
    return <div ref={wrapper} className={'geography-map' + (isNatureStyle ? ' geography-map--dark' : '')}>
        <div className="gm-header"><div><strong>Узбекистан</strong><span>Город и управление — прямо на карте</span></div></div>
        <div ref={viewport} className="gm-view" role="group" aria-label="Интерактивная карта Узбекистана">
            <div ref={canvas} className="gm-canvas" />
            <div className="gm-city-picker"><label htmlFor={pickerId}><MapPin size={18} /><span className="gm-sr-only">Город на карте</span></label><select id={pickerId} value={selectedCity} onChange={event => chooseCity(event.target.value)}>{mapCities.map(city => <option key={city.name} value={city.name}>{city.name}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></div>
            <div className="gm-zoom" role="group" aria-label="Масштаб карты"><button type="button" aria-label="Приблизить карту" title="Приблизить" onClick={() => revealAndRun(() => engine.current?.zoom(1))} disabled={status !== 'ready'}><Plus size={20} /></button><button type="button" aria-label="Отдалить карту" title="Отдалить" onClick={() => revealAndRun(() => engine.current?.zoom(-1))} disabled={status !== 'ready'}><Minus size={20} /></button></div>
            {status !== 'ready' && <div className="gm-status" role="status"><span className="gm-status-orbit" /><strong>{status === 'error' ? 'Не удалось загрузить карту' : status === 'slow' ? 'Загрузка занимает больше времени…' : 'Загружаем карту…'}</strong>{status === 'error' && <button type="button" onClick={() => { setStatus('loading'); setRetry(n => n + 1); }}>Попробовать ещё раз</button>}<small>Вы можете выбрать город вверху карты</small></div>}
            <div className="gm-map-dock" role="group" aria-label="Управление видом карты">
                <button type="button" className={'gm-control gm-country-control' + (needsReset ? ' gm-country-control--reset' : '')} aria-label="Вся карта" onClick={reset} disabled={status !== 'ready'} title="Показать весь Узбекистан"><RotateCcw size={17} /><span>Вся карта</span></button>
                <div className="gm-view-modes" role="group" aria-label="Вид карты">{[false, true].map(active => <button type="button" key={String(active)} className="gm-control" aria-pressed={threeD === active} onClick={() => revealAndRun(() => { engine.current?.dimension(active); setThreeD(active); })} disabled={status !== 'ready'} title={active ? 'Объёмный вид' : 'Вид сверху'}>{active && <Layers3 size={16} />}{active ? '3D' : '2D'}</button>)}</div>
                <button type="button" className="gm-control gm-mountains" aria-label="Объёмный рельеф" aria-pressed={terrainEnabled} title={terrainEnabled ? 'Выключить рельеф текущего места' : 'Включить рельеф текущего места'} onClick={() => engine.current?.terrain(!terrainEnabled)} disabled={status !== 'ready'}><Mountains size={20} /></button>
            </div>
        </div>
        <div className="gm-note"><span className="gm-route-info" aria-live="polite">{mapCities.filter(city => !city.capital).map(city => <span key={city.name} className="gm-route-reserve" aria-hidden="true">Ташкент — {city.name} · около 9999 км по дорогам</span>)}<span className="gm-route-reserve" aria-hidden="true">Ташкент · отправная точка маршрутов</span><span>{routeInfo ? <>Ташкент — {routeInfo.city} · около {routeInfo.kilometers} км по дорогам</> : "Ташкент · отправная точка маршрутов"}</span></span><span><Move size={16} /><span>Двигайте карту мышью. На телефоне — двумя пальцами.</span></span><span>{terrainWarning ? 'Рельеф пока недоступен. Выбор городов работает.' : purpose === 'delivery' ? 'Пример автомобильного маршрута. Фактический путь согласует менеджер.' : 'Пример автомобильного маршрута между городами.'}</span><div className="gm-sources" aria-label="Источники географических данных">Маршруты: <a href="https://project-osrm.org/" target="_blank" rel="noopener noreferrer">OSRM</a> / OpenStreetMap. Снимки: <a href="https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer" target="_blank" rel="noopener noreferrer">Esri, Vantor, Earthstar Geographics, GIS User Community</a>. Данные карты: <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noopener noreferrer">NASA</a> · <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener noreferrer">© Mapterhorn</a> · <a href="https://www.geoboundaries.org/" target="_blank" rel="noopener noreferrer">geoBoundaries</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a></div></div>
    </div>;
}
