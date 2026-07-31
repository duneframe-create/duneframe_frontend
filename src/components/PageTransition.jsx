import { createContext, useContext } from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const PageTransitionContext = createContext(false);

const variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

export default function PageTransition({ children, className = '' }) {
  const nested = useContext(PageTransitionContext);
  const reduced = usePrefersReducedMotion();

  // Nested usage (page inside Layout wrapper) or reduced motion → no extra animation
  if (nested || reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <PageTransitionContext.Provider value={true}>
      <motion.div
        className={className}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </PageTransitionContext.Provider>
  );
}
