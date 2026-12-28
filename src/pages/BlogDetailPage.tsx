import { lazy, Suspense } from 'react';
import { Reveal } from '../components/Reveal';
import { Tilt3D } from '../components/Tilt3D';
import { portfolio } from '../data/portfolio';
import { soundEngine } from '../utils/sound';
import { extractYouTubeId, getYouTubeEmbedUrl } from '../utils/youtube';

const DroneShowcase3D = lazy(() =>
  import('../components/DroneShowcase3D').then((m) => ({ default: m.DroneShowcase3D })),
);

interface BlogDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function BlogDetailPage({ slug, onNavigate }: BlogDetailPageProps) {
  const post = portfolio.posts.find((p) => p.slug === slug) ?? portfolio.posts[0];
  const youtubeId = extractYouTubeId(post.youtubeUrl);

  return (
    <div>
      {/* Dark Header (#050505) */}
      <section
        data-theme="dark"
        className="relative bg-[#050505] pt-28 text-white md:pt-36"
      >
        <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 md:px-14">
          <Reveal variant="fade" immediate className="mb-10 text-center">
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                soundEngine.playTick();
                onNavigate('/blog');
              }}
              className="link-underline font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] hover:text-white"
            >
              ← Back to Blog
            </a>
          </Reveal>

          <div className="mx-auto max-w-4xl text-center">
            <Reveal variant="up" immediate delay={70}>
              <h1 className="text-[clamp(2.4rem,5.4vw,4.75rem)] font-medium leading-[1.03] tracking-[-0.04em] text-white">
                {post.title}
              </h1>
            </Reveal>
            <Reveal variant="up" immediate delay={150}>
              <p className="mt-5 font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
                {post.date}
              </p>
            </Reveal>
          </div>
        </div>

        <div className="relative mt-12 md:mt-16">
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[#FFFFFF]"
            aria-hidden="true"
          />
          <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 sm:px-10 md:px-14">
            <Reveal variant="tilt3d" immediate delay={200}>
              {post.slug === 'waterproof-lidar-flood-drone-notes' ? (
                <div className="aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-white/15 bg-[#09090b]">
                  <Suspense fallback={<img src={post.coverImage} alt={post.coverAlt} className="h-full w-full object-cover" />}>
                    <DroneShowcase3D />
                  </Suspense>
                </div>
              ) : (
                <Tilt3D
                  maxTilt={3.5}
                  className="overflow-hidden rounded-[8px] border border-black/10 bg-[#0F0F11]"
                >
                  <img
                    src={post.coverImage}
                    alt={post.coverAlt}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </Tilt3D>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Light Reading Band (#FFFFFF) */}
      <article
        data-theme="light"
        className="w-full border-b border-black/10 bg-[#FFFFFF] text-[#0A0A0A]"
      >
        <div className="mx-auto w-full max-w-[1200px] px-6 py-20 sm:px-10 md:px-14 md:py-28">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-8">
              <Reveal variant="up">
                <p className="text-lg leading-[1.65] text-[#0A0A0A] sm:text-xl">
                  {post.intro}
                </p>
              </Reveal>

              <Reveal variant="image">
                <div className="overflow-hidden rounded-[8px] border border-black/10 bg-[#F4F4F5]">
                  <img
                    src={post.inlineImage}
                    alt={post.inlineAlt}
                    className="aspect-[16/10] w-full object-cover grayscale"
                  />
                </div>
              </Reveal>

              {post.sections.map((section) => (
                <Reveal key={section.heading} variant="up" className="space-y-4 pt-2">
                  <h2 className="text-2xl font-medium tracking-[-0.025em] text-[#0A0A0A] sm:text-3xl">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="text-[16px] leading-[1.7] text-[#52525B]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </Reveal>
              ))}

              {youtubeId && (
                <div className="pt-4">
                  <h2 className="mb-4 text-2xl font-medium tracking-[-0.025em] text-[#0A0A0A]">
                    Walkthrough Video
                  </h2>
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-[8px] border border-black/10 bg-[#050505]">
                    <iframe
                      src={getYouTubeEmbedUrl(youtubeId)}
                      title={`${post.title} video`}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              <Reveal variant="up" className="space-y-4 border-t border-black/10 pt-8">
                <h2 className="text-2xl font-medium tracking-[-0.025em] text-[#0A0A0A]">
                  Conclusion
                </h2>
                <p className="text-[16px] leading-[1.7] text-[#52525B]">
                  {post.conclusion}
                </p>
              </Reveal>
            </div>

            <aside className="space-y-8 border-t border-black/10 pt-8 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0">
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                  Date
                </h3>
                <p className="mt-2 text-base font-medium text-[#0A0A0A]">
                  {post.date}
                </p>
              </div>
              <div className="border-t border-black/10 pt-6">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                  Reading Time
                </h3>
                <p className="mt-2 text-base font-medium text-[#0A0A0A]">
                  {post.readingTime}
                </p>
              </div>
              <div className="border-t border-black/10 pt-6">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                  Category
                </h3>
                <p className="mt-2 text-base font-medium text-[#0A0A0A]">
                  {post.category}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </article>
    </div>
  );
}
