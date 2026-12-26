import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { CtaBanner } from './components/CtaBanner';
import { EditorialCursor } from './components/EditorialCursor';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ScrollProgress } from './components/ScrollProgress';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { AboutPage } from './pages/AboutPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { WorkPage } from './pages/WorkPage';

const DroneCadScene3D = lazy(() =>
  import('./components/DroneCadScene3D').then((m) => ({
    default: m.DroneCadScene3D,
  })),
);

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/about';
  return pathname.endsWith('/') && pathname.length > 1
    ? pathname.slice(0, -1)
    : pathname;
}

export default function App() {
  const lenisRef = useSmoothScroll();
  const [path, setPath] = useState<string>(() =>
    normalizePath(window.location.pathname),
  );
  const [transitioning, setTransitioning] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (nextPath: string, hash?: string) => {
      const normalized = normalizePath(nextPath);
      const targetUrl = hash ? `${normalized}#${hash}` : normalized;

      const scrollToHash = (id: string) => {
        const el = document.getElementById(id);
        if (!el) {
          if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
          else window.scrollTo({ top: 0, behavior: 'instant' });
          return;
        }
        if (lenisRef.current) lenisRef.current.scrollTo(el, { duration: 1.2 });
        else el.scrollIntoView({ behavior: 'smooth' });
      };

      if (normalized === path && hash) {
        scrollToHash(hash);
        return;
      }

      if (normalized === path) {
        if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 1.0 });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setTransitioning(true);
      window.setTimeout(() => {
        window.history.pushState({}, '', targetUrl);
        setPath(normalized);
        setTransitioning(false);
        if (hash) {
          requestAnimationFrame(() => scrollToHash(hash));
        } else if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
      }, 140);
    },
    [lenisRef, path],
  );

  let pageContent;
  if (path === '/work') {
    pageContent = <WorkPage onNavigate={navigate} />;
  } else if (path.startsWith('/work/')) {
    pageContent = (
      <ProjectDetailPage slug={path.slice('/work/'.length)} onNavigate={navigate} />
    );
  } else if (path === '/blog') {
    pageContent = <BlogPage onNavigate={navigate} />;
  } else if (path.startsWith('/blog/')) {
    pageContent = (
      <BlogDetailPage slug={path.slice('/blog/'.length)} onNavigate={navigate} />
    );
  } else if (path === '/contact') {
    pageContent = <ContactPage />;
  } else {
    pageContent = <AboutPage onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen bg-[#141414] text-[#F2F2F0]">
      <ScrollProgress />
      <EditorialCursor />
      <Navbar
        currentPath={path}
        onNavigate={navigate}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      {/* Flying 3D CAD drone choreographed strictly through open negative space (behind z-20 text) */}
      {path === '/about' && (
        <Suspense fallback={null}>
          <DroneCadScene3D />
        </Suspense>
      )}

      <main
        key={path}
        className={transitioning ? 'page-transition-out' : 'page-transition-in'}
      >
        {pageContent}
        <CtaBanner onNavigate={navigate} />
      </main>

      <Footer onNavigate={navigate} />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigate}
      />
    </div>
  );
}
