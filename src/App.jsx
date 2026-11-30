import './App.css';
import './themes.css';
import './light-upgrade.css';
import './PageHeaders.css';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { MotionConfig } from 'motion/react';
import { pageLoaders } from './utils/pageLoaders';
import HomePage from './pages/HomePage';
import Footer from './pages/Footer';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { PageStyleProvider } from './context/PageStyleContext';
import PageTransition from './components/PageTransition';
import { ToastProvider } from './context/ToastContext';
import ScrollToTop from './components/ScrollToTop';
import RequireSession from './components/RequireSession';
import RouteBoundary from './components/RouteBoundary';

const AboutPage = lazy(pageLoaders['/about']);
const ProductsPage = lazy(pageLoaders['/products']);
const DeliveryPage = lazy(pageLoaders['/delivery']);
const ContactsPage = lazy(pageLoaders['/contacts']);
const CooperationPage = lazy(pageLoaders['/cooperation']);
const LoginPage = lazy(pageLoaders['/login']);
const ChatRegistrationPage = lazy(pageLoaders['/register']);
const WorkspacePage = lazy(() => import('./pages/WorkspacePage'));
const InvitationPage = lazy(() => import('./pages/InvitationPage'));

export default function App() {
    const location = useLocation();
    return <MotionConfig reducedMotion="user"><ThemeProvider><PageStyleProvider><AuthProvider><ToastProvider>
        <a className="skip-content" href="#page-content">Перейти к содержимому</a>
        <ScrollToTop /><PageTransition><RouteBoundary key={location.pathname}><Suspense fallback={<div className="route-loading" role="status"><span>CuratioPharm · Загружаем страницу</span></div>}><Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} /><Route path="/about" element={<AboutPage />} />
            <Route path="/products" element={<ProductsPage />} /><Route path="/delivery" element={<DeliveryPage />} />
            <Route path="/contacts" element={<ContactsPage />} /><Route path="/cooperation" element={<CooperationPage />} />
            <Route path="/login" element={<LoginPage />} /><Route path="/register" element={<ChatRegistrationPage />} />
            <Route path="/join" element={<InvitationPage />} />
            <Route path="/cabinet" element={<RequireSession><WorkspacePage /></RequireSession>} />
            <Route path="/admin" element={<RequireSession staff><WorkspacePage administration /></RequireSession>} />
            {['/catalog', '/cart', '/orders'].map(path => <Route key={path} path={path} element={<Navigate to="/cabinet" replace />} />)}
            {['/cp-admin-panel', '/cp-developer-panel', '/cp-support-panel', '/cp-manager-panel'].map(path => <Route key={path} path={path} element={<Navigate to="/admin" replace />} />)}
            <Route path="/cp-admin-2024" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes></Suspense></RouteBoundary></PageTransition>{!['/cabinet', '/admin'].includes(location.pathname) && <Footer />}
    </ToastProvider></AuthProvider></PageStyleProvider></ThemeProvider></MotionConfig>;
}
