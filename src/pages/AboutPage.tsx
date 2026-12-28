import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { PhotographySection } from '../components/PhotographySection';
import { LocalClock } from '../components/LocalClock';
import { Reveal } from '../components/Reveal';
import { RotatingStampBadge, TurbineWatermark } from '../components/TurbineMark';
import { portfolio } from '../data/portfolio';
import { soundEngine } from '../utils/sound';

const VortexField3D = lazy(() =>
  import('../components/VortexField3D').then((m) => ({ default: m.VortexField3D })),
);
const DroneShowcase3D = lazy(() =>
  import('../components/DroneShowcase3D').then((m) => ({ default: m.DroneShowcase3D })),
);

const CYCLING_GLYPHS = [
  // Node / knot
  <svg key="knot" viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="12" r="3" />
    <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(30 12 12)" />
    <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)" />
  </svg>,
  // Compass / slash
  <svg key="compass" viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <line x1="12" y1="3" x2="12" y2="21" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="5.5" y1="18.5" x2="18.5" y2="5.5" />
  </svg>,
  // Radial starburst
  <svg key="burst" viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
  </svg>,
];

const EXP_IMAGES = [
  '/images/editorial-cv.jpg',
  '/images/editorial-relayaid.jpg',
  '/images/editorial-frc.jpg',
  '/images/editorial-portrait.jpg',
];

const CAPABILITY_IMAGES = [
  '/images/editorial-lab.jpg',
  '/images/editorial-cv.jpg',
  '/images/editorial-zenith.jpg',
  '/images/drone-cad-blueprint.svg',
  '/images/editorial-frc.jpg',
];

