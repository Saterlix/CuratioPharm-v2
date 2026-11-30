import test from 'node:test';
import assert from 'node:assert/strict';
import { createPublicProductsSource, normalizePublicProducts } from './publicProducts.js';

const sample = { id: 42, name: 'Реальная позиция', categoryId: 'med', dose: '10 мг', imageUrl: '/uploads/product.jpg' };

test('demo source returns marked examples without contacting a backend', async () => {
    const source = createPublicProductsSource({ fetcher: () => { throw new Error('Unexpected request'); } });
    const result = await source.load();
    assert.equal(result.isDemo, true);
    assert.equal(result.products.length, 6);
    assert.ok(result.products.every(product => product.imageUrl.startsWith('/images/products/demo/')));
});

test('API source uses its endpoint and cancellation signal; returned content is never labelled demo', async () => {
    const controller = new AbortController();
    const source = createPublicProductsSource({ mode: 'api', endpoint: '/next-backend/catalog', fetcher: async (url, options) => {
        assert.equal(url, '/next-backend/catalog');
        assert.equal(options.signal, controller.signal);
        assert.equal(options.headers.Accept, 'application/json');
        return { ok: true, json: async () => ({ products: [sample] }) };
    } });
    const result = await source.load({ signal: controller.signal });
    assert.equal(result.isDemo, false);
    assert.equal(result.products[0].id, '42');
    assert.equal(result.products[0].name, sample.name);
    assert.equal(result.products[0].category, 'Лекарственные средства');
});

test('empty API catalogue stays empty instead of substituting mock products', async () => {
    const source = createPublicProductsSource({ mode: 'api', fetcher: async () => ({ ok: true, json: async () => ({ products: [] }) }) });
    assert.deepEqual(await source.load(), { products: [], isDemo: false });
});

test('API errors propagate instead of silently falling back to demo', async () => {
    const source = createPublicProductsSource({ mode: 'api', fetcher: async () => ({ ok: false }) });
    await assert.rejects(source.load(), /Не удалось загрузить/);
});

test('malformed records and duplicate IDs are rejected', () => {
    assert.throws(() => normalizePublicProducts({ message: 'wrong payload' }));
    assert.throws(() => normalizePublicProducts([{ ...sample, name: '' }]));
    assert.throws(() => normalizePublicProducts([sample, sample]));
});

test('public product normalization drops unrelated fields and disallows non-image URL schemes', () => {
    const [product] = normalizePublicProducts([{ ...sample, imageUrl: 'javascript:alert(1)', price: 500, stock: 20, isDemo: true }]);
    assert.equal(product.imageUrl, '');
    assert.equal('price' in product, false);
    assert.equal('stock' in product, false);
    assert.equal('isDemo' in product, false);
});

test('an already cancelled load never contacts the source', async () => {
    const controller = new AbortController();
    controller.abort();
    const source = createPublicProductsSource({ mode: 'api', fetcher: () => { throw new Error('Unexpected request'); } });
    await assert.rejects(source.load({ signal: controller.signal }), { name: 'AbortError' });
});
