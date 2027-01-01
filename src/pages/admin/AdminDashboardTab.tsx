import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Briefcase,
  Check,
  ChevronRight,
  FileText,
  FolderKanban,
  Inbox,
  Loader2,
  Moon,
  Palette,
  Plus,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { THEME_PRESETS, ThemePreset, palettesMatch } from '../../lib/themePresets';
import { formatDateTimeDisplay, isOfferExpired } from '../../lib/utils';
import { EnquiryStatus } from '../../types';

export type DashboardTargetTab =
  | 'overview'
  | 'categories'
  | 'services'
  | 'documents'
  | 'offers'
  | 'clients'
  | 'reviews'
  | 'enquiries'
  | 'settings'
  | 'security';

interface AdminDashboardTabProps {
  onNavigateTab: (tab: DashboardTargetTab) => void;
  onNavigateSite: (path: string) => void;
  onToast: (msg: string) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getStatusBadge(status: EnquiryStatus): { label: string; className: string } {
  if (status === 'completed') {
    return {
      label: 'Completed',
      className: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    };
  }
  if (status === 'pending') {
    return {
      label: 'Pending',
      className: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/35',
    };
  }
  return {
    label: 'New',
    className: 'bg-sky-500/12 text-sky-800 dark:text-sky-300 border-sky-500/30',
  };
}

export const AdminDashboardTab: React.FC<AdminDashboardTabProps> = ({
  onNavigateTab,
  onNavigateSite,
  onToast,
}) => {
  const {
    settings,
    categories,
    allServices,
    allOffers,
    allClients,
    allReviews,
    enquiries,
    adminSession,
    saveSiteSettings,
  } = useAppData();

  const [switchingPresetId, setSwitchingPresetId] = useState<string | null>(null);

  // --- Real Core Metrics ---
  const totalServices = allServices.length;
  const activeServices = allServices.filter((s) => s.active && !s.deleted).length;
  const priceShownCount = allServices.filter((s) => s.showPrice).length;
  const priceHiddenCount = totalServices - priceShownCount;
  const withDocsCount = allServices.filter((s) => s.requiredDocuments.length > 0).length;
  const withFaqsCount = allServices.filter((s) => s.faqs.length > 0).length;
  const totalDocsItems = allServices.reduce((acc, s) => acc + s.requiredDocuments.length, 0);

  const totalEnquiries = enquiries.length;
  const newEnquiries = enquiries.filter((e) => e.status === 'new').length;
  const pendingEnquiries = enquiries.filter((e) => e.status === 'pending').length;
  const completedEnquiries = enquiries.filter((e) => e.status === 'completed').length;

  const activeOffers = allOffers.filter(
    (o) => o.active && !o.deleted && !isOfferExpired(o.validUntil),
  ).length;
  const expiredOffers = allOffers.filter((o) => !o.deleted && isOfferExpired(o.validUntil)).length;
  const activeClients = allClients.filter((c) => c.active && !c.deleted).length;
  const publishedReviews = allReviews.filter((r) => r.active && !r.deleted).length;

  // --- Services by Division Breakdown ---
  const divisionBreakdown = useMemo(() => {
    return categories.map((cat) => {
      const svcs = allServices.filter((s) => s.categoryId === cat.id);
      const shown = svcs.filter((s) => s.showPrice).length;
      const hidden = svcs.length - shown;
      return {
        id: cat.id,
        code: cat.code,
        shortName: cat.shortName,
        total: svcs.length,
        shown,
        hidden,
      };
    });
  }, [categories, allServices]);

  const maxDivisionCount = useMemo(
    () => Math.max(1, ...divisionBreakdown.map((d) => d.total)),
    [divisionBreakdown],
  );

  // --- 6-Month Enquiry Activity Trend (Real Bucketed Counts) ---
  const monthlyTrend = useMemo(() => {
    const now = new Date();
    const buckets: { key: string; label: string; count: number }[] = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short' });
      buckets.push({ key, label, count: 0 });
    }
    const indexByKey = new Map(buckets.map((b, idx) => [b.key, idx]));
    for (const e of enquiries) {
      if (!e.submittedAtIso) continue;
      const dt = new Date(e.submittedAtIso);
      if (Number.isNaN(dt.getTime())) continue;
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const idx = indexByKey.get(key);
      if (idx !== undefined) {
        buckets[idx].count += 1;
      }
    }
    return buckets;
  }, [enquiries]);

