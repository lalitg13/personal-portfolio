import { portfolio } from '../data/portfolio';
import { ParallaxImage } from './ParallaxImage';
import { Reveal } from './Reveal';

interface CtaBannerProps {
  onNavigate: (path: string) => void;
}

export function CtaBanner({ onNavigate }: CtaBannerProps) {
  const { cta } = portfolio;

  return (
    <section
      className="relative flex min-h-[440px] w-full items-center overflow-hidden bg-[#141414] sm:min-h-[520px] md:min-h-[580px]"
      aria-label="Contact call to action"
    >
      <ParallaxImage
        src={cta.backgroundImage}
        alt={cta.backgroundAlt}
        strength={44}
        scale={1.14}
        className="absolute inset-0 h-full w-full"
        imgClassName="object-center"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#141414]/88 via-[#141414]/55 to-[#141414]/25"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 py-24 sm:px-10 md:px-14">
        <div className="max-w-3xl">
          <Reveal variant="up">
            <h2 className="font-serif text-[clamp(2.8rem,6.5vw,5.75rem)] font-normal leading-[1.02] tracking-[-0.02em] text-[#F2F2F0]">
              {cta.headline}
            </h2>
          </Reveal>
          <Reveal variant="up" delay={110}>
            <p className="mt-6 max-w-md font-sans text-[11px] uppercase leading-[1.85] tracking-[0.1em] text-[#F2F2F0]/80">
              {cta.subcopyLine1}
              <br />
              {cta.subcopyLine2}
            </p>
          </Reveal>
          <Reveal variant="up" delay={200}>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="mt-9 inline-block border-b border-[#F2F2F0] pb-1 font-serif text-3xl font-normal text-[#F2F2F0] transition-opacity hover:opacity-70 sm:text-4xl"
            >
              {cta.linkLabel}
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
