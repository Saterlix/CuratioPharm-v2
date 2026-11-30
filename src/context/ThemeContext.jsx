import React, { createContext, useContext, useState, useLayoutEffect, useEffect, useCallback } from 'react';

const ThemeContext = createContext();

export const themes = {
    default: {
        name: 'По умолчанию',
        icon: '🌿',
        primary: '#10b981',
    },
    light: {
        name: 'Светлая',
        icon: '☀️',
        primary: '#10b981',
    },
    dark: {
        name: 'Тёмная',
        icon: '🌙',
        primary: '#10b981',
    },
    ocean: {
        name: 'Океан',
        icon: '🌊',
        primary: '#3b82f6',
    },
    purple: {
        name: 'Фиолетовая',
        icon: '💜',
        primary: '#8b5cf6',
    },
};

export const useTheme = () => {
    return useContext(ThemeContext);
};

export const ThemeProvider = ({ children }) => {
    const [theme, updateTheme] = useState(() => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    const isDark = theme === 'dark';

    useLayoutEffect(() => {
        document.documentElement.dataset.theme = theme;
        document.documentElement.dataset.pageStyle = isDark ? 'dark' : 'light';
        document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
        document.body.dataset.theme = theme;
        try {
            localStorage.setItem('curatio-color-mode', isDark ? 'dark' : 'light');
            localStorage.setItem('curatio-theme', theme);
            localStorage.setItem('cp-page-style', isDark ? 'nature' : 'classic');
        } catch (_) { /* Theme still works when persistence is blocked. */ }
    }, [theme, isDark]);

    useEffect(() => {
        const sync = event => {
            if (event.key === 'curatio-color-mode' && ['dark', 'light'].includes(event.newValue)) updateTheme(event.newValue);
        };
        window.addEventListener('storage', sync);
        return () => window.removeEventListener('storage', sync);
    }, []);

    const changeTheme = useCallback(newTheme => {
        if (themes[newTheme]) updateTheme(newTheme === 'default' ? 'light' : newTheme);
    }, []);
    const toggleTheme = useCallback(() => updateTheme(current => current === 'dark' ? 'light' : 'dark'), []);

    return (
        <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setTheme: changeTheme, themes }}>
            {children}
        </ThemeContext.Provider>
    );
};

export default ThemeContext;
