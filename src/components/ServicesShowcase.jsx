import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ensureGsap, shouldSkipMotion } from '../lib/gsapSetup';
import { getServices, mediaUrl } from '../lib/api';

const COLLAPSED_H = 300;
const EXPANDED_H = 440;

const FALLBACK_SERVICES = [
  {
    id: '01',
    title: 'Video productions',
    copy: 'An international digital design studio reimagining how people connect with brands.',
    video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  },
  {
    id: '02',
    title: 'Digital media',
    copy: 'We prioritize flexibility, streamlined processes, and creative that positively impacts your business.',
    video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  },
  {
    id: '03',
    title: 'Commercial',
    copy: 'We are dedicated to transforming businesses by providing expert consulting services.',
    video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  },
  {
    id: '04',
    title: 'Content creation',
    copy: 'We are a creative production company that specializes in crafting unique stories to help you better connect with your customers.',
    video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
  },
];

function mapService(item, index) {
  const n = String(index + 1).padStart(2, '0');
  return {
    id: n,
    title: item.title || 'Service',
    copy: item.description || item.copy || '',
    video: mediaUrl(item.videoUrl || item.video || ''),
  };
}

function ServiceCard({ item, active, onActivate }) {
  const rootRef = useRef(null);
  const videoRef = useRef(null);
  const bodyRef = useRef(null);
  const closedRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const body = bodyRef.current;
    const closed = closedRef.current;
    const video = videoRef.current;
    if (!root || !body || !closed) return;

    const { gsap } = ensureGsap();

    if (shouldSkipMotion()) {
      gsap.set(root, { height: active ? EXPANDED_H : COLLAPSED_H });
      gsap.set(body, { y: active ? 0 : 40, opacity: active ? 1 : 0 });
      gsap.set(closed, { y: active ? -40 : 0, opacity: active ? 0 : 1 });
      if (active && video) video.play()?.catch?.(() => {});
      else if (video) {
        video.pause();
        video.currentTime = 0;
      }
      return;
    }

    gsap.to(root, {
      height: active ? EXPANDED_H : COLLAPSED_H,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: true,
    });

    if (active) {
      gsap.to(closed, {
        y: -48,
        opacity: 0,
        duration: 0.35,
        ease: 'power2.in',
        overwrite: true,
      });
      gsap.fromTo(
        body,
        { y: 56, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power2.out',
          overwrite: true,
          delay: 0.05,
        }
      );
      if (video) {
        const play = video.play();
        if (play?.catch) play.catch(() => {});
      }
    } else {
      gsap.to(body, {
        y: 48,
        opacity: 0,
        duration: 0.28,
        ease: 'power2.in',
        overwrite: true,
      });
      gsap.fromTo(
        closed,
        { y: -48, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          ease: 'power2.out',
          overwrite: true,
          delay: 0.06,
        }
      );
      if (video) {
        video.pause();
        video.currentTime = 0;
      }
    }
  }, [active]);

  return (
    <article
      ref={rootRef}
      data-cursor="hover"
      onMouseEnter={onActivate}
      onFocus={onActivate}
      onClick={onActivate}
      className="relative flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-white p-5 shadow-sm sm:p-6"
      style={{ height: COLLAPSED_H }}
    >
      <div ref={closedRef} className="relative z-10 flex h-full flex-col">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
          {item.id}
        </span>
        <h3 className="mt-auto text-lg font-bold tracking-tight text-ink sm:text-xl">{item.title}</h3>
      </div>

      <div
        ref={bodyRef}
        className={`absolute inset-5 flex flex-col sm:inset-6 ${
          active ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        style={{ opacity: 0, transform: 'translateY(56px)' }}
        aria-hidden={!active}
      >
        <div className="min-h-0 flex-1 overflow-hidden rounded-xl bg-ink/5">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            src={item.video}
            muted
            loop
            playsInline
            preload="metadata"
          />
        </div>
        <p className="mt-3 line-clamp-3 shrink-0 text-sm leading-relaxed text-ink/60">{item.copy}</p>
        <Link
          to="/services"
          tabIndex={active ? 0 : -1}
          onClick={(e) => e.stopPropagation()}
          className="mt-3 inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-accent py-2 pl-5 pr-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#ff6f3d]"
        >
          Learn more
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm text-ink">
            →
          </span>
        </Link>
      </div>
    </article>
  );
}

function HeadingSwap({ text, subtitle }) {
  const wrapRef = useRef(null);
  const titleRef = useRef(null);
  const prevText = useRef(text);
  const first = useRef(true);

  useEffect(() => {
    const wrap = wrapRef.current;
    const titleEl = titleRef.current;
    if (!wrap || !titleEl) return;

    if (first.current) {
      first.current = false;
      prevText.current = text;
      return;
    }

    if (prevText.current === text) return;

    const outgoing = prevText.current;
    prevText.current = text;

    if (shouldSkipMotion()) {
      titleEl.textContent = text;
      return;
    }

    const { gsap } = ensureGsap();
    const restoring = text === 'Services';

    const clone = titleEl.cloneNode(true);
    clone.textContent = outgoing;
    clone.style.position = 'absolute';
    clone.style.left = '0';
    clone.style.right = '0';
    clone.style.top = '0';
    wrap.appendChild(clone);

    titleEl.textContent = text;

    if (restoring) {
      gsap.set(titleEl, { y: -56, opacity: 0 });
      gsap.set(clone, { y: 0, opacity: 1 });
      gsap
        .timeline({ onComplete: () => clone.remove() })
        .to(clone, { y: 56, opacity: 0, duration: 0.4, ease: 'power2.in' }, 0)
        .to(titleEl, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.06);
    } else {
      gsap.set(titleEl, { y: 56, opacity: 0 });
      gsap.set(clone, { y: 0, opacity: 1 });
      gsap
        .timeline({ onComplete: () => clone.remove() })
        .to(clone, { y: -56, opacity: 0, duration: 0.4, ease: 'power2.in' }, 0)
        .to(titleEl, { y: 0, opacity: 1, duration: 0.55, ease: 'power2.out' }, 0.06);
    }
  }, [text]);

  return (
    <div className="relative min-h-[7.5rem] overflow-hidden text-center">
      <div ref={wrapRef} className="relative">
        <h2
          ref={titleRef}
          className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl"
        >
          {text}
        </h2>
      </div>
      {subtitle ? (
        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-ink/55 sm:text-base">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

export default function ServicesShowcase() {
  const [services, setServices] = useState(FALLBACK_SERVICES);
  const [activeId, setActiveId] = useState(null);
  const active = services.find((s) => s.id === activeId);

  useEffect(() => {
    let activeFetch = true;
    (async () => {
      try {
        const { data } = await getServices();
        if (!activeFetch) return;
        if (Array.isArray(data) && data.length) {
          setServices(data.map(mapService));
        }
      } catch {
        // Keep fallback list
      }
    })();
    return () => {
      activeFetch = false;
    };
  }, []);

  return (
    <section className="bg-[#f3f3f3] text-ink">
      <div className="mx-auto w-full max-w-[90rem] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        <div className="mb-8 flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-ink" aria-hidden />
            What we do
          </p>
          <Link
            to="/services"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/55 transition hover:text-accent"
          >
            View all services →
          </Link>
        </div>

        <div className="mb-10 sm:mb-12">
          <HeadingSwap
            text={active ? active.title : 'Services'}
            subtitle={
              active
                ? null
                : 'We offer a full range of video services tailored to businesses of all sizes, including:'
            }
          />
        </div>

        <div
          className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5"
          style={{ minHeight: EXPANDED_H }}
          onMouseLeave={() => setActiveId(null)}
        >
          {services.map((item) => (
            <ServiceCard
              key={item.id}
              item={item}
              active={activeId === item.id}
              onActivate={() => setActiveId(item.id)}
            />
          ))}
        </div>
      </div>

      <div className="border-t border-ink/10 bg-ink">
        <div className="mx-auto flex w-full max-w-[90rem] items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bone/70">Portfolio</p>
          <Link
            to="/work"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-bone/70 transition hover:text-accent"
          >
            View our work →
          </Link>
        </div>
      </div>
    </section>
  );
}
