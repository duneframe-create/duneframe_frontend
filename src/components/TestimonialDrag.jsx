import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export default function TestimonialDrag({ items, index, onChange }) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [direction, setDirection] = useState(0);
  const drag = useRef({ active: false, startX: 0 });
  const indexRef = useRef(index);

  useEffect(() => {
    indexRef.current = index;
    setOffset(0);
  }, [index]);

  const goTo = (next, dir) => {
    setDirection(dir);
    onChange(next);
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!drag.current.active) return;
      const dx = e.clientX - drag.current.startX;
      // soft rubber-band at ends
      const atStart = indexRef.current === 0 && dx > 0;
      const atEnd = indexRef.current === items.length - 1 && dx < 0;
      setOffset(atStart || atEnd ? dx * 0.28 : dx);
    };

    const onUp = (e) => {
      if (!drag.current.active) return;
      drag.current.active = false;
      setDragging(false);
      document.body.style.removeProperty('cursor');
      document.body.style.removeProperty('user-select');

      const dx = e.clientX - drag.current.startX;
      const threshold = 70;
      const current = indexRef.current;

      if (dx <= -threshold && current < items.length - 1) {
        goTo(current + 1, 1);
      } else if (dx >= threshold && current > 0) {
        goTo(current - 1, -1);
      } else {
        setOffset(0);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [items.length, onChange]);

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('button')) return;
    drag.current = { active: true, startX: e.clientX };
    setDragging(true);
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  };

  const item = items?.[index];
  if (!item) return null;

  const dragProgress = Math.min(1, Math.abs(offset) / 220);

  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 48 : -48,
      opacity: 0,
      filter: 'blur(4px)',
    }),
    center: {
      x: 0,
      opacity: 1,
      filter: 'blur(0px)',
    },
    exit: (dir) => ({
      x: dir > 0 ? -36 : 36,
      opacity: 0,
      filter: 'blur(3px)',
    }),
  };

  return (
    <div
      className={`flex h-full min-h-[320px] flex-col justify-between select-none sm:min-h-[360px] lg:min-h-[380px] lg:pt-8 ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onPointerDown}
    >
      <div className="relative min-h-[9.5rem] overflow-hidden sm:min-h-[11rem]">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.blockquote
            key={index}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: 0.48,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              x: dragging ? offset * 0.45 : undefined,
              opacity: dragging ? 1 - dragProgress * 0.35 : undefined,
            }}
          >
            <p className="text-2xl font-medium leading-relaxed text-ink sm:text-3xl sm:leading-snug">
              “{item.quote}”
            </p>
          </motion.blockquote>
        </AnimatePresence>
      </div>

      <div className="mt-auto flex items-end justify-between gap-6 pt-8">
        <div className="relative min-h-[3.25rem] min-w-[10rem] shrink-0 overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={`meta-${index}`}
              custom={direction}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-base font-bold text-ink">{item.name}</p>
              <p className="mt-1 text-sm text-ink/45">{item.role}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mb-3 hidden h-px min-w-[4rem] flex-1 bg-ink/20 sm:block" aria-hidden />

        <div className="flex shrink-0 items-center gap-2 rounded-full bg-white px-3 py-2 shadow-sm">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Show testimonial ${i + 1}`}
              onClick={() => goTo(i, i > index ? 1 : -1)}
              className={`h-2 w-2 rounded-full transition-all duration-300 ${
                i === index ? 'scale-110 bg-ink' : 'bg-ink/20 hover:bg-ink/40'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
