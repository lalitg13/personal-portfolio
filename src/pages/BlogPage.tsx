import { Reveal } from '../components/Reveal';
import { Tilt3D } from '../components/Tilt3D';
import { portfolio } from '../data/portfolio';

interface BlogPageProps {
  onNavigate: (path: string) => void;
}

export function BlogPage({ onNavigate }: BlogPageProps) {
  const { blog, posts } = portfolio;
  const firstPost = posts[0];
  const secondPost = posts[1];

  return (
    <div className="bg-[#141414] text-[#F2F2F0]">
      {/* 1. HERO (#141414) */}
      <section className="px-6 pt-20 pb-20 text-center sm:px-10 md:px-14 md:pt-28 md:pb-24">
        <div className="mx-auto max-w-4xl">
          <Reveal variant="up" immediate delay={60}>
            <h1 className="font-serif text-[clamp(4rem,10.5vw,9rem)] font-normal leading-[0.94] tracking-[-0.03em] text-[#F2F2F0]">
              {blog.title}
            </h1>
          </Reveal>
          <Reveal variant="up" immediate delay={160}>
            <p className="mt-6 font-serif text-xl italic text-[#F2F2F0]/80 sm:text-2xl">
              {blog.subtitle}
            </p>
          </Reveal>
        </div>
      </section>

      {/* 2. ASYMMETRIC 2-COLUMN GRID (#141414) */}
      <section className="mx-auto w-full max-w-[1440px] px-6 pb-28 sm:px-10 md:px-14 md:pb-36">
        <div className="grid gap-12 md:grid-cols-12 md:items-start md:gap-12">
          {/* Column 1: compact landscape card */}
          {firstPost && (
            <Reveal variant="tilt3d" delay={60} className="md:col-span-5">
              <article>
                <a
                  href={`/blog/${firstPost.slug}`}
                  data-cursor="READ"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/blog/${firstPost.slug}`);
                  }}
                  className="group block"
                >
                  <Tilt3D maxTilt={5.5} className="aspect-[16/10] w-full overflow-hidden bg-[#1A1A1A]">
                    <img
                      src={firstPost.coverImage}
                      alt={firstPost.coverAlt}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </Tilt3D>
                  <h2 className="mt-5 font-serif text-2xl font-normal leading-[1.2] text-[#F2F2F0] transition-opacity group-hover:opacity-75 sm:text-3xl">
                    {firstPost.title}
                  </h2>
                  <p className="mt-2 font-serif text-base italic text-[#9A9A98]">
                    {firstPost.date}
                  </p>
                </a>
              </article>
            </Reveal>
          )}

          {/* Column 2: noticeably larger, taller featured card */}
          {secondPost && (
            <Reveal variant="tilt3d" delay={170} className="md:col-span-7">
              <article>
                <a
                  href={`/blog/${secondPost.slug}`}
                  data-cursor="READ"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/blog/${secondPost.slug}`);
                  }}
                  className="group block"
                >
                  <Tilt3D maxTilt={4.5} className="aspect-[4/3] w-full overflow-hidden bg-[#1A1A1A] md:aspect-[5/4]">
                    <img
                      src={secondPost.coverImage}
                      alt={secondPost.coverAlt}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </Tilt3D>
                  <h2 className="mt-6 font-serif text-3xl font-normal leading-[1.15] text-[#F2F2F0] transition-opacity group-hover:opacity-75 sm:text-4xl">
                    {secondPost.title}
                  </h2>
                  <p className="mt-2 font-serif text-base italic text-[#9A9A98]">
                    {secondPost.date}
                  </p>
                </a>
              </article>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
