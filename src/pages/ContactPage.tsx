import { lazy, Suspense, useState } from 'react';
import { Reveal } from '../components/Reveal';
import { portfolio } from '../data/portfolio';
import { soundEngine } from '../utils/sound';

const VortexField3D = lazy(() =>
  import('../components/VortexField3D').then((m) => ({ default: m.VortexField3D })),
);

export function ContactPage() {
  const { profile } = portfolio;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    soundEngine.playTick();
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-[#050505] text-white">
      {/* Dark Hero + Ambient Vortex */}
      <section
        data-theme="dark"
        className="relative flex min-h-[68vh] flex-col items-center justify-center overflow-hidden bg-[#050505] px-6 pt-28 pb-20 text-center"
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
              [x] {profile.location}
            </p>
          </Reveal>
          <Reveal variant="up" immediate delay={80}>
            <h1 className="mt-5 text-[clamp(3.25rem,8vw,7.5rem)] font-medium leading-[0.95] tracking-[-0.04em] text-white">
              Contact
            </h1>
          </Reveal>
          <Reveal variant="up" immediate delay={160}>
            <p className="mt-6 text-base text-[#A1A1AA] sm:text-lg">{profile.tagline}</p>
          </Reveal>
        </div>
      </section>

      {/* Light Theme Ruled Directory (#FFFFFF) */}
      <section
        data-theme="light"
        className="w-full border-b border-black/10 bg-[#FFFFFF] text-[#0A0A0A]"
      >
        <div className="mx-auto w-full max-w-[1440px] px-6 py-24 sm:px-10 md:px-14 md:py-28">
          <div className="divide-y divide-black/10 border-y border-black/10">
            <Reveal variant="up" className="grid gap-3 py-9 sm:grid-cols-12 sm:items-baseline">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B] sm:col-span-3">
                (01) Email
              </span>
              <div className="flex flex-wrap items-baseline justify-between gap-4 sm:col-span-9">
                <a
                  href={`mailto:${profile.email}`}
                  className="link-underline text-[clamp(1.3rem,3vw,2.35rem)] font-medium tracking-[-0.03em] text-[#0A0A0A]"
                >
                  {profile.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-full border border-black/15 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white"
                >
                  {copied ? 'Copied' : 'Copy Address'}
                </button>
              </div>
            </Reveal>

            <Reveal variant="up" delay={70} className="grid gap-3 py-9 sm:grid-cols-12 sm:items-baseline">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B] sm:col-span-3">
                (02) GitHub
              </span>
              <div className="sm:col-span-9">
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline text-[clamp(1.3rem,3vw,2.35rem)] font-medium tracking-[-0.03em] text-[#0A0A0A]"
                >
                  {profile.githubLabel} ↗
                </a>
              </div>
            </Reveal>

            <Reveal variant="up" delay={140} className="grid gap-3 py-9 sm:grid-cols-12 sm:items-baseline">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B] sm:col-span-3">
                (03) LinkedIn
              </span>
              <div className="sm:col-span-9">
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline text-[clamp(1.3rem,3vw,2.35rem)] font-medium tracking-[-0.03em] text-[#0A0A0A]"
                >
                  {profile.linkedinLabel} ↗
                </a>
              </div>
            </Reveal>

            <Reveal variant="up" delay={210} className="grid gap-3 py-9 sm:grid-cols-12 sm:items-baseline">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B] sm:col-span-3">
                (04) Education
              </span>
              <div className="sm:col-span-9">
                <p className="text-[clamp(1.25rem,2.4vw,2rem)] font-medium tracking-[-0.025em] text-[#0A0A0A]">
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
