import { portfolio } from '../data/portfolio';
import { soundEngine } from '../utils/sound';
import { InteractiveFooterPiece } from './InteractiveFooterPiece';
import { Reveal } from './Reveal';
import { TurbineMark } from './TurbineMark';

interface FooterProps {
  onNavigate: (path: string, hash?: string) => void;
}

/**
 * Section 9: Final CTA & Interactive Footer on crisp #FFFFFF light theme.
 * Preserves all existing links, email, education, and copyright data.
 */
export function Footer({ onNavigate }: FooterProps) {
  const { profile, cta } = portfolio;
  const year = new Date().getFullYear();

  const go = (path: string, hash?: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    soundEngine.playTick();
    onNavigate(path, hash);
  };

  return (
    <footer
      data-theme="light"
      className="relative w-full bg-[#FFFFFF] text-[#0A0A0A]"
    >
      {/* Final CTA */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center px-5 pt-14 pb-10 text-center sm:px-8 md:px-12 md:pt-20 md:pb-12">
        <Reveal variant="up">
          <h2 className="max-w-4xl text-[clamp(2.5rem,6vw,5.25rem)] font-medium leading-[1.0] tracking-[-0.04em] text-[#0A0A0A]">
            {cta.headline}
          </h2>
        </Reveal>

        <Reveal variant="up" delay={90}>
          <p className="mt-4 max-w-md text-base leading-[1.5] text-[#52525B]">
            {profile.tagline}
          </p>
        </Reveal>

        {/* Personalized CTA row: primary button + small circular avatar */}
        <Reveal
          variant="up"
          delay={160}
          className="mt-7 flex items-center justify-center gap-4"
        >
          <a
            href="/contact"
            onClick={go('/contact')}
            className="rounded-full bg-[#0A0A0A] px-7 py-3 text-sm font-medium text-white transition-opacity hover:opacity-80"
          >
            Contact
          </a>
          <img
            src={profile.portraitImage}
            alt={profile.portraitAlt}
            className="h-11 w-11 rounded-full border border-black/10 object-cover grayscale"
          />
        </Reveal>

        {/* Interactive 3D CAD drone centerpiece */}
        <Reveal variant="fade" delay={220} className="mt-8">
          <InteractiveFooterPiece />
        </Reveal>
      </div>

      {/* Ultra-clean multi-column footer grid */}
      <div className="mx-auto w-full max-w-[1440px] border-t border-black/10 px-5 pt-10 pb-8 sm:px-8 md:px-12">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Left: 2-3 neat link columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                Pages
              </h3>
              <ul className="space-y-2.5 text-sm text-[#0A0A0A]">
                <li>
                  <a href="/about" onClick={go('/about')} className="link-underline">
                    About
                  </a>
                </li>
                <li>
                  <a href="/work" onClick={go('/work')} className="link-underline">
                    Selected Works
                  </a>
                </li>
                <li>
                  <a href="/blog" onClick={go('/blog')} className="link-underline">
                    Writing &amp; Notes
                  </a>
                </li>
                <li>
                  <a href="/contact" onClick={go('/contact')} className="link-underline">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                Profile
              </h3>
              <ul className="space-y-2.5 text-sm text-[#0A0A0A]">
                <li>
                  <a
                    href="/about#capabilities"
                    onClick={go('/about', 'capabilities')}
                    className="link-underline"
                  >
                    Capabilities
                  </a>
                </li>
                <li>
                  <a
                    href="/about#credentials"
                    onClick={go('/about', 'credentials')}
                    className="link-underline"
                  >
                    Credentials
                  </a>
                </li>
                <li>
                  <a
                    href="/about#photography"
                    onClick={go('/about', 'photography')}
                    className="link-underline"
                  >
                    Photography
                  </a>
                </li>
                <li>
                  <a
                    href="/about#faq"
                    onClick={go('/about', 'faq')}
                    className="link-underline"
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                Connect
              </h3>
              <ul className="space-y-2.5 text-sm text-[#0A0A0A]">
                <li>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline"
                  >
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Right: Primary CTA, direct email, copyright */}
          <div className="flex flex-col justify-between gap-6 md:col-span-5 md:items-end md:text-right">
            <div className="space-y-2">
              <div className="flex items-center gap-2 md:justify-end">
                <TurbineMark blades={8} strokeWidth={1.8} className="h-4 w-4" />
                <span className="text-sm font-medium">{profile.fullName}</span>
              </div>
              <a
                href={`mailto:${profile.email}`}
                className="link-underline inline-block text-lg font-medium tracking-[-0.02em] text-[#0A0A0A] sm:text-xl"
              >
                {profile.email}
              </a>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
              © {profile.fullName} {year}
            </p>
          </div>
        </div>

        {/* Extreme bottom corners utility micro-links */}
        <div className="mt-8 flex items-center justify-between border-t border-black/10 pt-4 font-mono text-[10px] uppercase tracking-[0.08em] text-[#52525B]/75">
          <span>{profile.location}</span>
          <span>Rock Hill High School · Class of 2028</span>
        </div>
      </div>
    </footer>
  );
}
