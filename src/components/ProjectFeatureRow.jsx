import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ensureGsap, shouldSkipMotion } from '../lib/gsapSetup';
import { mediaUrl } from '../lib/api';
import { useIsMobile, useIsTablet, usePrefersFinePointer } from '../hooks/useMediaQuery';

function resolvePreviewVideo(videoUrl) {
  if (!videoUrl) return null;
  if (videoUrl.startsWith('http') || videoUrl.startsWith('blob:')) return videoUrl;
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
 * Scroll pose: tilt in/out of viewport; center = flat.
 * Mobile uses a softer max angle so cards stay readable.
 */
function poseFromProgress(progress, maxAngle) {
  const n = Math.max(-1, Math.min(1, (progress - 0.5) * 2));
  const curved = Math.sign(n) * Math.pow(Math.abs(n), 1.15);
  const angle = curved * maxAngle;
  return { angle };
}

function applyCardPose(el, { angle }) {
  const rad = (angle * Math.PI) / 180;
  const z = -Math.abs(angle) * 1.15;
  const y = Math.sin(rad) * 5;
  const shade = 0.14 + Math.min(Math.abs(angle) / 28, 1) * 0.14;

  el.style.transform = `translate3d(0, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${angle.toFixed(3)}deg)`;
  el.style.clipPath = 'none';
  el.style.boxShadow = `0 ${(12 + Math.abs(angle) * 0.45).toFixed(1)}px ${(28 + Math.abs(angle)).toFixed(1)}px rgba(0,0,0,${shade.toFixed(3)})`;
}

export default function ProjectFeatureRow({ project }) {
  const image = mediaUrl(project.coverImage);
  const preview = resolvePreviewVideo(project.videoUrl);
  const rootRef = useRef(null);
  const shapeRef = useRef(null);
  const videoRef = useRef(null);
  const detailRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const finePointer = usePrefersFinePointer();
  const maxAngle = isMobile ? 45 : isTablet ? 60 : 75;

  useEffect(() => {
    const root = rootRef.current;
    const shape = shapeRef.current;
    if (!root || !shape) return undefined;

    const { gsap, ScrollTrigger } = ensureGsap();

    if (shouldSkipMotion()) {
      applyCardPose(shape, { angle: 0 });
      return undefined;
    }

    applyCardPose(shape, { angle: 0 });
    gsap.set(shape, { transformPerspective: isMobile ? 900 : 1600, force3D: true });

    const proxy = { p: 0 };

    const tween = gsap.to(proxy, {
      p: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        scrub: isMobile ? 0.55 : 0.85,
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          proxy.p = self.progress;
          applyCardPose(shape, poseFromProgress(self.progress, maxAngle));
        },
      },
      onUpdate: () => applyCardPose(shape, poseFromProgress(proxy.p, maxAngle)),
    });

    const st = tween.scrollTrigger;
    let cancelled = false;

    const syncPose = () => {
      if (cancelled || !st) return;
      proxy.p = st.progress;
      applyCardPose(shape, poseFromProgress(st.progress, maxAngle));
    };

    const refreshAndSync = () => {
      ScrollTrigger.refresh();
      syncPose();
    };

    const raf1 = requestAnimationFrame(() => {
      requestAnimationFrame(refreshAndSync);
    });
    const t1 = window.setTimeout(refreshAndSync, 120);
    const t2 = window.setTimeout(refreshAndSync, 500);
    const fontsReady = document.fonts?.ready?.then?.(refreshAndSync);

    const imgs = shape.querySelectorAll('img');
    const onImg = () => refreshAndSync();
    imgs.forEach((img) => {
      if (!img.complete) img.addEventListener('load', onImg, { once: true });
    });

    window.addEventListener('resize', refreshAndSync);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf1);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      fontsReady?.catch?.(() => {});
      imgs.forEach((img) => img.removeEventListener('load', onImg));
      window.removeEventListener('resize', refreshAndSync);
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(shape, { clearProps: 'transform,boxShadow,clipPath' });
    };
  }, [isMobile, isTablet, maxAngle]);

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
    if (!finePointer) return;
    setHovered(true);
  };

  const handleLeave = () => {
    if (!finePointer) return;
    setHovered(false);
  };

  const handleTap = (event) => {
    if (finePointer) return;
    if (event.target.closest('a')) return;
    setHovered((v) => !v);
  };

  const cat = categoryLabel[project.category] || project.category || 'Project';
  const year = project.year || '';

  return (
    <article
      ref={rootRef}
      className="project-card relative mx-auto w-full max-w-[72rem]"
      data-cursor="hover"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={handleTap}
    >
      <div
        className="w-full"
        style={{
          perspective: isMobile ? '900px' : isTablet ? '1200px' : '1600px',
          perspectiveOrigin: '50% 50%',
        }}
      >
        <div
          ref={shapeRef}
          className="relative aspect-[4/3] w-full overflow-hidden rounded-[10px] bg-zinc-900 sm:aspect-[16/9] md:aspect-[16/8] lg:aspect-[2.1/1]"
          style={{
            transformOrigin: 'center center',
            transformStyle: 'preserve-3d',
            willChange: 'transform',
            backfaceVisibility: 'hidden',
          }}
        >
          {image ? (
            <img
              src={image}
              alt={project.title}
              className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out ${
                hovered ? 'scale-[1.04]' : 'scale-100'
              }`}
              loading="lazy"
            />
          ) : null}

          {preview ? (
            <video
              ref={videoRef}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
                hovered ? 'opacity-100' : 'opacity-0'
              }`}
              src={preview}
              muted
              loop
              playsInline
              preload="metadata"
            />
          ) : null}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/50 via-transparent to-transparent max-sm:hidden" />

          <div className="absolute bottom-0 left-0 z-10 max-w-lg p-4 sm:p-6 md:p-8 lg:p-10">
            <h3 className="text-2xl font-extrabold leading-[1.05] tracking-tight text-bone sm:text-3xl md:text-4xl lg:text-5xl">
              {project.title}
            </h3>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-bone/65 sm:mt-3 sm:text-xs sm:tracking-[0.18em]">
              {cat}
              {year ? ` · ${year}` : ''}
            </p>
          </div>

          <div
            ref={detailRef}
            className="absolute right-0 top-0 z-10 flex h-full max-w-[min(100%,20rem)] flex-col justify-start p-4 pt-8 sm:max-w-sm sm:p-8 sm:pt-12 lg:p-10"
            style={{ opacity: 0, transform: 'translateY(28px)' }}
            aria-hidden={!hovered}
          >
            <p className="text-sm leading-relaxed text-bone/90 sm:text-[15px]">
              {project.description || ''}
            </p>
            <Link
              to={`/work/${project.slug}`}
              className="mt-4 inline-flex w-fit items-center justify-center rounded-full border border-bone/60 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-bone transition hover:border-accent hover:text-accent active:border-accent active:text-accent sm:mt-6 sm:px-5 sm:py-2.5 sm:text-xs"
              tabIndex={hovered ? 0 : -1}
              onClick={(e) => e.stopPropagation()}
            >
              View project
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
