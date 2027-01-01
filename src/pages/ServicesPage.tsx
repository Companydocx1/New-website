import React, { useMemo, useState } from 'react';
import { Phone, Search, X } from 'lucide-react';
import { CategoryId } from '../types';
import { useAppData } from '../context/AppDataContext';
import { EnquiryForm } from '../components/EnquiryForm';
import { SafeImage } from '../components/SafeImage';
import { ASSET_IMAGES, formatINR, getServiceCode, getShortTimeline } from '../lib/utils';

interface ServicesPageProps {
  initialCategory?: CategoryId;
  initialQuery?: string;
  onNavigate: (path: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  initialCategory,
  initialQuery = '',
  onNavigate,
}) => {
  const { publicServices, categories } = useAppData();
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'ALL'>(
    initialCategory || 'ALL',
  );
  const [search, setSearch] = useState(initialQuery);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publicServices.filter((service) => {
      if (selectedCategory !== 'ALL' && service.categoryId !== selectedCategory) return false;
      if (!q) return true;
      return (
        service.name.toLowerCase().includes(q) ||
        service.shortDescription.toLowerCase().includes(q) ||
        service.categoryName.toLowerCase().includes(q)
      );
    });
  }, [publicServices, selectedCategory, search]);

  const activeCategoryObj =
    selectedCategory === 'ALL'
      ? null
      : categories.find((c) => c.id === selectedCategory) || null;

  return (
    <div className="bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      {/* Royal Navy Hero Banner */}
      <section className="relative bg-[var(--brand-primary-deep)] text-white overflow-hidden border-b-2 border-[var(--brand-accent)]">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSET_IMAGES.royalHero}
            alt="Executive law and accounting chamber"
            className="w-full h-full object-cover opacity-28"
          />
          <div aria-hidden="true" className="absolute inset-0 royal-hero-overlay" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
          <div className="flex items-center gap-3 mb-3.5 hero-rise-1">
            <span className="w-10 h-[2px] bg-[var(--brand-accent)]" aria-hidden="true" />
            <p className="eyebrow-gold">Practice Catalog & Fee Schedule</p>
          </div>
          <h1
            className="font-display font-bold text-white leading-[1.08] mb-4 hero-rise-2"
            style={{ fontSize: 'clamp(2.3rem, 4.2vw, 3.55rem)' }}
          >
            Our Professional Services ({publicServices.length})
          </h1>
          <div className="w-20 royal-divider mb-4 hero-line-grow" aria-hidden="true" />
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed hero-rise-3">
            Explore {publicServices.length} corporate, legal, intellectual property, compliance, tax,
            and advisory services{categories.length > 0 ? ` organized across ${categories.length} specialized divisions.` : '.'}
          </p>
        </div>
      </section>

      {/* Sticky Hairline Filter Toolbar */}
      <section className="border-b border-[var(--surface-border)] bg-[var(--surface-canvas)]/98 backdrop-blur-md sticky top-[68px] lg:top-[78px] z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between pb-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search any service (e.g. Private Limited, GST, FSSAI)..."
                className="w-full pl-10 pr-9 py-2.5 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)] focus-ring"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <span className="font-mono-data text-xs text-[var(--text-muted)] tabular-nums whitespace-nowrap">
              Showing {filtered.length} of {publicServices.length} services
            </span>
          </div>

          <div className="flex items-center gap-5 overflow-x-auto" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'ALL'}
              onClick={() => setSelectedCategory('ALL')}
              className={`relative pb-3 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === 'ALL'
                  ? 'text-[var(--brand-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--brand-primary)]'
              }`}
            >
              All Divisions ({publicServices.length})
              {selectedCategory === 'ALL' && (
                <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--brand-accent)]" />
              )}
            </button>
            {categories.map((cat) => {
              const count = publicServices.filter((s) => s.categoryId === cat.id).length;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`relative pb-3 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[var(--brand-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--brand-primary)]'
                  }`}
                >
                  {cat.code}. {cat.shortName} ({count})
                  {active && (
                    <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--brand-accent)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Ledger Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {activeCategoryObj && (
          <div className="mb-8 pb-5 border-b border-[var(--surface-border)]">
            <p className="font-mono-data text-xs text-[var(--brand-accent-hover)] mb-1">
              Division {activeCategoryObj.code}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--brand-primary)]">
              {activeCategoryObj.name}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1.5">
              {activeCategoryObj.description}
            </p>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="bg-[var(--surface-subtle)] border border-[var(--surface-border)] p-12 text-center">
            <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-2">
              No matching services found
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mb-5">
              Try clearing your search or selecting another service division.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('ALL');
              }}
              className="px-5 py-2.5 text-xs font-semibold bg-[var(--brand-primary)] text-white cursor-pointer"
            >
              Show All Services
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((service, idx) => (
              <article
                key={service.id}
                className="royal-card reveal-card p-6 sm:p-7 flex flex-col"
                style={{ animationDelay: `${Math.min(idx * 35, 280)}ms` }}
              >
                <div className="flex items-center justify-between gap-2 font-mono-data text-[11px] mb-2.5">
                  <span className="font-semibold text-[var(--brand-accent-hover)] tracking-wide">
                    {getServiceCode(service.id)} · {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[var(--text-muted)] tabular-nums">
                    {getShortTimeline(service.processingTime)}
                  </span>
                </div>

                <p className="text-xs text-[var(--text-muted)] mb-1.5 truncate">
                  {service.categoryName}
                </p>

                <button
                  type="button"
                  onClick={() => onNavigate(`/services/${service.slug}`)}
                  className="text-left font-display text-xl font-semibold text-[var(--brand-primary)] leading-snug hover:text-[var(--brand-accent-hover)] transition-colors cursor-pointer mb-3"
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
                        <span className="text-[var(--text-muted)]">Govt. Statutory Fee</span>
                        <span className="font-mono-data font-medium text-[var(--brand-primary)] tabular-nums">
                          {service.govtFee > 0
                            ? formatINR(service.govtFee)
                            : service.govtFeeLabel || formatINR(0)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[var(--text-muted)]">Professional Fee</span>
                        <span className="font-mono-data font-medium text-[var(--brand-primary)] tabular-nums">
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
                      className="w-full py-2 px-3 inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.06em] bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[var(--brand-primary-deep)] hover:text-white transition-colors cursor-pointer royal-btn-sheen"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      Contact for Price
                    </button>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Required Documents</span>
                    <span className="font-mono-data text-[var(--text-secondary)] tabular-nums">
                      {service.requiredDocuments.length} docs
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/services/${service.slug}`)}
                    className="py-2.5 px-3 text-xs font-semibold border border-[var(--surface-border)] text-[var(--brand-primary)] hover:border-[var(--brand-accent)] bg-[var(--surface-card)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Details & Docs
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/enquiry?serviceId=${encodeURIComponent(service.id)}`)
                    }
                    className="py-2.5 px-3 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] transition-colors cursor-pointer whitespace-nowrap royal-btn-sheen"
                  >
                    {service.showPrice ? 'Enquire Now' : 'Get Quote'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Inline Enquiry Section */}
      <section className="bg-[var(--surface-subtle)] border-t border-[var(--surface-border)] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 border-t-2 border-[var(--brand-accent)]">
          <EnquiryForm
            heading="Need Help Choosing the Right Registration or Licence?"
            subheading="Tell us about your business activity and state—our advisors will recommend the exact legal structure and compliance roadmap."
            defaultCategory={activeCategoryObj?.name}
          />
        </div>
      </section>
    </div>
  );
};
