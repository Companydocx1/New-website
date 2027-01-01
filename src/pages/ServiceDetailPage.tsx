import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Clock,
  Download,
  FileText,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { IconMapper } from '../components/IconMapper';
import { EnquiryForm } from '../components/EnquiryForm';
import { SafeImage } from '../components/SafeImage';
import {
  ASSET_IMAGES,
  buildWhatsAppUrl,
  downloadChecklistPdf,
  formatINR,
  getServiceCode,
  normalizeDigitsForTel,
} from '../lib/utils';

interface ServiceDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({ slug, onNavigate }) => {
  const { publicServices, settings } = useAppData();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const service = publicServices.find((s) => s.slug === slug || s.id === slug);

  if (!service) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-[var(--brand-primary)] mb-3">
          Service Not Found
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mb-6">
          This service may have been moved or unpublished. Explore our active catalog below.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/services')}
          className="px-6 py-2.5 text-sm font-semibold bg-[var(--brand-primary)] text-white cursor-pointer"
        >
          Back to Services
        </button>
      </div>
    );
  }

  const waHref = buildWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.firmName}, I would like details and fee confirmation for ${service.name}.`,
  );

  return (
    <div className="bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      {/* Royal Navy Hero Split Header + Fee Ledger */}
      <section className="relative bg-[var(--brand-primary-deep)] text-white overflow-hidden border-b-2 border-[var(--brand-accent)]">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSET_IMAGES.royalPillars}
            alt={service.name}
            className="w-full h-full object-cover opacity-26"
          />
          <div aria-hidden="true" className="absolute inset-0 royal-hero-overlay" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
          <button
            type="button"
            onClick={() => onNavigate(`/services?category=${service.categoryId}`)}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-slate-300 hover:text-[var(--brand-accent)] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
            {service.categoryId}. {service.categoryName}
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3 mb-4">
                <IconMapper
                  name={service.iconName}
                  className="w-5 h-5 text-[var(--brand-accent)]"
                  strokeWidth={1.7}
                />
                <span className="font-mono-data text-xs font-semibold text-[var(--brand-accent)] tracking-wide">
                  {getServiceCode(service.id)} · Category {service.categoryId}
                </span>
              </div>

              <h1
                className="font-display font-bold text-white leading-[1.08] text-balance mb-4 hero-rise-2"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                {service.name}
              </h1>

              <div className="w-20 royal-divider mb-5 hero-line-grow" aria-hidden="true" />

              <p className="text-base text-slate-200 max-w-2xl leading-relaxed mb-8 hero-rise-3">
                {service.shortDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href="#service-enquiry"
                  className="px-6 py-3.5 text-xs font-extrabold uppercase tracking-[0.08em] bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[var(--brand-primary-deep)] hover:text-white transition-colors"
                >
                  Enquiry Now
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.08em] border border-white/35 hover:border-[var(--brand-accent)] text-white hover:text-[var(--brand-accent)] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[var(--brand-accent)]" />
                  WhatsApp
                </a>
                <a
                  href={`tel:${normalizeDigitsForTel(settings.phone)}`}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.08em] border border-white/25 text-slate-200 hover:border-[var(--brand-accent)] hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-[var(--brand-accent)]" />
                  Call Now
                </a>
              </div>
            </div>

            {/* Fee & Processing Summary Card */}
            <div className="lg:col-span-4 bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--brand-accent)]/40 border-t-4 border-t-[var(--brand-accent)] p-6 sm:p-7 shadow-2xl">
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] mb-4">
                <Clock className="w-4 h-4 text-[var(--brand-accent)]" />
                <span>Estimated Time: {service.processingTime}</span>
              </div>

              {service.showPrice ? (
                <div className="space-y-3 pt-4 border-t border-[var(--surface-border)] text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-[var(--text-muted)]">Government Fees</span>
                    <span className="font-mono-data font-medium text-[var(--text-primary)] tabular-nums">
                      {service.govtFee > 0 ? formatINR(service.govtFee) : 'Nil / Actuals'}
                    </span>
                  </div>
                  {service.govtFeeLabel && (
                    <p className="text-[11px] text-[var(--text-muted)] -mt-1">
                      {service.govtFeeLabel}
                    </p>
                  )}
                  <div className="flex justify-between gap-3">
                    <span className="text-[var(--text-muted)]">Professional Charges</span>
                    <span className="font-mono-data font-medium text-[var(--text-primary)] tabular-nums">
                      {formatINR(service.professionalFee)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline gap-3 pt-3 border-t border-[var(--surface-border)]">
                    <span className="font-semibold text-[var(--brand-primary)]">Total Charges</span>
                    <span className="font-display text-3xl font-semibold text-[var(--brand-primary)] tabular-nums">
                      {formatINR(service.totalPrice)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="pt-4 border-t border-[var(--surface-border)] space-y-3">
                  <span className="block text-xs text-[var(--text-muted)]">Fee Structure</span>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Exact fees depend on scope, state jurisdiction, and filing requirements. Request
                    a tailored quotation directly from our desk.
                  </p>
                  <a
                    href="#service-enquiry"
                    className="w-full py-3 px-4 inline-flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-[0.08em] bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[var(--brand-primary-deep)] hover:text-white transition-colors royal-btn-sheen"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    Contact for Price
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.06em] border border-[var(--brand-primary)]/25 text-[var(--brand-primary)] hover:border-[var(--brand-primary)] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[var(--brand-accent)] shrink-0" />
                    Get Quote on WhatsApp
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-12">
            <div>
              <h2 className="font-display text-3xl font-semibold text-[var(--brand-primary)] mb-4">
                Service Overview
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                {service.description}
              </p>
            </div>

            {service.benefits.length > 0 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-4">
                  Key Benefits
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[var(--surface-border)] border border-[var(--surface-border)]">
                  {service.benefits.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2.5 bg-[var(--surface-card)] p-4 text-sm text-[var(--text-secondary)] leading-relaxed"
                    >
                      <Check
                        className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-0.5"
                        strokeWidth={2.4}
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {service.eligibility.length > 0 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-4">
                  Eligibility Criteria
                </h2>
                <ul className="space-y-2.5">
                  {service.eligibility.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)] leading-relaxed"
                    >
                      <ShieldCheck className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                  Required Documents ({service.requiredDocuments.length})
                </h2>
                <button
                  type="button"
                  onClick={() => downloadChecklistPdf(service, settings)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[var(--brand-primary)]/30 text-[var(--brand-primary)] hover:bg-[var(--brand-primary)] hover:text-white transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Checklist PDF
                </button>
              </div>

              <div className="border border-[var(--surface-border)] divide-y divide-[var(--surface-border)] bg-[var(--surface-card)]">
                {service.requiredDocuments.map((docItem, idx) => (
                  <div
                    key={`${docItem}-${idx}`}
                    className="flex items-start gap-3 px-4 py-3.5 text-sm text-[var(--text-secondary)]"
                  >
                    <span className="font-mono-data text-xs text-[var(--brand-accent-hover)] pt-0.5 w-6 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <FileText className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                    <span>{docItem}</span>
                  </div>
                ))}
              </div>
            </div>

            {service.faqs.length > 0 && (
              <div>
                <div className="flex items-baseline justify-between gap-3 mb-4">
                  <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                    Frequently Asked Questions
                  </h2>
                  <span className="font-mono-data text-xs text-[var(--text-muted)] tabular-nums">
                    {service.faqs.length} Answers
                  </span>
                </div>
                <div className="border-y border-[var(--surface-border)] divide-y divide-[var(--surface-border)]">
                  {service.faqs.map((faq, idx) => {
                    const expanded = openFaq === idx;
                    return (
                      <div key={faq.question}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(expanded ? null : idx)}
                          aria-expanded={expanded}
                          className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                        >
                          <span className="text-sm font-semibold text-[var(--brand-primary)] group-hover:text-[var(--brand-accent-hover)] transition-colors">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[var(--brand-accent)] shrink-0 transition-transform duration-300 ${
                              expanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        <div className="faq-panel" data-open={expanded ? 'true' : 'false'}>
                          <div className="faq-panel-inner">
                            <p className="pb-4 text-sm text-[var(--text-secondary)] leading-relaxed pr-6">
                              {faq.answer}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div
            id="service-enquiry"
            className="lg:col-span-5 lg:sticky lg:top-24 border-t-2 border-[var(--brand-accent)]"
          >
            <EnquiryForm
              compact
              defaultCategory={service.categoryName}
              defaultServiceName={service.name}
              defaultServiceId={service.id}
              heading={`Enquire About ${service.name}`}
              subheading="Share your details and our advisor will reply with the exact checklist and schedule."
            />
          </div>
        </div>
      </section>
    </div>
  );
};
