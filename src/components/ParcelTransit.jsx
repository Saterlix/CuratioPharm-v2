import { useEffect, useId, useRef } from 'react';
import './ParcelTransit.css';

export default function ParcelTransit({ variant = 'parcel', delay = 0 }) {
    const trackRef = useRef(null);
    const id = useId().replaceAll(':', '');

    useEffect(() => {
        if (!('IntersectionObserver' in window)) return;
        const track = trackRef.current;
        let visible = false;
        const sync = () => { track.dataset.running = String(visible && !document.hidden); };
        const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
        observer.observe(track);
        document.addEventListener('visibilitychange', sync);
        return () => { observer.disconnect(); document.removeEventListener('visibilitychange', sync); };
    }, []);

    return <div ref={trackRef} className={`parcel-transit parcel-transit--${variant === 'letter' ? 'letter' : 'parcel'}`} data-running="false" aria-hidden="true">
        <div className="parcel-transit__runner" style={{ animationDelay: `${delay}s` }}>
            <svg className="parcel-transit__icon" viewBox="0 0 80 80" fill="none" focusable="false">
                <defs>
                    <linearGradient id={id+'-top'} x1="20" y1="12" x2="59" y2="38" gradientUnits="userSpaceOnUse"><stop stopColor="#e4cd9e" /><stop offset="1" stopColor="#c1a36b" /></linearGradient>
                    <linearGradient id={id+'-front'} x1="17" y1="27" x2="45" y2="70" gradientUnits="userSpaceOnUse"><stop stopColor="#c9b17e" /><stop offset="1" stopColor="#9e8151" /></linearGradient>
                    <linearGradient id={id+'-side'} x1="42" y1="30" x2="70" y2="63" gradientUnits="userSpaceOnUse"><stop stopColor="#a88e5b" /><stop offset="1" stopColor="#806b46" /></linearGradient>
                    <linearGradient id={id+'-paper'} x1="15" y1="24" x2="59" y2="61" gradientUnits="userSpaceOnUse"><stop stopColor="#fffef2" /><stop offset="1" stopColor="#cfdfd4" /></linearGradient>
                    <radialGradient id={id+'-shadow'}><stop stopColor="#001b11" stopOpacity=".42" /><stop offset="1" stopColor="#001b11" stopOpacity="0" /></radialGradient>
                </defs>
                <ellipse cx="40" cy="70" rx="32" ry="7" fill={`url(#${id}-shadow)`} />
                {variant === 'letter' ? <>
                    <path d="M10 31L57 19 72 55 24 68Z" fill="#779d87" />
                    <path d="M9 28L56 16 71 52 23 65Z" fill={`url(#${id}-paper)`} stroke="#e3f1e2" strokeWidth=".7" strokeLinejoin="round" />
                    <path d="M10 29L43 44 56 17" fill="#ecf5e7" stroke="#8fb5a0" strokeWidth=".8" strokeLinejoin="round" />
                    <path d="M23 64L35 41M70 51L48 39" stroke="#9fbdad" strokeWidth=".8" />
                    <path d="M40 36L48 34 51 42 43 44Z" fill="#0f7857" />
                    <path d="M42.5 38L47 36.8M44 40L48 39" stroke="#d8f3df" strokeWidth=".8" />
                </> : <>
                    <path d="M13 25L42 12 68 26 40 40Z" fill={`url(#${id}-top)`} />
                    <path d="M13 25L40 40 40 69 13 53Z" fill={`url(#${id}-front)`} />
                    <path d="M40 40L68 26 68 55 40 69Z" fill={`url(#${id}-side)`} />
                    <path d="M26 19L54 33 54 43 47 47 47 37 19 22Z" fill="#ebdab0" opacity=".9" />
                    <path d="M13 25L40 40 68 26M40 40V69" stroke="#f8e6bf" strokeOpacity=".65" strokeWidth=".8" strokeLinejoin="round" />
                    <path d="M17 35L34 44 34 56 17 47Z" fill="#f5f5df" />
                    <path d="M20 39L25 42 25 46 20 43Z" fill="#1d7754" />
                    <path d="M27 43L31 45M27 46L31 48M20 46L31 52" stroke="#55785b" strokeWidth=".8" />
                    <path d="M48 54V61M51 52.5V59.5M54 51V58M56 50V57M59 48.5V55.5" stroke="#e9d6ac" strokeWidth=".8" />
                </>}
            </svg>
        </div>
    </div>;
}
