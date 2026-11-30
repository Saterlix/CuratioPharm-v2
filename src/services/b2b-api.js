// One transport, session/CSRF handling and company context. No browser-local
// financial truth: every operation persists on the Go server.
import { backend } from './backend';
const query = ({ organizationId, from, to } = {}) => {
    const p = new URLSearchParams();
    if (organizationId) p.set('organizationId', organizationId);
    if (from) p.set('from', from);
    if (to) p.set('to', to);
    return p.size ? '?' + p : '';
};
export const b2bApi = {
    cancelReservation: (id, body, key) => backend('/orders/' + id + '/reservation/cancel', { method: 'POST', body, headers: { 'Idempotency-Key': key } }),
    getDrafts: (options = {}) => backend('/procurement/drafts', { signal: options.signal }),
    getDraft: id => backend('/procurement/drafts/' + id),
    saveDraft: (id, body) => backend('/procurement/drafts/' + id, { method: 'PUT', body }),
    getContracts: (options = {}) => backend('/company/agreements' + query(options), { signal: options.signal }),
    validateCreditLimit: (cart, options = {}) => backend('/orders/quote', { method: 'POST', body: cart, signal: options.signal }),
    createOrder: (body, key) => backend('/orders', { method: 'POST', body, headers: { 'Idempotency-Key': key } }),
    getFinance: (options = {}) => backend('/b2b/finance' + query(options), { signal: options.signal }),
    updateCredit: (body, options) => backend('/b2b/credit' + query(options), { method: 'PUT', body }),
    attachInvoice: (orderId, options) => backend('/b2b/invoices/attach' + query(options), { method: 'POST', body: { orderId } }),
    recordEntry: (id, body, key, options) => backend('/b2b/invoices/' + id + '/entries' + query(options), { method: 'POST', body, headers: { 'Idempotency-Key': key } }),
    getReconciliationAct: (options = {}) => backend('/b2b/reconciliation' + query(options), { signal: options.signal }),
    exportReconciliationExcel: options => backend('/b2b/reconciliation.xlsx' + query(options), { responseType: 'blob' }),
    requestReconciliation: (period, options) => backend('/b2b/reconciliation/requests' + query(options), { method: 'POST', body: period }),
    completeReconciliation: (id, options) => backend('/b2b/reconciliation/requests/' + id + '/complete' + query(options), { method: 'POST', body: {} }),
};
