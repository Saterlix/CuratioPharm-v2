import React from 'react';
import { useLocation } from 'react-router-dom';
import './PageTransition.css';
import { motion, useReducedMotion } from 'motion/react';

const PageTransition = ({ children }) => {
    const location = useLocation();
    const reduced = useReducedMotion();

    return (
        <motion.div id="page-content" tabIndex={-1} className="page-wrapper" key={location.pathname} initial={reduced ? false : { opacity: .35 }} animate={{ opacity: 1 }} transition={{ duration: .45, ease: [.22, 1, .36, 1] }}>
            {children}
        </motion.div>
    );
};

export default PageTransition;
