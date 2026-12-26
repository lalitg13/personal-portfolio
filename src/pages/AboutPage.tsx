import { lazy, Suspense, useState } from 'react';
import { LocalClock } from '../components/LocalClock';
import { ParallaxImage } from '../components/ParallaxImage';
import { Reveal } from '../components/Reveal';
import { Tilt3D } from '../components/Tilt3D';
import { portfolio } from '../data/portfolio';

const HeroScene3D = lazy(() =>
  import('../components/HeroScene3D').then((m) => ({ default: m.HeroScene3D })),
);

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const {
    profile,
    bio,
    experiencesEyebrow,
    experiencesTitleLine1,
    experiencesTitleLine2,
    experiencesImage,
    experiencesImageAlt,
    experiences,
    metricsImage,
    metricsImageAlt,
    metrics,
    awardsEyebrow,
    awards,
    skills,
    certifications,
  } = portfolio;

  const [expandedExp, setExpandedExp] = useState<string | null>(null);

  return (
    <div>
      {/* 1. HERO (#141414) */}
      <section className="relative flex min-h-[calc(100svh-84px)] flex-col justify-between overflow-hidden bg-[#141414] px-6 pt-6 pb-16 sm:px-10 md:px-14 md:pb-24">
        <Suspense fallback={null}>
          <HeroScene3D />
        </Suspense>
        {/* Subtle dark radial vignette behind display serif for razor-sharp legibility */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_55%_45%_at_50%_48%,rgba(20,20,20,0.58),transparent_78%)]"
          aria-hidden="true"
        />
        <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between">
          {/* Tiny uppercase eyebrow pinned top-left */}
          <Reveal variant="fade" immediate delay={40} className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <p className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#9A9A98]">
              {profile.heroEyebrow}
            </p>
            <p className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#9A9A98]">
              <LocalClock />
            </p>
          </Reveal>

          {/* Giant centered two-line serif headline */}
          <div className="my-14 text-center md:my-20">
            <h1 className="font-serif text-[clamp(3.1rem,8.4vw,7.4rem)] font-normal leading-[0.95] tracking-[-0.025em] text-[#F2F2F0]">
              <Reveal variant="up" immediate delay={80}>
                <span className="block">{profile.heroTitleLine1}</span>
              </Reveal>
              <Reveal variant="up" immediate delay={170}>
                <span className="block">{profile.heroTitleLine2}</span>
              </Reveal>
            </h1>
          </div>

          {/* Bottom-right greeting directly beside square editorial image */}
          <div className="flex flex-col items-start justify-between gap-10 sm:flex-row sm:items-end">
            <Reveal
              variant="up"
              immediate
              delay={260}
              className="flex flex-wrap items-center gap-6 font-sans text-[11px] uppercase tracking-[0.12em] text-[#F2F2F0]/75"
            >
              <a
                href="/work"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/work');
                }}
                className="border-b border-[#F2F2F0]/45 pb-0.5 transition-colors hover:border-[#F2F2F0] hover:text-[#F2F2F0]"
              >
                VIEW WORK
              </a>
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-[#F2F2F0]"
              >
                GITHUB
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-[#F2F2F0]"
              >
                LINKEDIN
              </a>
            </Reveal>

            <div className="flex items-end gap-5 self-end sm:gap-7">
              <Reveal variant="fade" immediate delay={280}>
                <p className="pb-1 text-right font-serif text-xl italic text-[#F2F2F0] sm:text-2xl">
                  {profile.greeting}
                </p>
              </Reveal>
              <Reveal
                variant="tilt3d"
                immediate
                delay={220}
                className="h-32 w-32 shrink-0 sm:h-40 sm:w-40 md:h-44 md:w-44"
              >
                <Tilt3D maxTilt={7} className="h-full w-full bg-[#1A1A1A]">
                  <ParallaxImage
                    src={profile.portraitImage}
                    alt={profile.portraitAlt}
                    strength={18}
                    scale={1.12}
                    className="h-full w-full"
                  />
                </Tilt3D>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BIO BAND (#4A7065) */}
      <section className="w-full bg-[#4A7065] text-[#F2F2F0]">
        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-6 py-24 sm:px-10 md:px-14 md:py-36">
          <Reveal variant="up">
            <h2 className="max-w-5xl font-serif text-[clamp(2.1rem,4.6vw,4.15rem)] font-normal leading-[1.12] tracking-[-0.02em] text-[#F2F2F0]">
              {bio.headline}
            </h2>
          </Reveal>

          <Reveal variant="line" className="mt-16 h-px w-full bg-[#F2F2F0]/35 md:mt-24" />

          <div className="grid gap-10 pt-12 md:grid-cols-12 md:gap-12">
            <Reveal variant="up" delay={60} className="md:col-span-4">
              <p className="max-w-xs font-sans text-[11px] uppercase leading-[1.85] tracking-[0.09em] text-[#F2F2F0]/80">
                {bio.introBlurb}
              </p>
            </Reveal>

            <div className="space-y-6 md:col-span-8 md:pl-6 lg:col-span-7 lg:col-start-6">
              {bio.paragraphs.map((paragraph, idx) => (
                <Reveal key={idx} variant="up" delay={120 + idx * 100}>
                  <p className="font-sans text-[15px] leading-[1.8] text-[#F2F2F0]/90 sm:text-base">
                    {paragraph}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. EXPERIENCES (#141414) */}
      <section className="w-full bg-[#141414] text-[#F2F2F0]">
        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-6 py-24 sm:px-10 md:px-14 md:py-36">
          <Reveal variant="fade">
            <p className="font-sans text-[10px] uppercase tracking-[0.14em] text-[#9A9A98]">
              {experiencesEyebrow}
            </p>
          </Reveal>

          <Reveal variant="up" delay={80} className="mt-8 mb-16 text-center md:mb-24">
            <h2 className="font-serif text-[clamp(2.4rem,5.2vw,4.75rem)] font-normal uppercase leading-[0.98] tracking-[-0.015em] text-[#F2F2F0]">
              <span className="block">{experiencesTitleLine1}</span>
              <span className="mt-4 block font-sans text-xs font-normal uppercase tracking-[0.18em] text-[#9A9A98]">
                {experiencesTitleLine2}
              </span>
            </h2>
          </Reveal>

          <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
            {/* Left square editorial image */}
            <Reveal variant="tilt3d" className="lg:col-span-5">
              <Tilt3D maxTilt={5.5} className="aspect-square w-full bg-[#1A1A1A]">
                <ParallaxImage
                  src={experiencesImage}
                  alt={experiencesImageAlt}
                  strength={26}
                  scale={1.08}
                  className="h-full w-full"
                />
              </Tilt3D>
            </Reveal>

            {/* Right clean 4-row table with 1px horizontal rules */}
            <div className="lg:col-span-7">
              <div className="divide-y divide-[#F2F2F0]/35 border-y border-[#F2F2F0]/35">
                {experiences.map((exp, idx) => {
                  const key = `${exp.organization}-${exp.role}`;
                  const isOpen = expandedExp === key;
                  return (
                    <Reveal key={key} variant="up" delay={idx * 75}>
                      <button
                        type="button"
                        onClick={() => setExpandedExp(isOpen ? null : key)}
                        className="group grid w-full gap-2 py-7 text-left transition-opacity hover:opacity-100 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                        aria-expanded={isOpen}
                      >
                        <span className="font-serif text-lg italic text-[#F2F2F0]/90 sm:col-span-4 sm:text-xl">
                          {exp.dateRange}
                        </span>
                        <span className="font-sans text-[11px] uppercase tracking-[0.1em] text-[#F2F2F0] sm:col-span-4">
                          {exp.role}
                        </span>
                        <span className="font-sans text-[11px] uppercase tracking-[0.1em] text-[#9A9A98] transition-colors group-hover:text-[#F2F2F0] sm:col-span-4 sm:text-right">
                          {exp.organization}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="pb-7 pt-1 sm:grid sm:grid-cols-12 sm:gap-4">
                          <div className="sm:col-span-8 sm:col-start-5">
                            <p className="font-sans text-sm leading-[1.75] text-[#F2F2F0]/80">
                              {exp.summary}
                            </p>
                            {exp.stack && exp.stack.length > 0 && (
                              <p className="mt-3 font-sans text-[10px] uppercase tracking-[0.12em] text-[#9A9A98]">
                                {exp.stack.join(' · ')}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </Reveal>
                  );
                })}
              </div>
              <Reveal variant="fade" delay={260}>
                <p className="mt-4 font-sans text-[10px] uppercase tracking-[0.12em] text-[#9A9A98]">
                  SELECT ANY ROW TO VIEW TECHNICAL FOCUS
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 4. METRICS / STATS (#141414) */}
      <section className="w-full border-t border-[#F2F2F0]/15 bg-[#141414] text-[#F2F2F0]">
        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-6 py-24 sm:px-10 md:px-14 md:py-32">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <Reveal variant="tilt3d" className="lg:col-span-5">
              <Tilt3D maxTilt={5.5} className="aspect-square w-full bg-[#1A1A1A]">
                <ParallaxImage
                  src={metricsImage}
                  alt={metricsImageAlt}
                  strength={26}
                  scale={1.08}
                  className="h-full w-full"
                />
              </Tilt3D>
            </Reveal>

            <div className="grid grid-cols-1 gap-x-12 gap-y-12 sm:grid-cols-2 lg:col-span-7 lg:pl-8">
              {metrics.map((stat, idx) => (
                <Reveal
                  key={stat.label}
                  variant="up"
                  delay={idx * 85}
                  className="border-t border-[#F2F2F0]/35 pt-6"
                >
                  <div className="font-serif text-4xl font-normal tracking-[-0.02em] text-[#F2F2F0] sm:text-5xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 font-serif text-xl italic text-[#F2F2F0]/85">
                    {stat.label}
                  </div>
                  <p className="mt-4 font-sans text-xs leading-[1.7] text-[#9A9A98]">
                    {stat.caption}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. AWARDS & CREDENTIALS (#141414) */}
      <section
        id="credentials"
        className="w-full border-t border-[#F2F2F0]/15 bg-[#141414] text-[#F2F2F0]"
      >
        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-6 py-24 sm:px-10 md:px-14 md:py-36">
          <Reveal variant="fade">
            <p className="text-center font-sans text-[10px] uppercase tracking-[0.16em] text-[#9A9A98]">
              {awardsEyebrow}
            </p>
          </Reveal>

          <div className="mt-14 md:mt-20 md:pl-[34%]">
            <ul className="divide-y divide-[#F2F2F0]/30 border-y border-[#F2F2F0]/30">
              {awards.map((award, idx) => (
                <li
                  key={award}
                  className="py-6 font-serif text-[clamp(1.75rem,3.4vw,3rem)] font-normal leading-[1.15] text-[#F2F2F0] md:py-8"
                >
                  <Reveal variant="up" delay={idx * 80}>
                    {award}
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. TECHNICAL SKILLS (#141414) — exact hairline editorial table */}
      <section
        id="skills"
        className="w-full border-t border-[#F2F2F0]/15 bg-[#141414] text-[#F2F2F0]"
      >
        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-6 py-20 sm:px-10 md:px-14 md:py-28">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <Reveal variant="up">
              <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#9A9A98]">
                TECHNICAL CAPABILITIES
              </p>
              <h2 className="mt-3 font-serif text-4xl font-normal text-[#F2F2F0] sm:text-5xl">
                Skills &amp; Certifications
              </h2>
            </Reveal>
            <Reveal variant="fade" delay={120}>
              <p className="font-serif text-lg italic text-[#F2F2F0]/80">
                {certifications[0]}
              </p>
            </Reveal>
          </div>

          <div className="divide-y divide-[#F2F2F0]/30 border-y border-[#F2F2F0]/30">
            {skills.map((group, idx) => (
              <Reveal
                key={group.label}
                variant="up"
                delay={idx * 65}
                className="grid gap-3 py-6 sm:grid-cols-12 sm:items-baseline"
              >
                <span className="font-sans text-[11px] uppercase tracking-[0.12em] text-[#9A9A98] sm:col-span-4">
                  {group.label}
                </span>
                <p className="font-serif text-xl text-[#F2F2F0] sm:col-span-8 sm:text-2xl">
                  {group.items.join(', ')}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
