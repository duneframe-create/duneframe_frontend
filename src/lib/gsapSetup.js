import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../hooks/usePrefersReducedMotion';

let registered = false;

export function ensureGsap() {
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

export function killTriggers(scope) {
  ScrollTrigger.getAll().forEach((trigger) => {
    if (!scope || scope.contains(trigger.trigger) || trigger.trigger === scope) {
      trigger.kill();
    }
  });
}

/** Instant reveal when reduced motion is preferred */
export function shouldSkipMotion() {
  return prefersReducedMotion();
}

export function fadeUpStagger(targets, options = {}) {
  const { gsap: g } = ensureGsap();
  const els = gsap.utils.toArray(targets);
  if (!els.length) return null;

  if (shouldSkipMotion()) {
    g.set(els, { opacity: 1, y: 0, scale: 1 });
    return null;
  }

  return g.fromTo(
    els,
    { opacity: 0, y: options.y ?? 40, scale: options.scaleFrom ?? 1 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: options.duration ?? 0.8,
      stagger: options.stagger ?? 0.12,
      ease: options.ease ?? 'power3.out',
      scrollTrigger: options.scrollTrigger,
      delay: options.delay ?? 0,
      // Leave no residual transform matrix on parents that use CSS perspective.
      clearProps: options.clearProps ?? 'transform',
      onComplete: options.onComplete,
    }
  );
}

export function fadeUpOnScroll(targets, options = {}) {
  const { gsap: g } = ensureGsap();
  const els = gsap.utils.toArray(targets);
  if (!els.length) return [];

  if (shouldSkipMotion()) {
    g.set(els, { opacity: 1, y: 0 });
    return [];
  }

  return els.map((el) =>
    g.fromTo(
      el,
      { opacity: 0, y: options.y ?? 36 },
      {
        opacity: 1,
        y: 0,
        duration: options.duration ?? 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: options.start ?? 'top 85%',
          toggleActions: 'play none none none',
          ...options.scrollTrigger,
        },
      }
    )
  );
}
