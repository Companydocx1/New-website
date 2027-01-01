import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  ExternalLink,
  Eye,
  Globe,
  Mail,
  MapPin,
  Phone,
  Scale,
  ShieldCheck,
  Star,
  Target,
  X,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { SafeImage } from '../components/SafeImage';
import { ASSET_IMAGES, normalizeDigitsForTel } from '../lib/utils';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { settings, publicServices } = useAppData();
  const [showPoster, setShowPoster] = useState(false);

  return (
    <div className="bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      {/* Royal Navy Hero Banner */}
      <section className="relative bg-[var(--brand-primary-deep)] text-white overflow-hidden border-b-2 border-[var(--brand-accent)]">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSET_IMAGES.royalPillars}
            alt={`${settings.firmName} Law Library`}
            className="w-full h-full object-cover opacity-30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(108deg, rgba(3, 15, 31, 0.96) 0%, rgba(5, 25, 51, 0.88) 55%, rgba(3, 15, 31, 0.72) 100%)',
            }}
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-10 h-[2px] bg-[var(--brand-accent)]" aria-hidden="true" />
                <p className="eyebrow-gold">About Our Firm · Thousand Lights, Chennai</p>
              </div>
              <h1
                className="font-display font-bold text-white leading-[1.08] text-balance mb-5"
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.65rem)' }}
              >
                {settings.firmName} — {settings.tagline}
              </h1>
              <div className="w-20 royal-divider mb-5" aria-hidden="true" />
              <p className="text-base sm:text-[17px] text-slate-200 max-w-2xl leading-relaxed">
                Integrated corporate law, statutory compliance, intellectual property, taxation,
                licensing, and business advisory from Anna Salai, Thousand Lights, Chennai for
                founders and organizations across India.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="border border-[var(--brand-accent)]/50 bg-[var(--brand-primary-deep)] p-2 shadow-2xl">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <SafeImage
                    src={settings.heroImageUrl || ASSET_IMAGES.royalHero}
                    alt={`${settings.firmName} Office Chennai`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Firm Introduction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-22">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="eyebrow">Practice Overview</p>
            <div className="w-14 royal-divider" aria-hidden="true" />
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--brand-primary)] leading-tight text-balance">
              One Trusted Partner for Every Stage of Your Business
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              {settings.aboutIntro}
            </p>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Whether you are incorporating your first startup, protecting a brand with a trademark,
              registering an NGO with 12AB and 80G approvals, maintaining monthly GST and payroll,
              or securing specialized licences such as FSSAI, IEC, Drug, or PSARA, our professionals
              manage the end-to-end documentation and filing lifecycle with accuracy.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.08em] bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] transition-colors cursor-pointer"
              >
                Explore {publicServices.length}+ Services
                <ArrowRight className="w-4 h-4 text-[var(--brand-accent)]" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/enquiry')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.08em] border border-[var(--brand-accent)] text-[var(--brand-primary)] hover:bg-[var(--brand-accent)] hover:text-[var(--brand-primary-deep)] transition-colors cursor-pointer"
              >
                Book Consultation
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 border border-[var(--surface-border)] border-t-2 border-t-[var(--brand-accent)] bg-white p-2 shadow-lg">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--surface-subtle)]">
              <SafeImage
                src={ASSET_IMAGES.corporate}
                alt="Corporate incorporation and legal drafting desk"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values Hairline Trio */}
      <section className="border-y border-[var(--surface-border)] bg-[var(--surface-subtle)] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[var(--surface-border)] border border-[var(--surface-border)] border-t-2 border-t-[var(--brand-accent)] shadow-sm">
            <div className="bg-white p-8">
              <Target className="w-6 h-6 text-[var(--brand-accent)] mb-4" strokeWidth={1.7} />
              <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-3">
                Our Mission
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {settings.mission}
              </p>
            </div>

            <div className="bg-white p-8">
              <Eye className="w-6 h-6 text-[var(--brand-accent)] mb-4" strokeWidth={1.6} />
              <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-3">
                Our Vision
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {settings.vision}
              </p>
            </div>

            <div className="bg-white p-8">
              <Scale className="w-6 h-6 text-[var(--brand-accent)] mb-4" strokeWidth={1.6} />
              <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-3">
                Our Values
              </h3>
              <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                {[
                  'Integrity & Confidentiality',
                  'Transparent Fee Structures',
                  'Strict Statutory Accuracy',
                  'Responsive Client Support',
                ].map((v) => (
                  <li key={v} className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
                    <span>{v}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Consultancy Pillars + Official Firm Details + Brochure */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-22">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 pb-14 border-b border-[var(--surface-border)]">
          <div>
            <Building2 className="w-6 h-6 text-[var(--brand-accent)] mb-3" strokeWidth={1.6} />
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--brand-primary)] mb-3">
              Professional Business Support
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
              From choosing between Proprietorship, LLP, OPC, and Private Limited Company to
              securing MSME, DPIIT Startup India, IEC, and municipal trade licences, we handle the
              complete foundation so founders can focus on sales and delivery.
            </p>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              We also provide digital readiness — websites, mobile apps, digital marketing, and
              custom software — turning legal entities into market-ready brands.
            </p>
          </div>

          <div>
            <ShieldCheck className="w-6 h-6 text-[var(--brand-accent)] mb-3" strokeWidth={1.6} />
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--brand-primary)] mb-3">
              Legal & Accounting Consultancy
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
              Our legal desk drafts airtight commercial agreements, conducts 30-year property title
              verifications, issues formal legal opinions, and safeguards IP through Trademark,
              Patent, Copyright, and Design filings.
            </p>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Alongside this, our accounting practice oversees GST returns, income tax filings,
              professional tax, payroll, statutory audits, valuation reports, and NGO compliance.
            </p>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-[var(--brand-primary-deep)] text-white p-8">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-2">
              Head Office
            </p>
            <h3 className="font-display text-3xl font-semibold text-white mb-6">
              Official Firm Details
            </h3>
            <dl className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-slate-400">Location</dt>
                  <dd className="text-slate-100 leading-relaxed">{settings.address}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-slate-400">
                    Phone / WhatsApp
                  </dt>
                  <dd>
                    <a
                      href={`tel:${normalizeDigitsForTel(settings.phone)}`}
                      className="text-slate-100 hover:text-[var(--brand-accent)] tabular-nums"
                    >
                      {settings.phone}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-slate-400">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-slate-100 hover:text-[var(--brand-accent)]"
                    >
                      {settings.email}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-slate-400">Website</dt>
                  <dd>
                    <a
                      href={settings.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-100 hover:text-[var(--brand-accent)]"
                    >
                      {settings.website}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
            {settings.reviewLink && (
              <a
                href={settings.reviewLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-7 px-5 py-2.5 text-xs font-semibold bg-[var(--brand-accent)] text-[var(--brand-primary-deep)] hover:bg-[var(--brand-accent-hover)] transition-colors"
              >
                <Star className="w-3.5 h-3.5" />
                Rate Us on Google
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-[var(--surface-border)] p-6">
            <p className="eyebrow mb-1.5">Printable Reference</p>
            <h4 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-2">
              Service Directory Poster
            </h4>
            <p className="text-xs text-[var(--text-secondary)] mb-4 leading-relaxed">
              Click to inspect the complete printed overview of all 10 {settings.firmName} practice divisions.
            </p>
            <button
              type="button"
              onClick={() => setShowPoster(true)}
              className="w-full overflow-hidden border border-[var(--surface-border)] hover:border-[var(--brand-accent)] transition-colors cursor-pointer"
            >
              <SafeImage
                src={ASSET_IMAGES.poster}
                alt={`${settings.firmName} Official Services Poster`}
                className="w-full h-60 object-cover object-top"
              />
            </button>
          </div>
        </div>
      </section>

      {showPoster && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setShowPoster(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${settings.firmName} Services Poster`}
        >
          <div
            className="relative max-w-3xl w-full max-h-[92vh] overflow-auto bg-white p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowPoster(false)}
              aria-label="Close poster"
              className="sticky top-2 float-right z-10 w-9 h-9 bg-[var(--brand-primary)] text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <SafeImage
              src={ASSET_IMAGES.poster}
              alt={`${settings.firmName} Official Services Poster`}
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
