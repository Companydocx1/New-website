import React, { useState } from 'react';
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
  { label: 'About Us', path: '/about', key: 'about' },
  { label: 'Services', path: '/services', key: 'services' },
  { label: 'Required Documents', path: '/required-documents', key: 'documents' },
  { label: 'Enquiry', path: '/enquiry', key: 'enquiry' },
];

export const Header: React.FC<HeaderProps> = ({ route, onNavigate }) => {
  const { settings } = useAppData();
  const [menuOpen, setMenuOpen] = useState(false);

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
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-[var(--surface-border)]">
      {settings.announcementText && (
        <div className="hidden md:block bg-[var(--brand-primary)] text-white text-xs py-1.5 text-center px-4">
          <span>{settings.announcementText}</span>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[72px] flex items-center justify-between gap-6">
        {/* Zone 1: Brand Logo */}
        <a
          href="/"
          onClick={(e) => handleNav(e, '/')}
          className="focus-ring rounded-sm whitespace-nowrap shrink-0"
          aria-label={`${settings.firmName} Home`}
        >
          <BrandLogo logoUrl={settings.logoUrl} firmName={settings.firmName} variant="light" size="md" />
        </a>

        {/* Zone 2: Primary Navigation */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.key);
            return (
              <a
                key={item.key}
                href={item.path}
                onClick={(e) => handleNav(e, item.path)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-ring ${
                  active
                    ? 'text-[var(--brand-primary)] font-semibold'
                    : 'text-slate-600 hover:text-[var(--brand-primary)]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[var(--brand-accent)]"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Call & WhatsApp Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <a
            href={telHref}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--brand-primary)] border border-[var(--brand-primary)]/25 hover:border-[var(--brand-primary)] rounded-sm transition-colors whitespace-nowrap shrink-0 focus-ring"
          >
            <Phone className="w-3.5 h-3.5" />
            Call Now
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] rounded-sm transition-colors whitespace-nowrap shrink-0 focus-ring"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
            WhatsApp
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[var(--brand-primary)] hover:bg-[var(--surface-subtle)] rounded-sm transition-colors focus-ring cursor-pointer"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-[var(--surface-border)] px-4 pt-3 pb-5 space-y-1 shadow-lg">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.key);
            return (
              <a
                key={item.key}
                href={item.path}
                onClick={(e) => handleNav(e, item.path)}
                className={`block px-3 py-3 text-sm font-medium border-b border-slate-100 last:border-0 ${
                  active ? 'text-[var(--brand-primary)] font-semibold' : 'text-slate-700'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <div className="grid grid-cols-2 gap-3 pt-3">
            <a
              href={telHref}
              className="inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold text-[var(--brand-primary)] border border-[var(--brand-primary)]/30 rounded-sm"
            >
              <Phone className="w-4 h-4" />
              Call Now
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold bg-[var(--brand-primary)] text-white rounded-sm"
            >
              <MessageCircle className="w-4 h-4 text-[var(--brand-accent)]" />
              WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
