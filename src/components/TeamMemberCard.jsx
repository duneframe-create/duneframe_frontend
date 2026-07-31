import { Link } from 'react-router-dom';
import { mediaUrl } from '../lib/api';

export default function TeamMemberCard({ member, href = '/about' }) {
  const photo = mediaUrl(member.photo);
  const quote = (member.quote || member.bio || 'Enjoy the process').trim();

  return (
    <article className="group relative aspect-[3/4] overflow-visible">
      <div className="absolute inset-0 overflow-hidden rounded-[1.25rem] bg-ink sm:rounded-[1.35rem]">
        {photo ? (
          <img
            src={photo}
            alt={member.name}
            className="absolute inset-0 h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105 group-hover:blur-[10px] group-hover:brightness-[0.45]"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 bg-zinc-800 transition duration-500 group-hover:brightness-50" />
        )}

        {/* Default: soft top/bottom for text legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/55 transition duration-500 group-hover:opacity-0" />
        {/* Hover: heavier veil */}
        <div className="pointer-events-none absolute inset-0 bg-black/55 opacity-0 transition duration-500 group-hover:opacity-100" />

        <p className="absolute left-5 top-5 z-10 text-[13px] font-medium text-white/95 transition duration-500 group-hover:pointer-events-none group-hover:opacity-0 sm:left-6 sm:top-6">
          {member.role}
        </p>
        <h3 className="absolute bottom-5 left-5 z-10 max-w-[85%] text-[1.35rem] font-bold leading-tight tracking-tight text-white transition duration-500 group-hover:pointer-events-none group-hover:opacity-0 sm:bottom-6 sm:left-6 sm:text-2xl">
          {member.name}
        </h3>

        <div className="absolute inset-x-0 bottom-10 z-10 flex flex-col items-center px-5 opacity-0 transition duration-500 group-hover:opacity-100 sm:bottom-12">
          <p className="text-center text-lg font-bold leading-snug tracking-tight text-white sm:text-xl">
            &ldquo;{quote.replace(/^["“]|["”]$/g, '')}&rdquo;
          </p>
        </div>
      </div>

      <Link
        to={href}
        aria-label={`View more about ${member.name}`}
        className="absolute bottom-0 left-1/2 z-20 flex h-11 w-11 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-accent text-white opacity-0 shadow-md transition duration-500 group-hover:opacity-100 hover:bg-[#ff6f3d]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
          <path
            d="M5 12h12m0 0-5-5m5 5-5 5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>
    </article>
  );
}
