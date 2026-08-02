import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/work', label: 'Work' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

const HIDE_AFTER = 120; // px from top before hide can activate
const DELTA = 14; // ignore tiny scroll jitter

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reduced = usePrefersReducedMotion();
  const { scrollY } = useScroll();
  const lastY = useRef(0);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 24);

    if (reduced || open) {
      setHidden(false);
      lastY.current = latest;
      return;
    }

    if (latest < HIDE_AFTER) {
      setHidden(false);
      lastY.current = latest;
      return;
    }

    const delta = latest - lastY.current;
    if (Math.abs(delta) < DELTA) return;

    if (delta > 0) {
      setHidden(true); // scrolling down
    } else {
      setHidden(false); // scrolling up
    }

    lastY.current = latest;
  });

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (open) setHidden(false);
  }, [open]);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.matchMedia('(min-width: 1024px)').matches) setOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const linkClass = ({ isActive }) =>
    `text-xs font-semibold uppercase tracking-[0.18em] transition hover:text-accent sm:text-sm ${
      isActive ? 'text-accent' : 'text-bone/85'
    }`;

  return (
    <motion.header
      className={`fixed inset-x-0 top-0 z-50 transition-colors ${
        scrolled || open ? 'bg-ink/95 shadow-lg shadow-black/20 backdrop-blur-md' : 'bg-transparent'
      }`}
      animate={{ y: hidden ? '-110%' : '0%' }}
      transition={{ duration: reduced ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="container-pad flex h-16 items-center justify-between gap-4 sm:h-20">
        <Link
          to="/"
          className="text-lg font-extrabold tracking-tight sm:text-xl"
          onClick={() => setOpen(false)}
        >
          DUNE FRAME<span className="text-accent">.</span>
        </Link>

        <nav className="hidden items-center gap-5 md:gap-6 lg:flex xl:gap-7">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/contact" className="btn-primary hidden !px-5 !py-2.5 text-xs sm:inline-flex">
            Let&apos;s Talk
          </Link>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-bone/20 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <div className="relative h-3.5 w-5">
              <span
                className={`absolute left-0 top-0 h-0.5 w-full bg-bone transition ${
                  open ? 'translate-y-1.5 rotate-45' : ''
                }`}
              />
              <span
                className={`absolute left-0 top-1.5 h-0.5 w-full bg-bone transition ${
                  open ? 'opacity-0' : ''
                }`}
              />
              <span
                className={`absolute left-0 top-3 h-0.5 w-full bg-bone transition ${
                  open ? '-translate-y-1.5 -rotate-45' : ''
                }`}
              />
            </div>
          </button>
        </div>
      </div>

      {open ? (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 bg-ink lg:hidden">
          <nav className="container-pad flex flex-col gap-5 py-8">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={linkClass}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
            <Link to="/contact" className="btn-primary w-fit" onClick={() => setOpen(false)}>
              Let&apos;s Talk
            </Link>
          </nav>
        </div>
      ) : null}
    </motion.header>
  );
}
