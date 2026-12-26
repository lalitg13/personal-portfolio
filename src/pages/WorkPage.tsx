import { lazy, Suspense, useState } from 'react';
import { Reveal } from '../components/Reveal';
import { portfolio } from '../data/portfolio';

const WorkScene3D = lazy(() =>
  import('../components/WorkScene3D').then((m) => ({ default: m.WorkScene3D })),
);

interface WorkPageProps {
  onNavigate: (path: string) => void;
}

export function WorkPage({ onNavigate }: WorkPageProps) {
  const { work, projects } = portfolio;
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  return (
    <div>
      {/* 1. HERO (#141414) — Minimalist full-height dark canvas */}
      <section className="relative flex min-h-[calc(100svh-84px)] flex-col justify-between overflow-hidden bg-[#141414] px-6 pt-6 pb-20 sm:px-10 md:px-14">
        <Suspense fallback={null}>
          <WorkScene3D />
        </Suspense>
        <div
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_50%_42%_at_50%_50%,rgba(20,20,20,0.62),transparent_78%)]"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between">
          <Reveal variant="fade" immediate delay={40}>
            <p className="pt-2 font-sans text-[10px] uppercase tracking-[0.14em] text-[#9A9A98]">
              {work.eyebrow}
            </p>
          </Reveal>

          <div className="my-auto py-16 text-center">
            <Reveal variant="up" immediate delay={90}>
              <h1 className="font-serif text-[clamp(4rem,11vw,9.5rem)] font-normal leading-[0.94] tracking-[-0.03em] text-[#F2F2F0]">
                {work.title}
              </h1>
            </Reveal>
            <Reveal variant="up" immediate delay={180}>
              <p className="mt-6 font-serif text-xl italic text-[#F2F2F0]/80 sm:text-2xl">
                {work.subtitle}
              </p>
            </Reveal>
          </div>

          <Reveal variant="fade" immediate delay={280}>
            <div className="text-center font-sans text-[10px] uppercase tracking-[0.14em] text-[#9A9A98]">
              SCROLL TO EXPLORE INDEX
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. PROJECT INDEX (#4A7065) — Stacked serif rows with inline hover thumbnail */}
      <section className="w-full bg-[#4A7065] text-[#F2F2F0]">
        <div className="mx-auto w-full max-w-[1440px] px-6 py-24 sm:px-10 md:px-14 md:py-36">
          <Reveal variant="up" className="mb-16 text-center md:mb-20">
            <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#F2F2F0]/75">
              {work.indexEyebrowLine1}
            </p>
            <p className="mt-2 font-sans text-xs uppercase tracking-[0.16em] text-[#F2F2F0]">
              {work.indexEyebrowLine2}
            </p>
          </Reveal>

          <div
            className="divide-y divide-[#F2F2F0]/35 border-y border-[#F2F2F0]/35"
            onMouseLeave={() => setHoveredSlug(null)}
          >
            {projects.map((project, idx) => {
              const isHovered = hoveredSlug === project.slug;
              const isDimmed = hoveredSlug !== null && !isHovered;

              return (
                <Reveal key={project.slug} variant="up" delay={idx * 75}>
                  <a
                    href={`/work/${project.slug}`}
                    data-cursor="VIEW"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/work/${project.slug}`);
                    }}
                    onMouseEnter={() => setHoveredSlug(project.slug)}
                    onFocus={() => setHoveredSlug(project.slug)}
                    onBlur={() => setHoveredSlug(null)}
                    className="group relative flex flex-col items-center justify-center gap-4 py-10 text-center transition-opacity duration-300 sm:flex-row sm:py-12 md:py-14"
                    style={{ opacity: isDimmed ? 0.35 : 1 }}
                  >
                    <span className="font-serif text-[clamp(2.25rem,5.4vw,4.75rem)] font-normal leading-[1.05] tracking-[-0.02em] text-[#F2F2F0]">
                      {project.title}
                    </span>

                    {/* Inline rectangular preview thumbnail revealed with 3D hinge flip on hover */}
                    <span
                      data-hovered={isHovered ? 'true' : 'false'}
                      className={`work-thumb-3d hidden overflow-hidden bg-[#141414] sm:inline-block ${
                        isHovered
                          ? 'ml-6 h-[92px] w-[152px] opacity-100 md:h-[108px] md:w-[178px]'
                          : 'ml-0 h-[92px] w-0 opacity-0 md:h-[108px]'
                      }`}
                      aria-hidden="true"
                    >
                      <img
                        src={project.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </span>

                    {/* Mobile subtitle hint since hover isn't used on touch */}
                    <span className="font-sans text-[10px] uppercase tracking-[0.12em] text-[#F2F2F0]/70 sm:hidden">
                      {project.category}
                    </span>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
