import { useEffect, useMemo, useRef, useState } from 'react';
import { portfolio } from '../data/portfolio';

interface CommandItem {
  id: string;
  group: string;
  label: string;
  meta: string;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (path: string, hash?: string) => void;
}

/**
 * Editorial ⌘K / Ctrl+K quick-jump palette styled strictly in the site's
 * #141414 sharp 0px hairline aesthetic (zero rounded corners, zero shadows).
 */
export function CommandPalette({ open, onClose, onNavigate }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<CommandItem[]>(() => {
    const go = (path: string, hash?: string) => () => {
      onClose();
      onNavigate(path, hash);
    };

    return [
      { id: 'nav-about', group: 'Pages', label: 'About', meta: '/about', action: go('/about') },
      { id: 'nav-work', group: 'Pages', label: 'Work Index', meta: '/work', action: go('/work') },
      { id: 'nav-blog', group: 'Pages', label: 'Blog & Notes', meta: '/blog', action: go('/blog') },
      { id: 'nav-contact', group: 'Pages', label: 'Contact', meta: '/contact', action: go('/contact') },
      { id: 'nav-skills', group: 'Sections', label: 'Skills & Certifications', meta: 'PCEP™ · Python · Swift', action: go('/about', 'skills') },
      { id: 'nav-creds', group: 'Sections', label: 'Recognition & Credentials', meta: 'Awards', action: go('/about', 'credentials') },
      ...portfolio.projects.map((p) => ({
        id: `proj-${p.slug}`,
        group: 'Projects',
        label: p.fullTitle,
        meta: p.recognition ?? p.category,
        action: go(`/work/${p.slug}`),
      })),
      ...portfolio.posts.map((post) => ({
        id: `post-${post.slug}`,
        group: 'Writing',
        label: post.title,
        meta: post.category,
        action: go(`/blog/${post.slug}`),
      })),
      {
        id: 'act-email',
        group: 'Quick Actions',
        label: copiedEmail ? 'Email Copied' : `Copy Email (${portfolio.profile.email})`,
        meta: 'Clipboard',
        action: () => {
          navigator.clipboard?.writeText(portfolio.profile.email).catch(() => {});
          setCopiedEmail(true);
          window.setTimeout(() => {
            setCopiedEmail(false);
            onClose();
          }, 550);
        },
      },
      {
        id: 'act-github',
        group: 'External',
        label: 'GitHub',
        meta: portfolio.profile.githubLabel,
        action: () => {
          window.open(portfolio.profile.githubUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'act-linkedin',
        group: 'External',
        label: 'LinkedIn',
        meta: portfolio.profile.linkedinLabel,
        action: () => {
          window.open(portfolio.profile.linkedinUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
    ];
  }, [copiedEmail, onClose, onNavigate]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(raf);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].action();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center px-5 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation palette"
    >
      <div
        className="absolute inset-0 bg-[#0B0B0B]/82 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl rounded-lg border border-white/15 bg-[#0F0F11] text-white">
        <div className="flex items-center border-b border-white/12 px-6 py-4">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to page, project, note, or action..."
            className="w-full bg-transparent text-lg font-medium tracking-[-0.02em] text-white placeholder:text-[#A1A1AA]/70 focus:outline-none"
            aria-label="Search commands"
          />
          <button
            type="button"
            onClick={onClose}
            className="ml-4 shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] hover:text-white"
          >
            ESC
          </button>
        </div>

        <ul
          className="max-h-[54vh] divide-y divide-white/10 overflow-y-auto"
          data-lenis-prevent
        >
          {filtered.length === 0 ? (
            <li className="px-6 py-10 text-center text-sm text-[#A1A1AA]">
              No matching destination
            </li>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.action}
                    className={`flex w-full items-baseline justify-between gap-4 px-6 py-3.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-white text-[#0A0A0A]'
                        : 'text-white/85 hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="mr-3 font-mono text-[10px] uppercase tracking-[0.08em] opacity-60">
                        {item.group}
                      </span>
                      <span className="text-[15px] font-medium tracking-[-0.015em]">
                        {item.label}
                      </span>
                    </div>
                    <span className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] opacity-65 sm:inline">
                      {item.meta}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-white/12 px-6 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#A1A1AA]">
          <span>↑↓ Navigate · Enter Open</span>
          <span>Lalit Gudla</span>
        </div>
      </div>
    </div>
  );
}
