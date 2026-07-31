import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import { fadeUpOnScroll } from '../lib/gsapSetup';
import { getServices } from '../lib/api';

const FALLBACK_SERVICES = [
  {
    title: 'Video productions',
    copy: 'End-to-end production for commercials, branded content, and campaign films — from treatment to final cut.',
  },
  {
    title: 'Documentary & stories',
    copy: 'Long-form and short-form storytelling that captures people, places, and process with cinematic restraint.',
  },
  {
    title: 'Music videos',
    copy: 'Visual worlds built around rhythm, performance, and light — designed to travel across platforms.',
  },
  {
    title: 'Brand films',
    copy: 'Identity-driven films that clarify positioning and help audiences feel who you are.',
  },
  {
    title: 'Content creation',
    copy: 'Flexible shoot packages for social, product drops, launches, and always-on brand channels.',
  },
];

export default function Services() {
  const pageRef = useRef(null);
  const [services, setServices] = useState(FALLBACK_SERVICES);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await getServices();
        if (!active) return;
        if (Array.isArray(data) && data.length) {
          setServices(
            data.map((item) => ({
              title: item.title || 'Service',
              copy: item.description || '',
            }))
          );
        }
      } catch {
        // Keep fallback list
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;
    const headings = root.querySelectorAll('[data-reveal-heading]');
    const tweens = fadeUpOnScroll(headings);
    return () => {
      tweens.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
    };
  }, [services]);

  return (
    <PageTransition>
      <section ref={pageRef} className="section-y container-pad pt-28 sm:pt-32">
        <p className="label-eyebrow mb-3">Services</p>
        <h1
          data-reveal-heading
          className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl"
        >
          Production services for brands that need visual impact
        </h1>
        <p className="mt-5 max-w-2xl text-bone/65">
          Whether you need a single hero film or a multi-asset campaign, we shape the concept, capture the
          footage, and finish with care.
        </p>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {services.map((service, index) => (
            <article
              key={`${service.title}-${index}`}
              className="border border-white/10 bg-white/[0.02] p-6 transition hover:border-accent/50 sm:p-8"
            >
              <p className="mb-6 text-sm text-bone/35">{String(index + 1).padStart(2, '0')}</p>
              <h2 data-reveal-heading className="text-2xl font-bold sm:text-3xl">
                {service.title}
              </h2>
              <p className="mt-3 text-bone/65">{service.copy}</p>
            </article>
          ))}
        </div>

        <div className="mt-14 rounded-3xl border border-white/10 bg-gradient-to-r from-zinc-900 to-black p-8 sm:p-12">
          <h2 data-reveal-heading className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to produce?
          </h2>
          <p className="mt-3 max-w-xl text-bone/65">
            Share your timeline, goals, and references — we&apos;ll come back with a clear production plan.
          </p>
          <Link to="/contact" className="btn-primary mt-8">
            Contact studio
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
