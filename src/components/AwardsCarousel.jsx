import { useCallback, useEffect, useRef, useState } from 'react';
import { useInteractiveHover } from '../hooks/useInteractiveHover';

function LaurelBadge({ lines }) {
  return (
    <div className="relative mx-auto flex h-[12.5rem] w-[12.5rem] items-center justify-center lg:h-[14rem] lg:w-[14rem]">
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full text-ink" aria-hidden>
        <path
          d="M60 14c-8 10-18 20-22 36-3 12-1 24 6 34"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M38 28c-2 6-3 12-2 18M34 40c-3 5-4 11-3 17M42 52c-4 4-6 10-5 16M48 64c-3 4-5 9-4 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M60 14c8 10 18 20 22 36 3 12 1 24-6 34"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M82 28c2 6 3 12 2 18M86 40c3 5 4 11 3 17M78 52c4 4 6 10 5 16M72 64c3 4 5 9 4 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path d="M48 98h24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <p className="relative z-[1] max-w-[6.5rem] text-center text-[0.68rem] font-bold uppercase leading-[1.25] tracking-[0.04em] text-ink lg:text-[0.75rem]">
        {lines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
    </div>
  );
}

function AwardCard({ award }) {
  const lines = String(award.badge || '').split('\n').filter(Boolean);
  const { active, hoverProps } = useInteractiveHover({ toggleOnTouch: true });

  return (
    <article
      {...hoverProps}
      className={`relative flex h-[360px] w-full select-none flex-col justify-between overflow-hidden rounded-[10px] bg-white p-6 transition duration-300 sm:h-[420px] sm:p-8 md:h-[460px] md:p-9 lg:h-[520px] lg:p-10 ${
        active ? '-translate-y-2 shadow-lg' : ''
      } hover:-translate-y-2 hover:shadow-lg active:-translate-y-2`}
    >
      <div className="flex items-start justify-between">
        <span className="text-6xl font-extrabold leading-none tracking-tight text-ink/[0.08] sm:text-7xl lg:text-8xl">
          {award.year}
        </span>
        <span className="text-base font-medium text-ink/35">[{award.count}]</span>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <LaurelBadge lines={lines} />
      </div>

      <div className="flex items-end justify-between gap-4">
        <h3 className="max-w-[88%] text-base font-bold leading-snug text-ink sm:text-lg">
          {award.title}
        </h3>
        <span className="mb-0.5 text-2xl font-light leading-none text-accent" aria-hidden>
          +
        </span>
      </div>
    </article>
  );
}

const GAP = 20;

export default function AwardsCarousel({ awards }) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const xRef = useRef(0);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({
    active: false,
    startX: 0,
    originX: 0,
  });

  const clampX = useCallback((value) => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return value;
    const minX = Math.min(0, viewport.clientWidth - track.scrollWidth);
    return Math.max(minX, Math.min(0, value));
  }, []);

  const applyX = useCallback(
    (value) => {
      const next = clampX(value);
      xRef.current = next;
      setX(next);
    },
    [clampX]
  );

  useEffect(() => {
    const onResize = () => applyX(xRef.current);
    window.addEventListener('resize', onResize);
    // ensure metrics after layout
    requestAnimationFrame(() => applyX(0));
    return () => window.removeEventListener('resize', onResize);
  }, [applyX, awards]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    const onWheel = (e) => {
      // Convert vertical wheel to horizontal drag when over carousel
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        applyX(xRef.current - e.deltaY);
      } else if (e.deltaX !== 0) {
        e.preventDefault();
        applyX(xRef.current - e.deltaX);
      }
    };

    viewport.addEventListener('wheel', onWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', onWheel);
  }, [applyX]);

  useEffect(() => {
    const onMove = (e) => {
      if (!drag.current.active) return;
      e.preventDefault();
      const dx = e.clientX - drag.current.startX;
      applyX(drag.current.originX + dx);
    };

    const onUp = () => {
      if (!drag.current.active) return;
      drag.current.active = false;
      setDragging(false);
      document.body.style.removeProperty('cursor');
      document.body.style.removeProperty('user-select');
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [applyX]);

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag.current = {
      active: true,
      startX: e.clientX,
      originX: xRef.current,
    };
    setDragging(true);
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  };

  // ~2 cards visible on desktop; ~1.6 on tablet
  const cardStyle = {
    width: 'min(640px, 52vw)',
    minWidth: 'min(100%, 300px)',
    maxWidth: '640px',
    flexShrink: 0,
  };

  return (
    <div
      ref={viewportRef}
      className={`relative w-full overflow-hidden ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      style={{ touchAction: 'none' }}
      onPointerDown={onPointerDown}
    >
      <div
        ref={trackRef}
        className="flex will-change-transform"
        style={{
          gap: GAP,
          transform: `translate3d(${x}px, 0, 0)`,
          transition: dragging ? 'none' : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {awards.map((award) => (
          <div key={`${award.year}-${award.title}`} style={cardStyle}>
            <AwardCard award={award} />
          </div>
        ))}
      </div>
    </div>
  );
}
