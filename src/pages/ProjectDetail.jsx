import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Loader from '../components/Loader';
import PageTransition from '../components/PageTransition';
import { getProjectBySlug, getProjects } from '../lib/api';
import { fadeUpOnScroll } from '../lib/gsapSetup';
import { smoothScrollTo } from '../components/SmoothScroll';

const categoryLabel = {
  Commercial: 'Commercial',
  Documentary: 'Documentary',
  MusicVideo: 'Music Video',
  Branding: 'Branding',
  Other: 'Other',
};

function resolveMedia(url) {
  if (!url) return null;
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const origin = apiBase.replace(/\/api\/?$/, '');
  return `${origin}${url.startsWith('/') ? url : `/${url}`}`;
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [nextProject, setNextProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const pageRef = useRef(null);

  useEffect(() => {
    let active = true;
    smoothScrollTo(0, { immediate: true });

    (async () => {
      setLoading(true);
      setError('');
      try {
        const [{ data: current }, { data: all }] = await Promise.all([
          getProjectBySlug(slug),
          getProjects(),
        ]);

        if (!active) return;

        setProject(current);

        const list = all || [];
        const index = list.findIndex((item) => item.slug === slug);
        const next = index >= 0 ? list[(index + 1) % list.length] : null;
        setNextProject(next && next.slug !== slug ? next : null);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Project not found');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (loading || error || !project || !pageRef.current) return undefined;
    const headings = pageRef.current.querySelectorAll('[data-reveal-heading]');
    const tweens = fadeUpOnScroll(headings);
    return () => {
      tweens.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
    };
  }, [loading, error, project]);

  if (loading) {
    return (
      <PageTransition>
        <div className="pt-28">
          <Loader label="Loading project" />
        </div>
      </PageTransition>
    );
  }

  if (error || !project) {
    return (
      <PageTransition>
        <section className="container-pad section-y pt-28">
          <p className="text-accent">{error || 'Project not found'}</p>
          <Link to="/work" className="btn-outline mt-8">
            Back to work
          </Link>
        </section>
      </PageTransition>
    );
  }

  const cover = resolveMedia(project.coverImage);
  const gallery = (project.gallery || []).map(resolveMedia).filter(Boolean);

  return (
    <PageTransition>
      <article ref={pageRef}>
        <section className="relative min-h-[70vh] overflow-hidden pt-20">
          {cover ? (
            <img
              src={cover}
              alt={project.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-zinc-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-black/30" />
          <div className="container-pad relative z-10 flex min-h-[55vh] items-end pb-10 pt-28 sm:min-h-[70vh] sm:pb-12">
            <div>
              <p className="label-eyebrow mb-4">
                {categoryLabel[project.category] || project.category}
              </p>
              <h1
                data-reveal-heading
                className="max-w-4xl text-3xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl"
              >
                {project.title}
              </h1>
            </div>
          </div>
        </section>

        <section className="container-pad section-y">
          <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr]">
            <div>
              <p className="label-eyebrow mb-4">About the project</p>
              <p className="max-w-3xl whitespace-pre-line text-base leading-relaxed text-bone/75 sm:text-lg">
                {project.description || 'No description provided.'}
              </p>
              {project.videoUrl ? (
                <p className="mt-6 text-sm text-bone/45">
                  Video: <span className="text-bone/70">{project.videoUrl}</span>
                </p>
              ) : null}
            </div>

            <dl className="space-y-5 border border-white/10 p-6 sm:p-8">
              <div>
                <dt className="text-xs uppercase tracking-[0.16em] text-bone/40">Client</dt>
                <dd className="mt-1 text-lg font-semibold">{project.client || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.16em] text-bone/40">Year</dt>
                <dd className="mt-1 text-lg font-semibold">{project.year || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.16em] text-bone/40">Category</dt>
                <dd className="mt-1 text-lg font-semibold">
                  {categoryLabel[project.category] || project.category}
                </dd>
              </div>
            </dl>
          </div>

          {gallery.length ? (
            <div className="mt-16">
              <p className="label-eyebrow mb-6">Gallery</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gallery.map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt=""
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-20 flex flex-col gap-6 border-t border-white/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
            <Link
              to="/work"
              className="text-sm uppercase tracking-[0.16em] text-bone/60 hover:text-accent"
            >
              ← All work
            </Link>
            {nextProject ? (
              <Link to={`/work/${nextProject.slug}`} className="group text-right">
                <p className="text-xs uppercase tracking-[0.16em] text-bone/40">Next project</p>
                <p className="mt-1 text-xl font-bold group-hover:text-accent sm:text-2xl">
                  {nextProject.title} →
                </p>
              </Link>
            ) : null}
          </div>
        </section>
      </article>
    </PageTransition>
  );
}
