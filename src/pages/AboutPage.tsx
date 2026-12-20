import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
  Scale,
  ShieldCheck,
  Star,
  Target,
  Eye,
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
    <div className="bg-[var(--surface-canvas)]">
      {/* Header Banner */}
      <section className="bg-[var(--brand-primary)] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-2">
            About Our Firm
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white text-balance max-w-3xl mb-4">
            {settings.firmName} — {settings.tagline}
          </h1>
          <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
            Integrated corporate law, statutory compliance, intellectual property, taxation,
            licensing, and business advisory from Broadway, Chennai.
          </p>
        </div>
      </section>

      {/* Firm Introduction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
            <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)]">
              One Trusted Partner for Every Stage of Your Business
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">{settings.aboutIntro}</p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Whether you are incorporating your first startup, protecting a brand with a trademark,
              registering an NGO with 12AB and 80G approvals, maintaining monthly GST and payroll,
              or securing specialized licences such as FSSAI, IEC, Drug, or PSARA, our professionals
              manage the end-to-end documentation and filing lifecycle with accuracy.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] rounded-sm cursor-pointer"
              >
                Explore {publicServices.length}+ Services
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/enquiry')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[var(--surface-border)] text-[var(--brand-primary)] hover:border-[var(--brand-accent)] rounded-sm cursor-pointer"
              >
                Book Consultation
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[300px] overflow-hidden border border-[var(--surface-border)]">
            <SafeImage
              src={settings.heroImageUrl}
              alt="CompanyDocx Office Chennai"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="bg-[var(--surface-subtle)] border-y border-[var(--surface-border)] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white border border-[var(--surface-border)] p-8">
              <Target className="w-6 h-6 text-[var(--brand-accent)] mb-4" strokeWidth={1.6} />
              <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-3">
                Our Mission
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{settings.mission}</p>
            </div>

            <div className="bg-white border border-[var(--surface-border)] p-8">
              <Eye className="w-6 h-6 text-[var(--brand-accent)] mb-4" strokeWidth={1.6} />
              <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-3">
                Our Vision
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{settings.vision}</p>
            </div>

            <div className="bg-white border border-[var(--surface-border)] p-8">
              <Scale className="w-6 h-6 text-[var(--brand-accent)] mb-4" strokeWidth={1.6} />
              <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-3">
                Our Values
              </h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {[
                  'Integrity & Confidentiality',
                  'Transparent Fee Structures',
                  'Strict Statutory Accuracy',
                  'Responsive Client Support',
                ].map((v) => (
                  <li key={v} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
                    <span>{v}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Consultancy Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <div>
            <Building2 className="w-6 h-6 text-[var(--brand-accent)] mb-3" strokeWidth={1.6} />
            <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-3">
              Professional Business Support
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              From choosing between Proprietorship, LLP, OPC, and Private Limited Company to
              securing MSME, DPIIT Startup India, IEC, and municipal trade licences, we handle the
              complete foundation so founders can focus on sales and delivery.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              We also provide digital readiness — websites, mobile apps, digital marketing, and
              custom software — turning legal entities into market-ready brands.
            </p>
          </div>

          <div>
            <ShieldCheck className="w-6 h-6 text-[var(--brand-accent)] mb-3" strokeWidth={1.6} />
            <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-3">
              Legal & Accounting Consultancy
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Our legal desk drafts airtight commercial agreements, conducts 30-year property title
              verifications, issues formal legal opinions, and safeguards IP through Trademark,
              Patent, Copyright, and Design filings.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Alongside this, our accounting practice oversees GST returns, income tax filings,
              professional tax, payroll, statutory audits, valuation reports, and NGO compliance.
            </p>
          </div>
        </div>

        {/* Official Office Details + Services Brochure */}
        <div className="mt-14 pt-12 border-t border-[var(--surface-border)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-[var(--brand-primary)] text-white p-8">
            <h3 className="font-display text-2xl font-semibold text-white mb-5">
              Official Firm Details
            </h3>
            <dl className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-400">Location</dt>
                  <dd className="text-slate-100 leading-relaxed">{settings.address}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-400">Phone / WhatsApp</dt>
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
                <Mail className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-400">Email</dt>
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
                <Globe className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-400">Website</dt>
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
                className="inline-flex items-center gap-2 mt-6 px-4 py-2 text-xs font-semibold bg-[var(--brand-accent)] text-[var(--brand-primary)] rounded-sm hover:bg-[var(--brand-accent-hover)] transition-colors"
              >
                <Star className="w-3.5 h-3.5" />
                Rate Us on Google
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-[var(--surface-border)] p-6">
            <h4 className="font-display text-lg font-semibold text-[var(--brand-primary)] mb-2">
              Service Directory Poster
            </h4>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              View our complete printed overview of all 10 CompanyDocx practice divisions.
            </p>
            <button
              type="button"
              onClick={() => setShowPoster(true)}
              className="w-full overflow-hidden border border-[var(--surface-border)] hover:border-[var(--brand-accent)] transition-colors cursor-pointer"
            >
              <SafeImage
                src={ASSET_IMAGES.poster}
                alt="CompanyDocx Official Services Poster"
                className="w-full h-56 object-cover object-top"
              />
            </button>
          </div>
        </div>
      </section>

      {showPoster && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setShowPoster(false)}
          role="dialog"
          aria-modal="true"
          aria-label="CompanyDocx Services Poster"
        >
          <div
            className="relative max-w-3xl w-full max-h-[92vh] overflow-auto bg-white p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowPoster(false)}
              className="sticky top-2 float-right z-10 px-3 py-1.5 text-xs font-semibold bg-[var(--brand-primary)] text-white rounded-sm cursor-pointer"
            >
              Close
            </button>
            <SafeImage
              src={ASSET_IMAGES.poster}
              alt="CompanyDocx Official Services Poster"
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
