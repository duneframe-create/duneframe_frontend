import { useEffect, useRef, useState } from 'react';
import { ensureGsap, shouldSkipMotion } from '../lib/gsapSetup';

export default function CountUpStat({ value, suffix = '', label, className = '', theme = 'dark' }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(shouldSkipMotion() ? value : 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (shouldSkipMotion()) {
      setDisplay(value);
      return undefined;
    }

    const { gsap } = ensureGsap();
    const obj = { n: 0 };

    const tween = gsap.to(obj, {
      n: value,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
      onUpdate: () => setDisplay(Math.round(obj.n)),
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [value]);

  if (theme === 'principles') {
    return (
      <div ref={ref} className={`text-left ${className}`}>
        <p className="text-6xl font-extrabold tracking-tight text-ink sm:text-7xl lg:text-8xl">
          {display}
          {suffix}
        </p>
        <div className="mt-4 h-px w-full bg-ink/15" />
        <p className="mt-3 text-sm lowercase tracking-wide text-ink/70">{label}</p>
      </div>
    );
  }

  const labelClass = theme === 'light' ? 'text-ink/45' : 'text-bone/50';

  return (
    <div ref={ref} className={`text-center sm:text-left ${className}`}>
      <p className="text-4xl font-extrabold text-accent sm:text-5xl">
        {display}
        {suffix}
      </p>
      <p className={`mt-2 text-sm uppercase tracking-[0.16em] ${labelClass}`}>{label}</p>
    </div>
  );
}
