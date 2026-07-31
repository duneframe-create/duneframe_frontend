import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export const SESSION_KEY = 'dune_frame_has_loaded';

function waitForHomeData() {
  const prefetch = window.__HOME_PREFETCH__;
  if (prefetch && typeof prefetch.then === 'function') {
    return prefetch.then(
      () => true,
      () => true // still finish loader if API fails
    );
  }
  return Promise.resolve(true);
}

export default function Preloader({ onDone }) {
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (sessionStorage.getItem(SESSION_KEY) === '1') return false;
    return true;
  });

  const progress = useMotionValue(0);
  const display = useTransform(progress, (v) => `${Math.round(v)}`);
  const barScale = useTransform(progress, [0, 100], [0, 1]);

  useEffect(() => {
    if (!visible) {
      onDone?.();
      return undefined;
    }

    if (reduced) {
      sessionStorage.setItem(SESSION_KEY, '1');
      setVisible(false);
      onDone?.();
      return undefined;
    }

    document.body.style.overflow = 'hidden';
    let cancelled = false;
    let creepControls = null;
    let finishControls = null;

    const finish = () => {
      if (cancelled) return;
      sessionStorage.setItem(SESSION_KEY, '1');
      window.setTimeout(() => {
        if (cancelled) return;
        setVisible(false);
        document.body.style.overflow = '';
        onDone?.();
      }, 280);
    };

    // Creep toward 90% while waiting — never hits 100 until data is ready.
    creepControls = animate(progress, 90, {
      duration: 12,
      ease: 'linear',
    });

    const started = performance.now();

    Promise.all([waitForHomeData(), document.fonts?.ready ?? Promise.resolve()]).then(() => {
      if (cancelled) return;
      creepControls?.stop();

      const elapsed = performance.now() - started;
      // Brief settle so 100% is readable even on instant cache hits.
      const delay = Math.max(0, 320 - elapsed);

      window.setTimeout(() => {
        if (cancelled) return;
        finishControls = animate(progress, 100, {
          duration: 0.4,
          ease: [0.22, 1, 0.36, 1],
          onComplete: finish,
        });
      }, delay);
    });

    return () => {
      cancelled = true;
      creepControls?.stop();
      finishControls?.stop();
      document.body.style.overflow = '';
    };
  }, [visible, reduced, progress, onDone]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeInOut' } }}
          aria-hidden={!visible}
        >
          <motion.p
            className="mb-8 text-3xl font-extrabold tracking-tight sm:text-4xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            DUNE FRAME<span className="text-accent">.</span>
          </motion.p>
          <div className="flex items-baseline gap-1 font-display text-6xl font-extrabold tabular-nums text-bone sm:text-7xl">
            <motion.span>{display}</motion.span>
            <span className="text-2xl text-accent sm:text-3xl">%</span>
          </div>
          <div className="mt-8 h-px w-40 overflow-hidden bg-white/10 sm:w-56">
            <motion.div className="h-full origin-left bg-accent" style={{ scaleX: barScale }} />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
