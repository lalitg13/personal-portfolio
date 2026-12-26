import { useEffect, useRef, useState, type ReactNode } from 'react';

export type RevealVariant = 'up' | 'fade' | 'image' | 'line' | 'tilt3d';

interface RevealProps {
  children?: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  /** Play immediately on mount (use for above-the-fold hero content) */
  immediate?: boolean;
}

/**
 * Editorial GPU-composited scroll reveal primitive.
 * Uses IntersectionObserver + refined cubic-bezier deceleration with zero bounce.
 * Elements stay immediately visible when `prefers-reduced-motion: reduce` is enabled.
 */
export function Reveal({
  children,
  variant = 'up',
  delay = 0,
  className = '',
  immediate = false,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (visible) return;

    if (immediate) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -6% 0px',
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate, visible]);

  return (
    <div
      ref={ref}
      data-reveal={variant}
      data-visible={visible ? 'true' : 'false'}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
      className={className}
    >
      {children}
    </div>
  );
}
