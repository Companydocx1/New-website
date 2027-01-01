import React from 'react';
import { ArrowUpRight, Globe, Lock, Mail, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { BrandLogo } from './BrandLogo';
import { buildWhatsAppUrl, normalizeDigitsForTel } from '../lib/utils';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { settings, categories } = useAppData();

  const telHref = `tel:${normalizeDigitsForTel(settings.phone)}`;
  const waHref = buildWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.firmName}, I need assistance with a business or legal service.`,
  );

  const navClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-[var(--brand-primary-deep)] text-white border-t-2 border-[var(--brand-accent)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        {/* Top Consultation Strip */}
        <div className="pb-12 mb-12 border-b border-[var(--brand-accent)]/25 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow-gold mb-3">
              Anna Salai, Thousand Lights, Chennai · Pan-India Practice
            </p>
            <div className="w-16 royal-divider mb-4" aria-hidden="true" />
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-white leading-[1.1] text-balance">
              Commanding legal counsel and accounting precision for every stage of growth.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={telHref}
              className="inline-flex items-center gap-2 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.06em] text-white border border-white/30 hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)] transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              {settings.phone}
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.06em] bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] hover:text-white text-[var(--brand-primary-deep)] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Desk
            </a>
          </div>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="lg:col-span-4 space-y-4">
            <a href="/" onClick={(e) => navClick(e, '/')} className="inline-block">
              <BrandLogo logoUrl={settings.logoUrl} firmName={settings.firmName} variant="dark" size="lg" />
            </a>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xs">
              {settings.tagline}. Corporate registration, compliance, IPR, licensing, tax, and
              accounting advisory delivered under one roof.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs">
              {settings.mapUrl && (
                <a
                  href={settings.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-200 hover:text-[var(--brand-accent)] underline underline-offset-4 transition-colors"
                >
                  Google Maps
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.reviewLink && (
                <a
                  href={settings.reviewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--brand-accent)] hover:text-white underline underline-offset-4 transition-colors"
                >
                  <Star className="w-3 h-3 fill-current" />
                  Leave a Review
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)] mb-4">
              Directory
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {[
                ['Home', '/'],
                ['About Us', '/about'],
                ['All Services', '/services'],
                ['Required Documents', '/required-documents'],
                ['Enquiry & Contact', '/enquiry'],
              ].map(([label, path]) => (
                <li key={path}>
                  <a
                    href={path}
                    onClick={(e) => navClick(e, path)}
                    className="hover:text-white transition-colors"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)] mb-4">
              Practice Areas
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {categories.length === 0 ? (
                <li>
                  <a
                    href="/services"
                    onClick={(e) => navClick(e, '/services')}
                    className="hover:text-white transition-colors"
                  >
                    Explore Services
                  </a>
                </li>
              ) : (
                categories.slice(0, 7).map((cat) => (
                  <li key={cat.id}>
                    <a
                      href={`/services?category=${encodeURIComponent(cat.id)}`}
                      onClick={(e) => navClick(e, `/services?category=${encodeURIComponent(cat.id)}`)}
                      className="hover:text-white transition-colors"
                    >
                      {cat.shortName}
                    </a>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)] mb-4">
              Head Office
            </h3>
            <p className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
              <MapPin className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
              <span>{settings.address}</span>
            </p>
            <a
              href={telHref}
              className="flex items-center gap-2.5 text-sm text-slate-300 hover:text-white transition-colors"
            >
              <Phone className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
              <span className="tabular-nums">{settings.phone}</span>
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="flex items-center gap-2.5 text-sm text-slate-300 hover:text-white transition-colors break-all"
            >
              <Mail className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
              <span>{settings.email}</span>
            </a>
            <a
              href={settings.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 text-sm text-slate-300 hover:text-white transition-colors"
            >
              <Globe className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
              <span>{settings.website.replace(/^https?:\/\//, '')}</span>
            </a>
            <p className="text-xs text-slate-400 pt-1">{settings.officeHours}</p>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {settings.firmName} — {settings.tagline}. All rights reserved.
          </p>
          <a
            href="/admin"
            onClick={(e) => navClick(e, '/admin')}
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-[var(--brand-accent)] transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            Admin Portal
          </a>
        </div>
      </div>
    </footer>
  );
};
