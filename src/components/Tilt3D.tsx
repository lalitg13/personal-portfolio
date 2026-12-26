import { useEffect, useRef, type ReactNode } from 'react';

interface Tilt3DProps {
  children: ReactNode;
  className?: string;
  /** Maximum tilt angle in degrees (subtle editorial feel by default) */
  maxTilt?: number;
  /** Subtle matte light-shift overlay following pointer */
  sheen?: boolean;
}

/**
 * Interactive 3D perspective tilt wrapper using direct-DOM GPU transforms.
 * Zero drop shadows, sharp 0px edges, zero React re-renders during pointer move.
 */
export function Tilt3D({
  children,
  className = '',
  maxTilt = 5.5,
  sheen = true,
}: Tilt3DProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reducedMotion || !finePointer) return;

    let rafId = 0;
    let targetRX = 0;
    let targetRY = 0;
    let currentRX = 0;
    let currentRY = 0;
    let targetSX = 50;
    let targetSY = 50;
    let targetOpacity = 0;
    let currentOpacity = 0;
    let running = false;

    const animate = () => {
      currentRX += (targetRX - currentRX) * 0.12;
      currentRY += (targetRY - currentRY) * 0.12;
      currentOpacity += (targetOpacity - currentOpacity) * 0.12;

      el.style.transform = `perspective(1100px) rotateX(${currentRX.toFixed(3)}deg) rotateY(${currentRY.toFixed(3)}deg)`;

      if (sheenRef.current) {
        sheenRef.current.style.opacity = currentOpacity.toFixed(3);
        sheenRef.current.style.background = `radial-gradient(520px circle at ${targetSX}% ${targetSY}%, rgba(242, 242, 240, 0.085), transparent 60%)`;
      }

      const settled =
        Math.abs(targetRX - currentRX) < 0.02 &&
        Math.abs(targetRY - currentRY) < 0.02 &&
        Math.abs(targetOpacity - currentOpacity) < 0.005;

      if (!settled) {
        rafId = requestAnimationFrame(animate);
      } else {
        running = false;
        if (targetRX === 0 && targetRY === 0) {
          el.style.transform = 'none';
        }
      }
    };

    const kick = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(animate);
      }
    };

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / (rect.width || 1);
      const py = (event.clientY - rect.top) / (rect.height || 1);
      targetRY = (px - 0.5) * 2 * maxTilt;
      targetRX = -(py - 0.5) * 2 * maxTilt;
      targetSX = px * 100;
      targetSY = py * 100;
      targetOpacity = 1;
      kick();
    };

    const onLeave = () => {
      targetRX = 0;
      targetRY = 0;
      targetOpacity = 0;
      kick();
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [maxTilt]);

  return (
    <div
      ref={outerRef}
      className={`relative will-change-transform ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
      {sheen && (
        <div
          ref={sheenRef}
          className="pointer-events-none absolute inset-0 z-10 opacity-0"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
