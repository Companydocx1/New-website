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
import { SafeImage } from '../components/SafeImage';
import { IconMapper } from '../components/IconMapper';
import { EnquiryForm } from '../components/EnquiryForm';
import {
  buildWhatsAppUrl,
  downloadChecklistPdf,
  formatINR,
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
        <p className="text-sm text-slate-600 mb-6">
          This service may have been moved or unpublished. Explore our active catalog below.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/services')}
          className="px-6 py-2.5 text-sm font-semibold bg-[var(--brand-primary)] text-white rounded-sm cursor-pointer"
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
    <div className="bg-[var(--surface-canvas)]">
      {/* Hero Banner */}
      <section className="relative bg-[var(--brand-primary)] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={service.imageUrl}
            alt={service.name}
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--brand-primary)] via-[var(--brand-primary)]/90 to-[var(--brand-primary)]/70" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <button
            type="button"
            onClick={() => onNavigate(`/services?category=${service.categoryId}`)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-[var(--brand-accent)] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {service.categoryId}. {service.categoryName}
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-10 h-10 rounded-sm bg-white/10 text-[var(--brand-accent)] flex items-center justify-center shrink-0">
                  <IconMapper name={service.iconName} className="w-5 h-5" />
                </span>
                <span className="text-xs font-medium tracking-[0.14em] text-[var(--brand-accent)] uppercase">
                  Category {service.categoryId} Service
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white leading-tight mb-4">
                {service.name}
              </h1>
              <p className="text-base text-slate-200 max-w-2xl leading-relaxed mb-6">
                {service.shortDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#service-enquiry"
                  className="px-6 py-2.5 text-sm font-semibold bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[var(--brand-primary)] rounded-sm transition-colors"
                >
                  Enquiry Now
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/25 rounded-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[var(--brand-accent)]" />
                  WhatsApp
                </a>
                <a
                  href={`tel:${normalizeDigitsForTel(settings.phone)}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-white/25 text-white hover:bg-white/10 rounded-sm transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  Call Now
                </a>
              </div>
            </div>

            {/* Fee & Processing Summary Card */}
            <div className="lg:col-span-4 bg-white text-[var(--text-primary)] p-6 border border-[var(--surface-border)]">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-3">
                <Clock className="w-4 h-4 text-[var(--brand-accent)]" />
                <span>Estimated Time: {service.processingTime}</span>
              </div>

              {service.showPrice ? (
                <div className="space-y-2.5 pt-3 border-t border-[var(--surface-border)] text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-600">Government Fees</span>
                    <span className="font-medium text-slate-900 tabular-nums">
                      {service.govtFee > 0 ? formatINR(service.govtFee) : 'Nil / Actuals'}
                    </span>
                  </div>
                  {service.govtFeeLabel && (
                    <p className="text-[11px] text-slate-500 -mt-1">{service.govtFeeLabel}</p>
                  )}
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-600">Professional Charges</span>
                    <span className="font-medium text-slate-900 tabular-nums">
                      {formatINR(service.professionalFee)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline gap-3 pt-3 border-t border-[var(--surface-border)]">
                    <span className="font-semibold text-[var(--brand-primary)]">Total Charges</span>
                    <span className="font-display text-2xl font-bold text-[var(--brand-primary)] tabular-nums">
                      {formatINR(service.totalPrice)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="pt-3 border-t border-[var(--surface-border)]">
                  <span className="block text-xs text-slate-500 mb-1">Fee Structure</span>
                  <p className="font-display text-xl font-semibold text-[var(--brand-primary)] mb-1">
                    Contact Us for Pricing
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Exact fees depend on scope, state jurisdiction, and filing requirements. Request
                    a tailored quotation below.
                  </p>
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
            {/* Overview */}
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--brand-primary)] mb-4">
                Service Overview
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                {service.description}
              </p>
            </div>

            {/* Benefits */}
            {service.benefits.length > 0 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-4">
                  Key Benefits
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {service.benefits.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2.5 bg-[var(--surface-subtle)] border border-[var(--surface-border)] p-4 text-sm text-slate-700 leading-relaxed"
                    >
                      <Check className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-0.5" strokeWidth={2.4} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Eligibility */}
            {service.eligibility.length > 0 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-4">
                  Eligibility Criteria
                </h2>
                <ul className="space-y-2.5">
                  {service.eligibility.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                      <ShieldCheck className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Required Documents */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
                  Required Documents
                </h2>
                <button
                  type="button"
                  onClick={() => downloadChecklistPdf(service, settings)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[var(--brand-primary)]/30 text-[var(--brand-primary)] hover:bg-[var(--brand-primary)] hover:text-white rounded-sm transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Checklist PDF
                </button>
              </div>

              <div className="border border-[var(--surface-border)] divide-y divide-[var(--surface-border)] bg-white">
                {service.requiredDocuments.map((docItem, idx) => (
                  <div key={`${docItem}-${idx}`} className="flex items-start gap-3 px-4 py-3.5 text-sm text-slate-700">
                    <FileText className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                    <span>{docItem}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQs */}
            {service.faqs.length > 0 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-4">
                  Frequently Asked Questions
                </h2>
                <div className="border-y border-[var(--surface-border)] divide-y divide-[var(--surface-border)]">
                  {service.faqs.map((faq, idx) => {
                    const expanded = openFaq === idx;
                    return (
                      <div key={faq.question}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(expanded ? null : idx)}
                          aria-expanded={expanded}
                          className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                        >
                          <span className="text-sm font-semibold text-[var(--brand-primary)]">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[var(--brand-accent)] shrink-0 transition-transform ${
                              expanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {expanded && (
                          <p className="pb-4 text-sm text-slate-600 leading-relaxed pr-6">
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Enquiry Form Column */}
          <div id="service-enquiry" className="lg:col-span-5 lg:sticky lg:top-24">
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
