import { ParallaxImage } from '../components/ParallaxImage';
import { Reveal } from '../components/Reveal';
import { Tilt3D } from '../components/Tilt3D';
import { portfolio } from '../data/portfolio';
import { extractYouTubeId, getYouTubeEmbedUrl } from '../utils/youtube';

interface BlogDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function BlogDetailPage({ slug, onNavigate }: BlogDetailPageProps) {
  const post = portfolio.posts.find((p) => p.slug === slug) ?? portfolio.posts[0];
  const youtubeId = extractYouTubeId(post.youtubeUrl);

  return (
    <div>
      {/* 1. DARK HEADER (#141414) */}
      <section className="relative bg-[#141414] pt-16 text-[#F2F2F0] md:pt-24">
        <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-10 md:px-14">
          <Reveal variant="fade" immediate delay={40} className="mb-10">
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/blog');
              }}
              className="font-sans text-[11px] uppercase tracking-[0.12em] text-[#9A9A98] transition-colors hover:text-[#F2F2F0]"
            >
              ← BACK TO BLOG
            </a>
          </Reveal>

          <div className="mx-auto max-w-4xl text-center">
            <Reveal variant="up" immediate delay={80}>
              <h1 className="font-serif text-[clamp(2.5rem,5.8vw,5.25rem)] font-normal leading-[1.03] tracking-[-0.025em] text-[#F2F2F0]">
                {post.title}
              </h1>
            </Reveal>
            <Reveal variant="up" immediate delay={170}>
              <p className="mt-5 font-serif text-xl italic text-[#F2F2F0]/80">
                {post.date}
              </p>
            </Reveal>
          </div>
        </div>

        {/* Wide overlapping horizontal cover image bridging dark -> #DCE7DF */}
        <div className="relative mt-12 md:mt-16">
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[#DCE7DF]"
            aria-hidden="true"
          />
          <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 sm:px-10 md:px-14">
            <Reveal variant="tilt3d" immediate delay={220}>
              <Tilt3D maxTilt={4}>
                <ParallaxImage
                  src={post.coverImage}
                  alt={post.coverAlt}
                  strength={28}
                  scale={1.08}
                  className="aspect-[16/9] w-full bg-[#1A1A1A]"
                />
              </Tilt3D>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 2. LIGHT SAGE MINT READING BAND (#DCE7DF) */}
      <article className="w-full bg-[#DCE7DF] text-[#1A1A1A]">
        <div className="mx-auto w-full max-w-[1200px] px-6 py-20 sm:px-10 md:px-14 md:py-28">
          <div className="grid gap-14 lg:grid-cols-12">
            {/* ~70% left editorial column */}
            <div className="space-y-8 lg:col-span-8">
              <Reveal variant="up">
                <p className="font-sans text-lg leading-[1.8] text-[#1A1A1A]">
                  {post.intro}
                </p>
              </Reveal>

              <Reveal variant="tilt3d">
                <Tilt3D maxTilt={4.5}>
                  <ParallaxImage
                    src={post.inlineImage}
                    alt={post.inlineAlt}
                    strength={22}
                    scale={1.07}
                    className="aspect-[16/10] w-full bg-[#C7D3CB]"
                  />
                </Tilt3D>
              </Reveal>

              {post.sections.map((section) => (
                <Reveal key={section.heading} variant="up" className="space-y-4 pt-2">
                  <h2 className="font-serif text-3xl font-normal text-[#1A1A1A] sm:text-4xl">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="font-sans text-[15px] leading-[1.85] text-[#1A1A1A]/85"
                    >
                      {paragraph}
                    </p>
                  ))}
                </Reveal>
              ))}

              {youtubeId && (
                <div className="pt-4">
                  <h2 className="mb-4 font-serif text-3xl font-normal text-[#1A1A1A]">
                    Walkthrough Video
                  </h2>
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#141414]">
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

              <Reveal variant="up" className="space-y-4 border-t border-[#1A1A1A]/20 pt-8">
                <h2 className="font-serif text-3xl font-normal text-[#1A1A1A]">
                  Conclusion
                </h2>
                <p className="font-sans text-[15px] leading-[1.85] text-[#1A1A1A]/85">
                  {post.conclusion}
                </p>
              </Reveal>
            </div>

            {/* ~25% right metadata sidebar */}
            <aside className="border-t border-[#1A1A1A]/20 pt-8 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0">
              <Reveal variant="up" delay={120} className="space-y-8">
              <div>
                <h3 className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#1A1A1A]/60">
                  DATE
                </h3>
                <p className="mt-2 font-serif text-xl italic text-[#1A1A1A]">
                  {post.date}
                </p>
              </div>

              <div className="border-t border-[#1A1A1A]/15 pt-6">
                <h3 className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#1A1A1A]/60">
                  READING TIME
                </h3>
                <p className="mt-2 font-serif text-xl text-[#1A1A1A]">
                  {post.readingTime}
                </p>
              </div>

              <div className="border-t border-[#1A1A1A]/15 pt-6">
                <h3 className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#1A1A1A]/60">
                  CATEGORY
                </h3>
                <p className="mt-2 font-serif text-xl text-[#1A1A1A]">
                  {post.category}
                </p>
              </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </article>
    </div>
  );
}
