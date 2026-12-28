import { useEffect, useRef } from 'react';

/**
 * Sharp 0px editorial drafting reticle that smoothly trails the pointer on
 * desktop fine-pointer devices. Uses `mix-blend-difference` so it remains
 * crisp across #141414 dark, #4A7065 sage, #DCE7DF mint, and #734935 brown.
 */
export function EditorialCursor() {
  const outerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = outerRef.current;
    const labelEl = labelRef.current;
    if (!el || !labelEl) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    let rafId = 0;
    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let size = 24;
    let targetSize = 24;
    let opacity = 0;
    let targetOpacity = 0;
    let active = true;

    const updateHoverState = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        targetSize = 24;
        labelEl.textContent = '';
        return;
      }

      const labelled = target.closest('[data-cursor]');
      if (labelled) {
        const text = labelled.getAttribute('data-cursor') ?? '';
        targetSize = text ? 64 : 44;
        labelEl.textContent = text;
        return;
      }

      const interactive = target.closest('a, button, [role="button"]');
      if (interactive) {
        targetSize = 42;
        labelEl.textContent = '';
        return;
      }

      targetSize = 24;
      labelEl.textContent = '';
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      targetOpacity = 1;
      updateHoverState(e.target);
    };

    const onLeave = () => {
      targetOpacity = 0;
    };

    const tick = () => {
      if (!active) return;
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      size += (targetSize - size) * 0.18;
      opacity += (targetOpacity - opacity) * 0.14;

      el.style.width = `${size.toFixed(1)}px`;
      el.style.height = `${size.toFixed(1)}px`;
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(${(cx - size / 2).toFixed(1)}px, ${(cy - size / 2).toFixed(1)}px, 0)`;

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={outerRef}
      className="pointer-events-none fixed left-0 top-0 z-[60] hidden items-center justify-center rounded-full border border-white/65 mix-blend-difference md:flex"
      style={{ opacity: 0, width: 24, height: 24 }}
      aria-hidden="true"
    >
      <span
        ref={labelRef}
        className="font-mono text-[8px] font-medium uppercase tracking-[0.14em] text-white"
      />
    </div>
  );
}
