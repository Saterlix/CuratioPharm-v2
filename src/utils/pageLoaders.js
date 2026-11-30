export const pageLoaders = {
    '/about': () => import('../pages/AboutPage'),
    '/products': () => import('../pages/ProductsPage'),
    '/delivery': () => import('../pages/DeliveryPage'),
    '/cooperation': () => import('../pages/CooperationPage'),
    '/contacts': () => import('../pages/ContactsPage'),
    '/login': () => import('../pages/LoginPage'),
    '/register': () => import('../pages/ChatRegistrationPage'),
};
export function preloadPage(path) { pageLoaders[path]?.().catch(() => {}); }
