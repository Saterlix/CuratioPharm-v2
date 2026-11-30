import { publicAsset } from '../utils/publicAsset.js';
import { Map as LibreMap, Marker, ScaleControl, NavigationControl, setWorkerUrl, setWorkerCount } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { mapCities, countryBounds } from '../data/mapGeography';

setWorkerUrl(workerUrl);
setWorkerCount(2);
let boundaryPromise;
const boundary = () => boundaryPromise ||= fetch(publicAsset('/maps/uzbekistan.geojson')).then(response => {
    if (!response.ok) throw new Error('boundary_unavailable');
    return response.json();
}).catch(error => { boundaryPromise = null; throw error; });

function style(country, roads, dark) {
    const rings = country.features.flatMap(feature => feature.geometry.type === 'MultiPolygon' ? feature.geometry.coordinates.map(polygon => polygon[0]) : [feature.geometry.coordinates[0]]);
    const outside = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [
        [[-180,-85],[180,-85],[180,85],[-180,85],[-180,-85]], ...rings.map(ring => [...ring].reverse()),
    ] } };
    return {
        version: 8,
        sources: {
            earth: { type: 'raster', tiles: ['https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'], tileSize: 256, maxzoom: 8, attribution: '<a href="https://earthdata.nasa.gov/gibs">NASA GIBS / Blue Marble</a>' },
            imagery: { type: 'raster', tiles: ['https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, minzoom: 6, maxzoom: 19, attribution: 'Esri, Vantor, Earthstar Geographics, GIS User Community' },
            elevation: { type: 'raster-dem', url: 'https://tiles.mapterhorn.com/tilejson.json' },
            shading: { type: 'raster-dem', url: 'https://tiles.mapterhorn.com/tilejson.json' },
            country: { type: 'geojson', data: country, attribution: '<a href="https://www.geoboundaries.org/">geoBoundaries</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>' },
            outside: { type: 'geojson', data: outside },
            directions: { type: 'geojson', data: roads, lineMetrics: true },
        },
        layers: [
            { id: 'background', type: 'background', paint: { 'background-color': '#183c36' } },
            { id: 'earth', type: 'raster', source: 'earth', paint: { 'raster-saturation': -.05, 'raster-contrast': .12, 'raster-brightness-min': .02, 'raster-brightness-max': dark ? .86 : 1, 'raster-fade-duration': 450 } },
            { id: 'imagery', type: 'raster', source: 'imagery', paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 6.5, 0, 8, 1], 'raster-saturation': -.03, 'raster-contrast': .08, 'raster-brightness-max': dark ? .86 : 1, 'raster-fade-duration': 450 } },
            { id: 'hillshade', type: 'hillshade', source: 'shading', paint: { 'hillshade-exaggeration': .35, 'hillshade-shadow-color': '#173345', 'hillshade-highlight-color': '#fff0d0', 'hillshade-accent-color': '#617468', 'hillshade-illumination-direction': 305, 'hillshade-illumination-anchor': 'map' } },
            { id: 'outside', type: 'fill', source: 'outside', paint: { 'fill-color': '#071e25', 'fill-opacity': dark ? .68 : .58 } },
            { id: 'country-tint', type: 'fill', source: 'country', paint: { 'fill-color': '#d2d8b3', 'fill-opacity': .025 } },
            { id: 'country-glow', type: 'line', source: 'country', paint: { 'line-color': '#95d5b5', 'line-width': 5, 'line-opacity': .13, 'line-blur': 3 } },
            { id: 'country-border', type: 'line', source: 'country', paint: { 'line-color': '#daebd5', 'line-width': 1.2, 'line-opacity': .8 } },
            { id: 'route-shadow', type: 'line', source: 'directions', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#092c24', 'line-width': 4, 'line-opacity': .3, 'line-blur': 2 } },
            { id: 'routes', type: 'line', source: 'directions', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#c3e6d0', 'line-width': 1.3, 'line-opacity': .36 } },
            { id: 'selected-route-glow', type: 'line', source: 'directions', filter: ['==', ['get','city'], 'Ташкент'], layout: { 'line-cap': 'round' }, paint: { 'line-color': '#ffc247', 'line-width': 12, 'line-blur': 7, 'line-opacity': .45 } },
            { id: 'selected-route-casing', type: 'line', source: 'directions', filter: ['==', ['get','city'], 'Ташкент'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#382508', 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 6, 14, 8], 'line-opacity': .85 } },
            { id: 'selected-route', type: 'line', source: 'directions', filter: ['==', ['get','city'], 'Ташкент'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffc247', 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 3.5, 14, 5], 'line-opacity': 1 } },
            { id: 'route-light', type: 'line', source: 'directions', filter: ['==', ['get','city'], 'Ташкент'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff7d9', 'line-width': 2, 'line-opacity': 0 } },
        ],
        terrain: { source: 'elevation', exaggeration: 1.5 },
        sky: { 'sky-color': '#a8c7df', 'horizon-color': '#eee5cd', 'fog-color': '#c5d4d9', 'sky-horizon-blend': .65, 'horizon-fog-blend': .7, 'fog-ground-blend': .5 },
    };
}

export async function createTerrainMap({ container, dark, reduced, onSelect, onReady, onFailure, onTerrainFailure, onTerrainChange, onViewChange, onResetChange, onRouteChange }) {
    const [country, roads] = await Promise.all([boundary(), fetch(publicAsset('/maps/uzbekistan-road-routes.geojson')).then(response => { if (!response.ok) throw new Error('roads_unavailable'); return response.json(); })]);
    if (!container.isConnected) return null;
    const map = new LibreMap({
        container, style: style(country, roads, dark), center: [64.7,41.3], zoom: 4.7, pitch: 40, bearing: 0,
        minZoom: 3.5, maxZoom: 16, maxPitch: 70, maxBounds: [[49,31],[81,52]],
        attributionControl: false, cooperativeGestures: true,
        canvasContextAttributes: { antialias: true },
        locale: { 'CooperativeGesturesHandler.WindowsHelpText': 'Удерживайте Ctrl для масштабирования', 'CooperativeGesturesHandler.MacHelpText': 'Удерживайте ⌘ для масштабирования', 'CooperativeGesturesHandler.MobileHelpText': 'Перемещайте карту двумя пальцами' },
    });
    let countryView = true, viewPitch = 48;
    map.scrollZoom.disable();
    map.addControl(new ScaleControl({ maxWidth: 90, unit: 'metric' }), 'bottom-right');
    map.addControl(new NavigationControl({ showZoom: false, showCompass: true, visualizePitch: true }), 'top-right');
    const compass = container.querySelector('.maplibregl-ctrl-compass');
    compass?.setAttribute('aria-label', 'Вернуть север наверх'); compass?.setAttribute('title', 'Вернуть север наверх');
    map.getCanvas().setAttribute('aria-label', 'Карта Узбекистана. Кнопки плюс и минус меняют масштаб, стрелки перемещают карту.');
    map.on('pitchend', () => { viewPitch = map.getPitch() > 5 ? 48 : 0; onViewChange?.(viewPitch > 0); });
    const markers = [];
    let countryZoom = 5;
    const reportView = () => onResetChange?.(loaded && (!countryView || map.getZoom() > countryZoom + .55));
    map.on('moveend', reportView);
    map.on('zoom', () => { if (loaded && map.getZoom() > countryZoom + .55) onResetChange?.(true); });
    map.on('dragstart', () => { countryView = false; onResetChange?.(true); });
    let destroyed = false, loaded = false, failedRaster = false;
    let routeFrame, lastRoute;
    const lightRoute = name => {
        if (name === lastRoute) return;
        lastRoute = name;
        cancelAnimationFrame(routeFrame);
        map.setPaintProperty('route-light', 'line-opacity', 0);
        if (reduced || document.hidden || !roads.features.some(feature => feature.properties.city === name)) return;
        const started = performance.now();
        let lastPaint = 0;
        const frame = now => {
            if (destroyed) return;
            if (document.hidden) { map.setPaintProperty('route-light', 'line-opacity', 0); return; }
            const progress = (now - started) / 2600;
            if (progress >= 1) { map.setPaintProperty('route-light', 'line-opacity', 0); return; }
            if (now - lastPaint > 50) {
                const head = progress * 1.2 - .1;
                const gradient = ['interpolate', ['linear'], ['line-progress']];
                for (let sample = 0; sample <= 24; sample++) {
                    const at = sample / 24;
                    const alpha = Math.max(0, 1 - Math.abs(at - head) / .09);
                    gradient.push(at, `rgba(255,250,222,${alpha})`);
                }
                map.setPaintProperty('route-light', 'line-gradient', gradient);
                map.setPaintProperty('route-light', 'line-opacity', 1);
                lastPaint = now;
            }
            routeFrame = requestAnimationFrame(frame);
        };
        routeFrame = requestAnimationFrame(frame);
    };
    const fit = (animate = true) => { countryView = true; map.fitBounds(countryBounds, { padding: { top: 82, bottom: 90, left: 40, right: 64 }, bearing: viewPitch ? -8 : 0, pitch: viewPitch, maxZoom: 6.1, duration: !animate || reduced ? 0 : 1000 }); countryZoom = map.cameraForBounds(countryBounds, { padding: { top: 82, bottom: 90, left: 40, right: 64 }, bearing: viewPitch ? -8 : 0, pitch: viewPitch, maxZoom: 6.1 })?.zoom ?? map.getZoom(); if (!animate) onResetChange?.(false); };
    map.once('load', () => {
        if (destroyed) return;
        loaded = true;
        for (const city of mapCities) {
            const element = document.createElement('button');
            element.type = 'button'; element.className = 'terrain-city' + (city.capital ? ' terrain-city--capital' : '');
            element.setAttribute('aria-label', 'Выбрать город ' + city.name);
            element.dataset.city = city.name;
            const pin = document.createElement('span'); pin.className = 'terrain-city-pin';
            const label = document.createElement('span'); label.className = 'terrain-city-label'; label.textContent = city.name;
            element.append(pin, label);
            // Labels extend beyond the marker's 44px box. Capture the pointer so a
            // terrain/camera update between press and release cannot lose the tap.
            let press;
            element.addEventListener('pointerdown', event => {
                if (!event.isPrimary || event.button !== 0) return;
                event.preventDefault(); event.stopPropagation();
                map.stop();
                press = { id: event.pointerId, x: event.clientX, y: event.clientY };
                element.setPointerCapture(event.pointerId);
            });
            element.addEventListener('pointerup', event => {
                event.stopPropagation();
                const start = press;
                press = null;
                if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
                if (start?.id === event.pointerId && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 10) onSelect(city.name);
            });
            element.addEventListener('pointercancel', () => { press = null; });
            element.addEventListener('lostpointercapture', () => { press = null; });
            // Do not let compatibility mouse/touch events start a map gesture.
            element.addEventListener('mousedown', event => event.stopPropagation());
            element.addEventListener('touchstart', event => event.stopPropagation(), { passive: true });
            element.addEventListener('dblclick', event => { event.preventDefault(); event.stopPropagation(); });
            element.addEventListener('click', event => {
                event.stopPropagation();
                if (event.detail === 0) onSelect(city.name); // Enter/Space and assistive technology.
            });
            const marker = new Marker({ element, anchor: 'center', pitchAlignment: 'viewport', rotationAlignment: 'viewport', subpixelPositioning: true }).setLngLat(city.coordinate).addTo(map);
            markers.push({ city, element, marker });
        }
        fit(false); onTerrainChange?.(true); onReady();
    });
    map.on('error', event => {
        if (destroyed) return;
        if (event.sourceId === 'earth' && !failedRaster) {
            failedRaster = true;
            map.getSource('earth')?.setTiles(['https://tile.openstreetmap.org/{z}/{x}/{y}.png']);
        } else if (event.sourceId === 'imagery') {
            map.setLayoutProperty('imagery', 'visibility', 'none');
        } else if (event.sourceId === 'elevation') onTerrainFailure();
    });
    map.on('webglcontextlost', onFailure);
    map.on('webglcontextrestored', onReady);
    const observer = new ResizeObserver(() => { if (!destroyed) { map.resize(); if (loaded && countryView) fit(false); } });
    observer.observe(container);
    const focus = name => {
        const city = mapCities.find(item => item.name === name);
        if (loaded && city) { countryView = false; onResetChange?.(true); map.flyTo({ center: city.coordinate, zoom: 7.4, pitch: map.getPitch(), bearing: map.getPitch() > 5 ? -12 : 0, duration: reduced ? 0 : 1500 }); }
    };
    return {
        select(name, move = false) {
            markers.forEach(({ city, element }) => { element.classList.toggle('is-selected', city.name === name); element.setAttribute('aria-pressed', String(city.name === name)); });
            if (loaded) {
                const destination = name;
                const route = roads.features.find(feature => feature.properties.city === destination);
                map.setFilter('selected-route', ['==', ['get','city'], destination]);
                map.setFilter('selected-route-casing', ['==', ['get','city'], destination]);
                map.setFilter('selected-route-glow', ['==', ['get','city'], destination]);
                map.setFilter('route-light', ['==', ['get','city'], destination]);
                lightRoute(destination);
                onRouteChange?.(route ? { city: destination, kilometers: Math.round(route.properties.distanceMeters / 1000) } : null);
            }
            if (move) focus(name);
        },
        focus,
        zoom(delta) { countryView = false; map.easeTo({ zoom: Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), map.getZoom() + delta)), duration: reduced ? 0 : 450 }); },
        country() { viewPitch = 48; fit(); },
        terrain(active) {
            if (!loaded) return;
            // Change the surface under the current camera, never the destination.
            map.setTerrain(active ? { source: 'elevation', exaggeration: 1.5 } : null);
            onTerrainChange?.(active);
        },
        dimension(active) { viewPitch = active ? 48 : 0; if (countryView) fit(); else map.easeTo({ pitch: viewPitch, bearing: active ? -8 : 0, duration: reduced ? 0 : 850 }); },
        theme(nextDark) {
            if (!loaded) return;
            map.setPaintProperty('earth','raster-brightness-max',nextDark ? .86 : 1);
            map.setPaintProperty('imagery','raster-brightness-max',nextDark ? .86 : 1);
            map.setPaintProperty('outside','fill-opacity',nextDark ? .68 : .58);
        },
        destroy() { destroyed = true; cancelAnimationFrame(routeFrame); observer.disconnect(); markers.forEach(({ marker }) => marker.remove()); map.remove(); },
    };
}
