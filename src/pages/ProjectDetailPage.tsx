import { lazy, Suspense } from 'react';
import { Reveal } from '../components/Reveal';
import { Tilt3D } from '../components/Tilt3D';
import { portfolio } from '../data/portfolio';
import { soundEngine } from '../utils/sound';
import { extractYouTubeId, getYouTubeEmbedUrl } from '../utils/youtube';

const DroneShowcase3D = lazy(() =>
  import('../components/DroneShowcase3D').then((m) => ({ default: m.DroneShowcase3D })),
);

interface ProjectDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function ProjectDetailPage({ slug, onNavigate }: ProjectDetailPageProps) {
  const project =
    portfolio.projects.find((p) => p.slug === slug) ?? portfolio.projects[0];
  const youtubeId = extractYouTubeId(project.youtubeUrl);

  return (
    <div>
      {/* Dark Hero Header (#050505) */}
      <section
        data-theme="dark"
        className="relative bg-[#050505] pt-28 text-white md:pt-36"
      >
        <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 md:px-14">
          <Reveal variant="fade" immediate className="mb-10 text-center">
            <a
              href="/work"
              onClick={(e) => {
                e.preventDefault();
                soundEngine.playTick();
                onNavigate('/work');
              }}
              className="link-underline font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] hover:text-white"
            >
              ← Back to Selected Works
            </a>
          </Reveal>

          <div className="mx-auto max-w-4xl text-center">
            <Reveal variant="up" immediate delay={70}>
              <h1 className="text-[clamp(2.4rem,5.5vw,5rem)] font-medium leading-[1.02] tracking-[-0.04em] text-white">
                {project.fullTitle}
              </h1>
            </Reveal>
            <Reveal variant="up" immediate delay={150}>
              <p className="mt-5 font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
                {project.recognition ?? project.category}
              </p>
            </Reveal>
          </div>
        </div>

        {/* Overlapping media bridging #050505 -> #FFFFFF */}
        <div className="relative mt-12 md:mt-16">
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[#FFFFFF]"
            aria-hidden="true"
          />
          <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 sm:px-10 md:px-14">
            <Reveal variant="tilt3d" immediate delay={200}>
              {project.slug === 'waterproof-lidar-drone' ? (
                <div className="aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-white/15 bg-[#09090b]">
                  <Suspense fallback={<img src={project.image} alt={project.imageAlt} className="h-full w-full object-cover" />}>
                    <DroneShowcase3D />
                  </Suspense>
                </div>
              ) : (
                <Tilt3D
                  maxTilt={3.5}
                  className="overflow-hidden rounded-[8px] border border-black/10 bg-[#0F0F11]"
                >
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </Tilt3D>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Light Reading Body (#FFFFFF) */}
      <section
        data-theme="light"
        className="w-full border-b border-black/10 bg-[#FFFFFF] text-[#0A0A0A]"
      >
        <div className="mx-auto w-full max-w-[1200px] px-6 py-20 sm:px-10 md:px-14 md:py-28">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-8">
              <Reveal variant="up">
                <p className="text-lg leading-[1.6] text-[#0A0A0A] sm:text-xl">
                  {project.summary}
                </p>
              </Reveal>

              <div className="border-t border-black/10 pt-8">
                <h2 className="text-2xl font-medium tracking-[-0.025em] text-[#0A0A0A]">
                  Engineering Details
                </h2>
                <ul className="mt-6 divide-y divide-black/10 border-y border-black/10">
                  {project.details.map((line, idx) => (
                    <li
                      key={idx}
                      className="flex gap-5 py-5 text-[15px] leading-[1.6] text-[#52525B]"
                    >
                      <span className="shrink-0 font-mono text-xs text-[#0A0A0A]">
                        (0{idx + 1})
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {youtubeId && (
                <div className="pt-4">
                  <h2 className="mb-4 text-2xl font-medium tracking-[-0.025em] text-[#0A0A0A]">
                    Video Demo
                  </h2>
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-black/10 bg-[#050505]">
                    <iframe
                      src={getYouTubeEmbedUrl(youtubeId)}
                      title={`${project.fullTitle} demo`}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}
            </div>

            <aside className="space-y-8 border-t border-black/10 pt-8 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0">
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                  Category
                </h3>
                <p className="mt-2 text-base font-medium text-[#0A0A0A]">
                  {project.category}
                </p>
              </div>

              {project.recognition && (
                <div className="border-t border-black/10 pt-6">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                    Recognition
                  </h3>
                  <p className="mt-2 text-base font-medium text-[#0A0A0A]">
                    {project.recognition}
                  </p>
                </div>
              )}

              <div className="border-t border-black/10 pt-6">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                  Stack
                </h3>
                <p className="mt-2 font-mono text-xs leading-[1.9] text-[#52525B]">
                  {project.stack.join(' · ')}
                </p>
              </div>

              {project.githubUrl && (
                <div className="border-t border-black/10 pt-6">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                    Source
                  </h3>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline mt-2 inline-block text-sm font-medium text-[#0A0A0A]"
                  >
                    View on GitHub ↗
                  </a>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
