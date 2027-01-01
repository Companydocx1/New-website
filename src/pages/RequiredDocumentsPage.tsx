import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckSquare, Download, FileText, Search, Square, X } from 'lucide-react';
import { CategoryId } from '../types';
import { useAppData } from '../context/AppDataContext';
import { SERVICE_CATEGORIES } from '../data/categories';
import { EnquiryForm } from '../components/EnquiryForm';
import { SafeImage } from '../components/SafeImage';
import { ASSET_IMAGES, downloadChecklistPdf } from '../lib/utils';

interface RequiredDocumentsPageProps {
  initialCategory?: CategoryId;
  onNavigate: (path: string) => void;
}

export const RequiredDocumentsPage: React.FC<RequiredDocumentsPageProps> = ({
  initialCategory,
  onNavigate,
}) => {
  const { publicServices, settings } = useAppData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryId | 'ALL'>(initialCategory || 'ALL');
  const [selectedId, setSelectedId] = useState<string>(publicServices[0]?.id || '');
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publicServices.filter((s) => {
      if (category !== 'ALL' && s.categoryId !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.categoryName.toLowerCase().includes(q) ||
        s.requiredDocuments.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [publicServices, category, search]);

  const activeService = useMemo(() => {
    const match = filtered.find((s) => s.id === selectedId);
    return match || filtered[0] || null;
  }, [filtered, selectedId]);

  const toggleDoc = (serviceId: string, idx: number) => {
    const key = `${serviceId}:${idx}`;
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const completedCount = activeService
    ? activeService.requiredDocuments.filter((_, idx) => checkedMap[`${activeService.id}:${idx}`])
        .length
    : 0;

  return (
    <div className="bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      {/* Royal Navy Hero Banner */}
      <section className="relative bg-[var(--brand-primary-deep)] text-white overflow-hidden border-b-2 border-[var(--brand-accent)]">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSET_IMAGES.royalPillars}
            alt="Document checklists and compliance volumes"
            className="w-full h-full object-cover opacity-26"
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
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
          <div className="flex items-center gap-3 mb-3.5">
            <span className="w-10 h-[2px] bg-[var(--brand-accent)]" aria-hidden="true" />
            <p className="eyebrow-gold">Document Checklists</p>
          </div>
          <h1
            className="font-display font-bold text-white leading-[1.08] mb-4"
            style={{ fontSize: 'clamp(2.3rem, 4.2vw, 3.55rem)' }}
          >
            Required Documents Directory
          </h1>
          <div className="w-20 royal-divider mb-4" aria-hidden="true" />
          <p className="text-base text-slate-200 max-w-2xl leading-relaxed">
            Search any service, review the exact filing checklist, tick off documents you already
            have ready, and download a formatted PDF checklist instantly.
          </p>
        </div>
      </section>

      {/* Search & Category Bar */}
      <section className="border-b border-[var(--surface-border)] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search service or document name..."
                className="w-full pl-10 pr-9 py-2.5 text-sm border border-[var(--surface-border)] bg-white text-[var(--text-primary)] focus-ring"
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

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId | 'ALL')}
              aria-label="Filter by service category"
              className="px-3.5 py-2.5 text-sm border border-[var(--surface-border)] bg-white text-[var(--text-primary)] focus-ring md:w-80"
            >
              <option value="ALL">All Categories ({publicServices.length})</option>
              {SERVICE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code}. {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Master-Detail Checklist Workspace */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {filtered.length === 0 ? (
          <div className="bg-[var(--surface-subtle)] border border-[var(--surface-border)] p-12 text-center">
            <h3 className="font-display text-2xl font-semibold text-[var(--brand-primary)] mb-2">
              No matching service checklists
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mb-4">
              Try a broader search term or switch back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('ALL');
              }}
              className="px-5 py-2.5 text-xs font-semibold bg-[var(--brand-primary)] text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Service List */}
            <div className="lg:col-span-5 border border-[var(--surface-border)] bg-white max-h-[680px] overflow-y-auto divide-y divide-[var(--surface-border)]">
              {filtered.map((s) => {
                const isSelected = activeService?.id === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'hover:bg-[var(--surface-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span
                        className={`block font-mono-data text-[11px] mb-0.5 ${
                          isSelected ? 'text-[var(--brand-accent)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {s.categoryId} · {s.requiredDocuments.length} docs
                      </span>
                      <span className="block text-sm font-semibold truncate">{s.name}</span>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-[var(--brand-accent)]' : 'text-slate-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Active Checklist Detail */}
            {activeService && (
              <div className="lg:col-span-7 bg-white border border-[var(--surface-border)] border-t-2 border-t-[var(--brand-accent)] p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[var(--surface-border)]">
                  <div>
                    <p className="font-mono-data text-[11px] text-[var(--brand-accent-hover)] mb-1">
                      Category {activeService.categoryId} · {activeService.categoryName}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--brand-primary)]">
                      {activeService.name}
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-1.5 tabular-nums">
                      Processing time: {activeService.processingTime} · {completedCount} of{' '}
                      {activeService.requiredDocuments.length} ticked ready
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => downloadChecklistPdf(activeService, settings)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 text-[var(--brand-accent)]" />
                    Download PDF
                  </button>
                </div>

                <div className="h-1 bg-[var(--surface-subtle)] w-full mt-5 mb-6 overflow-hidden">
                  <div
                    className="h-full bg-[var(--brand-accent)] transition-all duration-200"
                    style={{
                      width: `${
                        activeService.requiredDocuments.length > 0
                          ? (completedCount / activeService.requiredDocuments.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <ul className="space-y-2 mb-7">
                  {activeService.requiredDocuments.map((docItem, idx) => {
                    const checked = Boolean(checkedMap[`${activeService.id}:${idx}`]);
                    return (
                      <li key={`${activeService.id}-${idx}`}>
                        <button
                          type="button"
                          onClick={() => toggleDoc(activeService.id, idx)}
                          className={`w-full flex items-start gap-3 px-4 py-3 text-left text-sm border transition-colors cursor-pointer ${
                            checked
                              ? 'bg-emerald-50/70 border-emerald-200 text-[var(--text-muted)]'
                              : 'bg-white border-[var(--surface-border)] hover:border-[var(--brand-accent)]/60 text-[var(--text-primary)]'
                          }`}
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                          )}
                          <span className={checked ? 'line-through' : ''}>{docItem}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--surface-border)]">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/enquiry?serviceId=${encodeURIComponent(activeService.id)}`)
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-[var(--brand-primary-deep)] transition-colors cursor-pointer"
                  >
                    Enquire Now
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/services/${activeService.slug}`)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-[var(--surface-border)] text-[var(--brand-primary)] hover:border-[var(--brand-primary)] transition-colors cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    View Service Details
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Enquiry Section */}
      <section className="bg-[var(--surface-subtle)] border-t border-[var(--surface-border)] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 border-t-2 border-[var(--brand-accent)]">
          <EnquiryForm
            heading="Missing a Document? Ask Our Advisory Team"
            subheading="Our legal team can guide you on acceptable alternatives such as utility bills, NOC formats, or affidavits."
            defaultCategory={activeService?.categoryName}
            defaultServiceName={activeService?.name}
            defaultServiceId={activeService?.id}
          />
        </div>
      </section>
    </div>
  );
};
