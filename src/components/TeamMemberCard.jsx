import { Link } from 'react-router-dom';
import { mediaUrl } from '../lib/api';

export default function TeamMemberCard({ member, href = '/about' }) {
  const photo = mediaUrl(member.photo);
  const quote = (member.quote || member.bio || 'Enjoy the process').trim();

  return (
    <article className="group relative aspect-[3/4] overflow-visible">
      <div className="absolute inset-0 overflow-hidden rounded-[10px] bg-ink">
        {photo ? (
          <img
            src={photo}
            alt={member.name}
            className="absolute inset-0 h-full w-full object-cover transition duration-500 ease-out [@media(hover:hover)]:group-hover:scale-105 [@media(hover:hover)]:group-hover:blur-[10px] [@media(hover:hover)]:group-hover:brightness-[0.45]"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 bg-zinc-800 transition duration-500 [@media(hover:hover)]:group-hover:brightness-50" />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/55 transition duration-500 [@media(hover:hover)]:group-hover:opacity-0" />
        <div className="pointer-events-none absolute inset-0 bg-black/55 opacity-0 transition duration-500 [@media(hover:hover)]:group-hover:opacity-100" />

        <p className="absolute left-4 top-4 z-10 text-[12px] font-medium text-white/95 transition duration-500 sm:left-6 sm:top-6 sm:text-[13px] [@media(hover:hover)]:group-hover:pointer-events-none [@media(hover:hover)]:group-hover:opacity-0">
          {member.role}
        </p>
        <h3 className="absolute bottom-4 left-4 z-10 max-w-[85%] text-[1.15rem] font-bold leading-tight tracking-tight text-white transition duration-500 sm:bottom-6 sm:left-6 sm:text-2xl [@media(hover:hover)]:group-hover:pointer-events-none [@media(hover:hover)]:group-hover:opacity-0">
          {member.name}
        </h3>

        <div className="absolute inset-x-0 bottom-10 z-10 flex flex-col items-center px-4 opacity-0 transition duration-500 sm:bottom-12 sm:px-5 [@media(hover:hover)]:group-hover:opacity-100">
          <p className="text-center text-base font-bold leading-snug tracking-tight text-white sm:text-xl">
            &ldquo;{quote.replace(/^["“]|["”]$/g, '')}&rdquo;
          </p>
        </div>
      </div>

      {/* CTA always visible on phone/tablet; desktop hover-only */}
      <Link
        to={href}
        aria-label={`View more about ${member.name}`}
        className="absolute bottom-0 left-1/2 z-20 flex h-10 w-10 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-accent text-white opacity-100 shadow-md transition duration-500 hover:bg-[#ff6f3d] sm:h-11 sm:w-11 lg:opacity-0 lg:[@media(hover:hover)]:group-hover:opacity-100"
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
