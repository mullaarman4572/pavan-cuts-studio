import { useEffect, useRef, useState } from 'react';

/**
 * Lazy-loaded video element that only sets src when near viewport,
 * and supports hover-to-play / pause cleanly without throwing AbortErrors.
 */
export default function LazyVideo({
  src,
  poster,
  className = '',
  autoPlayOnHover = false,
  autoPlayVisible = false,
  isPlaying: externalPlaying,
  muted = true,
  loop = true,
  playsInline = true,
  ...rest
}) {
  const videoRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { rootMargin: '250px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !inView || !src) return;

    const shouldPlay =
      externalPlaying !== undefined
        ? externalPlaying
        : autoPlayVisible || (autoPlayOnHover && hovered);

    if (shouldPlay) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [inView, src, autoPlayOnHover, autoPlayVisible, hovered, externalPlaying]);

  return (
    <video
      ref={videoRef}
      src={inView ? src : undefined}
      poster={poster}
      muted={muted}
      loop={loop}
      playsInline={playsInline}
      preload={inView ? 'metadata' : 'none'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={className}
      {...rest}
    />
  );
}
