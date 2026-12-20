import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CategoryId } from '../types';
import { useAppData } from '../context/AppDataContext';
import { SERVICE_CATEGORIES } from '../data/categories';
import { EnquiryForm } from '../components/EnquiryForm';
import { formatINR, getServiceCode, getShortTimeline } from '../lib/utils';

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
  const { publicServices } = useAppData();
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
      : SERVICE_CATEGORIES.find((c) => c.id === selectedCategory) || null;

  return (
    <div className="bg-[var(--surface-canvas)]">
      {/* Banner */}
      <section className="bg-[var(--brand-primary)] text-white py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] text-[var(--brand-accent)] uppercase mb-2">
            Practice Catalog & Fee Structure
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white mb-4">
            Our Professional Services ({publicServices.length})
          </h1>
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            Explore {publicServices.length} corporate, legal, intellectual property, NGO, GST,
            tax, advisory, licensing, and digital services organized into 10 specialized divisions.
          </p>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="border-b border-[var(--surface-border)] bg-white sticky top-16 lg:top-[72px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search any service (e.g. Private Limited, GST, FSSAI)..."
                className="w-full pl-10 pr-9 py-2.5 text-sm border border-[var(--surface-border)] rounded-sm bg-white text-slate-900 focus-ring"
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

            <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
              Showing {filtered.length} of {publicServices.length} services
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'ALL'
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'bg-[var(--surface-subtle)] text-slate-700 hover:bg-slate-200'
              }`}
            >
              All 10 Divisions ({publicServices.length})
            </button>
            {SERVICE_CATEGORIES.map((cat) => {
              const count = publicServices.filter((s) => s.categoryId === cat.id).length;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'bg-[var(--surface-subtle)] text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat.code}. {cat.shortName} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {activeCategoryObj && (
          <div className="mb-8 pb-5 border-b border-[var(--surface-border)]">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--brand-primary)]">
              {activeCategoryObj.code}. {activeCategoryObj.name}
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">{activeCategoryObj.description}</p>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="bg-[var(--surface-subtle)] border border-[var(--surface-border)] p-12 text-center">
            <h3 className="font-display text-xl font-semibold text-[var(--brand-primary)] mb-2">
              No matching services found
            </h3>
            <p className="text-sm text-slate-600 mb-5">
              Try clearing your search or selecting another service category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('ALL');
              }}
              className="px-5 py-2.5 text-xs font-semibold bg-[var(--brand-primary)] text-white rounded-sm cursor-pointer"
            >
              Show All Services
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((service, idx) => (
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
        )}
      </section>

      {/* Inline Enquiry Section */}
      <section className="bg-[var(--surface-subtle)] border-t border-[var(--surface-border)] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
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
