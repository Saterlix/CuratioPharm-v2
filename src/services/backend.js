// Session authority stays on the server. No credentials or role assertions in localStorage.
let csrfToken = '';
let membershipId = '';
export async function backend(path, { method = 'GET', body, signal, headers = {}, responseType = 'json' } = {}) {
    const response = await fetch('/api/v1' + path, {
        method, credentials: 'same-origin', signal,
        headers: { Accept: 'application/json', ...(membershipId ? { 'X-Membership-ID': membershipId } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(method !== 'GET' && csrfToken ? { 'X-CSRF-Token': csrfToken } : {}), ...headers },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    if (response.ok && responseType === 'blob') return response.blob();
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = new Error(data.error?.message || 'Сервис временно недоступен. Повторите позже.');
        error.status = response.status; error.code = data.error?.code;
        if (error.code === 'company_context_changed') window.dispatchEvent(new Event('curatio-company-changed'));
        if (response.status === 401 && data.error?.code === 'unauthenticated') {
            csrfToken = ''; window.dispatchEvent(new Event('curatio-session-ended'));
        }
        throw error;
    }
    if (data.csrfToken) csrfToken = data.csrfToken;
    if (data.user && ['/auth/session', '/auth/login', '/auth/telegram', '/account/membership'].includes(path)) membershipId = data.user.membershipId || '';
    return data;
}
export function clearBackendSession() { csrfToken = ''; membershipId = ''; }
