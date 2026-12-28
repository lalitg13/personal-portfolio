import { useEffect, useMemo, useRef, useState } from 'react';
import type { PhotoItem } from '../types';
import { soundEngine } from '../utils/sound';

interface PhotographySectionProps {
  photos: PhotoItem[];
}

const CATEGORIES = ['All', 'Monochrome', 'Action', 'Portrait', 'Detail'] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * Interactive 3D scroll-choreographed Photography exhibition for all 25 frames.
 * - `3D Orbit` mode: pinned scroll runway driving a curved cylindrical 3D carousel
 *   with kinetic scroll-velocity banking, Canon viewfinder corner reticle, pointer
 *   hover tilt, drag-to-scrub, floor reflection sheen, and contact-strip scrubber.
 * - `Contact Grid` mode: clean light-table sheet showing every frame at once.
 * - Full-res `#050505` lightbox modal with viewfinder ticks, `← / → / Esc`, and zoom toggle.
 */
export function PhotographySection({ photos }: PhotographySectionProps) {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const thumbStripRef = useRef<HTMLDivElement>(null);

  const smoothIdxRef = useRef(0);
  const prevCurRef = useRef(0);
  const velocityRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; moved: boolean }>({
    active: false,
    startX: 0,
    startY: 0,
    moved: false,
  });
  const activeIdxRef = useRef(0);

  const [category, setCategory] = useState<CategoryFilter>('All');
  const [viewMode, setViewMode] = useState<'orbit' | 'grid'>('orbit');
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const counts = useMemo(() => {
    const map: Record<CategoryFilter, number> = {
      All: photos.length,
      Monochrome: 0,
      Action: 0,
      Portrait: 0,
      Detail: 0,
    };
    for (const p of photos) {
      if (p.category in map) {
        map[p.category as CategoryFilter] += 1;
      }
    }
    return map;
  }, [photos]);

  const filtered = useMemo(
    () =>
      category === 'All'
        ? photos
        : photos.filter((p) => p.category === category),
    [photos, category],
  );
  const count = filtered.length;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Reset active index when changing filter
  const handleCategoryChange = (next: CategoryFilter) => {
    soundEngine.playTick();
    setCategory(next);
    setActiveIdx(0);
    activeIdxRef.current = 0;
    smoothIdxRef.current = 0;
    prevCurRef.current = 0;
    setLightboxIdx(null);
    if (viewMode === 'orbit' && trackRef.current && window.innerWidth >= 768) {
      const topDoc = window.scrollY + trackRef.current.getBoundingClientRect().top;
      window.scrollTo({ top: topDoc, behavior: 'smooth' });
    }
  };

  // Auto-scroll active thumbnail cleanly into view inside the compact filmstrip
  useEffect(() => {
    const strip = thumbStripRef.current;
    if (!strip) return;
    const activeThumb = strip.children[activeIdx] as HTMLElement | undefined;
    if (!activeThumb) return;
    const targetLeft =
      activeThumb.offsetLeft - strip.clientWidth / 2 + activeThumb.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeIdx, category, viewMode]);

  // Kinetic 3D cylindrical helix animation driven by scroll + velocity banking
  useEffect(() => {
    if (reducedMotion || viewMode !== 'orbit' || count === 0) return;

    let rafId = 0;
    let alive = true;

    const tick = () => {
      if (!alive) return;

      const track = trackRef.current;
      const stage = stageRef.current;

      if (track && stage && window.innerWidth >= 768) {
        const rect = track.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const scrollable = Math.max(1, rect.height - vh);
        const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
        const targetIdx = count > 1 ? progress * (count - 1) : 0;

        smoothIdxRef.current += (targetIdx - smoothIdxRef.current) * 0.13;
        const cur = smoothIdxRef.current;

        // Kinetic scroll velocity banking (spring-smoothed)
        const rawVel = cur - prevCurRef.current;
        prevCurRef.current = cur;
        velocityRef.current += (rawVel - velocityRef.current) * 0.16;
        const bank = Math.max(-1, Math.min(1, velocityRef.current * 4.5));

        const ptr = pointerRef.current;
        ptr.x += (ptr.tx - ptr.x) * 0.08;
        ptr.y += (ptr.ty - ptr.y) * 0.08;

        const rounded = Math.max(0, Math.min(count - 1, Math.round(cur)));
        if (rounded !== activeIdxRef.current) {
          activeIdxRef.current = rounded;
          setActiveIdx(rounded);
        }

        if (progressBarRef.current) {
          const pct = count > 1 ? (cur / (count - 1)) * 100 : 100;
          progressBarRef.current.style.width = `${pct.toFixed(2)}%`;
        }

        const stageW = stage.clientWidth || window.innerWidth || 1280;
        const spreadX = Math.min(stageW * 0.25, 290);

        for (let i = 0; i < count; i++) {
          const el = cardRefs.current[i];
          if (!el) continue;

          const d = i - cur;
          const absD = Math.abs(d);

          // Hide distant frames beyond 3.8 slots to keep all 25 silky 60fps
          if (absD > 3.9) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            el.style.visibility = 'hidden';
            continue;
          }

          el.style.visibility = 'visible';
          const isCenter = Math.max(0, 1 - absD * 1.45);
          const tx = Math.sin(d * 0.56) * spreadX * 1.38 + d * 68;
          const tz = -Math.pow(absD, 1.18) * 185 + Math.cos(Math.min(Math.PI, absD * 0.55)) * 115;
          const ty = Math.pow(absD, 1.6) * 12 + Math.sin(d * 0.65) * 10;
          const ry = Math.max(-68, Math.min(68, -d * 27)) + isCenter * ptr.x * 10 - bank * 10;
          const rx = -isCenter * ptr.y * 7 + absD * 1.2;
          const rz = -d * 1.35 + bank * 3.8;
          const scale = Math.max(0.54, 1 - absD * 0.13);
          const opacity = Math.max(0, Math.min(1, 1 - Math.max(0, absD - 1.95) * 0.54));
          const zIndex = Math.round(200 - absD * 22);

          el.style.transform = `translate(-50%, -50%) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
          el.style.opacity = opacity.toFixed(3);
          el.style.zIndex = String(zIndex);
          el.style.pointerEvents = opacity > 0.14 ? 'auto' : 'none';
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
    };
  }, [count, reducedMotion, viewMode]);

  // Keyboard navigation inside lightbox
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setZoomed(false);
      }
      if (e.key === 'ArrowRight') {
        soundEngine.playTick();
        setZoomed(false);
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % count));
      }
      if (e.key === 'ArrowLeft') {
        soundEngine.playTick();
        setZoomed(false);
        setLightboxIdx((prev) => (prev === null ? null : (prev - 1 + count) % count));
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx, count]);

  const scrollToFrame = (idx: number) => {
    soundEngine.playTick();
    const clamped = Math.max(0, Math.min(count - 1, idx));
    const track = trackRef.current;
    if (!track || count <= 1 || viewMode !== 'orbit' || window.innerWidth < 768) {
      setActiveIdx(clamped);
      return;
    }
    const rect = track.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const scrollable = Math.max(1, rect.height - vh);
    const trackTopDoc = window.scrollY + rect.top;
    const targetY = trackTopDoc + (clamped / (count - 1)) * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  // Horizontal drag-to-scrub on the 3D stage
  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode !== 'orbit' || window.innerWidth < 768) return;
    dragRef.current = { active: true, startX: e.clientX, startY: e.clientY, moved: false };
  };
  const onStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.tx = ((e.clientX - rect.left) / (rect.width || 1)) * 2 - 1;
    pointerRef.current.ty = ((e.clientY - rect.top) / (rect.height || 1)) * 2 - 1;

    if (dragRef.current.active && trackRef.current && count > 1) {
      const dx = e.clientX - dragRef.current.startX;
      if (Math.abs(dx) > 10) dragRef.current.moved = true;
      if (dragRef.current.moved) {
        dragRef.current.startX = e.clientX;
        window.scrollBy({ top: -dx * 5.2, behavior: 'instant' as ScrollBehavior });
      }
    }
  };
  const onStagePointerUp = () => {
    dragRef.current.active = false;
    window.setTimeout(() => {
      dragRef.current.moved = false;
    }, 30);
  };

  const current = filtered[activeIdx] ?? filtered[0] ?? photos[0];
  const lightboxPhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;
  const runwayVh = Math.min(460, Math.max(185, count * 22));

  return (
    <section
      id="photography"
      ref={trackRef}
      data-theme="light"
      className="relative w-full border-t border-black/10 bg-[#FFFFFF] text-[#0A0A0A]"
      style={
        !reducedMotion && viewMode === 'orbit'
          ? { minHeight: undefined }
          : undefined
      }
    >
      {/* Dynamic desktop scroll runway height */}
      <div
        className={
          reducedMotion || viewMode === 'grid'
            ? 'mx-auto w-full max-w-[1440px] px-5 pt-24 pb-16 sm:px-8 md:px-12 md:pt-24'
            : 'hidden md:block'
        }
        style={
          !reducedMotion && viewMode === 'orbit'
            ? { height: `${runwayVh}vh` }
            : undefined
        }
      >
        {/* ─── DESKTOP 3D ORBIT MODE ─── */}
        {!reducedMotion && viewMode === 'orbit' && (
          <div
            className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-10 pt-20 pb-6 lg:px-12"
            onPointerDown={onStagePointerDown}
            onPointerMove={onStagePointerMove}
            onPointerUp={onStagePointerUp}
            onPointerLeave={() => {
              onStagePointerUp();
              pointerRef.current.tx = 0;
              pointerRef.current.ty = 0;
            }}
          >
            {/* Header row + Category Filters + View Switcher */}
            <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                  [x] PHOTOGRAPHY · LALIT LENS ({photos.length} FRAMES)
                </p>
                <h2 className="mt-1 text-[clamp(1.65rem,3vw,2.75rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#0A0A0A]">
                  Selected frames behind the lens.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Category filter pills */}
                <div
                  className="flex items-center gap-1 rounded-full border border-black/10 bg-[#F4F4F5] p-1"
                  role="tablist"
                  aria-label="Filter photographs by category"
                >
                  {CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleCategoryChange(cat)}
                        className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.06em] transition-all ${
                          active
                            ? 'bg-[#0A0A0A] text-white'
                            : 'text-[#52525B] hover:text-[#0A0A0A]'
                        }`}
                      >
                        {cat} <span className="opacity-65">{counts[cat]}</span>
                      </button>
                    );
                  })}
                </div>

                {/* View toggle */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTick();
                    setViewMode('grid');
                    if (trackRef.current) {
                      const topDoc = window.scrollY + trackRef.current.getBoundingClientRect().top;
                      window.scrollTo({ top: topDoc, behavior: 'smooth' });
                    }
                  }}
                  className="rounded-full border border-black/15 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white"
                >
                  Contact Grid ⊞
                </button>

                {/* Steppers */}
                <div className="flex items-center gap-2 font-mono text-xs text-[#0A0A0A]">
                  <button
                    type="button"
                    onClick={() => scrollToFrame((activeIdx - 1 + count) % count)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 transition-colors hover:bg-[#F4F4F5]"
                    aria-label="Previous photograph"
                  >
                    ‹
                  </button>
                  <span className="whitespace-nowrap px-1 text-center tabular-nums">
                    {pad2(activeIdx + 1)} / {pad2(count)}
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToFrame((activeIdx + 1) % count)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 transition-colors hover:bg-[#F4F4F5]"
                    aria-label="Next photograph"
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>

            {/* 3D Cylindrical Helix Gallery Stage with Viewfinder Reticle */}
            <div
              ref={stageRef}
              className="relative mx-auto my-auto flex h-[54vh] min-h-[340px] max-h-[540px] w-full max-w-[1440px] cursor-grab select-none items-center justify-center active:cursor-grabbing"
              style={{ perspective: '1600px', transformStyle: 'preserve-3d' }}
            >
              {/* Subtle Canon optical viewfinder corner brackets around active center */}
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 z-[1] h-[51vh] max-h-[505px] min-h-[310px] aspect-[2/3] -translate-x-1/2 -translate-y-1/2 scale-[1.065]"
                aria-hidden="true"
              >
                <span className="absolute left-0 top-0 h-4 w-4 border-l border-t border-black/35" />
                <span className="absolute right-0 top-0 h-4 w-4 border-r border-t border-black/35" />
                <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-black/35" />
                <span className="absolute bottom-0 right-0 h-4 w-4 border-b border-r border-black/35" />
              </div>

              {/* Soft ambient floor shadow beneath center pedestal */}
              <div
                className="pointer-events-none absolute bottom-0 left-1/2 h-10 w-[340px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.14),transparent_70%)]"
                aria-hidden="true"
              />

              {filtered.map((photo, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={photo.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    type="button"
                    data-cursor={isActive ? 'INSPECT' : 'ORBIT'}
                    onClick={() => {
                      if (dragRef.current.moved) return;
                      if (isActive) {
                        soundEngine.playTick();
                        setZoomed(false);
                        setLightboxIdx(idx);
                      } else {
                        scrollToFrame(idx);
                      }
                    }}
                    className={`group absolute left-1/2 top-1/2 h-[49vh] max-h-[480px] min-h-[290px] aspect-[2/3] overflow-hidden rounded-[6px] border bg-[#0A0A0A] text-left transition-[border-color,box-shadow] duration-300 will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A0A0A] ${
                      isActive
                        ? 'border-black/30 shadow-[0_34px_75px_-22px_rgba(0,0,0,0.42)]'
                        : 'border-black/10 shadow-[0_18px_40px_-22px_rgba(0,0,0,0.22)]'
                    }`}
                    aria-label={`${isActive ? 'Inspect' : 'Center'} ${photo.title}`}
                  >
                    <img
                      src={photo.image}
                      alt={photo.alt}
                      draggable={false}
                      loading={idx < 4 ? 'eager' : 'lazy'}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-white backdrop-blur-sm">
                      {pad2(idx + 1)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Caption, Real EXIF & Scrollable 25-Frame Contact Strip */}
            <div className="mx-auto w-full max-w-[1440px]">
              <div className="flex flex-col justify-between gap-4 border-t border-black/10 pt-3.5 lg:flex-row lg:items-end">
                <div className="min-w-0 shrink-0 lg:max-w-[440px]">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.08em] text-[#52525B]">
                    <span className="text-[#0A0A0A]">({pad2(activeIdx + 1)})</span>
                    <span>{current.category}</span>
                    <span className="opacity-65">Scroll or drag · Click active frame</span>
                  </div>
                  <h3 className="mt-1 text-xl font-medium tracking-[-0.025em] text-[#0A0A0A]">
                    {current.title}
                  </h3>
                  <p className="mt-0.5 text-sm leading-[1.42] text-[#52525B]">
                    {current.caption}
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[#52525B]/80">
                    {current.exif}
                  </p>
                </div>

                {/* Scrollable compact thumbnail contact sheet for all frames */}
                <div
                  ref={thumbStripRef}
                  className="flex min-w-0 max-w-full items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {filtered.map((photo, idx) => {
                    const active = idx === activeIdx;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => scrollToFrame(idx)}
                        className={`relative h-12 w-8 shrink-0 overflow-hidden rounded-[3px] border transition-all duration-300 ${
                          active
                            ? 'scale-105 border-[#0A0A0A] opacity-100 ring-1 ring-[#0A0A0A]'
                            : 'border-black/10 opacity-40 hover:opacity-85'
                        }`}
                        aria-label={`Jump to ${photo.title}`}
                        title={`${pad2(idx + 1)} · ${photo.title}`}
                      >
                        <img
                          src={photo.image}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-2.5 h-[1.5px] w-full overflow-hidden bg-black/10">
                <div
                  ref={progressBarRef}
                  className="h-full bg-[#0A0A0A]"
                  style={{ width: '0%' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ─── CONTACT GRID MODE (also used for reduced-motion) ─── */}
        {(reducedMotion || viewMode === 'grid') && (
          <div>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                  [x] PHOTOGRAPHY · LALIT LENS ({filtered.length} OF {photos.length} FRAMES)
                </p>
                <h2 className="mt-2 text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#0A0A0A]">
                  Complete contact sheet.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex flex-wrap items-center gap-1 rounded-full border border-black/10 bg-[#F4F4F5] p-1">
                  {CATEGORIES.map((cat) => {
                    const active = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleCategoryChange(cat)}
                        className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.06em] transition-all ${
                          active
                            ? 'bg-[#0A0A0A] text-white'
                            : 'text-[#52525B] hover:text-[#0A0A0A]'
                        }`}
                      >
                        {cat} <span className="opacity-65">{counts[cat]}</span>
                      </button>
                    );
                  })}
                </div>

                {!reducedMotion && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTick();
                      setViewMode('orbit');
                    }}
                    className="rounded-full bg-[#0A0A0A] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-white transition-opacity hover:opacity-80"
                  >
                    3D Orbit ↻
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {filtered.map((photo, idx) => (
                <figure key={photo.id} className="group space-y-2">
                  <button
                    type="button"
                    data-cursor="INSPECT"
                    onClick={() => {
                      soundEngine.playTick();
                      setZoomed(false);
                      setLightboxIdx(idx);
                    }}
                    className="relative block w-full overflow-hidden rounded-[6px] border border-black/10 bg-[#0A0A0A]"
                  >
                    <img
                      src={photo.image}
                      alt={photo.alt}
                      loading="lazy"
                      className="aspect-[2/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-white backdrop-blur-sm">
                      {pad2(idx + 1)}
                    </span>
                  </button>
                  <figcaption className="space-y-0.5">
                    <p className="truncate text-sm font-medium text-[#0A0A0A]">
                      {photo.title}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.06em] text-[#52525B]">
                      {photo.category}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ─── MOBILE EXPERIENCE (< 768px) ─── */}
      {!reducedMotion && viewMode === 'orbit' && (
        <div className="px-5 pt-24 pb-12 sm:px-8 md:hidden">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                [x] PHOTOGRAPHY ({photos.length})
              </p>
              <h2 className="mt-1.5 text-[clamp(1.85rem,6vw,2.5rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#0A0A0A]">
                Lalit Lens.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTick();
                setViewMode('grid');
              }}
              className="shrink-0 rounded-full border border-black/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#0A0A0A]"
            >
              Grid ⊞
            </button>
          </div>

          {/* Mobile category chips */}
          <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`shrink-0 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${
                    active
                      ? 'bg-[#0A0A0A] text-white'
                      : 'border border-black/10 bg-[#F4F4F5] text-[#52525B]'
                  }`}
                >
                  {cat} {counts[cat]}
                </button>
              );
            })}
          </div>

          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.06em] text-[#52525B]">
            Swipe to browse · Tap any frame to inspect
          </p>

          <div className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
            {filtered.map((photo, idx) => (
              <article
                key={photo.id}
                className="w-[76vw] max-w-[310px] shrink-0 snap-center space-y-2.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTick();
                    setZoomed(false);
                    setLightboxIdx(idx);
                  }}
                  className="relative block w-full overflow-hidden rounded-[6px] border border-black/10 bg-[#0A0A0A]"
                >
                  <img
                    src={photo.image}
                    alt={photo.alt}
                    loading="lazy"
                    className="aspect-[2/3] w-full object-cover"
                  />
                  <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[9px] text-white">
                    {pad2(idx + 1)} / {pad2(count)}
                  </span>
                </button>
                <div className="space-y-0.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#52525B]">
                    ({pad2(idx + 1)}) · {photo.category}
                  </div>
                  <h3 className="text-lg font-medium tracking-[-0.02em] text-[#0A0A0A]">
                    {photo.title}
                  </h3>
                  <p className="text-sm leading-[1.45] text-[#52525B]">{photo.caption}</p>
                  <p className="font-mono text-[10px] text-[#52525B]/80">{photo.exif}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ─── FULL-RES DARKROOM LIGHTBOX WITH ZOOM & VIEWFINDER ─── */}
      {lightboxPhoto && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#050505]/97 p-5 text-white backdrop-blur-xl sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Photograph: ${lightboxPhoto.title}`}
          onClick={() => {
            setLightboxIdx(null);
            setZoomed(false);
          }}
        >
          <div
            className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]"
            onClick={(e) => e.stopPropagation()}
          >
            <span>
              {pad2(lightboxIdx + 1)} / {pad2(count)} · {lightboxPhoto.category}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTick();
                  setZoomed((z) => !z);
                }}
                className="rounded-full border border-white/20 px-3 py-1 text-white transition-colors hover:border-white/60"
              >
                {zoomed ? '1× Fit' : '1.6× Zoom'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTick();
                  setLightboxIdx(null);
                  setZoomed(false);
                }}
                className="rounded-full border border-white/20 px-3.5 py-1 text-white transition-colors hover:border-white/60"
              >
                Close [Esc]
              </button>
            </div>
          </div>

          <div
            className="relative mx-auto flex min-h-0 flex-1 items-center justify-center py-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playTick();
                setZoomed(false);
                setLightboxIdx((lightboxIdx - 1 + count) % count);
              }}
              className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-lg text-white transition-colors hover:border-white/60 sm:mr-6"
              aria-label="Previous photograph"
            >
              ‹
            </button>

            <div className="relative overflow-hidden rounded-[4px]">
              {/* Subtle viewfinder corner ticks */}
              <span className="pointer-events-none absolute left-2 top-2 z-10 h-3 w-3 border-l border-t border-white/50" />
              <span className="pointer-events-none absolute right-2 top-2 z-10 h-3 w-3 border-r border-t border-white/50" />
              <span className="pointer-events-none absolute bottom-2 left-2 z-10 h-3 w-3 border-b border-l border-white/50" />
              <span className="pointer-events-none absolute bottom-2 right-2 z-10 h-3 w-3 border-b border-r border-white/50" />
              <img
                src={lightboxPhoto.image}
                alt={lightboxPhoto.alt}
                onClick={() => setZoomed((z) => !z)}
                className={`max-h-[72vh] max-w-[76vw] cursor-zoom-in border border-white/12 object-contain shadow-2xl transition-transform duration-500 ease-out ${
                  zoomed ? 'scale-[1.65] cursor-zoom-out' : 'scale-100'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTick();
                setZoomed(false);
                setLightboxIdx((lightboxIdx + 1) % count);
              }}
              className="ml-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-lg text-white transition-colors hover:border-white/60 sm:ml-6"
              aria-label="Next photograph"
            >
              ›
            </button>
          </div>

          <div
            className="mx-auto flex w-full max-w-4xl flex-col items-center gap-1 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-medium tracking-[-0.02em] text-white sm:text-xl">
              {lightboxPhoto.title}
            </h3>
            <p className="max-w-xl text-sm text-[#A1A1AA]">{lightboxPhoto.caption}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#A1A1AA]/75">
              {lightboxPhoto.exif}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