  const maxMonthlyCount = useMemo(
    () => Math.max(1, ...monthlyTrend.map((m) => m.count)),
    [monthlyTrend],
  );

  // --- SVG Donut Geometry for Enquiry Pipeline ---
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const pipelineSegments = useMemo(() => {
    if (totalEnquiries === 0) return [];
    const items = [
      { key: 'new', label: 'New', count: newEnquiries, color: '#0EA5E9' },
      { key: 'pending', label: 'Pending', count: pendingEnquiries, color: '#D4A53A' },
      { key: 'completed', label: 'Completed', count: completedEnquiries, color: '#10B981' },
    ];
    let cumulative = 0;
    return items.map((item) => {
      const fraction = item.count / totalEnquiries;
      const dashLength = fraction * ringCircumference;
      const dashOffset = ringCircumference - dashLength;
      const rotation = (cumulative / totalEnquiries) * 360 - 90;
      cumulative += item.count;
      return { ...item, dashLength, dashOffset, rotation };
    });
  }, [totalEnquiries, newEnquiries, pendingEnquiries, completedEnquiries, ringCircumference]);

  // --- Catalog Health / Coverage Percentages ---
  const coverageMetrics = useMemo(() => {
    const pct = (n: number) => (totalServices > 0 ? Math.round((n / totalServices) * 100) : 0);
    return [
      {
        label: 'Prices Visible Publicly',
        count: priceShownCount,
        total: totalServices,
        pct: pct(priceShownCount),
        tab: 'services' as DashboardTargetTab,
      },
      {
        label: 'Services with FAQs',
        count: withFaqsCount,
        total: totalServices,
        pct: pct(withFaqsCount),
        tab: 'services' as DashboardTargetTab,
      },
      {
        label: 'Document Checklists Ready',
        count: withDocsCount,
        total: totalServices,
        pct: pct(withDocsCount),
        tab: 'documents' as DashboardTargetTab,
      },
      {
        label: 'Published Live on Site',
        count: activeServices,
        total: totalServices,
        pct: pct(activeServices),
        tab: 'services' as DashboardTargetTab,
      },
    ];
  }, [totalServices, priceShownCount, withFaqsCount, withDocsCount, activeServices]);

