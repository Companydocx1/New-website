import React, { useEffect, useState } from 'react';
import { Menu, MessageCircle, Phone, X } from 'lucide-react';
import { RouteState } from '../types';
import { useAppData } from '../context/AppDataContext';
import { BrandLogo } from './BrandLogo';
import { buildWhatsAppUrl, normalizeDigitsForTel } from '../lib/utils';

interface HeaderProps {
  route: RouteState;
  onNavigate: (path: string) => void;
}

const NAV_ITEMS = [
  { label: 'Home', path: '/', key: 'home' },
  { label: 'About', path: '/about', key: 'about' },
  { label: 'Services', path: '/services', key: 'services' },
  { label: 'Documents', path: '/required-documents', key: 'documents' },
  { label: 'Enquiry', path: '/enquiry', key: 'enquiry' },
];

export const Header: React.FC<HeaderProps> = ({ route, onNavigate }) => {
  const { settings } = useAppData();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const next = Math.min(1, Math.max(0, window.scrollY / max));
      setScrollProgress(next);
      rafId = 0;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [route.page]);

  const isActive = (key: string) => {
    if (key === 'services' && route.page === 'service-detail') return true;
    return route.page === key;
  };

  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(path);
  };

  const telHref = `tel:${normalizeDigitsForTel(settings.phone)}`;
  const waHref = buildWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.firmName}, I would like to enquire about your legal and accounting services.`,
  );

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--brand-primary-deep)]/98 backdrop-blur-md border-b border-[var(--brand-accent)]/55 shadow-[0_8px_30px_-18px_rgba(0,0,0,0.65)]">
      {settings.announcementText && (
        <div className="hidden md:block bg-[var(--brand-accent)] text-[var(--brand-primary-deep)] text-[11px] font-bold tracking-[0.06em] py-1.5 text-center px-4">
          {settings.announcementText}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] lg:h-[78px] flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleNav(e, '/')}
          className="focus-ring whitespace-nowrap shrink-0"
          aria-label={`${settings.firmName} Home`}
        >
          <BrandLogo logoUrl={settings.logoUrl} firmName={settings.firmName} variant="dark" size="md" />
        </a>

        {/* Zone 2: Primary Navigation (single-line, luminous gold underline) */}
        <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.key);
            return (
              <a
                key={item.key}
                href={item.path}
                onClick={(e) => handleNav(e, item.path)}
                data-active={active ? 'true' : 'false'}
                className={`royal-nav-link py-2 text-[13px] tracking-[0.06em] uppercase whitespace-nowrap shrink-0 transition-colors focus-ring ${
                  active
                    ? 'text-[var(--brand-accent)] font-bold'
                    : 'text-slate-200 font-semibold hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Direct Desk Actions */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          <a
            href={telHref}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-semibold tracking-[0.04em] uppercase text-slate-100 hover:text-[var(--brand-accent)] transition-colors whitespace-nowrap shrink-0 focus-ring"
          >
            <Phone className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
            Call Now
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[12px] font-bold tracking-[0.06em] uppercase bg-[var(--brand-accent)] text-[var(--brand-primary-deep)] hover:bg-[var(--brand-accent-hover)] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-ring"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp
          </a>
        </div>

        {/* Mobile Drawer Trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[var(--brand-accent)] hover:bg-white/10 transition-colors focus-ring cursor-pointer"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="royal-drawer lg:hidden bg-[var(--brand-primary-deep)] border-t border-[var(--brand-accent)]/35 px-4 pt-2 pb-6 shadow-2xl">
          <nav className="divide-y divide-white/10" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.key);
              return (
                <a
                  key={item.key}
                  href={item.path}
                  onClick={(e) => handleNav(e, item.path)}
                  className={`flex items-center justify-between py-3.5 px-1 text-sm uppercase tracking-[0.06em] ${
                    active
                      ? 'text-[var(--brand-accent)] font-bold'
                      : 'text-slate-200 font-medium'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="w-6 h-[2px] bg-[var(--brand-accent)]" aria-hidden="true" />
                  )}
                </a>
              );
            })}
          </nav>
          <div className="grid grid-cols-2 gap-3 pt-4">
            <a
              href={telHref}
              className="inline-flex items-center justify-center gap-2 py-3 text-xs font-bold uppercase tracking-[0.06em] text-white border border-white/25 hover:border-[var(--brand-accent)]"
            >
              <Phone className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              Call Now
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 py-3 text-xs font-bold uppercase tracking-[0.06em] bg-[var(--brand-accent)] text-[var(--brand-primary-deep)]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      )}
      {/* Scroll Progress Hairline Rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-[2px] w-full overflow-hidden bg-transparent"
      >
        <div
          className="h-full w-full origin-left bg-gradient-to-r from-[var(--brand-accent)] via-[var(--brand-accent-soft)] to-[var(--brand-accent)]"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>
    </header>
  );
};
