import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { ensureGsap } from '../lib/gsapSetup';
import { prefersReducedMotion } from '../hooks/usePrefersReducedMotion';

let lenisInstance = null;

export function getLenis() {
  return lenisInstance;
}

/** Smooth scroll helper — uses Lenis when active, falls back to window. */
export function smoothScrollTo(target = 0, options = {}) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      duration: 1.1,
      ...options,
    });
    return;
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: options.immediate ? 'auto' : 'smooth' });
  } else if (typeof target === 'string' || target instanceof Element) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: options.immediate ? 'auto' : 'smooth' });
  }
}

function shouldUseLenis() {
  if (prefersReducedMotion()) return false;
  // Native touch scrolling feels better / avoids jank on phones
  if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
    return false;
  }
  return true;
}

/**
 * Site-wide Lenis smooth scrolling, synced with GSAP ScrollTrigger.
 * Desktop only — mobile uses native scroll.
 */
export default function SmoothScroll({ enabled = true }) {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!enabled || !shouldUseLenis()) return undefined;

    const { gsap, ScrollTrigger } = ensureGsap();

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.15,
      autoRaf: false,
    });

    lenisInstance = lenis;
    document.documentElement.classList.add('lenis', 'lenis-smooth');

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisInstance = null;
      document.documentElement.classList.remove('lenis', 'lenis-smooth');
      ScrollTrigger.refresh();
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      window.scrollTo(0, 0);
      return;
    }
    if (lenisInstance) {
      lenisInstance.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, enabled]);

  return null;
}
