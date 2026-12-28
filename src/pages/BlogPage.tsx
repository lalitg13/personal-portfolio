import { lazy, Suspense } from 'react';
import { Reveal } from '../components/Reveal';
import { Tilt3D } from '../components/Tilt3D';
import { portfolio } from '../data/portfolio';
import { soundEngine } from '../utils/sound';

const VortexField3D = lazy(() =>
  import('../components/VortexField3D').then((m) => ({ default: m.VortexField3D })),
);
const DroneShowcase3D = lazy(() =>
  import('../components/DroneShowcase3D').then((m) => ({ default: m.DroneShowcase3D })),
);

interface BlogPageProps {
  onNavigate: (path: string) => void;
}

export function BlogPage({ onNavigate }: BlogPageProps) {
  const { blog, posts } = portfolio;
  const firstPost = posts[0];
  const secondPost = posts[1];

  return (
    <div className="bg-[#050505] text-white">
      {/* Dark Hero + Ambient Vortex */}
      <section
        data-theme="dark"
        className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden bg-[#050505] px-6 pt-28 pb-20 text-center"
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
              [x] WRITING &amp; NOTES
            </p>
          </Reveal>
          <Reveal variant="up" immediate delay={80}>
            <h1 className="mt-5 text-[clamp(3.25rem,8vw,7.5rem)] font-medium leading-[0.95] tracking-[-0.04em] text-white">
              {blog.title}
            </h1>
          </Reveal>
          <Reveal variant="up" immediate delay={160}>
            <p className="mt-6 text-base text-[#A1A1AA] sm:text-lg">{blog.subtitle}</p>
          </Reveal>
        </div>
      </section>

      {/* Light Theme Asymmetric 2-Column Listing (#FFFFFF) */}
      <section
        data-theme="light"
        className="w-full border-b border-black/10 bg-[#FFFFFF] text-[#0A0A0A]"
      >
        <div className="mx-auto w-full max-w-[1440px] px-6 py-24 sm:px-10 md:px-14 md:py-32">
          <div className="grid gap-12 md:grid-cols-12 md:items-start md:gap-12">
            {firstPost && (
              <Reveal variant="tilt3d" delay={50} className="md:col-span-5">
                <article>
                  <a
                    href={`/blog/${firstPost.slug}`}
                    data-cursor="READ"
                    onClick={(e) => {
                      e.preventDefault();
                      soundEngine.playTick();
                      onNavigate(`/blog/${firstPost.slug}`);
                    }}
                    className="group block"
                  >
                    <Tilt3D
                      maxTilt={4.5}
                      className="overflow-hidden rounded-[8px] border border-black/10 bg-[#F4F4F5]"
                    >
                      <img
                        src={firstPost.coverImage}
                        alt={firstPost.coverAlt}
                        className="aspect-[16/10] w-full object-cover grayscale transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                      />
                    </Tilt3D>
                    <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                      (01) · {firstPost.date}
                    </p>
                    <h2 className="mt-2 text-2xl font-medium leading-[1.15] tracking-[-0.025em] text-[#0A0A0A] transition-opacity group-hover:opacity-70 sm:text-3xl">
                      {firstPost.title}
                    </h2>
                  </a>
                </article>
              </Reveal>
            )}

            {secondPost && (
              <Reveal variant="tilt3d" delay={140} className="md:col-span-7">
                <article>
                  <a
                    href={`/blog/${secondPost.slug}`}
                    data-cursor="READ"
                    onClick={(e) => {
                      e.preventDefault();
                      soundEngine.playTick();
                      onNavigate(`/blog/${secondPost.slug}`);
                    }}
                    className="group block"
                  >
                    <Tilt3D
                      maxTilt={3.5}
                      className="overflow-hidden rounded-[8px] border border-black/10 bg-[#09090b]"
                    >
                      {secondPost.slug === 'waterproof-lidar-flood-drone-notes' ? (
                        <div className="aspect-[4/3] w-full md:aspect-[5/4]">
                          <Suspense fallback={<img src={secondPost.coverImage} alt={secondPost.coverAlt} className="h-full w-full object-cover" />}>
                            <DroneShowcase3D compact />
                          </Suspense>
                        </div>
                      ) : (
                        <img
                          src={secondPost.coverImage}
                          alt={secondPost.coverAlt}
                          className="aspect-[4/3] w-full object-cover grayscale transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0 md:aspect-[5/4]"
                        />
                      )}
                    </Tilt3D>
                    <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                      (02) · {secondPost.date}
                    </p>
                    <h2 className="mt-2 text-3xl font-medium leading-[1.12] tracking-[-0.03em] text-[#0A0A0A] transition-opacity group-hover:opacity-70 sm:text-4xl">
                      {secondPost.title}
                    </h2>
                  </a>
                </article>
              </Reveal>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
