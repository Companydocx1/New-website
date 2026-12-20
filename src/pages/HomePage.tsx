import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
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
import { SERVICE_CATEGORIES } from '../data/categories';
import { MAP_EMBED_URL } from '../data/defaultSettings';
import { SafeImage } from '../components/SafeImage';
import { IconMapper } from '../components/IconMapper';
import { EnquiryForm } from '../components/EnquiryForm';
import {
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
    a: 'Yes. While our headquarters is in Broadway, Chennai, we execute incorporations, trademark filings, GST registrations, tax returns, NGO approvals, and contract drafting for clients across Tamil Nadu and India through our digital workflow.',
  },
  {
    q: 'How do I know which documents are required before starting?',
    a: 'Visit our Required Documents page to search any of our 70+ services, review the exact document checklist, and download a formatted PDF checklist directly.',
  },
  {
    q: 'Are government fees separate from professional charges?',
    a: 'Yes. Wherever pricing is enabled, we itemize government fees and professional charges clearly so there are no surprises. For custom matters or services marked "Contact Us for Pricing", we issue a written quotation after consultation.',
  },
  {
    q: 'Can CompanyDocx manage ongoing GST, accounting, and ROC compliance after registration?',
    a: 'Absolutely. Our dedicated accounting and secretarial desk provides monthly bookkeeping, GST return filing, payroll, TDS, income tax returns, audits, and annual corporate or NGO compliance retainers.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { settings, publicServices, publicOffers, publicClients, publicReviews } = useAppData();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);

  const featuredServices = publicServices.filter((s) => s.featured).slice(0, 6);
  const displayFeatured = featuredServices.length > 0 ? featuredServices : publicServices.slice(0, 6);

  const googleReviews = publicReviews.filter((r) => r.channel === 'google');
  const whatsappReviews = publicReviews.filter((r) => r.channel === 'whatsapp');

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

  return (
    <div className="bg-[var(--surface-canvas)]">
      {/* HERO SECTION */}
      <section className="relative bg-[var(--brand-primary)] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={settings.heroImageUrl}
            alt={`${settings.firmName} Executive Office in Chennai`}
            className="w-full h-full object-cover opacity-35"
            objectPosition="25% 45%"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, var(--brand-primary) 0%, color-mix(in srgb, var(--brand-primary) 92%, transparent) 52%, color-mix(in srgb, var(--brand-primary) 58%, transparent) 100%)',
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-3 mb-6">
                <span className="h-11 w-11 bg-white p-1 rounded-sm shrink-0 flex items-center justify-center">
                  <SafeImage
                    src={settings.logoUrl}
                    alt={settings.firmName}
                    className="w-full h-full object-contain"
                  />
                </span>
                <span className="text-xs sm:text-sm font-medium tracking-[0.18em] text-[var(--brand-accent)] uppercase">
                  {settings.tagline} · Broadway, Chennai
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[50px] font-semibold leading-[1.12] tracking-[-0.01em] text-white text-balance mb-5">
                {settings.heroHeading}
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl mb-8">
                {settings.heroSubheading}
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[var(--brand-primary)] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Explore Services
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollToEnquiry}
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold border border-white/40 hover:border-white text-white hover:bg-white/10 rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Get Free Consultation
                </button>
              </div>
            </div>

            {/* Official Branded Firm Card */}
            <div className="lg:col-span-5">
              <div className="bg-[var(--brand-primary-deep)]/95 border border-[var(--brand-accent)]/55 rounded-xl p-6 sm:p-7 text-center shadow-2xl">
                <div className="w-20 h-20 mx-auto rounded-lg bg-white p-2 flex items-center justify-center mb-4">
                  <SafeImage
                    src={settings.logoUrl}
                    alt={settings.firmName}
                    className="w-full h-full object-contain"
                  />
                </div>

                <h2 className="font-display text-2xl sm:text-[26px] font-semibold tracking-wider text-white">
                  {settings.firmName.replace(/DOCX$/i, '')}
                  {/DOCX$/i.test(settings.firmName) && (
                    <span className="text-[var(--brand-accent)]"> DOCX</span>
                  )}
                </h2>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[var(--brand-accent)] uppercase mt-1">
                  {settings.tagline}
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  Official Corporate & Legal Advisory Practice
                </p>

                <div className="border-t border-white/12 my-4" />

                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-sm mx-auto mb-4">
                  {settings.address}
                </p>

                <div className="bg-white/[0.04] border border-white/15 rounded-md p-4 text-left mb-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-white">
                      Direct WhatsApp & Advisory Desk
                    </span>
                    <a
                      href={telHref}
                      className="font-mono-data text-xs font-semibold text-[var(--brand-accent)] tabular-nums hover:underline"
                    >
                      {waDisplay}
                    </a>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Get document checklists, statutory fees, and prompt quotes directly from our
                    legal & accounting advisors.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={scrollToEnquiry}
                    className="py-2.5 px-4 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Quick Enquiry
                  </button>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-4 text-xs font-semibold text-[var(--brand-primary)] bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] rounded-md transition-colors inline-flex items-center justify-center whitespace-nowrap"
                  >
                    Chat Now
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width structural figures band below hero */}
        <div className="relative border-t border-white/12 bg-[var(--brand-primary-deep)]/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <span className="block font-display text-2xl font-semibold text-[var(--brand-accent)] tabular-nums">
                {SERVICE_CATEGORIES.length} Divisions
              </span>
              <span className="text-xs text-slate-300">Corporate, Legal, Tax & IPR</span>
            </div>
            <div>
              <span className="block font-display text-2xl font-semibold text-[var(--brand-accent)] tabular-nums">
                {publicServices.length}+ Services
              </span>
              <span className="text-xs text-slate-300">Under One Professional Roof</span>
            </div>
            <div>
              <span className="block font-display text-2xl font-semibold text-white">
                Transparent
              </span>
              <span className="text-xs text-slate-300">Itemized Fee & Checklist System</span>
            </div>
            <div>
              <span className="block font-display text-2xl font-semibold text-white">
                Pan-India Desk
              </span>
              <span className="text-xs text-slate-300">Headquartered in Chennai</span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-22">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-2">
              Our Professional Services
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--brand-primary)] text-balance">
              Core Registrations, Legal & Tax Solutions
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/services')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View All {publicServices.length} Services
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayFeatured.map((service, idx) => (
            <article
              key={service.id}
              className="bg-white border border-[var(--surface-border)] hover:border-[var(--brand-accent)] rounded-md p-6 transition-colors flex flex-col"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-mono-data mb-2">
                <span className="font-semibold text-[var(--brand-accent-hover)] tracking-wide">
                  {getServiceCode(service.id)}
                </span>
                <span className="text-slate-500 tabular-nums">
                  {getShortTimeline(service.processingTime)}
                </span>
              </div>

              <p className="text-xs font-medium text-slate-500 mb-1.5 truncate">
                {service.categoryName}
              </p>

              <button
                type="button"
                onClick={() => onNavigate(`/services/${service.slug}`)}
                className="text-left font-display text-lg font-bold text-[var(--brand-primary)] uppercase tracking-wide leading-snug hover:text-[var(--brand-accent-hover)] transition-colors cursor-pointer mb-3"
              >
                {String(idx + 1).padStart(2, '0')}. {service.name}
              </button>

              <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-5 flex-1">
                {service.shortDescription}
              </p>

              <div className="pt-4 border-t border-[var(--surface-border)] space-y-2 text-xs mb-5">
                {service.showPrice ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-600">Govt. Statutory Fee</span>
                      <span className="font-mono-data font-semibold text-[var(--brand-primary)] tabular-nums">
                        {service.govtFee > 0
                          ? formatINR(service.govtFee)
                          : service.govtFeeLabel || formatINR(0)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-600">Professional Fee</span>
                      <span className="font-mono-data font-semibold text-[var(--brand-primary)] tabular-nums">
                        {formatINR(service.professionalFee)}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-600">Indicative Fee</span>
                    <span className="font-semibold text-[var(--brand-accent-hover)]">
                      Contact Us for Pricing
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">Required Documents</span>
                  <span className="font-mono-data text-slate-700 tabular-nums">
                    {service.requiredDocuments.length} docs
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate(`/services/${service.slug}`)}
                  className="py-2.5 px-3 text-xs font-semibold border border-[var(--surface-border)] text-[var(--brand-primary)] hover:border-[var(--brand-primary)] bg-white rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Details & Docs
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(`/enquiry?serviceId=${encodeURIComponent(service.id)}`)
                  }
                  className="py-2.5 px-3 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Enquire Now
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* All 10 Categories Directory */}
        <div className="mt-14 pt-12 border-t border-[var(--surface-border)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
              Browse Services by Practice Area
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('/required-documents')}
              className="text-xs font-semibold text-[var(--brand-primary)] underline underline-offset-4 hover:text-[var(--brand-accent)] cursor-pointer whitespace-nowrap"
            >
              Download Document Checklists (PDF)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px bg-[var(--surface-border)] border border-[var(--surface-border)]">
            {SERVICE_CATEGORIES.map((cat) => {
              const count = publicServices.filter((s) => s.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate(`/services?category=${cat.id}`)}
                  className="bg-white hover:bg-[var(--surface-subtle)] p-5 text-left transition-colors cursor-pointer group flex flex-col justify-between min-h-[144px]"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <IconMapper
                        name={cat.iconName}
                        className="w-5 h-5 text-[var(--brand-accent)]"
                        strokeWidth={1.6}
                      />
                      <span className="font-mono-data text-xs text-slate-400">
                        {cat.code} · {count}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-[var(--brand-primary)] leading-snug mb-1.5 group-hover:text-[var(--brand-accent-hover)] transition-colors">
                      {cat.name}
                    </h4>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 group-hover:text-[var(--brand-primary)] mt-3">
                    Explore
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SPECIAL OFFERS (Automatically excludes expired & inactive) */}
      {publicOffers.length > 0 && (
        <section className="bg-[var(--brand-primary)] text-white py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-2">
                  Limited-Time Packages
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
                  Special Offers & Bundles
                </h2>
              </div>
              <p className="text-sm text-slate-300 max-w-md">
                Transparent bundled fees for new founders, growing MSMEs, and brand owners. Valid
                until the date displayed on each package.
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
                    className="bg-[var(--brand-primary-deep)] border border-white/15 flex flex-col overflow-hidden"
                  >
                    <div className="relative h-40 overflow-hidden">
                      <SafeImage
                        src={offer.imageUrl}
                        alt={offer.title}
                        fallbackTitle={offer.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
                        <span className="text-[var(--brand-accent)] font-semibold">
                          {offer.serviceName}
                        </span>
                        {savingsPct > 0 && (
                          <span className="text-white font-mono-data">Save {savingsPct}%</span>
                        )}
                      </div>
                    </div>

                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="font-display text-xl font-semibold text-white mb-2">
                        {offer.title}
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed mb-5 flex-1">
                        {offer.description}
                      </p>

                      <div className="flex items-baseline gap-3 mb-2">
                        <span className="font-display text-2xl font-bold text-[var(--brand-accent)] tabular-nums">
                          {formatINR(offer.offerPrice)}
                        </span>
                        {offer.originalPrice > offer.offerPrice && (
                          <span className="text-sm text-slate-400 line-through tabular-nums">
                            {formatINR(offer.originalPrice)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mb-5 tabular-nums">
                        Valid until {formatDateDisplay(offer.validUntil)}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(
                            `/enquiry?serviceId=${encodeURIComponent(offer.serviceId || '')}`,
                          )
                        }
                        className="w-full py-2.5 px-4 text-sm font-semibold bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[var(--brand-primary)] rounded-sm transition-colors cursor-pointer"
                      >
                        Enquiry Now
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* WHY CHOOSE & EXPERTISE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-22">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-2">
              Why Choose {settings.firmName}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--brand-primary)] leading-tight text-balance mb-5">
              Legal Rigor Paired with Practical Accounting Execution
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-7">
              Businesses rarely need isolated forms — they need coordinated advice across entity
              structuring, contracts, GST, income tax, intellectual property, and regulatory
              licences. Our integrated Chennai team delivers every layer seamlessly.
            </p>

            <ul className="space-y-4">
              {[
                {
                  title: 'Qualified Legal & Accounting Specialists',
                  desc: 'Dedicated professionals handling drafting, ROC filings, tax returns, audits, and IPR.',
                },
                {
                  title: 'Clear Upfront Scope & Checklists',
                  desc: 'Know exact document requirements and estimated timelines before engagement begins.',
                },
                {
                  title: 'Direct Call, Email & WhatsApp Access',
                  desc: 'Speak directly with your filing advisor instead of navigating automated ticket queues.',
                },
                {
                  title: 'Long-Term Compliance Continuity',
                  desc: 'From incorporation day one through annual audits, licences, and fundraising rounds.',
                },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-[var(--brand-primary)] text-[var(--brand-accent)] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--brand-primary)]">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
            <div className="relative min-h-[260px] overflow-hidden border border-[var(--surface-border)]">
              <SafeImage
                src={SERVICE_CATEGORIES[0].defaultImage}
                alt="Corporate incorporation and legal drafting"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="bg-[var(--surface-subtle)] border border-[var(--surface-border)] p-7 flex flex-col justify-between">
              <div>
                <ShieldCheck className="w-7 h-7 text-[var(--brand-accent)] mb-4" strokeWidth={1.5} />
                <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-3">
                  Our Expertise
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  Multi-disciplinary counsel spanning private companies, LLPs, NGOs, startups,
                  exporters, manufacturers, retail brands, and digital businesses.
                </p>
              </div>
              <div className="space-y-2.5 pt-4 border-t border-[var(--surface-border)] text-sm text-[var(--brand-primary)] font-medium">
                <p>Corporate & FEMA / RBI Compliance</p>
                <p>Trademark, Patent, Copyright & Design</p>
                <p>GST, Income Tax, Audits & Payroll</p>
                <p>FSSAI, IEC, Drug, PSARA & Municipal Licences</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW OUR PROCESS WORKS */}
      <section className="bg-[var(--surface-subtle)] border-y border-[var(--surface-border)] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-2">
              How Our Process Works
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--brand-primary)]">
              Four Clear Steps from Enquiry to Approval
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                num: '01.',
                title: 'Consultation & Scope',
                desc: 'Share your requirement via enquiry form, call, or WhatsApp. We confirm the optimal structure, fees, and timeline.',
              },
              {
                num: '02.',
                title: 'Document Verification',
                desc: 'Receive your tailored checklist PDF and upload or send copies securely for legal pre-verification.',
              },
              {
                num: '03.',
                title: 'Drafting & Filing',
                desc: 'Our team drafts deeds, agreements, or applications and executes filings with the concerned authority.',
              },
              {
                num: '04.',
                title: 'Approval & Ongoing Care',
                desc: 'Receive your official certificates, plus reminders for renewals, GST returns, and annual compliance.',
              },
            ].map((step) => (
              <div key={step.num} className="pt-5 border-t-2 border-[var(--brand-accent)]">
                <span className="font-mono-data text-sm font-medium text-[var(--brand-accent-hover)] block mb-2">
                  {step.num}
                </span>
                <h3 className="font-display text-xl font-semibold text-[var(--brand-primary)] mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-2">
            Common Questions
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--brand-primary)]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-[var(--surface-border)] border-y border-[var(--surface-border)]">
          {HOME_FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  aria-expanded={expanded}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer focus-ring"
                >
                  <span className="text-base font-semibold text-[var(--brand-primary)]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[var(--brand-accent)] shrink-0 transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <p className="pb-5 text-sm text-slate-600 leading-relaxed pr-8">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* OUR CLIENTS (Admin-managed only) */}
      {publicClients.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 border-t border-[var(--surface-border)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-9">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-2">
                Trusted Partnerships
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--brand-primary)] uppercase tracking-wide">
                Our Clients
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Companies, Startups & NGOs Served Across India
              </p>
            </div>
            <span className="font-mono-data text-xs text-slate-500 tabular-nums whitespace-nowrap">
              {publicClients.length} Featured {publicClients.length === 1 ? 'Organization' : 'Organizations'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {publicClients.map((client) => (
              <div
                key={client.id}
                className="bg-white border border-[var(--surface-border)] rounded-md p-5 flex flex-col justify-between hover:border-[var(--brand-accent)]/70 transition-colors"
              >
                <div className="flex items-start gap-3.5 mb-4">
                  {client.logoUrl ? (
                    <div className="w-12 h-12 rounded-md border border-[var(--surface-border)] bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden">
                      <SafeImage
                        src={client.logoUrl}
                        alt={client.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-md bg-[var(--brand-primary)] text-[var(--brand-accent)] flex items-center justify-center shrink-0 font-display text-sm font-bold tracking-wide">
                      {(client.initials || getInitials(client.name)).slice(0, 3)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-[var(--brand-primary)] uppercase leading-snug tracking-wide">
                      {client.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {[client.entityType, client.city].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed pt-3 border-t border-[var(--surface-border)]">
                  {client.servicesProvided}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CLIENT REVIEWS & APPRECIATION (Admin-managed only) */}
      {publicReviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 border-t border-[var(--surface-border)]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-2">
                Verified Client Feedback
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--brand-primary)] uppercase tracking-wide">
                Client Reviews & Appreciation
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Verified Google My Business Reviews & Direct Client WhatsApp Messages
              </p>
            </div>

            {settings.reviewLink && (
              <a
                href={settings.reviewLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white border border-[var(--surface-border)] hover:border-[var(--brand-accent)] text-[var(--brand-primary)] rounded-sm transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
              >
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span className="font-mono-data tabular-nums">
                  {settings.googleRatingLabel || '4.9 / 5.0'}
                </span>
                <span>on Google Business</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
            {/* Google My Business Reviews */}
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--surface-border)] mb-5">
                <h3 className="font-display text-base font-bold text-[var(--brand-primary)] uppercase tracking-wide inline-flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
                  Google My Business Reviews
                </h3>
                <span className="font-mono-data text-xs text-slate-500 tabular-nums">
                  {googleReviews.length} {googleReviews.length === 1 ? 'Review' : 'Reviews'}
                </span>
              </div>

              {googleReviews.length === 0 ? (
                <p className="text-sm text-slate-500 bg-white border border-[var(--surface-border)] rounded-md p-6">
                  Google reviews will appear here once published by the administrator.
                </p>
              ) : (
                <div className="space-y-4">
                  {googleReviews.map((review) => (
                    <article
                      key={review.id}
                      className="bg-white border border-[var(--surface-border)] rounded-md p-5"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <div className="min-w-0">
                          <h4 className="font-display text-sm font-bold text-[var(--brand-primary)] uppercase tracking-wide">
                            {review.authorName}
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                            {[review.subtitle, review.serviceTag, review.dateLabel]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                        <div
                          className="flex items-center gap-0.5 shrink-0 pt-0.5"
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

                      <p className="text-sm text-slate-700 leading-relaxed">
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
                          className="mt-3 block overflow-hidden rounded-sm border border-[var(--surface-border)] hover:border-[var(--brand-accent)] transition-colors cursor-pointer"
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

            {/* Client WhatsApp Messages & Photos */}
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--surface-border)] mb-5">
                <h3 className="font-display text-base font-bold text-[var(--brand-primary)] uppercase tracking-wide inline-flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#128C7E] shrink-0" />
                  Client WhatsApp Messages & Photos
                </h3>
                <span className="font-mono-data text-xs text-slate-500 tabular-nums">
                  {whatsappReviews.length} Shared
                </span>
              </div>

              {whatsappReviews.length === 0 ? (
                <p className="text-sm text-slate-500 bg-white border border-[var(--surface-border)] rounded-md p-6">
                  Client WhatsApp feedback will appear here once published by the administrator.
                </p>
              ) : (
                <div className="space-y-4">
                  {whatsappReviews.map((review) => (
                    <article
                      key={review.id}
                      className="bg-white border border-[var(--surface-border)] rounded-md p-5"
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0">
                          <h4 className="font-display text-sm font-bold text-[var(--brand-primary)] uppercase tracking-wide">
                            {review.authorName}
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                            {[review.subtitle, review.serviceTag, review.dateLabel]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#128C7E] whitespace-nowrap shrink-0">
                          WhatsApp Desk
                        </span>
                      </div>

                      <div className="bg-[var(--surface-subtle)] border border-[var(--surface-border)] rounded-md px-4 py-3 text-sm text-slate-700 leading-relaxed">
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
                          className="mt-3 block overflow-hidden rounded-sm border border-[var(--surface-border)] hover:border-[#128C7E] transition-colors cursor-pointer"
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

      {/* ENQUIRY & CONTACT SECTION */}
      <section
        id="home-enquiry-section"
        className="bg-[var(--surface-subtle)] border-t border-[var(--surface-border)] py-16 lg:py-22"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Dark Navy Contact Card */}
            <div className="lg:col-span-5 bg-[var(--brand-primary)] text-white rounded-md p-7 sm:p-8 flex flex-col justify-between border border-white/10">
              <div>
                <div className="flex items-center gap-3.5 pb-6 border-b border-white/12 mb-6">
                  <span className="h-14 w-14 rounded-md bg-white p-1.5 flex items-center justify-center shrink-0">
                    <SafeImage
                      src={settings.logoUrl}
                      alt={settings.firmName}
                      className="w-full h-full object-contain"
                    />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-semibold tracking-wider text-white">
                      {settings.firmName.replace(/DOCX$/i, '')}
                      {/DOCX$/i.test(settings.firmName) && (
                        <span className="text-[var(--brand-accent)]"> DOCX</span>
                      )}
                    </h2>
                    <p className="text-[11px] font-medium tracking-[0.16em] text-[var(--brand-accent)] uppercase mt-0.5">
                      {settings.tagline}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  Corporate Legal, Secretarial, Taxation, IPR & Statutory Licensing Practice
                </p>

                <div className="space-y-5 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[11px] font-semibold tracking-[0.1em] text-slate-400 uppercase mb-0.5">
                        Office Address
                      </span>
                      <span className="text-white leading-relaxed">{settings.address}</span>
                    </div>
                  </div>

                  <a href={telHref} className="flex items-start gap-3 group">
                    <Phone className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[11px] font-semibold tracking-[0.1em] text-slate-400 uppercase mb-0.5">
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
                    <MessageCircle className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[11px] font-semibold tracking-[0.1em] text-slate-400 uppercase mb-0.5">
                        Official WhatsApp Desk
                      </span>
                      <span className="text-[var(--brand-accent)] font-semibold tabular-nums group-hover:underline">
                        {waDisplay}
                      </span>
                    </div>
                  </a>

                  <a href={`mailto:${settings.email}`} className="flex items-start gap-3 group">
                    <Mail className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="block text-[11px] font-semibold tracking-[0.1em] text-slate-400 uppercase mb-0.5">
                        Electronic Mail
                      </span>
                      <span className="text-white font-semibold break-all group-hover:text-[var(--brand-accent)] transition-colors">
                        {settings.email}
                      </span>
                    </div>
                  </a>

                  <div className="flex items-start gap-3">
                    <Clock className="w-4.5 h-4.5 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[11px] font-semibold tracking-[0.1em] text-slate-400 uppercase mb-0.5">
                        Consultation Hours
                      </span>
                      <span className="text-white">{settings.officeHours}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-5 mt-8 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-slate-400">Exact Location Pin · Broadway, Chennai</span>
                {settings.mapUrl && (
                  <a
                    href={settings.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[var(--brand-accent)] hover:underline whitespace-nowrap"
                  >
                    View on Google Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Right Enquiry Form */}
            <div className="lg:col-span-7">
              <div className="h-full border-t-[3px] border-[var(--brand-accent)]">
                <EnquiryForm
                  heading="Send Service Enquiry"
                  subheading="Fill your requirements below. Our legal & accounting advisors respond promptly via WhatsApp, phone, or email."
                />
              </div>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="bg-white border border-[var(--surface-border)] rounded-md overflow-hidden">
            <div className="px-6 py-3.5 border-b border-[var(--surface-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--brand-primary)]">
                <MapPin className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
                <span>Office Location — Broadway, Chennai</span>
              </div>
              {settings.mapUrl && (
                <a
                  href={settings.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-accent-hover)] whitespace-nowrap"
                >
                  Open in Google Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <div className="w-full h-[300px] bg-[var(--surface-subtle)]">
              <iframe
                title="CompanyDocx Office Location — Broadway, Chennai"
                src={MAP_EMBED_URL}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal for WhatsApp / Review Photos */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-3xl max-h-[90vh] bg-white rounded-md overflow-hidden p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close image preview"
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-[#061D38]/90 text-white flex items-center justify-center hover:bg-[#061D38] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxImage.src}
              alt={lightboxImage.alt}
              referrerPolicy="no-referrer"
              className="max-h-[82vh] w-auto max-w-full object-contain rounded-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
};
