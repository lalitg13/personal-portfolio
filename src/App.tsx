import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { EditorialCursor } from './components/EditorialCursor';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ScrollProgress } from './components/ScrollProgress';
import { useSmoothScroll } from './hooks/useSmoothScroll';

const ScrollDrone3D = lazy(() =>
  import('./components/ScrollDrone3D').then((m) => ({ default: m.ScrollDrone3D })),
);
import { AboutPage } from './pages/AboutPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { WorkPage } from './pages/WorkPage';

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
    const onPopState = () => {
      setPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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
        if (lenisRef.current) lenisRef.current.scrollTo(el, { duration: 1.15 });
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
      }, 150);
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
    <div className="min-h-screen bg-[#050505] text-white">
      <ScrollProgress />
      <EditorialCursor />
      <Suspense fallback={null}>
        <ScrollDrone3D currentPath={path} />
      </Suspense>
      <Navbar
        currentPath={path}
        onNavigate={navigate}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main
        key={path}
        className={transitioning ? 'page-transition-out' : 'page-transition-in'}
      >
        {pageContent}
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
