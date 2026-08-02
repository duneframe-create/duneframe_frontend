import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import PageTransition from '../components/PageTransition';
import ProjectFeatureRow from '../components/ProjectFeatureRow';
import CountUpStat from '../components/CountUpStat';
import ServicesShowcase from '../components/ServicesShowcase';
import AwardsCarousel from '../components/AwardsCarousel';
import TestimonialDrag from '../components/TestimonialDrag';
import TeamMemberCard from '../components/TeamMemberCard';
import { getHome, mediaUrl } from '../lib/api';
import { ensureGsap, fadeUpOnScroll, fadeUpStagger, shouldSkipMotion } from '../lib/gsapSetup';
import { useInteractiveHover } from '../hooks/useInteractiveHover';

const stats = [
  { value: 25, suffix: '+', label: 'years in business' },
  { value: 3, suffix: 'K+', label: 'videos created' },
  { value: 1, suffix: 'B+', label: 'views archived for clients' },
  { value: 99, suffix: '%', label: 'satisfied customers' },
];

function PrincipleIcon({ name }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  if (name === 'target') {
    return (
      <svg viewBox="0 0 24 24" className="h-10 w-10 sm:h-11 sm:w-11" aria-hidden {...common}>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (name === 'bulb') {
    return (
      <svg viewBox="0 0 24 24" className="h-10 w-10 sm:h-11 sm:w-11" aria-hidden {...common}>
        <path d="M9 18h6" />
        <path d="M10 21h4" />
        <path d="M12 3a6 6 0 0 0-3.5 10.7c.6.5 1 1.2 1.1 2h4.8c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z" />
      </svg>
    );
  }
  if (name === 'thumb') {
    return (
      <svg viewBox="0 0 24 24" className="h-10 w-10 sm:h-11 sm:w-11" aria-hidden {...common}>
        <path d="M14 9V5a2 2 0 0 0-2-2l-4 9v9h9.3a2 2 0 0 0 2-1.7l1.2-7A2 2 0 0 0 18.5 9H14z" />
        <path d="M6 12v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h2z" />
      </svg>
    );
  }
  if (name === 'phone') {
    return (
      <svg viewBox="0 0 24 24" className="h-10 w-10 sm:h-11 sm:w-11" aria-hidden {...common}>
        <rect x="7" y="2" width="10" height="20" rx="2" />
        <path d="M11 18h2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-10 w-10 sm:h-11 sm:w-11" aria-hidden {...common}>
      <path d="M15 8.5V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1.5" />
      <path d="m15 9.5 5.2-3.1a1 1 0 0 1 1.5.9v9.4a1 1 0 0 1-1.5.9L15 14.5" />
    </svg>
  );
}

function PrincipleCard({ item }) {
  const { active, hoverProps } = useInteractiveHover({ toggleOnTouch: true });

  return (
    <article
      {...hoverProps}
      className={`flex aspect-[1.75/1] min-h-[140px] cursor-pointer flex-col justify-between rounded-[10px] bg-[#f0f0f0] p-5 transition duration-300 ease-out sm:min-h-[150px] sm:p-6 ${
        active ? '-translate-y-2 shadow-lg' : ''
      } hover:-translate-y-2 hover:shadow-lg active:-translate-y-2 active:shadow-lg`}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{item.title}</h3>
        <span className="shrink-0 text-ink">
          <PrincipleIcon name={item.icon} />
        </span>
      </div>
      <p className="mt-4 w-full text-[13px] leading-relaxed text-ink/50">{item.copy}</p>
    </article>
  );
}

function ClientTile({ name }) {
  const { active, hoverProps } = useInteractiveHover({ toggleOnTouch: true });

  return (
    <button
      type="button"
      {...hoverProps}
      className={`flex aspect-square items-center justify-center rounded-[10px] bg-white px-2 text-center text-base font-bold tracking-wide transition duration-300 sm:text-lg md:text-xl ${
        active ? 'bg-accent text-white shadow-md' : 'text-ink/70'
      } hover:bg-accent hover:text-white hover:shadow-md active:bg-accent active:text-white active:shadow-md`}
    >
      {name}
    </button>
  );
}

function BlogPostCard({ post, featured }) {
  const { active, hoverProps } = useInteractiveHover({ toggleOnTouch: true });

  return (
    <article
      {...hoverProps}
      className={`group flex cursor-pointer flex-col ${featured ? 'sm:col-span-2 lg:col-span-2' : 'lg:col-span-1'}`}
    >
      <div
        className={`w-full overflow-hidden rounded-[10px] bg-ink/5 ${
          featured
            ? 'aspect-[16/10] lg:h-[420px] lg:aspect-auto'
            : 'aspect-[16/10] lg:h-[220px] lg:aspect-auto'
        }`}
      >
        <img
          src={post.image}
          alt=""
          className={`h-full w-full object-cover transition duration-700 ${
            active ? 'scale-[1.03]' : ''
          } group-hover:scale-[1.03]`}
          loading="lazy"
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-[13px] text-ink/45">{post.date}</p>
        <span className="shrink-0 rounded-md bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
          {post.tag}
        </span>
      </div>

      <h3
        className={`mt-3 w-fit font-bold leading-snug tracking-tight underline decoration-1 underline-offset-[6px] transition-[text-decoration-color] duration-300 ${
          active ? 'decoration-accent' : 'decoration-transparent'
        } hover:decoration-accent ${
          featured ? 'text-2xl sm:text-[1.7rem]' : 'text-lg sm:text-xl'
        }`}
      >
        {post.title}
      </h3>
    </article>
  );
}

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [team, setTeam] = useState([]);
  const [principles, setPrinciples] = useState([]);
  const [awards, setAwards] = useState([]);
  const [clients, setClients] = useState([]);
  const [clientAvatars, setClientAvatars] = useState([]);
  const [clientsCount, setClientsCount] = useState('');
  const [testimonials, setTestimonials] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [heroVideoUrl, setHeroVideoUrl] = useState('');
  const [heroPosterUrl, setHeroPosterUrl] = useState('');
  const [introImages, setIntroImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const pageRef = useRef(null);
  const heroSectionRef = useRef(null);
  const heroLine1Ref = useRef(null);
  const heroLine2Ref = useRef(null);
  const heroMetaRef = useRef(null);
  const projectsRef = useRef(null);

  useEffect(() => {
    let active = true;

    const applyHome = (data) => {
      if (!active || !data) return false;

      setProjects((data.projects || []).slice(0, 4));
      setTeam((data.team || []).slice(0, 4));

      if (Array.isArray(data.principles) && data.principles.length) {
        setPrinciples(
          data.principles.map((item) => ({
            title: item.title || 'Principle',
            copy: item.description || '',
            icon: item.icon || 'target',
          }))
        );
      }
      if (Array.isArray(data.awards) && data.awards.length) {
        setAwards(data.awards);
      }
      if (Array.isArray(data.partners) && data.partners.length) {
        setClients(data.partners.map((p) => p.name));
      }
      if (Array.isArray(data.testimonials) && data.testimonials.length) {
        setTestimonials(
          data.testimonials.map((t) => ({
            quote: t.quote,
            name: t.name,
            role: t.role || '',
          }))
        );
      }
      if (Array.isArray(data.posts) && data.posts.length) {
        setBlogPosts(
          data.posts.map((p) => ({
            tag: p.tag || '',
            title: p.title,
            date: p.date || '',
            image: mediaUrl(p.image),
          }))
        );
      }
      if (data.settings) {
        const settings = data.settings;
        if (settings.clientsCount) setClientsCount(settings.clientsCount);
        if (Array.isArray(settings.partnerAvatars) && settings.partnerAvatars.length) {
          setClientAvatars(settings.partnerAvatars.map((src) => mediaUrl(src)));
        }
        if (settings.heroVideoUrl) {
          setHeroVideoUrl(mediaUrl(settings.heroVideoUrl));
        }
        if (settings.heroPosterUrl) {
          setHeroPosterUrl(mediaUrl(settings.heroPosterUrl));
        }
        if (Array.isArray(settings.introImages) && settings.introImages.length) {
          setIntroImages(settings.introImages.map((src) => mediaUrl(src)));
        }
      }
      return true;
    };

    (async () => {
      try {
        const prefetched = await window.__HOME_PREFETCH__;
        if (applyHome(prefetched)) return;

        const { data } = await getHome();
        applyHome(data);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load homepage content');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    const section = heroSectionRef.current;
    const line1 = heroLine1Ref.current;
    const line2 = heroLine2Ref.current;
    const meta = heroMetaRef.current;
    if (!root || !section || !line1 || !line2) return undefined;

    const { gsap } = ensureGsap();
    const heroTweens = [];

    if (shouldSkipMotion()) {
      gsap.set([line1, line2, meta], { clearProps: 'all', opacity: 1, x: 0 });
    } else {
      // Start centered → drift slightly apart on scroll (subtle + smooth)
      const lineScroll = {
        trigger: section,
        start: 'top top',
        end: '55% top',
        scrub: 1.1,
      };

      heroTweens.push(
        gsap.fromTo(
          line1,
          { x: 0 },
          {
            x: '-4vw',
            ease: 'power1.out',
            scrollTrigger: lineScroll,
          }
        ),
        gsap.fromTo(
          line2,
          { x: 0 },
          {
            x: '4vw',
            ease: 'power1.out',
            scrollTrigger: { ...lineScroll },
          }
        )
      );

      if (meta) {
        gsap.set(meta, { opacity: 1, y: 0 });
      }
    }

    const headings = root.querySelectorAll('[data-reveal-heading]');
    const headingTweens = fadeUpOnScroll(headings);

    return () => {
      [...heroTweens, ...headingTweens].forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
    };
  }, []);

  useEffect(() => {
    if (loading || !projectsRef.current) return undefined;

    const { ScrollTrigger } = ensureGsap();
    const cards = projectsRef.current.querySelectorAll('.project-card');
    const tween = fadeUpStagger(cards, {
      y: 56,
      scaleFrom: 1,
      stagger: 0.12,
      clearProps: 'transform',
      scrollTrigger: {
        trigger: projectsRef.current,
        start: 'top 78%',
        toggleActions: 'play none none none',
      },
      onComplete: () => ScrollTrigger.refresh(),
    });

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 200);

    return () => {
      window.clearTimeout(refreshTimer);
      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }, [loading, projects]);

  return (
    <PageTransition>
      <div ref={pageRef}>
        {/* HERO — dark, centered title, subtle drift on scroll */}
        <section ref={heroSectionRef} className="relative h-[140vh] bg-ink">
          <div className="sticky top-0 flex h-screen flex-col overflow-hidden">
            <div className="absolute inset-0">
              {heroVideoUrl ? (
                <video
                  key={heroVideoUrl}
                  className="h-full w-full object-cover opacity-55"
                  src={heroVideoUrl}
                  poster={heroPosterUrl || undefined}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
              ) : heroPosterUrl ? (
                <img
                  src={heroPosterUrl}
                  alt=""
                  className="h-full w-full object-cover opacity-55"
                />
              ) : (
                <div className="h-full w-full bg-ink" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/30" />
            </div>

            {/* Title — isolated overflow so bottom bar never gets clipped */}
            <div className="relative z-10 flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-x-hidden px-4">
              <h1 className="w-full max-w-full text-center font-extrabold lowercase leading-[0.88] tracking-tighter text-bone">
                <span
                  ref={heroLine1Ref}
                  className="block will-change-transform text-[clamp(2.75rem,13vw,11rem)]"
                >
                  a video
                </span>
                <span
                  ref={heroLine2Ref}
                  className="block will-change-transform text-[clamp(2.75rem,13vw,11rem)]"
                >
                  agency
                </span>
              </h1>
            </div>

            {/* Bottom bar — full readable copy + clutch (matches reference) */}
            <div ref={heroMetaRef} className="relative z-10 w-full shrink-0">
              <div className="container-pad border-t border-white/20 py-6 sm:py-8">
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-12">
                  <p className="max-w-xl text-left text-sm leading-relaxed text-bone/85 sm:max-w-2xl sm:text-[15px]">
                    Your story comes alive with amazing visuals wrapped up in top-notch animation
                    video production and engaging storytelling.
                  </p>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="rounded-full border border-white/15 bg-black/55 px-4 py-2.5 backdrop-blur-sm">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-bone/55">
                        Clutch average rating
                      </p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <span className="text-sm font-bold text-bone">4.9 out of 5</span>
                        <span className="text-[11px] text-red-500" aria-hidden>
                          ★★★★★
                        </span>
                      </div>
                    </div>
                    <Link
                      to="/work"
                      data-cursor="hover"
                      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-bone text-lg text-ink transition hover:bg-accent hover:text-white"
                      aria-label="Explore work"
                    >
                      →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTRO — light (not full-bleed; text indented like Framek SS) */}
        <section className="bg-white text-ink">
            <div className="mx-auto w-full max-w-[90rem] px-5 py-16 sm:px-8 sm:py-18 md:px-10 md:py-20 lg:px-10 lg:py-28">
            {/* Label stays left; copy block sits on the right half */}
            <div className="mb-6">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-ink" aria-hidden />
                Introduction
              </p>
            </div>

            <div className="md:pl-[12%] lg:pl-[28%]">
              <h2
                data-reveal-heading
                className="w-full text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-4xl md:text-[2.35rem] lg:text-[2.65rem]"
              >
                We&apos;re a creative video agency that helps corporations and brands find their
                voice and connect with their target audience.
              </h2>

              <Link
                to="/about"
                data-cursor="hover"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-accent py-2 pl-6 pr-2 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#ff6f3d]"
              >
                Meet our team
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-base text-ink">
                  →
                </span>
              </Link>

              <div className="mt-14 border-t border-ink/10 pt-12">
                <div className="grid gap-10 sm:grid-cols-2 sm:gap-10">
                  <article className="flex gap-4 sm:gap-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ink/15 text-xl">
                      ★
                    </div>
                    <div>
                      <h3 className="text-xl font-bold tracking-tight">Award winning projects</h3>
                      <p className="mt-3 text-sm leading-relaxed text-ink/55 sm:text-[15px]">
                        We work closely with our clients to understand their goals and expectations to
                        deliver video content that exceeds their expectations.
                      </p>
                    </div>
                  </article>
                  <article className="flex gap-4 sm:gap-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ink/15 text-xl">
                      ◉
                    </div>
                    <div>
                      <h3 className="text-xl font-bold tracking-tight">Best quality products</h3>
                      <p className="mt-3 text-sm leading-relaxed text-ink/55 sm:text-[15px]">
                        We understand that each client has unique needs and requirements, and we work
                        tirelessly to ensure that they are happy with the final product we create.
                      </p>
                    </div>
                  </article>
                </div>
              </div>
            </div>

            {/* Images span the content container only (not viewport edge-to-edge) */}
            <div className="mt-12 grid gap-4 sm:mt-14 sm:grid-cols-3 sm:gap-5">
              {introImages.map((src, index) => (
                <div
                  key={`${index}-${src}`}
                  className="aspect-[5/4] overflow-hidden rounded-[10px] bg-ink/5"
                >
                  <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SERVICES — interactive video cards (Framek-style) */}
        <ServicesShowcase />

        {/* PROJECTS — dark (Framek trapezoid cards) */}
        <section className="bg-[#2a2a2a] text-bone">
          <div className="mx-auto w-full max-w-[90rem] px-5 py-16 sm:px-8 sm:py-18 md:px-10 md:py-20 lg:px-10 lg:py-24">
            <div className="mb-12 text-center sm:mb-14 md:mb-16">
              <h2
                data-reveal-heading
                className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-5xl lg:text-6xl"
              >
                Projects
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-bone/55 sm:text-base">
                Well-crafted videos that tend to our customer&apos;s purpose. Explore a selection of
                our finest videos.
              </p>
            </div>

            {loading ? <Loader label="Loading projects" /> : null}
            {error ? <p className="text-accent">{error}</p> : null}

            {!loading && !error ? (
              <div ref={projectsRef} className="flex flex-col gap-4 sm:gap-5">
                {projects.map((project) => (
                  <ProjectFeatureRow key={project._id} project={project} />
                ))}
              </div>
            ) : null}

            <div className="mt-14 text-center">
              <Link to="/work" className="btn-outline !border-bone/40">
                View all work
              </Link>
            </div>
          </div>
        </section>

        {/* PRINCIPLES + STATS — light (Framek-style) */}
        <section className="bg-white text-ink">
          <div className="section-y container-pad">
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {/* Same footprint as one principle card */}
              <div className="flex min-h-[140px] flex-col justify-between sm:min-h-[160px] md:min-h-[180px] lg:aspect-[1.75/1] lg:pr-2">
                <div>
                  <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-ink" aria-hidden />
                    Our principles
                  </p>
                  <h2
                    data-reveal-heading
                    className="text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl md:text-[2.5rem]"
                  >
                    Committed to turning your ideas into reality
                  </h2>
                </div>
                <Link
                  to="/contact"
                  className="mt-6 inline-flex w-fit items-center gap-2.5 rounded-full bg-accent py-1.5 pl-5 pr-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#ff6f3d]"
                >
                  Get a quote
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-accent">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden>
                      <path
                        d="M5 12h14M13 6l6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </Link>
              </div>

              {principles.map((item, index) => (
                <PrincipleCard key={`${item.title}-${index}`} item={item} />
              ))}
            </div>

            <div className="mt-16 grid gap-10 border-t border-ink/10 pt-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-8">
              {stats.map((stat) => (
                <CountUpStat
                  key={stat.label}
                  value={stat.value}
                  suffix={stat.suffix}
                  label={stat.label}
                  theme="principles"
                />
              ))}
            </div>
          </div>
        </section>

        {/* AWARDS — full-bleed right carousel */}
        <section className="bg-[#f3f3f3] text-ink">
          <div className="section-y overflow-hidden">
            <div className="container-pad mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between lg:mb-14">
              <div>
                <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-ink" aria-hidden />
                  Our achievements
                </p>
                <h2
                  data-reveal-heading
                  className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
                >
                  Awards
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-ink/50 md:pb-2 md:text-right">
                Efforts to receive worthy rewards, awards & recognition help us affirm our brand.
              </p>
            </div>

            <div className="pl-5 sm:pl-8 md:pl-10 lg:pl-[max(3rem,calc((100vw-90rem)/2+3rem))]">
              <AwardsCarousel awards={awards} />
            </div>
          </div>
        </section>

        {/* TEAM — light (Framek-style) */}
        <section className="bg-white text-ink">
          <div className="section-y container-pad">
            <div className="mb-6 flex items-center justify-between gap-4">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-ink" aria-hidden />
                Our people
              </p>
              <Link
                to="/about"
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:text-accent"
              >
                Join us now &gt;
              </Link>
            </div>

            <div className="mb-12 text-center">
              <h2
                data-reveal-heading
                className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
              >
                Team
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm text-ink/50 sm:text-base">
                We&apos;re a team of highly experienced specialists and genuine collaborators.
              </p>
            </div>

            {loading ? <Loader label="Loading team" /> : null}

            <div className="grid gap-4 pb-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
              {team.map((member) => (
                <TeamMemberCard key={member._id} member={member} href="/about" />
              ))}
            </div>
          </div>
        </section>

        {/* CLIENTS — light (Framek-style) */}
        <section className="bg-[#f5f5f5] text-ink">
          <div className="section-y container-pad">
            <div className="mb-14 grid items-stretch gap-8 md:grid-cols-[0.9fr_1.2fr] md:gap-10 lg:grid-cols-[0.85fr_1.4fr] lg:gap-12">
              <div>
                <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-ink" aria-hidden />
                  Our partners
                </p>
                <h2
                  data-reveal-heading
                  className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-8xl"
                >
                  Clients
                </h2>

                <div className="mt-8 flex items-center">
                  <div className="flex -space-x-3">
                    {clientAvatars.map((src) => (
                      <img
                        key={src}
                        src={src}
                        alt=""
                        className="h-11 w-11 rounded-full border-2 border-[#f5f5f5] object-cover"
                        loading="lazy"
                      />
                    ))}
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-lg font-semibold text-white">
                      +
                    </span>
                  </div>
                </div>
                <p className="mt-4 text-sm text-ink/55">
                  {clientsCount ? (
                    <>
                      More than <span className="font-bold text-ink">{clientsCount}</span> happy clients
                    </>
                  ) : null}
                </p>
              </div>

              {testimonials.length ? (
                <TestimonialDrag
                  items={testimonials}
                  index={testimonialIndex}
                  onChange={setTestimonialIndex}
                />
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-0.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 md:gap-1">
              {clients.map((name) => (
                <ClientTile key={name} name={name} />
              ))}
            </div>
          </div>
        </section>

        {/* BLOG — light (Framek-style, match SS) */}
        <section className="bg-white text-ink">
          <div className="section-y container-pad">
            <div className="mb-10 flex items-center justify-between gap-4 border-b border-ink/10 pb-4">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-ink" aria-hidden />
                Latest news
              </p>
              <Link
                to="/work"
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:text-accent"
              >
                View all posts &gt;
              </Link>
            </div>

            <div className="mb-14 text-center">
              <h2
                data-reveal-heading
                className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
              >
                Blog
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-ink/50 sm:text-[15px]">
                Stay ahead with actionable insights, expert advice, and practical strategies for
                digital success.
              </p>
            </div>

            {/* SS: featured = 2 cols, two small = 1 col each; equal image height */}
            <div className="grid grid-cols-1 items-start gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {blogPosts.map((post, i) => (
                <BlogPostCard key={`${post.title}-${i}`} post={post} featured={i === 0} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
