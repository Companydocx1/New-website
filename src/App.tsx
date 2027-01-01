import { useCallback, useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { CategoryId, RouteState } from './types';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { RequiredDocumentsPage } from './pages/RequiredDocumentsPage';
import { EnquiryPage } from './pages/EnquiryPage';
import { AdminPage } from './pages/AdminPage';
import { buildWhatsAppUrl } from './lib/utils';

function parseRoute(pathname: string, search: string): RouteState {
  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search || '');
  const catParam = params.get('category')?.toUpperCase();
  const category =
    catParam && /^[A-Z0-9_-]{1,24}$/.test(catParam) ? (catParam as CategoryId) : undefined;
  const query = params.get('q') || undefined;
  const serviceId = params.get('serviceId') || undefined;

  if (cleanPath === '/admin') return { page: 'admin' };
  if (cleanPath === '/about') return { page: 'about' };
  if (cleanPath === '/services') return { page: 'services', category, query };
  if (cleanPath.startsWith('/services/')) {
    return { page: 'service-detail', slug: decodeURIComponent(cleanPath.slice('/services/'.length)) };
  }
  if (cleanPath === '/required-documents') return { page: 'documents', category, query };
  if (cleanPath === '/enquiry' || cleanPath === '/contact') return { page: 'enquiry', serviceId };
  return { page: 'home' };
}

function AppShell() {
  const { settings } = useAppData();
  const [route, setRoute] = useState<RouteState>(() =>
    parseRoute(window.location.pathname, window.location.search),
  );

  useEffect(() => {
    const onPop = () => {
      setRoute(parseRoute(window.location.pathname, window.location.search));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((path: string) => {
    const url = new URL(path, window.location.origin);
    window.history.pushState({}, '', `${url.pathname}${url.search}`);
    setRoute(parseRoute(url.pathname, url.search));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Completely separate Admin Dashboard layout without public header/footer
  if (route.page === 'admin') {
    return <AdminPage onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <Header route={route} onNavigate={navigate} />
      <main
        key={`${route.page}-${route.page === 'service-detail' ? route.slug : ''}`}
        className="flex-1 page-enter"
      >
        {route.page === 'home' && <HomePage onNavigate={navigate} />}
        {route.page === 'about' && <AboutPage onNavigate={navigate} />}
        {route.page === 'services' && (
          <ServicesPage
            key={`${route.category || 'ALL'}-${route.query || ''}`}
            initialCategory={route.category}
            initialQuery={route.query}
            onNavigate={navigate}
          />
        )}
        {route.page === 'service-detail' && (
          <ServiceDetailPage slug={route.slug} onNavigate={navigate} />
        )}
        {route.page === 'documents' && (
          <RequiredDocumentsPage
            key={route.category || 'ALL'}
            initialCategory={route.category}
            onNavigate={navigate}
          />
        )}
        {route.page === 'enquiry' && <EnquiryPage preselectedServiceId={route.serviceId} />}
      </main>
      <Footer onNavigate={navigate} />

      {/* Floating WhatsApp Live Chat Button */}
      <a
        href={buildWhatsAppUrl(
          settings.whatsapp,
          `Hello ${settings.firmName}, I would like to speak with your legal & accounting desk.`,
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Live chat with ${settings.firmName} on WhatsApp`}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-full bg-[var(--brand-primary)] text-white border border-[var(--brand-accent)]/70 shadow-lg hover:bg-[var(--brand-primary-deep)] hover:border-[var(--brand-accent)] transition-colors"
      >
        <span className="w-8 h-8 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0">
          <MessageCircle className="w-4.5 h-4.5" />
        </span>
        <span className="text-left leading-tight">
          <span className="block text-xs font-semibold text-white">Live Chat</span>
          <span className="block text-[10px] text-[#E6C56F]">WhatsApp Desk</span>
        </span>
      </a>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppDataProvider>
        <AppShell />
      </AppDataProvider>
    </ErrorBoundary>
  );
}
