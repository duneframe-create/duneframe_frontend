import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const categoryLabel = {
  Commercial: 'Commercial',
  Documentary: 'Documentary',
  MusicVideo: 'Music Video',
  Branding: 'Branding',
  Other: 'Other',
};

function resolveMedia(url) {
  if (!url) return null;
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('blob:')) return url;
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const origin = apiBase.replace(/\/api\/?$/, '');
  return `${origin}${url.startsWith('/') ? url : `/${url}`}`;
}

function resolvePreviewVideo(videoUrl) {
  if (!videoUrl) return null;
  if (videoUrl.startsWith('http') || videoUrl.startsWith('blob:')) return videoUrl;
  // Seed placeholder — use a free sample so hover preview works in development
  if (videoUrl === 'sample.mp4' || !videoUrl.includes('/')) {
    return 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4';
  }
  return resolveMedia(videoUrl);
}

export default function ProjectCard({ project }) {
  const image = resolveMedia(project.coverImage);
  const preview = resolvePreviewVideo(project.videoUrl);
  const videoRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const reduced = usePrefersReducedMotion();

  const onEnter = () => {
    setHovered(true);
    if (reduced || !preview || !videoRef.current) return;
    const playPromise = videoRef.current.play();
    if (playPromise?.catch) playPromise.catch(() => {});
  };

  const onLeave = () => {
    setHovered(false);
    if (!videoRef.current) return;
    videoRef.current.pause();
    videoRef.current.currentTime = 0;
  };

  return (
    <motion.div
      className="project-card"
      data-cursor="hover"
      whileHover={reduced ? undefined : { scale: 1.02 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <Link
        to={`/work/${project.slug}`}
        className="group block overflow-hidden bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[3/4]">
          {image ? (
            <img
              src={image}
              alt={project.title}
              className={`h-full w-full object-cover transition duration-700 ${
                hovered && preview ? 'opacity-0 scale-105' : 'opacity-100 group-hover:scale-105'
              }`}
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-bone/40">
              No image
            </div>
          )}

          {preview ? (
            <video
              ref={videoRef}
              className={`absolute inset-0 h-full w-full object-cover transition duration-500 ${
                hovered ? 'opacity-100' : 'opacity-0'
              }`}
              src={preview}
              muted
              loop
              playsInline
              preload="metadata"
            />
          ) : null}

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 transition group-hover:opacity-90" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-accent">
              {categoryLabel[project.category] || project.category}
            </p>
            <h3 className="text-xl font-bold leading-tight text-bone sm:text-2xl">{project.title}</h3>
            {project.client ? (
              <p className="mt-2 text-sm text-bone/60">{project.client}</p>
            ) : null}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
