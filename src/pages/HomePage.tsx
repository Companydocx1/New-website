import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { CategoryId } from '../types';
import { SafeImage } from '../components/SafeImage';
import { IconMapper } from '../components/IconMapper';
import { EnquiryForm } from '../components/EnquiryForm';
import { ScrollReveal } from '../components/ScrollReveal';
import {
  ASSET_IMAGES,
  buildMapEmbedUrl,
  buildWhatsAppUrl,
  formatDateDisplay,
  formatINR,
  getInitials,
  getServiceCode,
  getShortTimeline,
  normalizeDigitsForTel,
} from '../lib/utils';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const HOME_FAQS = [
  {
    q: 'Do you handle business registrations and legal filings outside Chennai?',
    a: 'Yes. While our headquarters is at Anna Salai, Thousand Lights, Chennai, we execute incorporations, trademark filings, GST registrations, tax returns, NGO approvals, and contract drafting for clients across Tamil Nadu and India through our digital workflow.',
  },
  {
    q: 'How do I know which documents are required before starting?',
    a: 'Visit our Required Documents page to search any of our published services, review the exact document checklist, tick off items you already have ready, and download a formatted PDF checklist directly.',
  },
  {
    q: 'Are government fees separate from professional charges?',
    a: 'Yes. Wherever pricing is enabled, we itemize government fees and professional charges clearly so there are no surprises. For custom matters or services marked "Contact Us for Pricing", we issue a written quotation after consultation.',
  },
  {
    q: 'Can DILF COMPANYDOCX PRIVATE LIMITED manage ongoing GST, accounting, and ROC compliance after registration?',
    a: 'Absolutely. Our dedicated accounting and secretarial desk provides monthly bookkeeping, GST return filing, payroll, TDS, income tax returns, audits, and annual corporate or NGO compliance retainers.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { settings, categories, publicServices, publicOffers, publicClients, publicReviews } =
    useAppData();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeDivision, setActiveDivision] = useState<CategoryId | 'FEATURED'>('FEATURED');
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);

  const featuredBase = useMemo(() => {
    const f = publicServices.filter((s) => s.featured);
    return f.length > 0 ? f : publicServices;
  }, [publicServices]);

  const displayedServices = useMemo(() => {
    if (activeDivision === 'FEATURED') {
      return featuredBase.slice(0, 6);
    }
    return publicServices.filter((s) => s.categoryId === activeDivision).slice(0, 6);
  }, [activeDivision, featuredBase, publicServices]);

  const googleReviews = publicReviews.filter((r) => r.channel === 'google');
  const whatsappReviews = publicReviews.filter((r) => r.channel === 'whatsapp');

  const marqueeCategories = [
    {
      cat: categories[0],
      image: categories[0]?.defaultImage || ASSET_IMAGES.corporate,
      alt: 'Corporate incorporation deeds and legal advisory desk',
    },
    {
      cat: categories[4] || categories[1],
      image: (categories[4] || categories[1])?.defaultImage || ASSET_IMAGES.accounting,
      alt: 'GST, tax, and financial accounting studio ledger',
    },
  ].filter((entry) => Boolean(entry.cat));

  const marqueeIds = new Set(marqueeCategories.map((m) => m.cat?.id));
  const remainingCategories = categories.filter((c) => !marqueeIds.has(c.id));

  const telHref = `tel:${normalizeDigitsForTel(settings.phone)}`;
  const waHref = buildWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.firmName}, I would like to book a consultation.`,
  );
  const waDisplay = settings.whatsapp.startsWith('+') ? settings.whatsapp : `+${settings.whatsapp}`;

  const scrollToEnquiry = () => {
    const el = document.getElementById('home-enquiry-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      onNavigate('/enquiry');
    }
  };

  const heroBgSrc = settings.heroImageUrl || ASSET_IMAGES.royalHero;

  return (
    <div className="bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      {/* ROYAL & BOLD FULL-BLEED EXECUTIVE HERO */}
      <section className="relative bg-[var(--brand-primary-deep)] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={heroBgSrc}
            alt={`${settings.firmName} Law and Accounting Chamber in Thousand Lights, Chennai`}
            className="w-full h-full object-cover object-center hero-kenburns"
          />
          <div aria-hidden="true" className="absolute inset-0 royal-hero-overlay" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-24 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            {/* Commanding Left Editorial Column */}
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3 mb-5 hero-rise-1">
                <span className="w-10 h-[2px] bg-[var(--brand-accent)]" aria-hidden="true" />
                <p className="eyebrow-gold">
                  {settings.tagline} · Thousand Lights, Chennai
                </p>
              </div>

              <h1
                className="font-display font-bold text-white leading-[1.06] tracking-[-0.015em] text-balance mb-6 drop-shadow-sm hero-rise-2"
                style={{ fontSize: 'clamp(2.55rem, 5vw, 4.45rem)' }}
              >
                {settings.heroHeading}
              </h1>

              <div className="w-24 royal-divider mb-6 hero-line-grow" aria-hidden="true" />

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl mb-9 font-normal hero-rise-3">
                {settings.heroSubheading}
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-10 hero-rise-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex items-center gap-2.5 px-7 py-4 min-h-[50px] text-xs font-extrabold uppercase tracking-[0.09em] bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[var(--brand-primary-deep)] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-ring shadow-lg royal-btn-sheen"
                >
                  Explore Services
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollToEnquiry}
                  className="inline-flex items-center gap-2.5 px-7 py-4 min-h-[50px] text-xs font-bold uppercase tracking-[0.09em] border border-white/40 hover:border-[var(--brand-accent)] text-white hover:text-[var(--brand-accent)] bg-[var(--brand-primary-deep)]/45 backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-ring"
                >
                  Get Free Consultation
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-6 border-t border-white/18 text-xs sm:text-sm text-slate-200">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2.5 hover:text-[var(--brand-accent)] transition-colors tabular-nums font-medium"
                >
                  <Phone className="w-4 h-4 text-[var(--brand-accent)]" />
                  <span>{settings.phone}</span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-[var(--brand-accent)] transition-colors font-medium"
                >
                  <MessageCircle className="w-4 h-4 text-[var(--brand-accent)]" />
                  <span>WhatsApp {waDisplay}</span>
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/required-documents')}
                  className="inline-flex items-center gap-1.5 text-[var(--brand-accent)] hover:text-white transition-colors font-semibold cursor-pointer"
                >
                  <span>Document Checklists</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Executive Head Office Card */}
            <div className="lg:col-span-4">
              <div className="bg-[var(--brand-primary-deep)]/90 backdrop-blur-md border border-[var(--brand-accent)]/50 border-t-2 border-t-[var(--brand-accent)] p-6 sm:p-7 shadow-2xl">
                <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-white/15">
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--brand-accent)] uppercase">
                      Head Office · Chennai
                    </p>
                    <p className="font-display text-xl font-bold text-white mt-1 leading-snug">
                      {settings.firmName}
                    </p>
                  </div>
                  <span className="h-10 w-10 bg-white p-1 shrink-0 ring-1 ring-[var(--brand-accent)]/50 flex items-center justify-center">
                    <SafeImage
                      src={settings.logoUrl}
                      alt={settings.firmName}
                      className="w-full h-full object-contain"
                    />
                  </span>
                </div>

                <div className="space-y-3 text-xs text-slate-200 mb-5">
                  <p className="flex items-start gap-2.5 leading-relaxed">
                    <MapPin className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                    <span>{settings.address}</span>
                  </p>
                  <p className="flex items-center gap-2.5 font-mono-data text-[11px] text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-[var(--brand-accent)] shrink-0" />
                    <span>{settings.officeHours}</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-white/15">
                  <a
                    href={telHref}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-bold uppercase tracking-[0.06em] border border-white/25 text-white hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                    Call Desk
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-bold uppercase tracking-[0.06em] bg-[var(--brand-accent)] text-[var(--brand-primary-deep)] hover:bg-[var(--brand-accent-hover)] hover:text-white transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Commanding Full-Width Royal Navy & Gold Stat Ribbon */}
        <div className="relative border-t border-[var(--brand-accent)]/50 bg-[var(--brand-primary)]/95 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/12">
            {[
              { value: `${categories.length} Divisions`, label: 'Corporate, Legal, Tax & IPR' },
              { value: `${publicServices.length} Services`, label: 'Managed in One Executive Portal' },
              { value: 'Itemized Fees', label: 'Transparent Statutory & Legal Pricing' },
              { value: 'Pan-India Desk', label: 'Headquartered at Anna Salai, Chennai' },
            ].map((item, i) => (
              <div
                key={item.value}
                className={`py-6 sm:py-7 ${i % 2 === 0 ? 'pr-4' : 'pl-4'} lg:px-6 lg:first:pl-0 lg:last:pr-0`}
              >
                <span className="block font-display text-2xl sm:text-[28px] font-bold text-[var(--brand-accent)] tabular-nums leading-tight">
                  {item.value}
                </span>
                <span className="block text-xs text-slate-200 mt-1 font-medium tracking-wide">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ASYMMETRIC PRACTICE AREAS BENTO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18 lg:py-24">
        <ScrollReveal variant="up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="eyebrow mb-2.5">Practice Divisions</p>
              <div className="w-14 royal-divider mb-3.5" aria-hidden="true" />
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-[var(--brand-primary)] leading-[1.12] text-balance">
                Ten Integrated Legal, Tax & Compliance Desks
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/required-documents')}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.07em] text-[var(--brand-primary)] underline decoration-[var(--brand-accent)] decoration-2 underline-offset-6 hover:text-[var(--brand-accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Download Document Checklists (PDF)
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
            </button>
          </div>
        </ScrollReveal>

        {/* 2 Bold Marquee Practice Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {marqueeCategories.map(({ cat, image, alt }) => {
            const count = publicServices.filter((s) => s.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate(`/services?category=${cat.id}`)}
                className="royal-card-3d group relative bg-[var(--brand-primary-deep)] text-white text-left cursor-pointer grid grid-cols-1 sm:grid-cols-12 overflow-hidden border border-[var(--brand-accent)]/35 hover:border-[var(--brand-accent)] shadow-lg"
              >
                <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto sm:min-h-[240px] relative overflow-hidden">
                  <SafeImage
                    src={image}
                    alt={alt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[var(--brand-primary-deep)]/65 hidden sm:block" />
                </div>
                <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <p className="font-mono-data text-xs font-medium text-[var(--brand-accent)] tracking-[0.08em] uppercase mb-2">
                      Division {cat.code} · {count} Services
                    </p>
                    <h3 className="font-display text-2xl sm:text-[1.7rem] font-bold text-white leading-snug mb-2.5 group-hover:text-[var(--brand-accent)] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                      {cat.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[var(--brand-accent)] mt-6">
                    View Division Services
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Remaining Divisions Crisp Royal Grid */}
        {remainingCategories.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--surface-border)] border border-[var(--surface-border)] shadow-xs">
            {remainingCategories.map((cat) => {
              const count = publicServices.filter((s) => s.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate(`/services?category=${encodeURIComponent(cat.id)}`)}
                  className="bg-[var(--surface-card)] hover:bg-[var(--brand-primary)] p-6 sm:p-7 text-left transition-colors cursor-pointer group flex flex-col justify-between min-h-[168px]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="w-10 h-10 bg-[var(--surface-subtle)] group-hover:bg-[var(--brand-accent)]/20 border border-[var(--surface-border)] group-hover:border-[var(--brand-accent)]/60 flex items-center justify-center transition-colors">
                        <IconMapper
                          name={cat.iconName}
                          className="w-5 h-5 text-[var(--brand-accent-hover)] group-hover:text-[var(--brand-accent)] transition-colors"
                          strokeWidth={1.7}
                        />
                      </span>
                      <span className="font-mono-data text-[11px] font-semibold text-[var(--text-muted)] group-hover:text-[var(--brand-accent)] transition-colors">
                        {cat.code} · {count}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[var(--brand-primary)] group-hover:text-white leading-snug transition-colors">
                      {cat.name}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-[var(--brand-primary)] group-hover:text-[var(--brand-accent)] mt-5 transition-colors">
                    Explore
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--brand-accent)] transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {categories.length === 0 && (
          <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] border-t-2 border-t-[var(--brand-accent)] p-10 text-center">
            <p className="font-display text-xl font-bold text-[var(--brand-primary)] mb-2">
              Practice divisions are managed by the Administrator
            </p>
            <p className="text-sm text-[var(--text-secondary)] max-w-lg mx-auto">
              Sign in at the Admin Portal to add, edit, reorder, or remove categories and services.
            </p>
          </div>
        )}
      </section>

      {/* FEATURED SERVICES LEDGER WITH INTERACTIVE DIVISION FILTER */}
      <section className="bg-[var(--surface-subtle)] border-y border-[var(--surface-border)] py-18 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="eyebrow mb-2.5">Service Schedule</p>
              <div className="w-14 royal-divider mb-3.5" aria-hidden="true" />
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-[var(--brand-primary)] leading-[1.12] text-balance">
                Core Registrations, Legal & Tax Solutions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-[0.08em] bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All {publicServices.length} Services
              <ArrowRight className="w-4 h-4 text-[var(--brand-accent)]" />
            </button>
          </div>

          {/* Hairline Filter Tabs (zero pill boxes) */}
          <div
            className="flex items-center gap-7 overflow-x-auto border-b border-[var(--surface-border)] mb-9"
            role="tablist"
            aria-label="Filter featured services by division"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeDivision === 'FEATURED'}
              onClick={() => setActiveDivision('FEATURED')}
              className={`relative pb-3.5 text-xs font-bold uppercase tracking-[0.07em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeDivision === 'FEATURED'
                  ? 'text-[var(--brand-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--brand-primary)]'
              }`}
            >
              Featured Highlights
              {activeDivision === 'FEATURED' && (
                <span className="absolute left-0 right-0 bottom-0 h-[3px] bg-[var(--brand-accent)]" />
              )}
            </button>
            {categories.slice(0, 6).map((cat) => {
              const active = activeDivision === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveDivision(cat.id)}
                  className={`relative pb-3.5 text-xs font-bold uppercase tracking-[0.07em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[var(--brand-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--brand-primary)]'
                  }`}
                >
                  {cat.shortName}
                  {active && (
                    <span className="absolute left-0 right-0 bottom-0 h-[3px] bg-[var(--brand-accent)]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedServices.map((service, idx) => (
              <article
                key={`${activeDivision}-${service.id}`}
                className="royal-card reveal-card p-6 sm:p-7 flex flex-col"
                style={{ animationDelay: `${idx * 45}ms` }}
              >
                <div className="flex items-center justify-between gap-2 font-mono-data text-[11px] mb-2.5">
                  <span className="font-semibold text-[var(--brand-accent-hover)] tracking-wide">
                    {getServiceCode(service.id)} · {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[var(--text-muted)] tabular-nums font-medium">
                    {getShortTimeline(service.processingTime)}
                  </span>
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5 truncate">
                  {service.categoryName}
                </p>

                <button
                  type="button"
                  onClick={() => onNavigate(`/services/${service.slug}`)}
                  className="text-left font-display text-[1.4rem] font-bold text-[var(--brand-primary)] leading-snug hover:text-[var(--brand-accent-hover)] transition-colors cursor-pointer mb-3"
                >
                  {service.name}
                </button>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3 mb-5 flex-1">
                  {service.shortDescription}
                </p>

                <div className="pt-4 border-t border-[var(--surface-border)] space-y-2 text-xs mb-5">
                  {service.showPrice ? (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[var(--text-muted)] font-medium">
                          Govt. Statutory Fee
                        </span>
                        <span className="font-mono-data font-semibold text-[var(--brand-primary)] tabular-nums">
                          {service.govtFee > 0
                            ? formatINR(service.govtFee)
                            : service.govtFeeLabel || formatINR(0)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[var(--text-muted)] font-medium">
                          Professional Fee
                        </span>
                        <span className="font-mono-data font-semibold text-[var(--brand-primary)] tabular-nums">
                          {formatINR(service.professionalFee)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(`/enquiry?serviceId=${encodeURIComponent(service.id)}`)
                      }
                      className="w-full py-2 px-3 inline-flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.06em] bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[var(--brand-primary-deep)] hover:text-white transition-colors cursor-pointer royal-btn-sheen"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      Contact for Price
                    </button>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)] font-medium">Required Documents</span>
                    <span className="font-mono-data font-medium text-[var(--text-secondary)] tabular-nums">
                      {service.requiredDocuments.length} docs
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/services/${service.slug}`)}
                    className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-[0.06em] border border-[var(--brand-primary)]/25 text-[var(--brand-primary)] hover:border-[var(--brand-accent)] bg-[var(--surface-card)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Details & Docs
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/enquiry?serviceId=${encodeURIComponent(service.id)}`)
                    }
                    className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-[0.06em] bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-accent)] hover:text-[var(--brand-primary-deep)] transition-colors cursor-pointer whitespace-nowrap royal-btn-sheen"
                  >
                    {service.showPrice ? 'Enquire Now' : 'Get Quote'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SPECIAL OFFERS BAND (Auto-hides when empty/expired) */}
      {publicOffers.length > 0 && (
        <section className="relative bg-[var(--brand-primary-deep)] text-white py-18 lg:py-24 overflow-hidden border-b-2 border-[var(--brand-accent)]/60">
          <div className="absolute inset-0">
            <SafeImage
              src={ASSET_IMAGES.royalPillars}
              alt={`${settings.firmName} executive chamber library`}
              className="w-full h-full object-cover opacity-30"
            />
            <div aria-hidden="true" className="absolute inset-0 royal-hero-overlay" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <p className="eyebrow-gold mb-2.5">Limited-Time Executive Packages</p>
                <div className="w-16 royal-divider mb-4" aria-hidden="true" />
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-white">
                  Special Offers & Bundles
                </h2>
              </div>
              <p className="text-sm text-slate-300 max-w-md leading-relaxed">
                Curated bundled fees for new founders, growing MSMEs, and brand owners. Valid
                through the date displayed on each engagement package.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publicOffers.map((offer) => {
                const savings = Math.max(0, offer.originalPrice - offer.offerPrice);
                const savingsPct =
                  offer.originalPrice > 0 ? Math.round((savings / offer.originalPrice) * 100) : 0;
                return (
                  <div
                    key={offer.id}
                    className="bg-[var(--brand-primary)]/95 border border-[var(--brand-accent)]/40 border-t-2 border-t-[var(--brand-accent)] flex flex-col overflow-hidden shadow-xl"
                  >
                    <div className="relative h-46 overflow-hidden">
                      <SafeImage
                        src={offer.imageUrl || ASSET_IMAGES.royalPillars}
                        alt={offer.title}
                        fallbackTitle={offer.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[var(--brand-primary-deep)] via-black/35 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs gap-2">
                        <span className="text-[var(--brand-accent)] font-bold uppercase tracking-wider truncate">
                          {offer.serviceName}
                        </span>
                        {savingsPct > 0 && (
                          <span className="text-white font-mono-data font-semibold shrink-0">
                            Save {savingsPct}%
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="font-display text-2xl font-bold text-white mb-2">
                        {offer.title}
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed mb-5 flex-1">
                        {offer.description}
                      </p>

                      <div className="flex items-baseline gap-3 mb-1.5">
                        <span className="font-display text-3xl font-bold text-[var(--brand-accent)] tabular-nums">
                          {formatINR(offer.offerPrice)}
                        </span>
                        {offer.originalPrice > offer.offerPrice && (
                          <span className="font-mono-data text-sm text-slate-400 line-through tabular-nums">
                            {formatINR(offer.originalPrice)}
                          </span>
                        )}
                      </div>
                      <p className="font-mono-data text-[11px] text-slate-400 mb-5 tabular-nums">
                        Valid until {formatDateDisplay(offer.validUntil)}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(
                            `/enquiry?serviceId=${encodeURIComponent(offer.serviceId || '')}`,
                          )
                        }
                        className="w-full py-3 px-4 text-xs font-extrabold uppercase tracking-[0.08em] bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[var(--brand-primary-deep)] hover:text-white transition-colors cursor-pointer"
                      >
                        Claim Package Enquiry
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* WHY CHOOSE & FOUR-STEP ENGAGEMENT PROCESS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <ScrollReveal variant="left" className="lg:col-span-5">
            <p className="eyebrow mb-2.5">Why {settings.firmName}</p>
            <div className="w-14 royal-divider mb-3.5" aria-hidden="true" />
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--brand-primary)] leading-[1.12] text-balance mb-5">
              Legal Rigor Paired with Accounting Precision
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-7">
              Growing enterprises rarely need isolated filings — they need coordinated counsel
              across entity structuring, contracts, GST, income tax, intellectual property, and
              statutory licences. Our Anna Salai chamber governs every layer under one roof.
            </p>

            <div className="bg-[var(--brand-primary-deep)] text-white border border-[var(--brand-accent)]/40 border-t-2 border-t-[var(--brand-accent)] p-6 shadow-lg">
              <div className="aspect-[16/10] w-full overflow-hidden mb-5 border border-white/15">
                <SafeImage
                  src={ASSET_IMAGES.royalPillars}
                  alt="Brass scales and corporate law library"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--brand-accent)] uppercase tracking-[0.1em] mb-2">
                <ShieldCheck className="w-4 h-4" />
                Core Advisory Pillars
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Corporate & FEMA / RBI Compliance · Trademark, Patent, Copyright & Design · GST,
                Income Tax, Audits & Payroll · FSSAI, IEC, Drug, PSARA & Municipal Licences
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="right" delay={100} className="lg:col-span-7">
            <p className="eyebrow mb-2.5">Engagement Process</p>
            <div className="w-14 royal-divider mb-3.5" aria-hidden="true" />
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--brand-primary)] mb-8">
              Four Clear Steps from Enquiry to Approval
            </h3>

            <ol className="divide-y divide-[var(--surface-border)] border-y-2 border-[var(--brand-primary)]/15">
              {[
                {
                  num: '01',
                  title: 'Consultation & Scope',
                  desc: 'Share your requirement via enquiry form, direct call, or WhatsApp. We confirm the right entity structure, itemized fees, and expected timeline.',
                },
                {
                  num: '02',
                  title: 'Document Verification',
                  desc: 'Receive your tailored PDF checklist and submit scanned copies for legal pre-verification before any statutory filing is initiated.',
                },
                {
                  num: '03',
                  title: 'Drafting & Filing',
                  desc: 'Our specialists draft deeds, agreements, and statutory forms, then file directly with MCA, GST, IP India, or the concerned authority.',
                },
                {
                  num: '04',
                  title: 'Approval & Ongoing Care',
                  desc: 'Receive your official registration certificates along with structured reminders for renewals, GST returns, and annual compliance.',
                },
              ].map((step) => (
                <li
                  key={step.num}
                  className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start"
                >
                  <span className="sm:col-span-2 font-display text-3xl sm:text-4xl font-bold text-[var(--brand-accent)] leading-none tabular-nums">
                    {step.num}
                  </span>
                  <div className="sm:col-span-10">
                    <h4 className="font-display text-2xl font-bold text-[var(--brand-primary)] mb-2">
                      {step.title}
                    </h4>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </ScrollReveal>
        </div>
      </section>

      {/* OUR CLIENTS (Admin-managed) */}
      {publicClients.length > 0 && (
        <section className="border-t border-[var(--surface-border)] bg-[var(--surface-subtle)] py-18 lg:py-22">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10">
              <div>
                <p className="eyebrow mb-2">Trusted Partnerships</p>
                <div className="w-14 royal-divider mb-3.5" aria-hidden="true" />
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--brand-primary)]">
                  Our Clients
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  Companies, Startups & NGOs Served Across India
                </p>
              </div>
              <span className="font-mono-data text-xs font-semibold text-[var(--brand-primary)] tabular-nums whitespace-nowrap">
                {publicClients.length} Featured{' '}
                {publicClients.length === 1 ? 'Organization' : 'Organizations'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {publicClients.map((client) => (
                <div key={client.id} className="royal-card p-5 flex flex-col justify-between">
                  <div className="flex items-start gap-3.5 mb-4">
                    {client.logoUrl ? (
                      <div className="w-12 h-12 border border-[var(--surface-border)] bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden">
                        <SafeImage
                          src={client.logoUrl}
                          alt={client.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-[var(--brand-primary)] text-[var(--brand-accent)] ring-1 ring-[var(--brand-accent)]/40 flex items-center justify-center shrink-0 font-display text-base font-bold tracking-wide">
                        {(client.initials || getInitials(client.name)).slice(0, 3)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold text-[var(--brand-primary)] leading-snug">
                        {client.name}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                        {[client.entityType, client.city].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-3 border-t border-[var(--surface-border)]">
                    {client.servicesProvided}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CLIENT REVIEWS & APPRECIATION (Admin-managed) */}
      {publicReviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18 lg:py-24 border-t border-[var(--surface-border)]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="eyebrow mb-2">Verified Client Feedback</p>
              <div className="w-14 royal-divider mb-3.5" aria-hidden="true" />
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--brand-primary)]">
                Client Reviews & Appreciation
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Google My Business Reviews & Direct Client WhatsApp Messages
              </p>
            </div>

            {settings.reviewLink && (
              <a
                href={settings.reviewLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
              >
                <Star className="w-3.5 h-3.5 text-[var(--brand-accent)] fill-[var(--brand-accent)]" />
                <span className="font-mono-data tabular-nums">
                  {settings.googleRatingLabel || '4.9 / 5.0'}
                </span>
                <span>on Google Business</span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Google Reviews */}
            <div>
              <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--brand-accent)]/60 mb-5">
                <h3 className="font-display text-xl font-bold text-[var(--brand-primary)] inline-flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
                  Google My Business Reviews
                </h3>
                <span className="font-mono-data text-xs font-medium text-[var(--text-muted)] tabular-nums">
                  {googleReviews.length} {googleReviews.length === 1 ? 'Review' : 'Reviews'}
                </span>
              </div>

              {googleReviews.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)] border border-[var(--surface-border)] p-6">
                  Google reviews will appear here once published by the administrator.
                </p>
              ) : (
                <div className="space-y-4">
                  {googleReviews.map((review) => (
                    <article key={review.id} className="royal-card p-6">
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <div className="min-w-0">
                          <h4 className="font-display text-lg font-bold text-[var(--brand-primary)] leading-snug">
                            {review.authorName}
                          </h4>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            {[review.subtitle, review.serviceTag, review.dateLabel]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                        <div
                          className="flex items-center gap-0.5 shrink-0 pt-1"
                          aria-label={`${review.rating} out of 5 stars`}
                        >
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < review.rating
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        “{review.message}”
                      </p>

                      {review.imageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImage({
                              src: review.imageUrl,
                              alt: `Review attachment from ${review.authorName}`,
                            })
                          }
                          className="mt-3 block overflow-hidden border border-[var(--surface-border)] hover:border-[var(--brand-accent)] transition-colors cursor-pointer"
                        >
                          <SafeImage
                            src={review.imageUrl}
                            alt={`Review attachment from ${review.authorName}`}
                            className="h-32 w-auto max-w-full object-cover"
                          />
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* WhatsApp Messages & Photos */}
            <div>
              <div className="flex items-center justify-between pb-3 border-b-2 border-[#128C7E]/50 mb-5">
                <h3 className="font-display text-xl font-bold text-[var(--brand-primary)] inline-flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#128C7E] shrink-0" />
                  Client WhatsApp Messages & Photos
                </h3>
                <span className="font-mono-data text-xs font-medium text-[var(--text-muted)] tabular-nums">
                  {whatsappReviews.length} Shared
                </span>
              </div>

              {whatsappReviews.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)] border border-[var(--surface-border)] p-6">
                  Client WhatsApp feedback will appear here once published by the administrator.
                </p>
              ) : (
                <div className="space-y-4">
                  {whatsappReviews.map((review) => (
                    <article key={review.id} className="royal-card p-6">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h4 className="font-display text-lg font-bold text-[var(--brand-primary)] leading-snug">
                            {review.authorName}
                          </h4>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            {[review.subtitle, review.serviceTag, review.dateLabel]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-wide text-[#128C7E] whitespace-nowrap shrink-0 pt-1">
                          WhatsApp Desk
                        </span>
                      </div>

                      <div className="bg-[var(--surface-subtle)] border border-[var(--surface-border)] px-4 py-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                        {review.message}
                      </div>

                      {review.imageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImage({
                              src: review.imageUrl,
                              alt: `Client appreciation photo from ${review.authorName}`,
                            })
                          }
                          className="mt-3 block overflow-hidden border border-[var(--surface-border)] hover:border-[#128C7E] transition-colors cursor-pointer"
                        >
                          <SafeImage
                            src={review.imageUrl}
                            alt={`Client appreciation photo from ${review.authorName}`}
                            className="h-40 w-auto max-w-full object-cover"
                          />
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-18 lg:py-22 border-t border-[var(--surface-border)]">
        <div className="text-center mb-10">
          <p className="eyebrow mb-2">Common Questions</p>
          <div className="w-24 royal-divider-center mx-auto mb-3.5" aria-hidden="true" />
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--brand-primary)]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-[var(--surface-border)] border-y-2 border-[var(--brand-primary)]/15">
          {HOME_FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  aria-expanded={expanded}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer focus-ring group"
                >
                  <span className="text-base font-bold text-[var(--brand-primary)] group-hover:text-[var(--brand-accent-hover)] transition-colors">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[var(--brand-accent)] shrink-0 transition-transform duration-300 ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div className="faq-panel" data-open={expanded ? 'true' : 'false'}>
                  <div className="faq-panel-inner">
                    <p className="pb-5 text-sm text-[var(--text-secondary)] leading-relaxed pr-8">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CONSULTATION & EMBEDDED OFFICE MAP */}
      <section
        id="home-enquiry-section"
        className="bg-[var(--surface-subtle)] border-t border-[var(--surface-border)] py-18 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Commanding Royal Navy Office Details Ledger */}
            <div className="lg:col-span-5 bg-[var(--brand-primary-deep)] text-white p-7 sm:p-9 flex flex-col justify-between border border-[var(--brand-accent)]/40 border-t-2 border-t-[var(--brand-accent)] shadow-xl">
              <div>
                <div className="flex items-center gap-3.5 pb-6 border-b border-white/15 mb-6">
                  <span className="h-12 w-12 bg-white p-1.5 ring-1 ring-[var(--brand-accent)]/50 flex items-center justify-center shrink-0">
                    <SafeImage
                      src={settings.logoUrl}
                      alt={settings.firmName}
                      className="w-full h-full object-contain"
                    />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-bold tracking-wide text-white leading-snug">
                      {settings.firmName}
                    </h2>
                    <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--brand-accent)] uppercase mt-0.5">
                      {settings.tagline}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed mb-7">
                  Corporate Legal, Secretarial, Taxation, IPR & Statutory Licensing Practice
                </p>

                <div className="space-y-5 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                    <div>
                      <span className="block text-[11px] font-bold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-0.5">
                        Office Address
                      </span>
                      <span className="text-slate-100 leading-relaxed">{settings.address}</span>
                    </div>
                  </div>

                  <a href={telHref} className="flex items-start gap-3 group">
                    <Phone className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                    <div>
                      <span className="block text-[11px] font-bold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-0.5">
                        Direct Telephone
                      </span>
                      <span className="text-white font-semibold tabular-nums group-hover:text-[var(--brand-accent)] transition-colors">
                        {settings.phone}
                      </span>
                    </div>
                  </a>

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 group"
                  >
                    <MessageCircle className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                    <div>
                      <span className="block text-[11px] font-bold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-0.5">
                        Official WhatsApp Desk
                      </span>
                      <span className="text-[var(--brand-accent)] font-semibold tabular-nums group-hover:underline">
                        {waDisplay}
                      </span>
                    </div>
                  </a>

                  <a href={`mailto:${settings.email}`} className="flex items-start gap-3 group">
                    <Mail className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                    <div className="min-w-0">
                      <span className="block text-[11px] font-bold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-0.5">
                        Email Address
                      </span>
                      <span className="text-white font-semibold break-all group-hover:text-[var(--brand-accent)] transition-colors">
                        {settings.email}
                      </span>
                    </div>
                  </a>

                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-1" />
                    <div>
                      <span className="block text-[11px] font-bold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-0.5">
                        Consultation Hours
                      </span>
                      <span className="text-slate-100">{settings.officeHours}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-5 mt-8 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-slate-300 font-medium">Thousand Lights, Chennai</span>
                {settings.mapUrl && (
                  <a
                    href={settings.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wide text-[var(--brand-accent)] hover:underline whitespace-nowrap"
                  >
                    Open Google Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Enquiry Form */}
            <div className="lg:col-span-7 border-t-2 border-[var(--brand-accent)] shadow-lg bg-[var(--surface-card)]">
              <EnquiryForm
                heading="Request a Free Consultation"
                subheading="Share your business requirement below. Our advisors will respond promptly with document checklists and fee details."
              />
            </div>
          </div>

          {/* Embedded Office Map */}
          <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] border-t-2 border-t-[var(--brand-primary)] overflow-hidden shadow-md">
            <div className="px-6 py-4 border-b border-[var(--surface-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-bold text-[var(--brand-primary)]">
                  Visit Our Anna Salai, Chennai Chamber
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{settings.address}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {settings.mapUrl && (
                  <a
                    href={settings.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.06em] bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] transition-colors whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                    Directions
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {settings.reviewLink && (
                  <a
                    href={settings.reviewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.06em] border border-[var(--brand-primary)]/25 text-[var(--brand-primary)] hover:border-[var(--brand-accent)] transition-colors whitespace-nowrap"
                  >
                    <Star className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                    Write a Review
                  </a>
                )}
              </div>
            </div>
            <div className="w-full h-[340px] bg-[var(--surface-subtle)]">
              <iframe
                title={`${settings.firmName} Office Location — Anna Salai, Thousand Lights, Chennai`}
                src={buildMapEmbedUrl(settings.address, settings.firmName)}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>

      {/* Review Photo Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.alt}
        >
          <div
            className="relative max-w-3xl w-full bg-[var(--surface-card)] p-2 border-t-2 border-[var(--brand-accent)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close preview"
              className="absolute top-4 right-4 z-10 w-9 h-9 bg-[var(--brand-primary)] text-[var(--brand-accent)] flex items-center justify-center hover:bg-[var(--brand-primary-deep)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <SafeImage
              src={lightboxImage.src}
              alt={lightboxImage.alt}
              className="w-full max-h-[82vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
