import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ensureGsap, shouldSkipMotion } from '../lib/gsapSetup';
import { mediaUrl } from '../lib/api';

function resolvePreviewVideo(videoUrl) {
  if (!videoUrl) {
    return 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4';
  }
  if (videoUrl.startsWith('http') || videoUrl.startsWith('blob:')) return videoUrl;
  if (videoUrl === 'sample.mp4' || !videoUrl.includes('/')) {
    return 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4';
  }
  return mediaUrl(videoUrl);
}

const categoryLabel = {
  Commercial: 'Commercial',
  Documentary: 'Documentary',
  MusicVideo: 'Music Video',
  Branding: 'Branding',
  Other: 'Other',
};

/**
 * start  → top full, bottom narrow, -30°
 * middle → top & bottom full, 0°
 * end    → bottom full, top narrow, +30°
 */
function poseFromProgress(progress) {
  const n = Math.max(-1, Math.min(1, (progress - 0.5) * 2));
  const curved = Math.sign(n) * Math.pow(Math.abs(n), 1.35);
  const angle = curved * 45;

  const maxInset = 8; // % — how narrow the short edge gets
  const amount = Math.abs(curved) * maxInset;

  let topInset = 0;
  let bottomInset = 0;
  if (n < 0) {
    // start: w-full top, narrow bottom
    bottomInset = amount;
  } else if (n > 0) {
    // end: w-full bottom, narrow top
    topInset = amount;
  }

  return { angle, topInset, bottomInset };
}

function applyCardPose(el, { angle, topInset, bottomInset }) {
  const rad = (angle * Math.PI) / 180;
  const z = -Math.abs(angle) * 2.2;
  const y = Math.sin(rad) * 10;
  const shade = 0.18 + (Math.abs(angle) / 30) * 0.22;

  el.style.transform = `translate3d(0, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${angle.toFixed(3)}deg)`;
  el.style.clipPath = `polygon(${topInset}% 0%, ${100 - topInset}% 0%, ${100 - bottomInset}% 100%, ${bottomInset}% 100%)`;
  el.style.boxShadow = `0 ${(18 + Math.abs(angle) * 0.35).toFixed(1)}px ${(40 + Math.abs(angle)).toFixed(1)}px rgba(0,0,0,${shade.toFixed(3)})`;
}

export default function ProjectFeatureRow({ project }) {
  const image = mediaUrl(project.coverImage);
  const preview = resolvePreviewVideo(project.videoUrl);
  const rootRef = useRef(null);
  const shapeRef = useRef(null);
  const videoRef = useRef(null);
  const detailRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const shape = shapeRef.current;
    if (!root || !shape) return undefined;

    const { gsap } = ensureGsap();

    if (shouldSkipMotion()) {
      applyCardPose(shape, { angle: 0, topInset: 0, bottomInset: 0 });
      return undefined;
    }

    gsap.set(shape, { transformPerspective: 1400, force3D: true });

    const proxy = { p: 0 };

    const tween = gsap.to(proxy, {
      p: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.25,
      },
      onUpdate: () => applyCardPose(shape, poseFromProgress(proxy.p)),
    });

    const st = tween.scrollTrigger;
    if (st) applyCardPose(shape, poseFromProgress(st.progress));

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(shape, { clearProps: 'transform,boxShadow,clipPath' });
    };
  }, []);

  useEffect(() => {
    const detail = detailRef.current;
    const video = videoRef.current;
    if (!detail) return;

    const { gsap } = ensureGsap();

    if (shouldSkipMotion()) {
      gsap.set(detail, { y: hovered ? 0 : 24, opacity: hovered ? 1 : 0 });
    } else if (hovered) {
      gsap.fromTo(
        detail,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: 'power2.out', overwrite: true }
      );
    } else {
      gsap.to(detail, {
        y: 20,
        opacity: 0,
        duration: 0.35,
        ease: 'power2.inOut',
        overwrite: true,
      });
    }

    if (!video) return;

    if (hovered) {
      video.muted = true;
      const play = video.play();
      if (play?.catch) play.catch(() => {});
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }, [hovered]);

  const handleEnter = () => {
    setHovered(true);
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const play = video.play();
    if (play?.catch) play.catch(() => {});
  };

  const handleLeave = () => {
    setHovered(false);
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
  };

  const cat = categoryLabel[project.category] || project.category || 'Project';
  const year = project.year || '';

  return (
    <article
      ref={rootRef}
      className="project-card relative mx-auto w-full max-w-[90rem]"
      style={{ perspective: '1400px', perspectiveOrigin: '50% 45%' }}
      data-cursor="hover"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <div
        ref={shapeRef}
        className="relative h-[480px] overflow-hidden rounded-[1.35rem] bg-zinc-900 sm:h-[560px] lg:h-[640px]"
        style={{
          transformOrigin: 'center center',
          transformStyle: 'preserve-3d',
          willChange: 'transform, clip-path',
          backfaceVisibility: 'hidden',
          clipPath: 'polygon(0% 0%, 100% 0%, 92% 100%, 8% 100%)',
        }}
      >
        {image ? (
          <img
            src={image}
            alt={project.title}
            className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out ${
              hovered ? 'scale-[1.05]' : 'scale-100'
            }`}
            loading="lazy"
          />
        ) : null}

        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
          src={preview}
          muted
          loop
          playsInline
          preload="auto"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/15" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/55 via-transparent to-transparent" />

        <div className="absolute bottom-0 left-0 z-10 max-w-lg p-6 sm:p-8 lg:p-10">
          <h3 className="text-3xl font-extrabold leading-[1.05] tracking-tight text-bone sm:text-4xl lg:text-5xl">
            {project.title}
          </h3>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-bone/65">
            {cat}
            {year ? ` · ${year}` : ''}
          </p>
        </div>

        <div
          ref={detailRef}
          className="absolute right-0 top-0 z-10 flex h-full max-w-sm flex-col justify-start p-6 pt-10 sm:p-8 sm:pt-12 lg:p-10"
          style={{ opacity: 0, transform: 'translateY(28px)' }}
          aria-hidden={!hovered}
        >
          <p className="text-sm leading-relaxed text-bone/90 sm:text-[15px]">
            {project.description ||
              'After a global pandemic destroys civilization, a hardened survivor takes charge of a 14-year-old girl who may be humanity’s last hope.'}
          </p>
          <Link
            to={`/work/${project.slug}`}
            className="mt-6 inline-flex w-fit items-center justify-center rounded-full border border-bone/60 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-bone transition hover:border-accent hover:text-accent"
            tabIndex={hovered ? 0 : -1}
          >
            View project
          </Link>
        </div>
      </div>
    </article>
  );
}