interface AboutPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { profile, bio, projects, experiences, skills, certifications, awards, metrics, photos } =
    portfolio;

  const [glyphIndex, setGlyphIndex] = useState(0);
  const [activeExpIdx, setActiveExpIdx] = useState(0);
  const [activeSkillIdx, setActiveSkillIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showAllFaq, setShowAllFaq] = useState(false);

  const heroPinRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const heroMetaRef = useRef<HTMLDivElement>(null);
  const heroFlashRef = useRef<HTMLDivElement>(null);
  const heroProgressRef = useRef(0);

  const exitPinRef = useRef<HTMLDivElement>(null);
  const exitFlashRef = useRef<HTMLDivElement>(null);
  const exitProgressRef = useRef(0);

  // Cycle hero circular geometric badge every 2s
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setGlyphIndex((i) => (i + 1) % CYCLING_GLYPHS.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, []);

  // Scroll-choreographed vortex zoom-through transitions (Hero & Exit)
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reducedMotion) return;

    let rafId = 0;
    let alive = true;
    let prevScroll = window.scrollY;

    const tick = () => {
      if (!alive) return;
      const vh = window.innerHeight || 1;
      const speed = Math.min(1, Math.abs(window.scrollY - prevScroll) / 45);
      prevScroll = window.scrollY;
      soundEngine.modulateVelocity(speed);

      // Hero vortex zoom
      if (heroPinRef.current) {
        const rect = heroPinRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const p = Math.max(0, Math.min(1, -rect.top / scrollable));
        heroProgressRef.current += (p - heroProgressRef.current) * 0.14;
        const hp = heroProgressRef.current;

        if (heroTextRef.current) {
          const scale = 1 + Math.pow(hp, 1.45) * 4.8;
          const opacity = Math.max(0, 1 - hp * 1.45);
          heroTextRef.current.style.transform = `scale(${scale.toFixed(3)})`;
          heroTextRef.current.style.opacity = opacity.toFixed(3);
        }
        if (heroMetaRef.current) {
          const metaOpacity = Math.max(0, 1 - hp * 2.4);
          heroMetaRef.current.style.opacity = metaOpacity.toFixed(3);
        }
        if (heroFlashRef.current) {
          const flash = hp > 0.62 ? Math.pow((hp - 0.62) / 0.38, 1.6) : 0;
          heroFlashRef.current.style.opacity = Math.min(1, flash).toFixed(3);
        }
      }

      // Exit vortex zoom
      if (exitPinRef.current) {
        const rect = exitPinRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const p = Math.max(0, Math.min(1, -rect.top / scrollable));
        exitProgressRef.current += (p - exitProgressRef.current) * 0.14;
        const ep = exitProgressRef.current;

        if (exitFlashRef.current) {
          const flash = ep > 0.45 ? Math.pow((ep - 0.45) / 0.55, 1.4) : 0;
          exitFlashRef.current.style.opacity = Math.min(1, flash).toFixed(3);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
    };
  }, []);

  const currentExp = experiences[activeExpIdx] ?? experiences[0];
  const currentSkill = skills[activeSkillIdx] ?? skills[0];

  const invences = experiences.find((e) => e.organization.includes('Invences')) ?? experiences[1];
  const paia = experiences.find((e) => e.organization.includes('PAIA')) ?? experiences[0];

  // Strict data-preserving FAQ built exclusively from Lalit's existing portfolio fields
  const faqs = [
    {
      q: 'What is the Waterproof LiDAR Flood-Detection Drone?',
      a: `${projects[0].summary} Built with ${projects[0].stack.join(', ')}. (${projects[0].recognition})`,
    },
    {
      q: 'What do you research at PAIA Lab (UTRGV)?',
      a: `${paia.summary} Focus areas: ${paia.focus}. Stack: ${paia.stack?.join(', ')}.`,
    },
    {
      q: 'How does Zenith protect student credentials?',
      a: `${projects[1].summary} Stack: ${projects[1].stack.join(', ')}.`,
    },
    {
      q: 'What is your role on FRC Team 6901 (KnightFall)?',
      a: projects[3].summary,
    },
    {
      q: 'What did you work on at Invences Inc.?',
      a: `${invences.summary} Timeline: ${invences.dateRange}.`,
    },
    {
      q: 'What languages, tools, and certifications do you hold?',
      a: `${skills.map((s) => `${s.label}: ${s.items.join(', ')}`).join(' · ')}. Certification: ${certifications.join(', ')}.`,
    },
  ];
  const visibleFaqs = showAllFaq ? faqs : faqs.slice(0, 4);

  const handleStep = (setter: React.Dispatch<React.SetStateAction<number>>, max: number, dir: number) => {
    soundEngine.playTick();
    setter((prev) => (prev + dir + max) % max);
  };

  return (
    <div className="bg-[#050505] text-white">
      {/* ══════════════════════════════════════════════════════════════════
          SECTION 1: HERO (#050505 + 3D Particle Vortex Zoom-Through)
         ══════════════════════════════════════════════════════════════════ */}
      <section
        ref={heroPinRef}
        data-theme="dark"
        className="relative h-[145vh] w-full bg-[#050505] text-white max-md:h-screen"
      >
        <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden">
          <Suspense fallback={null}>
            <VortexField3D mode="hero" progressRef={heroProgressRef} />
          </Suspense>

          {/* Subtle monochrome 35mm fine-grain film texture */}
          <div
            className="space-grain pointer-events-none absolute inset-0 opacity-[0.045]"
            aria-hidden="true"
          />

          {/* Subtle center vignette preserving crisp display contrast */}
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_44%_40%_at_50%_50%,rgba(5,5,5,0.22),transparent_78%)]"
            aria-hidden="true"
          />

          <div
            ref={heroTextRef}
            className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center px-6 text-center will-change-transform"
          >
            <h1 className="text-[clamp(3.25rem,8vw,7.5rem)] font-medium leading-[0.95] tracking-[-0.04em] text-white">
              <span className="inline-flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-5">
                <span>Electrical</span>
                {/* Static wireframe geometric icon */}
                <svg
                  viewBox="0 0 40 40"
                  className="inline-block h-[0.62em] w-[0.62em] shrink-0 text-white/85"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  aria-hidden="true"
                >
                  <polygon points="20,4 35,12 35,28 20,36 5,28 5,12" />
                  <polyline points="5,12 20,20 35,12" />
                  <line x1="20" y1="20" x2="20" y2="36" />
                </svg>
              </span>
              <span className="mt-1 flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-5">
                <span>&amp; Computer</span>
                {/* Auto-cycling circular outlined badge */}
                <span
                  className="inline-flex h-[0.72em] w-[0.72em] shrink-0 items-center justify-center rounded-full border border-white text-white transition-all duration-500"
                  aria-hidden="true"
                >
                  {CYCLING_GLYPHS[glyphIndex]}
                </span>
              </span>
              <span className="mt-1 block">Engineering</span>
            </h1>
          </div>

          {/* Bottom centered uppercase micro-copy */}
          <div
            ref={heroMetaRef}
            className="absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-1.5 px-6 text-center font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]"
          >
            <p>{profile.heroEyebrow} · {profile.tagline}</p>
            <LocalClock />
          </div>

          {/* White blowout flash completing the vortex zoom-through */}
          <div
            ref={heroFlashRef}
            className="pointer-events-none absolute inset-0 z-20 bg-white opacity-0"
            aria-hidden="true"
          />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 2: SHOWCASE / SELECTED WORKS (#FFFFFF Light Theme)
         ══════════════════════════════════════════════════════════════════ */}
      <section
        id="work"
        data-theme="light"
        className="w-full bg-[#FFFFFF] text-[#0A0A0A]"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 md:px-12 md:py-20">
          {/* Asymmetric 2-column intro */}
          <div className="mb-10 grid gap-6 border-b border-black/10 pb-8 md:mb-14 md:grid-cols-12 md:items-start">
            <Reveal variant="up" className="flex flex-col gap-4 md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                [x] SELECTED WORKS
              </p>
              <RotatingStampBadge className="text-[#0A0A0A]" />
            </Reveal>

            <Reveal variant="up" delay={100} className="md:col-span-8">
              <h2 className="text-[clamp(2.25rem,5vw,4.25rem)] font-medium leading-[1.05] tracking-[-0.03em] text-[#0A0A0A]">
                {bio.headline}
              </h2>
            </Reveal>
          </div>

          {/* Split-Scroll Card Pattern for all 4 projects */}
          <div className="space-y-14 md:space-y-20">
            {projects.map((project, idx) => (
              <article
                key={project.slug}
                className="grid gap-6 md:grid-cols-12 md:items-start md:gap-10"
              >
                <Reveal
                  variant="image"
                  className="overflow-hidden rounded-[8px] border border-black/10 bg-[#09090b] md:col-span-6"
                >
                  {project.slug === 'waterproof-lidar-drone' ? (
                    <div className="aspect-[4/3] w-full sm:aspect-square lg:aspect-[5/4]">
                      <Suspense
                        fallback={
                          <img
                            src={project.image}
                            alt={project.imageAlt}
                            className="h-full w-full object-cover"
                          />
                        }
                      >
                        <DroneShowcase3D />
                      </Suspense>
                    </div>
                  ) : (
                    <a
                      href={`/work/${project.slug}`}
                      data-cursor="VIEW"
                      onClick={(e) => {
                        e.preventDefault();
                        soundEngine.playTick();
                        onNavigate(`/work/${project.slug}`);
                      }}
                      className="group block aspect-[4/3] w-full overflow-hidden sm:aspect-square lg:aspect-[5/4]"
                    >
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </a>
                  )}
                </Reveal>

                <div className="flex flex-col justify-between md:sticky md:top-24 md:col-span-6 md:min-h-[260px] md:pl-6">
                  <Reveal variant="up" delay={80} className="space-y-3.5">
                    <span className="block font-mono text-xs uppercase tracking-[0.08em] text-[#52525B]">
                      (0{idx + 1})
                    </span>
                    <h3 className="text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#0A0A0A]">
                      {project.fullTitle}
                    </h3>
                    <p className="max-w-lg text-base leading-[1.55] text-[#52525B]">
                      {project.summary}
                    </p>
                    <div className="pt-2">
                      <a
                        href={`/work/${project.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          soundEngine.playTick();
                          onNavigate(`/work/${project.slug}`);
                        }}
                        className="link-underline text-sm font-medium text-[#0A0A0A]"
                      >
                        See Case
                      </a>
                    </div>
                  </Reveal>

                  <Reveal
                    variant="fade"
                    delay={160}
                    className="mt-7 flex items-end justify-between border-t border-black/10 pt-4"
                  >
                    <div className="space-y-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                      <p>{project.recognition ?? project.category}</p>
                      <p className="text-[#0A0A0A]/65">{project.stack.join(' · ')}</p>
                    </div>
                    <span className="text-lg text-[#0A0A0A]" aria-hidden="true">
                      ↘
                    </span>
                  </Reveal>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 3: RESEARCH & LEADERSHIP SPOTLIGHT (#FFFFFF Light Theme)
          (Data-preserving slot mapping of the interactive tab showcase)
         ══════════════════════════════════════════════════════════════════ */}
      <section
        data-theme="light"
        className="w-full border-t border-black/10 bg-[#FFFFFF] text-[#0A0A0A]"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 md:px-12 md:py-20">
          {/* Top Bar */}
          <div className="mb-6 flex items-center justify-between">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
              [x] RESEARCH &amp; LEADERSHIP
            </p>
            <div className="flex items-center gap-3 font-mono text-xs text-[#0A0A0A]">
              <button
                type="button"
                onClick={() => handleStep(setActiveExpIdx, experiences.length, -1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-colors hover:bg-[#F4F4F5]"
                aria-label="Previous experience"
              >
                ‹
              </button>
              <span className="tabular-nums">
                {activeExpIdx + 1} / {experiences.length}
              </span>
              <button
                type="button"
                onClick={() => handleStep(setActiveExpIdx, experiences.length, 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-colors hover:bg-[#F4F4F5]"
                aria-label="Next experience"
              >
                ›
              </button>
            </div>
          </div>

          {/* Horizontal Equal-Width Selector Strip */}
          <div
            className="grid grid-cols-2 border border-black/10 md:grid-cols-4"
            role="tablist"
            aria-label="Select research or leadership experience"
          >
            {experiences.map((exp, idx) => {
              const active = idx === activeExpIdx;
              return (
                <button
                  key={exp.organization}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    soundEngine.playTick();
                    setActiveExpIdx(idx);
                  }}
                  className={`border-b border-r border-black/10 px-4 py-5 text-left font-mono text-[11px] uppercase tracking-[0.08em] transition-colors last:border-r-0 md:border-b-0 ${
                    active
                      ? 'bg-[#FFFFFF] font-medium text-[#0A0A0A]'
                      : 'bg-[#F4F4F5] text-[#52525B] hover:text-[#0A0A0A]'
                  }`}
                >
                  <span className="block truncate">{exp.organization}</span>
                </button>
              );
            })}
          </div>

          {/* Spotlight Body */}
          <div className="mt-8 grid gap-7 md:grid-cols-12 md:items-center md:gap-10">
            <div className="overflow-hidden rounded-[6px] border border-black/10 bg-[#F4F4F5] md:col-span-4">
              <img
                src={EXP_IMAGES[activeExpIdx % EXP_IMAGES.length]}
                alt={currentExp.organization}
                className="aspect-square w-full object-cover grayscale transition-transform duration-700"
              />
            </div>

            <div className="md:col-span-8">
              <p className="text-[clamp(1.65rem,3.3vw,2.85rem)] font-medium leading-[1.15] tracking-[-0.03em] text-[#0A0A0A]">
                {currentExp.summary}
              </p>
            </div>
          </div>

          {/* Attribution Row */}
          <div className="mt-8 grid gap-5 border-t border-black/10 pt-5 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <p className="text-sm font-medium text-[#0A0A0A]">{currentExp.role}</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                {currentExp.organization} · {currentExp.dateRange}
              </p>
            </div>
            <div className="md:col-span-5">
              <p className="text-sm leading-[1.55] text-[#52525B]">
                {currentExp.focus}
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 md:col-span-3 md:items-end">
              {currentExp.stack && (
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#52525B] md:text-right">
                  {currentExp.stack.join(' · ')}
                </p>
              )}
              <a
                href="/work"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/work');
                }}
                className="link-underline text-xs font-medium text-[#0A0A0A]"
              >
                Explore Projects
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SECTIONS 4, 5, 6 & 7 WITH CONTINUOUS SPATIAL STARFIELD (#050505)
         ══════════════════════════════════════════════════════════════════ */}
      <div data-theme="dark" className="relative border-t border-white/12 bg-[#050505] text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="sticky top-0 h-screen w-full overflow-hidden">
            <Suspense fallback={null}>
              <VortexField3D mode="ambient" />
            </Suspense>
            <div
              className="space-grain pointer-events-none absolute inset-0 opacity-[0.038]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* SECTION 4: INTERNSHIPS & RESEARCH COMPARISON (#050505 Dark Theme) */}
        <section className="relative z-10 w-full">
          <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 md:px-12 md:py-20">
            <Reveal variant="up" className="mb-9 max-w-3xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]">
                [+] INTERNSHIPS &amp; LABS
              </p>
              <h2 className="mt-3 text-[clamp(2.25rem,5vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.03em] text-white">
                Research across edge AI, private 5G/6G, and robotic perception.
              </h2>
            </Reveal>

            <div className="grid gap-5 md:grid-cols-2">
              {/* Card (01): Invences Inc. — muted turbine watermark in open lower-right */}
              <Reveal
                variant="tilt3d"
                className="relative flex min-h-[360px] flex-col justify-between overflow-hidden rounded-[8px] border border-white/12 bg-[#0F0F11]/82 p-6 backdrop-blur-sm sm:p-8"
              >
                <TurbineWatermark className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 text-white opacity-[0.12]" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.08em]">
                    <span className="text-white">{invences.organization}</span>
                    <span className="text-[#A1A1AA]">(01)</span>
                  </div>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]">
                    {invences.role}
                  </p>
                  <p className="mt-5 text-[clamp(1.75rem,3vw,2.6rem)] font-medium leading-[1.05] tracking-[-0.03em] text-white">
                    {invences.dateRange}
                  </p>
                  <div className="mt-4">
                    <a
                      href="/contact"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/contact');
                      }}
                      className="link-underline text-sm font-medium text-white"
                    >
                      Connect on Research
                    </a>
                  </div>

                  <ul className="mt-6 max-w-xs space-y-2 border-t border-white/12 pt-5 text-sm text-[#A1A1AA]">
                    {(invences.stack ?? []).map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <span className="h-1 w-1 rounded-full bg-white/50" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="relative z-10 mt-6 max-w-[230px] font-mono text-[10px] uppercase tracking-[0.08em] text-[#A1A1AA]">
                  {invences.focus}
                </p>
              </Reveal>

              {/* Card (02): PAIA Lab — UTRGV (Active) — crisp bright white watermark clear of text */}
              <Reveal
                variant="tilt3d"
                delay={100}
                className="relative flex min-h-[360px] flex-col justify-between overflow-hidden rounded-[8px] border border-white/25 bg-[#0F0F11]/82 p-6 backdrop-blur-sm sm:p-8"
              >
                <TurbineWatermark className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 text-white opacity-[0.30]" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.08em]">
                    <span className="text-white">{paia.organization}</span>
                    <span className="text-white">(02)</span>
                  </div>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]">
                    {paia.role}
                  </p>
                  <p className="mt-5 text-[clamp(1.75rem,3vw,2.6rem)] font-medium leading-[1.05] tracking-[-0.03em] text-white">
                    {paia.dateRange}
                  </p>
                  <div className="mt-4">
                    <a
                      href="/blog/yolo-sort-xlerobot-perception"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/blog/yolo-sort-xlerobot-perception');
                      }}
                      className="link-underline text-sm font-medium text-white"
                    >
                      Read Technical Note
                    </a>
                  </div>

                  <ul className="mt-6 max-w-xs space-y-2 border-t border-white/12 pt-5 text-sm text-white/85">
                    {(paia.stack ?? []).map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <span className="h-1 w-1 rounded-full bg-white" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="relative z-10 mt-6 max-w-[230px] font-mono text-[10px] uppercase tracking-[0.08em] text-white/85">
                  {paia.focus}
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* SECTION 5: CAPABILITIES / SKILLS INTERACTIVE PREVIEW */}
        <section id="capabilities" className="relative z-10 border-t border-white/12">
          <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 md:px-12 md:py-20">
            <Reveal variant="up" className="mb-9 max-w-3xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]">
                [x] CAPABILITIES
              </p>
              <h2 className="mt-3 text-[clamp(2.25rem,5vw,4.25rem)] font-medium leading-[1.05] tracking-[-0.03em] text-white">
                Technical skills across hardware, computer vision, and software.
              </h2>
            </Reveal>

            <Reveal
              variant="up"
              className="mx-auto max-w-5xl overflow-hidden rounded-[8px] border border-white/12 bg-[#0F0F11]/82 backdrop-blur-sm"
            >
              {/* Animated media/UI preview viewport */}
              <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/12 bg-[#050505]">
                <img
                  src={CAPABILITY_IMAGES[activeSkillIdx % CAPABILITY_IMAGES.length]}
                  alt={currentSkill.label}
                  className="h-full w-full object-cover opacity-55 grayscale transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F11] via-[#0F0F11]/35 to-transparent" />
                <div className="absolute inset-x-6 bottom-6 flex flex-wrap gap-2 sm:inset-x-8 sm:bottom-8">
                  {currentSkill.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/20 bg-black/55 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-white backdrop-blur-sm"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom control strip */}
              <div className="space-y-5 p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <span className="font-mono text-xs text-[#A1A1AA]">
                      (0{activeSkillIdx + 1})
                    </span>
                    <h3 className="mt-1 text-2xl font-medium tracking-[-0.025em] text-white">
                      {currentSkill.label}
                    </h3>
                    <p className="mt-2 max-w-lg text-sm leading-[1.5] text-[#A1A1AA]">
                      {currentSkill.items.join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 font-mono text-xs text-white">
                    <button
                      type="button"
                      onClick={() => handleStep(setActiveSkillIdx, skills.length, -1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-white/50"
                      aria-label="Previous capability"
                    >
                      ‹
                    </button>
                    <span className="tabular-nums">
                      {activeSkillIdx + 1} / {skills.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStep(setActiveSkillIdx, skills.length, 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition-colors hover:border-white/50"
                      aria-label="Next capability"
                    >
                      ›
                    </button>
                  </div>
                </div>

                {/* Thin progress bar */}
                <div className="h-[1.5px] w-full overflow-hidden bg-white/12">
                  <div
                    className="h-full bg-white transition-all duration-500 ease-out"
                    style={{
                      width: `${((activeSkillIdx + 1) / skills.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* SECTION 6: CREDENTIALS & PROFILE SUMMARY */}
        <section id="credentials" className="relative z-10 border-t border-white/12">
          <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 md:px-12 md:py-20">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]">
              [x] PROFILE &amp; CREDENTIALS
            </p>

            {/* Compact overlapping circular row + numbered key */}
            <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
              <div className="flex shrink-0 items-center">
                {projects.map((p) => (
                  <img
                    key={p.slug}
                    src={p.image}
                    alt={p.title}
                    className="-ml-2.5 h-12 w-12 shrink-0 rounded-full border-2 border-[#050505] object-cover grayscale first:ml-0"
                  />
                ))}
                <a
                  href="/work"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/work');
                  }}
                  className="-ml-2.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#050505] bg-[#0F0F11] font-mono text-xs text-white transition-colors hover:bg-white hover:text-[#050505]"
                  aria-label="View all projects"
                >
                  +
                </a>
              </div>

              <div className="grid min-w-0 flex-1 grid-cols-1 gap-x-8 gap-y-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] sm:grid-cols-2 lg:grid-cols-4">
                {awards.map((award, i) => (
                  <span key={award} className="leading-snug">
                    {i + 1}. {award}
                  </span>
                ))}
              </div>
            </div>

            {/* Split Footer below overlapping circles */}
            <div className="mt-9 border-t border-white/12 pt-8">
              <h2 className="max-w-4xl text-[clamp(1.9rem,4vw,3.4rem)] font-medium leading-[1.08] tracking-[-0.03em] text-white">
                {profile.education}.
              </h2>
              <div className="mt-6 grid gap-6 md:grid-cols-12">
                <div className="md:col-span-4">
                  <a
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/contact');
                    }}
                    className="link-underline text-sm font-medium text-white"
                  >
                    Get in Touch
                  </a>
                </div>
                <p className="text-base leading-[1.55] text-[#A1A1AA] md:col-span-8">
                  {bio.paragraphs[0]}
                </p>
              </div>

              {/* Clean 4-stat metric strip */}
              <div className="mt-9 grid grid-cols-2 gap-6 border-t border-white/12 pt-7 md:grid-cols-4">
                {metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-3xl font-medium tracking-[-0.03em] text-white sm:text-4xl">
                      {m.value}
                    </div>
                    <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 7: FAQ ACCORDION */}
        <section id="faq" className="relative z-10 border-t border-white/12">
          <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 md:px-12 md:py-20">
            <p className="mb-6 text-center font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]">
              FAQ
            </p>

            <div className="mx-auto max-w-[740px] divide-y divide-white/12 rounded-[8px] border border-white/12 bg-[#0F0F11]/82 backdrop-blur-sm">
              {visibleFaqs.map((faq, idx) => {
                const open = openFaqIdx === idx;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playTick();
                        setOpenFaqIdx(open ? null : idx);
                      }}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/[0.03]"
                      aria-expanded={open}
                    >
                      <span className="text-[15px] font-medium leading-snug text-white">
                        {faq.q}
                      </span>
                      <span className="shrink-0 font-mono text-base text-[#A1A1AA]">
                        {open ? '−' : '+'}
                      </span>
                    </button>
                    <div className="accordion-content" data-open={open ? 'true' : 'false'}>
                      <div className="accordion-inner">
                        <p className="px-6 pb-5 text-sm leading-[1.6] text-[#A1A1AA]">
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {faqs.length > 4 && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTick();
                    setShowAllFaq((prev) => !prev);
                  }}
                  className="link-underline font-mono text-xs uppercase tracking-[0.08em] text-white"
                >
                  {showAllFaq ? 'Show Less' : 'Show More'}
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 8: PHOTOGRAPHY — 3D SCROLL-ANIMATED GALLERY (#FFFFFF)
         ══════════════════════════════════════════════════════════════════ */}
      <PhotographySection photos={photos} />

      {/* ══════════════════════════════════════════════════════════════════
          SECTION 9: EXIT VORTEX TRANSITION (#050505 → #FFFFFF)
         ══════════════════════════════════════════════════════════════════ */}
      <section
        ref={exitPinRef}
        data-theme="dark"
        className="relative h-[115vh] w-full bg-[#050505] max-md:h-[50vh]"
        aria-hidden="true"
      >
        <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden max-md:h-[50vh]">
          <Suspense fallback={null}>
            <VortexField3D mode="exit" progressRef={exitProgressRef} />
          </Suspense>
          <div
            className="space-grain pointer-events-none absolute inset-0 opacity-[0.045]"
            aria-hidden="true"
          />
          <div
            ref={exitFlashRef}
            className="pointer-events-none absolute inset-0 z-20 bg-[#FFFFFF] opacity-0"
          />
        </div>
      </section>
    </div>
  );
}
