import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSettings } from '../lib/api';

const mainLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About us' },
  { to: '/services', label: 'Services' },
  { to: '/work', label: 'Projects' },
  { to: '/contact', label: 'Contact us' },
];

const productLinks = [
  { to: '/services', label: 'Commercial Videos' },
  { to: '/services', label: 'Training Videos' },
  { to: '/services', label: 'Animation' },
  { to: '/services', label: 'Corporate Videos' },
  { to: '/services', label: 'Motion Graphic' },
];

const serviceLinks = [
  { to: '/services', label: 'Film Production' },
  { to: '/services', label: 'Creative Direction' },
  { to: '/services', label: 'Motion Graphic' },
  { to: '/services', label: 'Digital Content' },
  { to: '/services', label: 'Visual Effects' },
];

const pageLinks = [
  { to: '/about', label: 'Team' },
  { to: '/', label: 'Testimonials' },
  { to: '/contact', label: 'FAQs' },
  { to: '/', label: 'Blog' },
  { to: '/about', label: 'Careers' },
];

const FALLBACK_SOCIALS = [
  { label: 'Facebook', href: 'https://facebook.com' },
  { label: 'Instagram', href: 'https://instagram.com' },
  { label: 'YouTube', href: 'https://youtube.com' },
  { label: 'Twitter', href: 'https://twitter.com' },
];

function telHref(phone) {
  const digits = String(phone || '').replace(/[^\d+]/g, '');
  return digits ? `tel:${digits}` : '#';
}

function FooterCol({ title, links, caps = false }) {
  return (
    <div>
      {title ? (
        <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-bone/40">
          {title}
        </p>
      ) : (
        <p
          className="mb-5 select-none text-[11px] font-semibold uppercase tracking-[0.18em] text-transparent"
          aria-hidden
        >
          .
        </p>
      )}
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={`${title || 'main'}-${link.label}`}>
            <Link
              to={link.to}
              className={`text-sm transition hover:text-accent ${
                caps
                  ? 'font-semibold uppercase tracking-[0.12em] text-bone'
                  : 'text-bone/85'
              }`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const [showTop, setShowTop] = useState(false);
  const [email, setEmail] = useState('studio.contact@example.com');
  const [phone, setPhone] = useState('+ (406) 555-0120');
  const [socials, setSocials] = useState(FALLBACK_SOCIALS);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await getSettings();
        if (!active || !data) return;
        if (data.email) setEmail(data.email);
        if (data.phone) setPhone(data.phone);
        if (Array.isArray(data.socials) && data.socials.length) setSocials(data.socials);
      } catch {
        // Keep fallback
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="relative bg-[#2B2B2B] text-bone">
      <div className="container-pad py-14 sm:py-16 lg:py-20">
        <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:gap-8 lg:gap-12">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 text-white"
                fill="currentColor"
                aria-hidden
              >
                <path d="M8 5v14l11-7L8 5z" />
              </svg>
            </span>
            <span className="text-xl font-extrabold tracking-tight">DUNE FRAME</span>
          </Link>

          <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-4">
            <FooterCol links={mainLinks} caps />
            <FooterCol title="Products" links={productLinks} />
            <FooterCol title="Our services" links={serviceLinks} />
            <FooterCol title="Pages" links={pageLinks} />
          </div>
        </div>

        <div className="mt-16 flex justify-end lg:mt-20">
          <div className="w-full max-w-xl lg:max-w-2xl">
            <h2 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Let&apos;s collaborate
            </h2>
            <div className="mt-5 h-px w-full bg-white/25" aria-hidden />

            <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1.5">
                <a
                  href={`mailto:${email}`}
                  className="block text-sm text-bone/70 transition hover:text-accent"
                >
                  {email}
                </a>
                <a
                  href={telHref(phone)}
                  className="block text-lg font-semibold text-bone transition hover:text-accent sm:text-xl"
                >
                  {phone}
                </a>
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-2 sm:justify-end">
                {socials.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-semibold uppercase tracking-[0.16em] text-bone/45 transition hover:text-accent"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-pad flex flex-col gap-3 py-5 text-xs text-bone/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()}{' '}
            <span className="font-semibold text-accent">DUNE FRAME</span>. All Rights Reserved.
          </p>
          <p>
            Cinematic video production by{' '}
            <span className="font-semibold text-accent">DUNE FRAME</span>.
          </p>
        </div>
      </div>

      <button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-6 right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white shadow-lg transition hover:bg-[#ff6f3d] ${
          showTop ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
          <path
            d="M12 19V5M5 12l7-7 7 7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </footer>
  );
}
