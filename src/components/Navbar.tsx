import { useState } from 'react';
import { portfolio } from '../data/portfolio';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenPalette: () => void;
}

const LINKS = [
  { label: 'ABOUT', path: '/about' },
  { label: 'WORK', path: '/work' },
  { label: 'BLOG', path: '/blog' },
  { label: 'CONTACT', path: '/contact' },
];

export function Navbar({ currentPath, onNavigate, onOpenPalette }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const isLinkActive = (path: string) => {
    if (path === '/about') return currentPath === '/' || currentPath === '/about';
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  const handleNav = (path: string) => {
    setMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#141414]/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 py-6 sm:px-10 md:px-14">
        <a
          href="/about"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/about');
          }}
          className="font-sans text-[13px] font-bold uppercase leading-[0.94] tracking-[0.06em] text-[#F2F2F0] transition-opacity hover:opacity-75"
          aria-label={`${portfolio.profile.fullName} — Home`}
        >
          <span className="block">{portfolio.profile.wordmarkLine1}</span>
          <span className="block">{portfolio.profile.wordmarkLine2}</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {LINKS.map((link) => {
            const active = isLinkActive(link.path);
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(link.path);
                }}
                className={`font-sans text-[11px] uppercase tracking-[0.12em] transition-opacity ${
                  active
                    ? 'text-[#F2F2F0] underline decoration-[#F2F2F0]/60 underline-offset-[6px]'
                    : 'text-[#F2F2F0]/65 hover:text-[#F2F2F0]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <button
            type="button"
            onClick={onOpenPalette}
            className="ml-2 hidden border border-[#F2F2F0]/25 px-2.5 py-1 font-sans text-[10px] uppercase tracking-[0.12em] text-[#F2F2F0]/65 transition-colors hover:border-[#F2F2F0]/70 hover:text-[#F2F2F0] lg:inline-flex"
            aria-label="Open quick jump command palette"
          >
            ⌘K
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="font-sans text-[11px] uppercase tracking-[0.12em] text-[#F2F2F0] md:hidden"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {menuOpen ? 'CLOSE' : 'MENU'}
        </button>
      </div>

      {menuOpen && (
        <nav
          className="border-t border-[#F2F2F0]/20 bg-[#141414] px-6 py-6 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col divide-y divide-[#F2F2F0]/15">
            {LINKS.map((link) => {
              const active = isLinkActive(link.path);
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(link.path);
                  }}
                  className={`py-4 font-sans text-[12px] uppercase tracking-[0.12em] ${
                    active ? 'text-[#F2F2F0]' : 'text-[#F2F2F0]/60'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
