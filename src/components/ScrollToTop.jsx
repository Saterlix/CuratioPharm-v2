import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (pathname === '/join') { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); return; }
        if (!hash) { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); return; }
        let id;
        try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
        const revealTarget = () => {
            const target = document.getElementById(id);
            if (!target) return false;
            target.scrollIntoView({ block: 'start', behavior: 'instant' });
            return true;
        };
        if (revealTarget()) return;
        const observer = new MutationObserver(() => { if (revealTarget()) observer.disconnect(); });
        observer.observe(document.getElementById('root'), { subtree: true, childList: true });
        return () => observer.disconnect();
    }, [pathname, hash]);

    return null;
};

export default ScrollToTop;
