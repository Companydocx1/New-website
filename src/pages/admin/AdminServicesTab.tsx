import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { CategoryId, ServiceFaq, ServiceItem } from '../../types';
import { useAppData } from '../../context/AppDataContext';
import { AdminModal } from '../../components/AdminModal';
import { ASSET_IMAGES, formatINR, sanitizeId, slugify } from '../../lib/utils';
import { AdminImageField } from './AdminImageField';

interface AdminServicesTabProps {
  onToast: (msg: string) => void;
}

const ICON_OPTIONS = [
  'Building2',
  'Landmark',
  'Briefcase',
  'ShieldCheck',
  'FileSignature',
  'Scale',
  'Rocket',
  'Users',
  'Calculator',
  'Receipt',
  'TrendingUp',
  'Award',
  'Globe',
  'Utensils',
  'Ship',
  'FileCheck2',
  'Newspaper',
  'Flame',
  'HardHat',
  'HeartPulse',
];

function createEmptyService(categories: ReturnType<typeof useAppData>['categories']): ServiceItem {
  const cat = categories[0] || {
    id: 'GENERAL',
    name: 'General Services',
    defaultImage: ASSET_IMAGES.corporate,
    iconName: 'Briefcase',
  };
  return {
    id: '',
    slug: '',
    name: '',
    categoryId: cat.id,
    categoryName: cat.name,
    shortDescription: '',
    description: '',
    imageUrl: cat.defaultImage || ASSET_IMAGES.corporate,
    iconName: cat.iconName || 'Briefcase',
    benefits: [''],
    eligibility: [''],
    requiredDocuments: ['PAN Card', 'Aadhaar Card'],
    govtFee: 0,
    govtFeeLabel: 'As applicable',
    professionalFee: 2999,
    totalPrice: 2999,
    showPrice: true,
    processingTime: '5 – 10 working days',
    faqs: [],
    active: true,
    deleted: false,
    featured: false,
    sortOrder: 800,
  };
}

