import { useTheme } from './ThemeContext';

// Compatibility for public pages: account and website share one mode.
export const usePageStyle = () => {
    const { isDark, toggleTheme } = useTheme();
    return { isNatureStyle: isDark, toggle: toggleTheme };
};
export const PageStyleProvider = ({ children }) => children;
