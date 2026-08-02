import { useEffect, useMemo, useRef, useState } from 'react';
import ProjectCard from '../components/ProjectCard';
import Loader from '../components/Loader';
import PageTransition from '../components/PageTransition';
import { getProjects } from '../lib/api';
import { fadeUpOnScroll, fadeUpStagger } from '../lib/gsapSetup';

const categories = ['All', 'Commercial', 'Documentary', 'MusicVideo', 'Branding'];

const categoryLabel = {
  All: 'All',
  Commercial: 'Commercial',
  Documentary: 'Documentary',
  MusicVideo: 'Music Video',
  Branding: 'Branding',
};

export default function Work() {
  const [projects, setProjects] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const pageRef = useRef(null);
  const gridRef = useRef(null);

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      setError('');
      try {
        const params = category === 'All' ? {} : { category };
        const { data } = await getProjects(params);
        if (active) setProjects(data || []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load projects');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [category]);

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
  }, []);

  useEffect(() => {
    if (loading || !gridRef.current) return undefined;

    const cards = gridRef.current.querySelectorAll('.project-card');
    const tween = fadeUpStagger(cards, {
      y: 48,
      scaleFrom: 0.96,
      stagger: 0.08,
      scrollTrigger: {
        trigger: gridRef.current,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });

    return () => {
      tween?.scrollTrigger?.kill();
      tween?.kill();
    };
  }, [loading, projects, category]);

  const countLabel = useMemo(
    () => `${projects.length} project${projects.length === 1 ? '' : 's'}`,
    [projects]
  );

  return (
    <PageTransition>
      <section ref={pageRef} className="section-y container-pad pt-28 sm:pt-32">
        <p className="label-eyebrow mb-3">Portfolio</p>
        <h1 data-reveal-heading className="text-4xl font-extrabold tracking-tight sm:text-6xl">
          Work
        </h1>
        <p className="mt-4 max-w-2xl text-bone/65">
          A selection of commercial, documentary, music, and brand films from recent productions.
        </p>

        <div className="mt-10 flex flex-wrap gap-2 sm:gap-3">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition sm:px-5 sm:text-sm ${
                category === item
                  ? 'bg-accent text-white'
                  : 'border border-white/15 text-bone/70 hover:border-accent hover:text-accent'
              }`}
            >
              {categoryLabel[item]}
            </button>
          ))}
        </div>

        <p className="mt-6 text-sm text-bone/40">{countLabel}</p>

        {loading ? <Loader label="Loading work" /> : null}
        {error ? <p className="mt-8 text-accent">{error}</p> : null}

        {!loading && !error ? (
          projects.length ? (
            <div ref={gridRef} className="mt-8 grid gap-5 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project._id} project={project} />
              ))}
            </div>
          ) : (
            <p className="mt-12 text-bone/50">No projects found in this category.</p>
          )
        ) : null}
      </section>
    </PageTransition>
  );
}
