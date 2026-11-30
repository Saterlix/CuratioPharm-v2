import { demoPublicProducts, publicProductCategories } from '../data/demoPublicProducts.js';

const text = value => typeof value === 'string' ? value.trim() : '';
const knownCategories = new Map(publicProductCategories.map(category => [category.id, category.name]));

function imageUrl(value) {
    const url = text(value);
    if (!url) return '';
    if (url.startsWith('/') && !url.startsWith('//')) return url;
    try {
        const parsed = new URL(url);
        return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : '';
    } catch { return ''; }
}

/** Public catalogue contract; see docs/public-products.md. No prices or private stock are consumed. */
export function normalizePublicProducts(payload) {
    const records = Array.isArray(payload) ? payload : payload?.products;
    if (!Array.isArray(records)) throw new Error('Некорректный ответ каталога');
    const ids = new Set();
    return records.map(record => {
        const id = typeof record?.id === 'number' ? String(record.id) : text(record?.id);
        const name = text(record?.name);
        const categoryId = text(record?.categoryId);
        if (!id || !name || !categoryId || ids.has(id)) throw new Error('Некорректная карточка каталога');
        ids.add(id);
        return {
            id, name, categoryId,
            category: text(record.category) || knownCategories.get(categoryId) || 'Другой ассортимент',
            dose: text(record.dose), form: text(record.form), pack: text(record.pack),
            manufacturer: text(record.manufacturer), imageUrl: imageUrl(record.imageUrl),
        };
    });
}

/** Explicit sources: a failed/empty live catalogue is never replaced with mock products. */
export function createPublicProductsSource({ mode = 'demo', endpoint = '/api/v1/public/products', fetcher = globalThis.fetch } = {}) {
    if (!['demo', 'api'].includes(mode)) throw new Error('Неизвестный источник каталога');
    return {
        isDemo: mode === 'demo',
        async load({ signal } = {}) {
            if (signal?.aborted) throw new DOMException('Request aborted', 'AbortError');
            if (mode === 'demo') return { products: demoPublicProducts.map(product => ({ ...product })), isDemo: true };
            const response = await fetcher(endpoint, {
                signal, headers: { Accept: 'application/json' }, credentials: 'same-origin',
            });
            if (!response.ok) throw new Error('Не удалось загрузить каталог');
            return { products: normalizePublicProducts(await response.json()), isDemo: false };
        },
    };
}

const env = import.meta.env || {};
const apiBase = (env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');
export const publicProductsSource = createPublicProductsSource({
    mode: env.VITE_PUBLIC_PRODUCTS_SOURCE || 'demo',
    endpoint: env.VITE_PUBLIC_PRODUCTS_URL || apiBase + '/public/products',
});
