import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

/** Only skip custom cursor when there is no fine pointer (real mouse). */
function canUseCustomCursor() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: fine)').matches;
}

export default function CustomCursor() {
  const reduced = usePrefersReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  // Snappy follow — almost locked to mouse, tiny smoothing
  const spring = { stiffness: 1400, damping: 48, mass: 0.15 };
  const x = useSpring(mouseX, spring);
  const y = useSpring(mouseY, spring);

  useEffect(() => {
    if (reduced || !canUseCustomCursor()) {
      setEnabled(false);
      document.documentElement.classList.remove('has-custom-cursor');
      return undefined;
    }

    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    const onMove = (event) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
      setVisible(true);
    };

    const onLeave = () => setVisible(false);

    const onOver = (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const interactive = target.closest(
        'a, button, [data-cursor="hover"], .project-card, input, textarea, label'
      );
      setHovering(Boolean(interactive));
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [reduced, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[9999] mix-blend-difference"
      style={{ x, y }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.15 }}
    >
      {/* Outer ring */}
      <motion.div
        className="-ml-4 -mt-4 h-8 w-8 rounded-full border-2 border-white"
        animate={{
          scale: hovering ? 1.55 : 1,
          opacity: hovering ? 0.95 : 0.7,
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
      />
      {/* Center dot */}
      <motion.div
        className="absolute left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-white"
        animate={{ scale: hovering ? 0.35 : 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
      />
    </motion.div>
  );
}