  const handleQuickApplyTheme = async (preset: ThemePreset) => {
    setSwitchingPresetId(preset.id);
    try {
      await saveSiteSettings({
        ...settings,
        ...preset.palette,
        surfaceTheme: preset.surfaceTheme,
      });
      onToast(`Theme switched live to "${preset.name}".`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to switch theme.');
    } finally {
      setSwitchingPresetId(null);
    }
  };

  const primaryKpis = [
    {
      label: 'Total Enquiries',
      value: totalEnquiries,
      meta: `${pendingEnquiries} pending · ${completedEnquiries} completed`,
      tab: 'enquiries' as DashboardTargetTab,
      Icon: Inbox,
    },
    {
      label: 'New Leads',
      value: newEnquiries,
      meta: newEnquiries > 0 ? 'Awaiting first response' : 'Inbox cleared',
      tab: 'enquiries' as DashboardTargetTab,
      Icon: Sparkles,
    },
    {
      label: 'Published Services',
      value: activeServices,
      meta: `${totalServices} total · ${categories.length} divisions`,
      tab: 'services' as DashboardTargetTab,
      Icon: Briefcase,
    },
    {
      label: 'Checklist Documents',
      value: totalDocsItems,
      meta: `Across ${withDocsCount} service checklists`,
      tab: 'documents' as DashboardTargetTab,
      Icon: FileText,
    },
  ];

  const attentionItems = [
    newEnquiries > 0
      ? {
          label: `${newEnquiries} new ${newEnquiries === 1 ? 'enquiry' : 'enquiries'} awaiting reply`,
          tab: 'enquiries' as DashboardTargetTab,
        }
      : null,
    pendingEnquiries > 0
      ? {
          label: `${pendingEnquiries} pending follow-up ${pendingEnquiries === 1 ? 'case' : 'cases'}`,
          tab: 'enquiries' as DashboardTargetTab,
        }
      : null,
    priceHiddenCount > 0
      ? {
          label: `${priceHiddenCount} services showing "Contact for Price"`,
          tab: 'services' as DashboardTargetTab,
        }
      : null,
    expiredOffers > 0
      ? {
          label: `${expiredOffers} expired ${expiredOffers === 1 ? 'offer' : 'offers'} to review`,
          tab: 'offers' as DashboardTargetTab,
        }
      : null,
  ].filter((x): x is { label: string; tab: DashboardTargetTab } => Boolean(x));

  return (
    <div className="space-y-6">
      {/* Executive Command Banner */}
      <section className="relative bg-[var(--brand-primary-deep)] text-white p-6 sm:p-8 border border-[var(--brand-accent)]/30 border-t-4 border-t-[var(--brand-accent)] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-1/2 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 85% 30%, rgba(var(--brand-accent-rgb), 0.18), transparent 62%)',
          }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="eyebrow-gold">
              {getGreeting()}, {adminSession?.username || 'Administrator'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {settings.firmName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {settings.address} · <span className="tabular-nums">{settings.phone}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('services')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.06em] border border-white/25 text-white hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)] cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              Manage Services
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('settings')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.06em] bg-[var(--brand-accent)] text-[var(--brand-primary-deep)] hover:bg-[var(--brand-accent-hover)] hover:text-white cursor-pointer transition-colors royal-btn-sheen"
            >
              <Palette className="w-3.5 h-3.5" />
              Theme Studio
            </button>
            <button
              type="button"
              onClick={() => onNavigateSite('/')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold uppercase tracking-[0.06em] border border-white/20 text-slate-200 hover:border-[var(--brand-accent)] hover:text-white cursor-pointer transition-colors"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              Live Site
            </button>
          </div>
        </div>
      </section>

      {/* 4 Primary Clickable KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {primaryKpis.map(({ label, value, meta, tab, Icon }) => (
          <button
            key={label}
            type="button"
            onClick={() => onNavigateTab(tab)}
            className="royal-card border-t-2 border-t-[var(--brand-accent)] p-5 text-left cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--text-muted)]">
                {label}
              </span>
              <Icon className="w-4 h-4 text-[var(--brand-accent)]" />
            </div>
            <span className="block font-display text-3xl sm:text-4xl font-bold text-[var(--brand-primary)] tabular-nums leading-none mb-2">
              {value}
            </span>
            <span className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
              <span className="truncate">{meta}</span>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--brand-accent)] group-hover:translate-x-0.5 transition-transform shrink-0" />
            </span>
          </button>
        ))}
      </div>

      {/* Analytics Row 1: Services by Division + Enquiry Pipeline Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Services by Division Split Bar Chart */}
        <section className="lg:col-span-7 bg-[var(--surface-card)] border border-[var(--surface-border)] p-5 sm:p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--surface-border)]">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--brand-primary)]">
                Services by Practice Division
              </h2>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                Live catalog distribution split by Price Shown vs. Contact for Price
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[var(--text-muted)] shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[var(--brand-accent)] inline-block" />
                Price Shown
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[var(--surface-border)] inline-block" />
                Hidden
              </span>
            </div>
          </div>

          {divisionBreakdown.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <FolderKanban className="w-7 h-7 text-[var(--brand-accent)] mb-2" strokeWidth={1.6} />
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No divisions configured yet
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 flex-1">
              {divisionBreakdown.map((div, idx) => {
                const totalPct = (div.total / maxDivisionCount) * 100;
                const shownPct = div.total > 0 ? (div.shown / div.total) * 100 : 0;
                return (
                  <button
                    key={div.id}
                    type="button"
                    onClick={() => onNavigateTab('services')}
                    className="w-full text-left group cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs mb-1 gap-2">
                      <span className="font-medium text-[var(--text-primary)] group-hover:text-[var(--brand-accent)] transition-colors truncate">
                        <span className="font-mono-data text-[10px] text-[var(--text-muted)] mr-1.5">
                          {div.code}
                        </span>
                        {div.shortName}
                      </span>
                      <span className="font-mono-data text-[11px] text-[var(--text-secondary)] tabular-nums shrink-0">
                        {div.total}
                        {div.hidden > 0 && (
                          <span className="text-[var(--text-muted)]"> ({div.hidden} hidden)</span>
                        )}
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-[var(--surface-subtle)] overflow-hidden">
                      <div
                        className="h-full flex bar-grow"
                        style={{
                          width: `${Math.max(div.total > 0 ? 4 : 0, totalPct)}%`,
                          animationDelay: `${idx * 45}ms`,
                        }}
                      >
                        <div
                          className="h-full bg-[var(--brand-accent)]"
                          style={{ width: `${shownPct}%` }}
                        />
                        <div
                          className="h-full bg-[var(--surface-border)]"
                          style={{ width: `${100 - shownPct}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Enquiry Pipeline SVG Donut */}
        <section className="lg:col-span-5 bg-[var(--surface-card)] border border-[var(--surface-border)] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--surface-border)]">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--brand-primary)]">
                Enquiry Pipeline
              </h2>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                Current lead status distribution
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('enquiries')}
              className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--brand-accent)] hover:underline cursor-pointer"
            >
              Open
            </button>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-6">
            <div className="relative w-44 h-44">
              <svg viewBox="0 0 110 110" className="w-full h-full">
                <circle
                  cx="55"
                  cy="55"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--surface-subtle)"
                  strokeWidth="12"
                />
                {pipelineSegments.map((seg, i) => (
                  <circle
                    key={seg.key}
                    cx="55"
                    cy="55"
                    r={ringRadius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="12"
                    strokeDasharray={`${ringCircumference}`}
                    strokeDashoffset={seg.dashOffset}
                    transform={`rotate(${seg.rotation} 55 55)`}
                    className="ring-draw"
                    style={
                      {
                        '--ring-circumference': ringCircumference,
                        '--ring-offset': seg.dashOffset,
                        animationDelay: `${i * 120}ms`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-3xl font-bold text-[var(--brand-primary)] tabular-nums leading-none">
                  {totalEnquiries}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)] mt-1">
                  {totalEnquiries === 1 ? 'Enquiry' : 'Enquiries'}
                </span>
              </div>
            </div>

            <div className="w-full grid grid-cols-3 gap-2 pt-4 border-t border-[var(--surface-border)]">
              {[
                { label: 'New', count: newEnquiries, dot: '#0EA5E9' },
                { label: 'Pending', count: pendingEnquiries, dot: '#D4A53A' },
                { label: 'Completed', count: completedEnquiries, dot: '#10B981' },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <div className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] mb-0.5">
                    <span
                      className="w-2 h-2 inline-block shrink-0"
                      style={{ backgroundColor: item.dot }}
                    />
                    {item.label}
                  </div>
                  <span className="block font-mono-data text-lg font-bold text-[var(--text-primary)] tabular-nums">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Analytics Row 2: 6-Month Enquiry Activity + Catalog Coverage Gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* 6-Month Enquiry Activity Trend */}
        <section className="lg:col-span-7 bg-[var(--surface-card)] border border-[var(--surface-border)] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--surface-border)]">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--brand-primary)]">
                Enquiry Activity (Last 6 Months)
              </h2>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                Real monthly count of client consultation submissions
              </p>
            </div>
            <span className="font-mono-data text-xs text-[var(--text-muted)] tabular-nums">
              {monthlyTrend.reduce((sum, b) => sum + b.count, 0)} recorded
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-end min-h-[168px]">
            <div className="grid grid-cols-6 gap-3 sm:gap-5 items-end h-36 border-b border-[var(--surface-border)] pb-2">
              {monthlyTrend.map((bucket, idx) => {
                const heightPct =
                  totalEnquiries > 0 && bucket.count > 0
                    ? Math.max(10, Math.round((bucket.count / maxMonthlyCount) * 100))
                    : 0;
                return (
                  <div
                    key={bucket.key}
                    className="h-full flex flex-col items-center justify-end gap-1.5"
                  >
                    <span className="font-mono-data text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
                      {bucket.count}
                    </span>
                    <div className="w-full max-w-[44px] h-28 bg-[var(--surface-subtle)] flex items-end overflow-hidden">
                      {heightPct > 0 && (
                        <div
                          className="w-full bg-[var(--brand-accent)] bar-grow-y"
                          style={{
                            height: `${heightPct}%`,
                            animationDelay: `${idx * 70}ms`,
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-6 gap-3 sm:gap-5 pt-2">
              {monthlyTrend.map((bucket) => (
                <span
                  key={bucket.key}
                  className="text-center font-mono-data text-[11px] text-[var(--text-muted)]"
                >
                  {bucket.label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Catalog Coverage & Pricing Transparency Gauges */}
        <section className="lg:col-span-5 bg-[var(--surface-card)] border border-[var(--surface-border)] p-5 sm:p-6 flex flex-col">
          <div className="pb-4 mb-5 border-b border-[var(--surface-border)]">
            <h2 className="font-display text-xl font-bold text-[var(--brand-primary)]">
              Catalog Coverage & Pricing
            </h2>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Readiness across documents, FAQs & price visibility
            </p>
          </div>

          <div className="space-y-4 flex-1">
            {coverageMetrics.map((m, idx) => (
              <button
                key={m.label}
                type="button"
                onClick={() => onNavigateTab(m.tab)}
                className="w-full text-left group cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-[var(--text-primary)] group-hover:text-[var(--brand-accent)] transition-colors">
                    {m.label}
                  </span>
                  <span className="font-mono-data text-[11px] text-[var(--text-secondary)] tabular-nums">
                    {m.count}/{m.total} · {m.pct}%
                  </span>
                </div>
                <div className="h-2 w-full bg-[var(--surface-subtle)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--brand-accent)] bar-grow"
                    style={{
                      width: `${m.pct}%`,
                      animationDelay: `${idx * 80}ms`,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-4 mt-5 border-t border-[var(--surface-border)] text-center">
            <div>
              <span className="block font-mono-data text-base font-bold text-[var(--text-primary)] tabular-nums">
                {activeOffers}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">
                Live Offers
              </span>
            </div>
            <div>
              <span className="block font-mono-data text-base font-bold text-[var(--text-primary)] tabular-nums">
                {activeClients}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">
                Clients
              </span>
            </div>
            <div>
              <span className="block font-mono-data text-base font-bold text-[var(--text-primary)] tabular-nums">
                {publishedReviews}
              </span>
              <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">
                Reviews
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Operational Row: Recent Enquiries + Quick Theme Switcher & Attention */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Enquiries */}
        <section className="lg:col-span-8 bg-[var(--surface-card)] border border-[var(--surface-border)]">
          <div className="px-5 py-4 border-b border-[var(--surface-border)] flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--brand-primary)]">
                Recent Customer Enquiries
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                Live submissions stored directly in the admin console
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('enquiries')}
              className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--brand-primary)] hover:text-[var(--brand-accent)] underline underline-offset-4 cursor-pointer"
            >
              View All
            </button>
          </div>

          {enquiries.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Inbox className="w-7 h-7 text-[var(--brand-accent)] mx-auto" strokeWidth={1.6} />
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No enquiries received yet
              </p>
              <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto">
                Consultation requests from the public site appear here immediately for review, status
                tracking, and CSV export.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--surface-border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] uppercase tracking-wider text-[10px] font-semibold">
                    <th className="py-2.5 px-4">Reference</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Service</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-4 text-right">Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--surface-border)]">
                  {enquiries.slice(0, 7).map((e) => {
                    const badge = getStatusBadge(e.status);
                    return (
                      <tr
                        key={e.id}
                        onClick={() => onNavigateTab('enquiries')}
                        className="hover:bg-[var(--surface-subtle)]/60 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4 font-mono-data text-[var(--brand-primary)] font-semibold whitespace-nowrap">
                          {e.enquiryRef}
                        </td>
                        <td className="py-3 px-3 font-medium text-[var(--text-primary)]">
                          {e.customerName}
                        </td>
                        <td className="py-3 px-3 text-[var(--text-secondary)] truncate max-w-[190px]">
                          {e.serviceName}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide border ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                          {formatDateTimeDisplay(e.submittedAtIso)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Right Rail: Quick Theme Switcher + Attention List */}
        <div className="lg:col-span-4 space-y-5">
          <section className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--brand-primary)]">
                  Quick Theme Switcher
                </h2>
                <p className="text-[11px] text-[var(--text-muted)]">
                  One-click live switch across all 10 palettes
                </p>
              </div>
              <Palette className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
            </div>

            {([
              { mode: 'light' as const, label: 'Light Executive', Icon: Sun },
              { mode: 'dark' as const, label: 'Dark Luxury', Icon: Moon },
            ]).map(({ mode, label, Icon }) => (
              <div key={mode} className="space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  <Icon className="w-3 h-3 text-[var(--brand-accent)]" />
                  <span>{label}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {THEME_PRESETS.filter((p) => p.mode === mode).map((preset) => {
                    const isActive = palettesMatch(settings, preset.palette);
                    const isBusy = switchingPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={switchingPresetId !== null}
                        onClick={() => void handleQuickApplyTheme(preset)}
                        title={preset.name}
                        className={`flex items-center gap-2 p-2 text-left border transition-all cursor-pointer disabled:opacity-60 ${
                          isActive
                            ? 'border-[var(--brand-accent)] bg-[var(--surface-subtle)]'
                            : 'border-[var(--surface-border)] hover:border-[var(--brand-accent)] bg-[var(--surface-canvas)]'
                        }`}
                      >
                        <span className="inline-flex shrink-0 border border-black/20">
                          <span
                            className="w-2.5 h-5"
                            style={{ backgroundColor: preset.palette.primaryDeepColor }}
                          />
                          <span
                            className="w-2 h-5"
                            style={{ backgroundColor: preset.palette.accentColor }}
                          />
                          <span
                            className="w-2.5 h-5"
                            style={{ backgroundColor: preset.palette.canvasColor }}
                          />
                        </span>
                        <span className="text-[10px] font-semibold text-[var(--text-primary)] truncate flex-1">
                          {preset.name.split(' ')[0]} {preset.name.split(' ')[1]}
                        </span>
                        {isBusy ? (
                          <Loader2 className="w-3 h-3 animate-spin text-[var(--brand-accent)] shrink-0" />
                        ) : isActive ? (
                          <Check className="w-3 h-3 text-[var(--brand-accent)] shrink-0" strokeWidth={3} />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => onNavigateTab('settings')}
              className="w-full py-2.5 text-xs font-bold uppercase tracking-[0.06em] border border-[var(--surface-border)] text-[var(--brand-primary)] hover:border-[var(--brand-accent)] hover:bg-[var(--surface-subtle)] cursor-pointer transition-colors"
            >
              Open Full 11-Token Colour Editor
            </button>
          </section>

          <section className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[var(--brand-primary)]">
                Action Checklist
              </h2>
              <AlertCircle className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
            </div>

            {attentionItems.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-2">
                All queues are clear and all published services display pricing.
              </p>
            ) : (
              <div className="space-y-2">
                {attentionItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onNavigateTab(item.tab)}
                    className="w-full py-2 px-3 text-left text-xs font-medium text-[var(--text-primary)] border border-[var(--surface-border)] hover:border-[var(--brand-accent)] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <span className="truncate">{item.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--brand-accent)] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
