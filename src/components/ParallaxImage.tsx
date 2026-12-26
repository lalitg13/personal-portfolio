import { useEffect, useRef } from 'react';

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Maximum vertical travel in pixels (default 36px — restrained, silky drift) */
  strength?: number;
  /** Slight overscale so edges never reveal during vertical travel */
  scale?: number;
}

/**
 * Direct-DOM GPU parallax wrapper (zero React re-renders during scroll).
 * Interpolates smoothly via requestAnimationFrame for buttery 60/120fps motion.
 */
export function ParallaxImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  strength = 36,
  scale = 1.09,
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const img = imgRef.current;
    if (!container || !img) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reducedMotion) {
      img.style.transform = 'none';
      return;
    }

    let rafId = 0;
    let currentY = 0;
    let targetY = 0;
    let active = true;

    const computeTarget = () => {
      const rect = container.getBoundingClientRect();
      const viewportH = window.innerHeight || 1;
      // Normalized progress from -1 (below viewport) to +1 (above viewport)
      const center = rect.top + rect.height / 2;
      const normalized = (center - viewportH / 2) / (viewportH / 2 + rect.height / 2);
      const clamped = Math.max(-1, Math.min(1, normalized));
      targetY = clamped * -strength;
    };

    const tick = () => {
      if (!active) return;
      const rect = container.getBoundingClientRect();
      const viewportH = window.innerHeight || 1;
      if (rect.bottom >= -160 && rect.top <= viewportH + 160) {
        computeTarget();
        const delta = targetY - currentY;
        currentY += delta * 0.14;
        if (Math.abs(delta) < 0.05) {
          currentY = targetY;
        }
        img.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0) scale(${scale})`;
      }
      rafId = requestAnimationFrame(tick);
    };

    computeTarget();
    currentY = targetY;
    img.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0) scale(${scale})`;
    rafId = requestAnimationFrame(tick);

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, [strength, scale]);

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className={`h-full w-full object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
}
