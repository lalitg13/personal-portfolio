import { ParallaxImage } from '../components/ParallaxImage';
import { Reveal } from '../components/Reveal';
import { Tilt3D } from '../components/Tilt3D';
import { portfolio } from '../data/portfolio';
import { extractYouTubeId, getYouTubeEmbedUrl } from '../utils/youtube';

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
      {/* Dark header transitioning into light sage mint reading band */}
      <section className="relative bg-[#141414] pt-16 text-[#F2F2F0] md:pt-24">
        <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 md:px-14">
          <Reveal variant="fade" immediate delay={40} className="mb-10">
            <a
              href="/work"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/work');
              }}
              className="font-sans text-[11px] uppercase tracking-[0.12em] text-[#9A9A98] transition-colors hover:text-[#F2F2F0]"
            >
              ← BACK TO WORK
            </a>
          </Reveal>

          <div className="mx-auto max-w-4xl text-center">
            <Reveal variant="up" immediate delay={80}>
              <h1 className="font-serif text-[clamp(2.6rem,6vw,5.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[#F2F2F0]">
                {project.fullTitle}
              </h1>
            </Reveal>
            <Reveal variant="up" immediate delay={170}>
              <p className="mt-5 font-serif text-xl italic text-[#F2F2F0]/80">
                {project.recognition ?? project.category}
              </p>
            </Reveal>
          </div>
        </div>

        {/* Overlapping cover photograph bridging #141414 and #DCE7DF */}
        <div className="relative mt-12 md:mt-16">
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[#DCE7DF]"
            aria-hidden="true"
          />
          <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 sm:px-10 md:px-14">
            <Reveal variant="tilt3d" immediate delay={220}>
              <Tilt3D maxTilt={4}>
                <ParallaxImage
                  src={project.image}
                  alt={project.imageAlt}
                  strength={28}
                  scale={1.08}
                  className="aspect-[16/9] w-full bg-[#1A1A1A]"
                />
              </Tilt3D>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Light sage mint reading band (#DCE7DF) */}
      <section className="w-full bg-[#DCE7DF] text-[#1A1A1A]">
        <div className="mx-auto w-full max-w-[1200px] px-6 py-20 sm:px-10 md:px-14 md:py-28">
          <div className="grid gap-14 lg:grid-cols-12">
            {/* ~70% left editorial column */}
            <div className="space-y-8 lg:col-span-8">
              <Reveal variant="up">
                <p className="font-sans text-lg leading-[1.75] text-[#1A1A1A]">
                  {project.summary}
                </p>
              </Reveal>

              <div className="border-t border-[#1A1A1A]/20 pt-8">
                <Reveal variant="up">
                  <h2 className="font-serif text-3xl font-normal text-[#1A1A1A]">
                    Engineering Details
                  </h2>
                </Reveal>
                <ul className="mt-6 space-y-4">
                  {project.details.map((line, idx) => (
                    <li
                      key={idx}
                      className="border-b border-[#1A1A1A]/15 pb-4 font-sans text-[15px] leading-[1.75] text-[#1A1A1A]/85"
                    >
                      <Reveal variant="up" delay={idx * 65}>
                        {line}
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </div>

              {youtubeId && (
                <div className="pt-4">
                  <h2 className="mb-4 font-serif text-3xl font-normal text-[#1A1A1A]">
                    Video Demo
                  </h2>
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#141414]">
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

            {/* ~25% right metadata sidebar */}
            <aside className="border-t border-[#1A1A1A]/20 pt-8 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0">
              <Reveal variant="up" delay={120} className="space-y-8">
              <div>
                <h3 className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#1A1A1A]/60">
                  CATEGORY
                </h3>
                <p className="mt-2 font-serif text-xl text-[#1A1A1A]">
                  {project.category}
                </p>
              </div>

              {project.recognition && (
                <div className="border-t border-[#1A1A1A]/15 pt-6">
                  <h3 className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#1A1A1A]/60">
                    RECOGNITION
                  </h3>
                  <p className="mt-2 font-serif text-xl italic text-[#1A1A1A]">
                    {project.recognition}
                  </p>
                </div>
              )}

              <div className="border-t border-[#1A1A1A]/15 pt-6">
                <h3 className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#1A1A1A]/60">
                  TECH STACK
                </h3>
                <p className="mt-2 font-sans text-sm leading-[1.8] text-[#1A1A1A]/85">
                  {project.stack.join(' · ')}
                </p>
              </div>

              {project.githubUrl && (
                <div className="border-t border-[#1A1A1A]/15 pt-6">
                  <h3 className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#1A1A1A]/60">
                    SOURCE
                  </h3>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block border-b border-[#1A1A1A] pb-0.5 font-serif text-xl text-[#1A1A1A] transition-opacity hover:opacity-65"
                  >
                    View on GitHub
                  </a>
                </div>
              )}
              </Reveal>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
