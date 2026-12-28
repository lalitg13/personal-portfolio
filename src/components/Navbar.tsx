import { useEffect, useState } from 'react';
import { portfolio } from '../data/portfolio';
import { soundEngine } from '../utils/sound';
import { TurbineMark } from './TurbineMark';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string, hash?: string) => void;
  onOpenPalette: () => void;
}

const MENU_LINKS = [
  { index: '01', label: 'About', path: '/about', hash: undefined },
  { index: '02', label: 'Selected Works', path: '/work', hash: undefined },
  { index: '03', label: 'Photography', path: '/about', hash: 'photography' },
  { index: '04', label: 'Writing & Notes', path: '/blog', hash: undefined },
  { index: '05', label: 'Contact', path: '/contact', hash: undefined },
];

export function Navbar({ currentPath, onNavigate, onOpenPalette }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [onLight, setOnLight] = useState(false);
  const [audioOn, setAudioOn] = useState<boolean>(() => soundEngine.isEnabled());

  // Adapt floating pill theme based on the section directly beneath y = 38px
  useEffect(() => {
    const checkThemeUnderPill = () => {
      const sections = document.querySelectorAll<HTMLElement>('[data-theme]');
      const probeY = 38;
      let detectedLight = false;
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          detectedLight = section.getAttribute('data-theme') === 'light';
          break;
        }
      }
      setOnLight(detectedLight);
    };

    checkThemeUnderPill();
    window.addEventListener('scroll', checkThemeUnderPill, { passive: true });
    window.addEventListener('resize', checkThemeUnderPill, { passive: true });
    const observer = new MutationObserver(checkThemeUnderPill);
    observer.observe(document.body, { childList: true, subtree: true });

    const timer = window.setTimeout(checkThemeUnderPill, 220);

    return () => {
      window.removeEventListener('scroll', checkThemeUnderPill);
      window.removeEventListener('resize', checkThemeUnderPill);
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [currentPath]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleNav = (path: string, hash?: string) => {
    soundEngine.playTick();
    setMenuOpen(false);
    onNavigate(path, hash);
  };

  const toggleAudio = () => {
    const next = soundEngine.setEnabled(!audioOn);
    setAudioOn(next);
  };

  const pillClasses = onLight && !menuOpen
    ? 'bg-[rgba(245,245,245,0.82)] text-[#0A0A0A] border-black/10'
    : 'bg-[rgba(20,20,20,0.62)] text-white border-white/15';

  return (
    <>
      <header className="fixed left-1/2 top-4 z-50 -translate-x-1/2">
        <div
          className={`flex h-[44px] items-center gap-4 rounded-full border px-3.5 backdrop-blur-[12px] transition-colors duration-300 sm:gap-6 sm:px-4 ${pillClasses}`}
        >
          {/* Minimal 2-line hamburger toggle (=) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTick();
              setMenuOpen((prev) => !prev);
            }}
            className="flex h-7 w-7 items-center justify-center rounded-full transition-opacity hover:opacity-65"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <span className="relative flex h-2.5 w-4 flex-col justify-between">
              <span
                className={`block h-[1.5px] w-full bg-current transition-transform duration-300 ${
                  menuOpen ? 'translate-y-[4.25px] rotate-45' : ''
                }`}
              />
              <span
                className={`block h-[1.5px] w-full bg-current transition-transform duration-300 ${
                  menuOpen ? '-translate-y-[4.25px] -rotate-45' : ''
                }`}
              />
            </span>
          </button>

          {/* Centered brand mark + name */}
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/about');
            }}
            className="flex items-center gap-2 whitespace-nowrap text-[13px] font-medium tracking-[-0.015em] transition-opacity hover:opacity-70"
          >
            <TurbineMark
              blades={8}
              strokeWidth={1.9}
              className={`h-4 w-4 transition-transform duration-700 ${
                menuOpen ? 'rotate-90' : ''
              }`}
            />
            <span>{portfolio.profile.fullName}</span>
          </a>

          {/* Right icons: Audio waveform toggle + Contact envelope */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleAudio}
              className="flex h-7 w-7 items-center justify-center rounded-full transition-opacity hover:opacity-65"
              aria-label={audioOn ? 'Mute ambient sound' : 'Unmute ambient sound'}
              title={audioOn ? 'Audio on — click to mute' : 'Audio muted — click to enable'}
            >
              <svg
                viewBox="0 0 20 20"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {audioOn ? (
                  <>
                    <line x1="3" y1="8" x2="3" y2="12" />
                    <line x1="7" y1="5" x2="7" y2="15" />
                    <line x1="11" y1="7" x2="11" y2="13" />
                    <line x1="15" y1="4" x2="15" y2="16" />
                  </>
                ) : (
                  <>
                    <line x1="3" y1="10" x2="5" y2="10" />
                    <line x1="8" y1="10" x2="10" y2="10" />
                    <line x1="13" y1="10" x2="15" y2="10" />
                    <line x1="4" y1="4" x2="16" y2="16" strokeWidth="1.4" />
                  </>
                )}
              </svg>
            </button>

            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/contact');
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full transition-opacity hover:opacity-65"
              aria-label="Go to contact page"
              title="Contact"
            >
              <svg
                viewBox="0 0 20 20"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2.5" y="4.5" width="15" height="11" rx="1.5" />
                <path d="M3 5.5 10 10.5 17 5.5" />
              </svg>
            </a>
          </div>
        </div>
      </header>

      {/* Full-viewport minimalist navigation drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col justify-between bg-[#050505]/96 px-6 pt-28 pb-12 text-white backdrop-blur-xl sm:px-12 md:px-20"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div className="mx-auto flex w-full max-w-5xl flex-col divide-y divide-white/12 border-y border-white/12">
            {MENU_LINKS.map((link) => {
              const active = link.hash
                ? false
                : link.path === '/about'
                  ? currentPath === '/' || currentPath === '/about'
                  : currentPath.startsWith(link.path);
              const href = link.hash ? `${link.path}#${link.hash}` : link.path;
              return (
                <a
                  key={href}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(link.path, link.hash);
                  }}
                  className="group flex items-baseline justify-between py-6 transition-opacity hover:opacity-75 sm:py-8"
                >
                  <span className="font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
                    ({link.index})
                  </span>
                  <span
                    className={`flex-1 pl-6 text-[clamp(2rem,5vw,4rem)] font-medium leading-none tracking-[-0.03em] sm:pl-10 ${
                      active ? 'text-white' : 'text-white/75 group-hover:text-white'
                    }`}
                  >
                    {link.label}
                  </span>
                  <span className="font-mono text-xs text-[#A1A1AA] transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </a>
              );
            })}
          </div>

          <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-6 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]">
            <div className="flex flex-wrap items-center gap-6">
              <a
                href={portfolio.profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-white"
              >
                GitHub
              </a>
              <a
                href={portfolio.profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-white"
              >
                LinkedIn
              </a>
              <a
                href={`mailto:${portfolio.profile.email}`}
                className="transition-colors hover:text-white"
              >
                {portfolio.profile.email}
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenPalette();
              }}
              className="rounded-full border border-white/15 px-3.5 py-1.5 text-white transition-colors hover:border-white/50"
            >
              Quick Jump ⌘K
            </button>
          </div>
        </div>
      )}
    </>
  );
}
