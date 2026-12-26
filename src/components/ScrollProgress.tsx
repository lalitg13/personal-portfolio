import { useEffect, useRef } from 'react';

/**
 * Razor-thin 1px drafting line tracking overall page scroll progress via
 * direct-DOM transform updates (zero React re-renders).
 */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let rafId = 0;
    let current = 0;
    let alive = true;

    const tick = () => {
      if (!alive) return;
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const target = Math.max(0, Math.min(1, window.scrollY / max));
      current += (target - current) * 0.18;
      bar.style.transform = `scaleX(${current.toFixed(4)})`;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] mix-blend-difference"
      aria-hidden="true"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[#F2F2F0]"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}
