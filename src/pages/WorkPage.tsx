import { lazy, Suspense, useState } from 'react';
import { Reveal } from '../components/Reveal';
import { RotatingStampBadge } from '../components/TurbineMark';
import { portfolio } from '../data/portfolio';
import { soundEngine } from '../utils/sound';

const VortexField3D = lazy(() =>
  import('../components/VortexField3D').then((m) => ({ default: m.VortexField3D })),
);
const DroneShowcase3D = lazy(() =>
  import('../components/DroneShowcase3D').then((m) => ({ default: m.DroneShowcase3D })),
);

interface WorkPageProps {
  onNavigate: (path: string) => void;
}

export function WorkPage({ onNavigate }: WorkPageProps) {
  const { work, projects } = portfolio;
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  return (
    <div className="bg-[#050505] text-white">
      {/* Dark Hero + Ambient Vortex Starfield */}
      <section
        data-theme="dark"
        className="relative flex min-h-[78vh] flex-col items-center justify-center overflow-hidden bg-[#050505] px-6 pt-28 pb-20 text-center"
      >
        <Suspense fallback={null}>
          <VortexField3D mode="ambient" />
        </Suspense>
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_50%_50%,rgba(5,5,5,0.55),transparent_80%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-4xl">
          <Reveal variant="fade" immediate>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]">
              [x] {work.eyebrow}
            </p>
          </Reveal>
          <Reveal variant="up" immediate delay={80}>
            <h1 className="mt-5 text-[clamp(3.25rem,8vw,7.5rem)] font-medium leading-[0.95] tracking-[-0.04em] text-white">
              {work.title}
            </h1>
          </Reveal>
          <Reveal variant="up" immediate delay={160}>
            <p className="mt-6 text-base text-[#A1A1AA] sm:text-lg">{work.subtitle}</p>
          </Reveal>
        </div>
      </section>

      {/* Light Theme Project Index (#FFFFFF) */}
      <section
        data-theme="light"
        className="w-full bg-[#FFFFFF] text-[#0A0A0A]"
      >
        <div className="mx-auto w-full max-w-[1440px] px-6 py-24 sm:px-10 md:px-14 md:py-32">
          <div className="mb-16 flex flex-col justify-between gap-8 border-b border-black/10 pb-10 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                [x] {work.indexEyebrowLine1} / {work.indexEyebrowLine2}
              </p>
            </div>
            <RotatingStampBadge className="text-[#0A0A0A]" />
          </div>

          <div
            className="divide-y divide-black/10 border-b border-black/10"
            onMouseLeave={() => setHoveredSlug(null)}
          >
            {projects.map((project, idx) => {
              const hovered = hoveredSlug === project.slug;
              const dimmed = hoveredSlug !== null && !hovered;

              return (
                <Reveal key={project.slug} variant="up" delay={idx * 65}>
                  <a
                    href={`/work/${project.slug}`}
                    data-cursor="VIEW"
                    onClick={(e) => {
                      e.preventDefault();
                      soundEngine.playTick();
                      onNavigate(`/work/${project.slug}`);
                    }}
                    onMouseEnter={() => setHoveredSlug(project.slug)}
                    onFocus={() => setHoveredSlug(project.slug)}
                    onBlur={() => setHoveredSlug(null)}
                    className="grid gap-6 py-10 transition-opacity duration-300 md:grid-cols-12 md:items-center md:py-12"
                    style={{ opacity: dimmed ? 0.3 : 1 }}
                  >
                    <span className="font-mono text-xs text-[#52525B] md:col-span-1">
                      (0{idx + 1})
                    </span>
                    <div className="md:col-span-6">
                      <h2 className="text-[clamp(1.85rem,4vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#0A0A0A]">
                        {project.title}
                      </h2>
                      <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                        {project.recognition ?? project.category}
                      </p>
                    </div>
                    <div className="overflow-hidden rounded-[6px] border border-black/10 bg-[#09090b] md:col-span-4">
                      {project.slug === 'waterproof-lidar-drone' ? (
                        <div className="aspect-[16/10] w-full">
                          <Suspense fallback={<img src={project.image} alt={project.imageAlt} className="h-full w-full object-cover" />}>
                            <DroneShowcase3D compact />
                          </Suspense>
                        </div>
                      ) : (
                        <img
                          src={project.image}
                          alt={project.imageAlt}
                          className={`aspect-[16/10] w-full object-cover transition-all duration-500 ${
                            hovered ? 'scale-[1.04] grayscale-0' : 'grayscale'
                          }`}
                        />
                      )}
                    </div>
                    <span
                      className="hidden text-right text-xl text-[#0A0A0A] md:col-span-1 md:block"
                      aria-hidden="true"
                    >
                      ↘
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