export const AdminServicesTab: React.FC<AdminServicesTabProps> = ({ onToast }) => {
  const {
    allServices,
    categories,
    getCategoryById,
    saveService,
    toggleServicePrice,
    bulkToggleAllPrices,
    toggleServiceActive,
    deleteService,
  } = useAppData();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'ALL'>('ALL');
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);

  const visiblePriceCount = useMemo(
    () => allServices.filter((s) => s.showPrice).length,
    [allServices],
  );
  const hiddenPriceCount = allServices.length - visiblePriceCount;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allServices.filter((s) => {
      if (categoryFilter !== 'ALL' && s.categoryId !== categoryFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.categoryName.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q)
      );
    });
  }, [allServices, search, categoryFilter]);

  const handleTogglePrice = async (s: ServiceItem) => {
    setBusyId(s.id);
    try {
      await toggleServicePrice(s);
      onToast(
        `${s.name}: Price display turned ${!s.showPrice ? 'ON (visible publicly)' : 'OFF (showing "Contact for Price" button)'}.`,
      );
    } catch (err) {
      onToast(`Failed to update price display for ${s.name}. Please try again.`);
      console.error(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkPrice = async (showPrice: boolean) => {
    if (allServices.length === 0) return;
    setBulkBusy(true);
    try {
      const count = await bulkToggleAllPrices(showPrice);
      onToast(
        showPrice
          ? `Prices are now SHOWN across ${count} services on the website.`
          : `Prices are now HIDDEN across ${count} services — "Contact for Price" buttons are active.`,
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to update price visibility.');
    } finally {
      setBulkBusy(false);
    }
  };

  const handleToggleActive = async (s: ServiceItem) => {
    setBusyId(s.id);
    try {
      await toggleServiceActive(s);
      onToast(`${s.name} is now ${!s.active ? 'Published' : 'Hidden'} on the public website.`);
    } catch (err) {
      onToast(`Failed to update publish status for ${s.name}. Please try again.`);
      console.error(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.name.trim().length < 2) {
      onToast('Please enter a valid service name.');
      return;
    }

    const cat = getCategoryById(editing.categoryId);
    const id = isNew ? sanitizeId(slugify(editing.name)) : editing.id;
    const slug = slugify(editing.slug || editing.name) || id;

    setSaving(true);
    try {
      await saveService({
        ...editing,
        id,
        slug,
        categoryName: cat.name,
        benefits: editing.benefits.map((b) => b.trim()).filter(Boolean),
        eligibility: editing.eligibility.map((el) => el.trim()).filter(Boolean),
        requiredDocuments: editing.requiredDocuments.map((d) => d.trim()).filter(Boolean),
        faqs: editing.faqs.filter((f) => f.question.trim() && f.answer.trim()),
      });
      onToast(`Saved "${editing.name}" successfully.`);
      setEditing(null);
      setIsNew(false);
    } catch (err) {
      onToast(`Failed to save "${editing.name}". Please check your fields and try again.`);
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await deleteService(deleteTarget);
      onToast(`Removed "${deleteTarget.name}" from the website.`);
      setDeleteTarget(null);
    } catch (err) {
      onToast(`Failed to delete "${deleteTarget.name}". Please try again.`);
      console.error(err);
    } finally {
      setBusyId(null);
    }
  };

  const updateListField = (
    field: 'benefits' | 'eligibility' | 'requiredDocuments',
    raw: string,
  ) => {
    if (!editing) return;
    setEditing({ ...editing, [field]: raw.split('\n') });
  };

  const addFaq = () => {
    if (!editing) return;
    setEditing({ ...editing, faqs: [...editing.faqs, { question: '', answer: '' }] });
  };

  const updateFaq = (idx: number, key: keyof ServiceFaq, value: string) => {
    if (!editing) return;
    const next = [...editing.faqs];
    next[idx] = { ...next[idx], [key]: value };
    setEditing({ ...editing, faqs: next });
  };

  const removeFaq = (idx: number) => {
    if (!editing) return;
    setEditing({ ...editing, faqs: editing.faqs.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
            Service Management & Price Display Control
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 tabular-nums">
            Showing prices on <strong>{visiblePriceCount}</strong> services · Hidden (Contact for Price button) on <strong>{hiddenPriceCount}</strong> services.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={bulkBusy || allServices.length === 0}
            onClick={() => handleBulkPrice(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 rounded-sm cursor-pointer whitespace-nowrap disabled:opacity-50 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            Show All Prices
          </button>
          <button
            type="button"
            disabled={bulkBusy || allServices.length === 0}
            onClick={() => handleBulkPrice(false)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 rounded-sm cursor-pointer whitespace-nowrap disabled:opacity-50 transition-colors"
          >
            <EyeOff className="w-3.5 h-3.5" />
            Hide All Prices
          </button>
          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setEditing(createEmptyService(categories));
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] rounded-sm cursor-pointer whitespace-nowrap shrink-0 royal-btn-sheen"
          >
            <Plus className="w-4 h-4 text-[var(--brand-accent)]" />
            Add New Service
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-[var(--surface-border)] rounded-sm bg-[var(--surface-card)] focus-ring"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'ALL')}
          className="px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm bg-[var(--surface-card)] focus-ring sm:w-80"
        >
          <option value="ALL">All Categories ({allServices.length})</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code}. {c.name} ({allServices.filter((s) => s.categoryId === c.id).length})
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-[var(--surface-border)] bg-[var(--surface-subtle)] text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              <th className="py-3 px-4">Service</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3 text-right">Total Fee</th>
              <th className="py-3 px-3 text-center">Price Display</th>
              <th className="py-3 px-3 text-center">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--surface-border)] text-sm">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-[var(--surface-subtle)]/60 transition-colors">
                <td className="py-3 px-4">
                  <div className="font-semibold text-[var(--brand-primary)]">{s.name}</div>
                  <div className="text-xs text-slate-500 truncate max-w-xs tabular-nums">
                    {s.processingTime} · {s.requiredDocuments.length} docs · {s.faqs.length} FAQs
                  </div>
                </td>
                <td className="py-3 px-3 text-xs text-[var(--text-secondary)]">
                  <span className="font-mono-data text-[var(--text-muted)] mr-1">{s.categoryId}.</span>
                  {getCategoryById(s.categoryId).shortName}
                </td>
                <td className="py-3 px-3 text-right tabular-nums font-medium text-[var(--text-primary)]">
                  {s.showPrice ? (
                    formatINR(s.totalPrice)
                  ) : (
                    <span className="text-xs text-slate-400">{formatINR(s.totalPrice)} (hidden)</span>
                  )}
                </td>
                <td className="py-3 px-3 text-center">
                  <button
                    type="button"
                    disabled={busyId === s.id}
                    onClick={() => handleTogglePrice(s)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold rounded-sm border transition-colors cursor-pointer disabled:opacity-50 ${
                      s.showPrice
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    <span
                      className={`inline-block w-1.5 h-1.5 rounded-full ${
                        s.showPrice ? 'bg-emerald-600' : 'bg-amber-600'
                      }`}
                    />
                    {s.showPrice ? 'ON' : 'OFF'}
                  </button>
                </td>
                <td className="py-3 px-3 text-center">
                  <button
                    type="button"
                    disabled={busyId === s.id}
                    onClick={() => handleToggleActive(s)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-sm border cursor-pointer disabled:opacity-50 ${
                      s.active
                        ? 'bg-[var(--surface-card)] text-[var(--brand-primary)] border-[#CBD5E1] hover:bg-[var(--surface-subtle)]'
                        : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {s.active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {s.active ? 'Published' : 'Hidden'}
                  </button>
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setEditing({
                        ...s,
                        benefits: [...s.benefits],
                        eligibility: [...s.eligibility],
                        requiredDocuments: [...s.requiredDocuments],
                        faqs: s.faqs.map((f) => ({ ...f })),
                      });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[var(--brand-primary)] hover:bg-[var(--surface-subtle)] border border-[var(--surface-border)] rounded-sm mr-1.5 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(s)}
                    aria-label={`Delete ${s.name}`}
                    className="inline-flex items-center p-1.5 text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-sm cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit / Create Modal */}
      {editing && (
        <AdminModal
          onClose={() => setEditing(null)}
          ariaLabel={isNew ? 'Add New Service' : `Edit Service: ${editing.name}`}
        >
          <form
            onSubmit={handleSave}
            className="bg-[var(--surface-card)] border border-[var(--surface-border)] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl modal-enter"
          >
            <div className="px-6 py-4 bg-[var(--brand-primary)] text-white flex items-center justify-between shrink-0">
              <h3 className="font-display text-xl font-semibold">
                {isNew ? 'Add New Service' : `Edit Service: ${editing.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="p-1 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 flex-1 min-h-0 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Service Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Service Category
                  </label>
                  <select
                    value={editing.categoryId}
                    onChange={(e) => {
                      const cat = getCategoryById(e.target.value);
                      setEditing({
                        ...editing,
                        categoryId: cat.id,
                        categoryName: cat.name,
                      });
                    }}
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm bg-[var(--surface-card)] focus-ring"
                  >
                    {categories.length === 0 ? (
                      <option value="GENERAL">General Services</option>
                    ) : (
                      categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code}. {c.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Processing Time
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={editing.processingTime}
                    onChange={(e) => setEditing({ ...editing, processingTime: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Icon</label>
                  <select
                    value={editing.iconName}
                    onChange={(e) => setEditing({ ...editing, iconName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm bg-[var(--surface-card)] focus-ring"
                  >
                    {ICON_OPTIONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pricing Block */}
              <div className="bg-[var(--surface-subtle)] border border-[var(--surface-border)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--brand-primary)] uppercase tracking-wider">
                    Fees & Price Display
                  </span>
                  <div className="flex items-center gap-4 text-xs">
                    <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editing.showPrice}
                        onChange={(e) => setEditing({ ...editing, showPrice: e.target.checked })}
                        className="accent-[var(--brand-primary)]"
                      />
                      PRICE DISPLAY: {editing.showPrice ? 'ON' : 'OFF (Contact Us for Pricing)'}
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editing.active}
                        onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                        className="accent-[var(--brand-primary)]"
                      />
                      Published
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editing.featured}
                        onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                        className="accent-[var(--brand-primary)]"
                      />
                      Featured on Home
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Government Fee (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editing.govtFee}
                      onChange={(e) => {
                        const gf = Math.max(0, Number(e.target.value) || 0);
                        setEditing({
                          ...editing,
                          govtFee: gf,
                          totalPrice: gf + (editing.professionalFee || 0),
                        });
                      }}
                      className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm bg-[var(--surface-card)] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Professional Fee (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editing.professionalFee}
                      onChange={(e) => {
                        const pf = Math.max(0, Number(e.target.value) || 0);
                        setEditing({
                          ...editing,
                          professionalFee: pf,
                          totalPrice: (editing.govtFee || 0) + pf,
                        });
                      }}
                      className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm bg-[var(--surface-card)] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Total Price (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editing.totalPrice}
                      onChange={(e) =>
                        setEditing({ ...editing, totalPrice: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm bg-[var(--surface-card)] font-semibold tabular-nums"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  maxLength={120}
                  value={editing.govtFeeLabel}
                  onChange={(e) => setEditing({ ...editing, govtFeeLabel: e.target.value })}
                  placeholder="Government fee note (e.g. Varies by state / capital)"
                  className="w-full px-3 py-1.5 text-xs border border-[var(--surface-border)] rounded-sm bg-[var(--surface-card)]"
                />
              </div>

              <AdminImageField
                label="Service Image"
                value={editing.imageUrl}
                onChange={(url) => setEditing({ ...editing, imageUrl: url })}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Short Summary (shown on cards)
                </label>
                <textarea
                  rows={2}
                  maxLength={320}
                  value={editing.shortDescription}
                  onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Service Description
                </label>
                <textarea
                  rows={4}
                  maxLength={4000}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Benefits (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editing.benefits.join('\n')}
                    onChange={(e) => updateListField('benefits', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[var(--surface-border)] rounded-sm focus-ring"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Eligibility Criteria (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editing.eligibility.join('\n')}
                    onChange={(e) => updateListField('eligibility', e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[var(--surface-border)] rounded-sm focus-ring"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Required Documents Checklist (one document per line)
                </label>
                <textarea
                  rows={5}
                  value={editing.requiredDocuments.join('\n')}
                  onChange={(e) => updateListField('requiredDocuments', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[var(--surface-border)] rounded-sm focus-ring"
                />
              </div>

              {/* FAQs */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">FAQs</label>
                  <button
                    type="button"
                    onClick={addFaq}
                    className="text-xs font-semibold text-[var(--brand-primary)] underline cursor-pointer"
                  >
                    + Add FAQ
                  </button>
                </div>
                {editing.faqs.map((f, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-2 p-3 border border-[var(--surface-border)] bg-[var(--surface-subtle)]">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Question"
                        value={f.question}
                        onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                        className="flex-1 px-2.5 py-1.5 text-xs border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm"
                      />
                      <button
                        type="button"
                        onClick={() => removeFaq(idx)}
                        className="text-xs text-red-700 px-2 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Answer"
                      value={f.answer}
                      onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 py-4 bg-[var(--surface-subtle)] border-t border-[var(--surface-border)] flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] rounded-sm cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Service'}
              </button>
            </div>
          </form>
        </AdminModal>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <AdminModal onClose={() => setDeleteTarget(null)} ariaLabel="Delete Service">
          <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] max-w-md w-full p-6 shadow-2xl modal-enter">
            <h3 className="font-display text-xl font-semibold text-[var(--brand-primary)] mb-2">
              Delete Service?
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              This will permanently remove <strong>{deleteTarget.name}</strong> from the public
              services catalog and document directory.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold border border-[var(--surface-border)] rounded-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-semibold bg-red-700 text-white hover:bg-red-800 rounded-sm cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
};
