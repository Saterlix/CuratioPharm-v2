import { test } from 'node:test';
import assert from 'node:assert/strict';
import { availableSections, filterOrders } from '../src/services/workspace-actions.js';

const orders = [
    { id: 'legacy', status: 'confirmed' },
    { id: 'held', status: 'confirmed', reservation: { state: 'reserved' } },
    { id: 'paid-hold', status: 'confirmed', reservation: { state: 'review_required' } },
    { id: 'cancelled', status: 'cancelled', reservation: { state: 'cancelled' } },
    { id: 'expired', status: 'cancelled', reservation: { state: 'expired' } },
    { id: 'shipped', status: 'shipped', reservation: { state: 'consumed' } },
    { id: 'delivered', status: 'delivered' },
];
test('overview cards open distinct matching order lists, including legacy and paid holds', () => {
    const ids = filter => filterOrders(orders, filter).map(o => o.id);
    assert.deepEqual(ids('active'), ['legacy', 'held', 'paid-hold', 'shipped']);
    assert.deepEqual(ids('reserved'), ['held']);
    assert.deepEqual(ids('review'), ['paid-hold']);
    assert.deepEqual(ids('cancelled'), ['cancelled', 'expired']);
    assert.deepEqual(ids('delivered'), ['delivered']);
    assert.equal(ids('all').length, 7);
    assert.deepEqual(filterOrders([], 'review'), []);
});
test('unsupported admin and draft links cannot leave a role on an empty section', () => {
    const viewer = availableSections({ role: 'client', permissions: [] }, false);
    assert.ok(!viewer.includes('drafts') && !viewer.includes('team'));
    assert.ok(availableSections({ role: 'client', permissions: ['orders.create'] }, false).includes('drafts'));
    assert.deepEqual(availableSections({ role: 'operator' }, true), ['overview', 'password']);
    assert.ok(availableSections({ role: 'admin' }, true).includes('security'));
});
