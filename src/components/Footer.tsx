import { portfolio } from '../data/portfolio';

interface FooterProps {
  onNavigate: (path: string, hash?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { profile } = portfolio;
  const marqueeText = `${profile.fullName} * `;
  const repeatCount = 8;

  return (
    <footer className="relative z-20 w-full overflow-hidden border-t border-[#F2F2F0]/40 bg-[#734935] text-[#F2F2F0]">
      <div className="mx-auto w-full max-w-[1440px] px-6 pt-16 pb-14 sm:px-10 md:px-14 md:pt-20 md:pb-20">
        <div className="grid gap-12 md:grid-cols-12">
          {/* MENU aligned far left */}
          <div className="md:col-span-6">
            <h3 className="mb-5 font-sans text-[10px] uppercase tracking-[0.14em] text-[#F2F2F0]/65">
              MENU
            </h3>
            <ul className="space-y-2.5 font-sans text-[11px] uppercase tracking-[0.1em]">
              {[
                { label: 'HOME', path: '/about' },
                { label: 'ABOUT', path: '/about' },
                { label: 'WORK', path: '/work' },
                { label: 'BLOG', path: '/blog' },
                { label: 'CONTACT', path: '/contact' },
              ].map((item, idx) => (
                <li key={`${item.label}-${idx}`}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                    }}
                    className="text-[#F2F2F0] transition-opacity hover:opacity-65"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* UTILITY PAGES & SOCIALS grouped on the right */}
          <div className="grid grid-cols-2 gap-10 md:col-span-6 md:justify-self-end md:gap-20">
            <div>
              <h3 className="mb-5 font-sans text-[10px] uppercase tracking-[0.14em] text-[#F2F2F0]/65">
                UTILITY PAGES
              </h3>
              <ul className="space-y-2.5 font-sans text-[11px] uppercase tracking-[0.1em]">
                <li>
                  <a
                    href="/about#skills"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/about', 'skills');
                    }}
                    className="text-[#F2F2F0] transition-opacity hover:opacity-65"
                  >
                    SKILLS &amp; STACK
                  </a>
                </li>
                <li>
                  <a
                    href="/about#credentials"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/about', 'credentials');
                    }}
                    className="text-[#F2F2F0] transition-opacity hover:opacity-65"
                  >
                    CERTIFICATIONS
                  </a>
                </li>
                <li>
                  <a
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/contact');
                    }}
                    className="text-[#F2F2F0] transition-opacity hover:opacity-65"
                  >
                    CONTACT
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-5 font-sans text-[10px] uppercase tracking-[0.14em] text-[#F2F2F0]/65">
                SOCIALS
              </h3>
              <ul className="space-y-2.5 font-sans text-[11px] uppercase tracking-[0.1em]">
                <li>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#F2F2F0] transition-opacity hover:opacity-65"
                  >
                    GITHUB
                  </a>
                </li>
                <li>
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#F2F2F0] transition-opacity hover:opacity-65"
                  >
                    LINKEDIN
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-[#F2F2F0] transition-opacity hover:opacity-65"
                  >
                    EMAIL
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Giant edge-to-edge scrolling serif marquee */}
      <div
        className="marquee-wrapper border-t border-[#F2F2F0]/25 py-6 md:py-8"
        aria-label={`${profile.fullName} scrolling banner`}
      >
        <div className="marquee-track">
          <div className="flex shrink-0 items-baseline">
            {Array.from({ length: repeatCount }).map((_, idx) => (
              <span
                key={`a-${idx}`}
                className="whitespace-nowrap pr-8 font-serif text-[clamp(4rem,13vw,11.5rem)] font-normal leading-[0.88] tracking-[-0.025em] text-[#F2F2F0]"
              >
                {marqueeText}
              </span>
            ))}
          </div>
          <div className="flex shrink-0 items-baseline" aria-hidden="true">
            {Array.from({ length: repeatCount }).map((_, idx) => (
              <span
                key={`b-${idx}`}
                className="whitespace-nowrap pr-8 font-serif text-[clamp(4rem,13vw,11.5rem)] font-normal leading-[0.88] tracking-[-0.025em] text-[#F2F2F0]"
              >
                {marqueeText}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
