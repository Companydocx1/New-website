import React from 'react';
import { ExternalLink, Globe, Lock, Mail, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { SERVICE_CATEGORIES } from '../data/categories';
import { BrandLogo } from './BrandLogo';
import { buildWhatsAppUrl, normalizeDigitsForTel } from '../lib/utils';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { settings } = useAppData();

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
    <footer className="bg-[var(--brand-primary)] text-white border-t-[3px] border-[var(--brand-accent)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Firm Identity */}
          <div className="lg:col-span-4 space-y-5">
            <a href="/" onClick={(e) => navClick(e, '/')} className="inline-block">
              <BrandLogo logoUrl={settings.logoUrl} firmName={settings.firmName} variant="dark" size="lg" />
            </a>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              {settings.tagline}. Complete business registration, corporate compliance, intellectual
              property, licensing, taxation, and accounting solutions under one roof.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={telHref}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded-sm transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                {settings.phone}
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[var(--brand-primary)] rounded-sm transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Us
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-4 tracking-wide">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {[
                ['Home', '/'],
                ['About Us', '/about'],
                ['Services', '/services'],
                ['Required Documents', '/required-documents'],
                ['Enquiry & Contact', '/enquiry'],
              ].map(([label, path]) => (
                <li key={path}>
                  <a
                    href={path}
                    onClick={(e) => navClick(e, path)}
                    className="hover:text-[var(--brand-accent)] transition-colors"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Practice Areas */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4 tracking-wide">Practice Areas</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {SERVICE_CATEGORIES.slice(0, 7).map((cat) => (
                <li key={cat.id}>
                  <a
                    href={`/services?category=${cat.id}`}
                    onClick={(e) => navClick(e, `/services?category=${cat.id}`)}
                    className="hover:text-[var(--brand-accent)] transition-colors"
                  >
                    {cat.shortName}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Address */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold text-white tracking-wide">Office & Contact</h3>
            <div className="space-y-3 text-sm text-slate-300">
              <p className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                <span>{settings.address}</span>
              </p>
              <a
                href={telHref}
                className="flex items-center gap-2.5 hover:text-[var(--brand-accent)] transition-colors"
              >
                <Phone className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
                <span className="tabular-nums">{settings.phone}</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2.5 hover:text-[var(--brand-accent)] transition-colors break-all"
              >
                <Mail className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
                <span>{settings.email}</span>
              </a>
              <a
                href={settings.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-[var(--brand-accent)] transition-colors"
              >
                <Globe className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
                <span>{settings.website.replace(/^https?:\/\//, '')}</span>
              </a>
              <p className="text-xs text-slate-400 pt-1">{settings.officeHours}</p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {settings.mapUrl && (
                <a
                  href={settings.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white border border-white/25 hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)] rounded-sm transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                  View on Google Maps
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {settings.reviewLink && (
                <a
                  href={settings.reviewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[var(--brand-accent)] border border-[var(--brand-accent)]/50 hover:border-[var(--brand-accent)] hover:bg-[var(--brand-accent)]/10 rounded-sm transition-colors"
                >
                  <Star className="w-3.5 h-3.5" />
                  Google Review
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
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
