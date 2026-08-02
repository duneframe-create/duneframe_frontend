import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import PageTransition from '../components/PageTransition';
import CountUpStat from '../components/CountUpStat';
import TeamMemberCard from '../components/TeamMemberCard';
import { getTeam } from '../lib/api';
import { fadeUpOnScroll } from '../lib/gsapSetup';

const stats = [
  { label: 'Years active', value: 12, suffix: '+' },
  { label: 'Projects delivered', value: 480, suffix: '+' },
  { label: 'Happy clients', value: 160, suffix: '+' },
];

export default function About() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const pageRef = useRef(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { data } = await getTeam();
        if (active) setTeam(data || []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load team');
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

  return (
    <PageTransition>
      <div ref={pageRef}>
        <section className="section-y container-pad pt-28 sm:pt-32">
          <p className="label-eyebrow mb-3">About</p>
          <h1
            data-reveal-heading
            className="max-w-4xl text-4xl font-extrabold tracking-tight sm:text-6xl"
          >
            A production studio built for clarity, craft, and collaboration.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-bone/70">
            We partner with brands, agencies, and artists to turn ideas into films that feel intentional —
            from early concept through shoot day and final delivery. Our process is practical, creative,
            and focused on outcomes that look as good as they perform.
          </p>
        </section>

        <section className="border-y border-white/10 bg-black/40">
          <div className="container-pad grid gap-8 py-12 sm:grid-cols-3 sm:py-16">
            {stats.map((stat) => (
              <CountUpStat
                key={stat.label}
                value={stat.value}
                suffix={stat.suffix}
                label={stat.label}
              />
            ))}
          </div>
        </section>

        <section className="section-y container-pad">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="label-eyebrow mb-3">Team</p>
              <h2 data-reveal-heading className="text-3xl font-bold tracking-tight sm:text-5xl">
                People behind the frame
              </h2>
            </div>
            <Link
              to="/contact"
              className="text-sm font-semibold uppercase tracking-[0.16em] text-bone/70 hover:text-accent"
            >
              Join us →
            </Link>
          </div>

          {loading ? <Loader label="Loading team" /> : null}
          {error ? <p className="text-accent">{error}</p> : null}

          {!loading && !error ? (
            <div className="grid gap-6 pb-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {team.map((member) => (
                <TeamMemberCard key={member._id} member={member} href="/contact" />
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </PageTransition>
  );
}
