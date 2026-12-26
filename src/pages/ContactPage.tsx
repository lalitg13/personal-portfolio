import { useState } from 'react';
import { Reveal } from '../components/Reveal';
import { portfolio } from '../data/portfolio';

export function ContactPage() {
  const { profile } = portfolio;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      {/* Dark Hero (#141414) */}
      <section className="bg-[#141414] px-6 pt-20 pb-20 text-center sm:px-10 md:px-14 md:pt-28 md:pb-24">
        <div className="mx-auto max-w-4xl">
          <Reveal variant="fade" immediate delay={40}>
            <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#9A9A98]">
              {profile.location}
            </p>
          </Reveal>
          <Reveal variant="up" immediate delay={90}>
            <h1 className="mt-6 font-serif text-[clamp(3.8rem,10vw,8.5rem)] font-normal leading-[0.94] tracking-[-0.03em] text-[#F2F2F0]">
              Contact
            </h1>
          </Reveal>
          <Reveal variant="up" immediate delay={180}>
            <p className="mt-6 font-serif text-xl italic text-[#F2F2F0]/80 sm:text-2xl">
              {profile.tagline}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Slate Green Directory (#4A7065) */}
      <section className="w-full bg-[#4A7065] text-[#F2F2F0]">
        <div className="mx-auto w-full max-w-[1440px] px-6 py-20 sm:px-10 md:px-14 md:py-28">
          <div className="divide-y divide-[#F2F2F0]/35 border-y border-[#F2F2F0]/35">
            <Reveal variant="up" className="grid gap-3 py-8 sm:grid-cols-12 sm:items-baseline">
              <span className="font-sans text-[11px] uppercase tracking-[0.12em] text-[#F2F2F0]/75 sm:col-span-3">
                EMAIL
              </span>
              <div className="flex flex-wrap items-baseline justify-between gap-4 sm:col-span-9">
                <a
                  href={`mailto:${profile.email}`}
                  className="font-serif text-[clamp(1.4rem,3vw,2.6rem)] font-normal text-[#F2F2F0] transition-opacity hover:opacity-70"
                >
                  {profile.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="border-b border-[#F2F2F0]/60 pb-0.5 font-sans text-[10px] uppercase tracking-[0.14em] text-[#F2F2F0] transition-opacity hover:opacity-70"
                >
                  {copied ? 'COPIED' : 'COPY ADDRESS'}
                </button>
              </div>
            </Reveal>

            <Reveal variant="up" delay={75} className="grid gap-3 py-8 sm:grid-cols-12 sm:items-baseline">
              <span className="font-sans text-[11px] uppercase tracking-[0.12em] text-[#F2F2F0]/75 sm:col-span-3">
                GITHUB
              </span>
              <div className="sm:col-span-9">
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-serif text-[clamp(1.4rem,3vw,2.6rem)] font-normal text-[#F2F2F0] transition-opacity hover:opacity-70"
                >
                  {profile.githubLabel}
                </a>
              </div>
            </Reveal>

            <Reveal variant="up" delay={140} className="grid gap-3 py-8 sm:grid-cols-12 sm:items-baseline">
              <span className="font-sans text-[11px] uppercase tracking-[0.12em] text-[#F2F2F0]/75 sm:col-span-3">
                LINKEDIN
              </span>
              <div className="sm:col-span-9">
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-serif text-[clamp(1.4rem,3vw,2.6rem)] font-normal text-[#F2F2F0] transition-opacity hover:opacity-70"
                >
                  {profile.linkedinLabel}
                </a>
              </div>
            </Reveal>

            <Reveal variant="up" delay={205} className="grid gap-3 py-8 sm:grid-cols-12 sm:items-baseline">
              <span className="font-sans text-[11px] uppercase tracking-[0.12em] text-[#F2F2F0]/75 sm:col-span-3">
                EDUCATION
              </span>
              <div className="sm:col-span-9">
                <p className="font-serif text-[clamp(1.4rem,2.6vw,2.2rem)] font-normal text-[#F2F2F0]">
                  {profile.education}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
