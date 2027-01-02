import React, { useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import { OfferItem } from '../../types';
import { useAppData } from '../../context/AppDataContext';
import { AdminModal } from '../../components/AdminModal';
import { SafeImage } from '../../components/SafeImage';
import {
  ASSET_IMAGES,
  formatDateDisplay,
  formatINR,
  isOfferExpired,
  sanitizeId,
  slugify,
} from '../../lib/utils';
import { AdminImageField } from './AdminImageField';

interface AdminOffersTabProps {
  onToast: (msg: string) => void;
}

function emptyOffer(defaultServiceName: string, defaultServiceId: string): OfferItem {
  const nextYear = new Date();
  nextYear.setMonth(nextYear.getMonth() + 3);
  const validUntil = nextYear.toISOString().slice(0, 10);
  return {
    id: '',
    title: '',
    serviceName: defaultServiceName,
    serviceId: defaultServiceId,
    originalPrice: 9999,
    offerPrice: 6999,
    description: '',
    imageUrl: ASSET_IMAGES.offerBanner,
    validUntil,
    active: true,
    deleted: false,
  };
}

export const AdminOffersTab: React.FC<AdminOffersTabProps> = ({ onToast }) => {
  const { allOffers, allServices, saveOffer, toggleOfferActive, deleteOffer } = useAppData();
  const [editing, setEditing] = useState<OfferItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<OfferItem | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || editing.title.trim().length < 2) {
      onToast('Please enter a valid offer title.');
      return;
    }
    const id = isNew ? sanitizeId(`offer-${slugify(editing.title)}-${Date.now().toString(36)}`) : editing.id;
    setSaving(true);
    try {
      await saveOffer({ ...editing, id });
      onToast(`Saved offer "${editing.title}".`);
      setEditing(null);
      setIsNew(false);
    } catch (err) {
      console.error(err);
      onToast(`Failed to save offer "${editing.title}". Please try again.`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (offer: OfferItem) => {
    try {
      await toggleOfferActive(offer);
      onToast(`Offer "${offer.title}" is now ${!offer.active ? 'Active' : 'Inactive'}.`);
    } catch (err) {
      console.error(err);
      onToast(`Failed to update status for "${offer.title}".`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteOffer(deleteTarget);
      onToast(`Deleted offer "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      console.error(err);
      onToast(`Failed to delete offer "${deleteTarget.title}".`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
            Special Offers Management
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Expired or deactivated offers are automatically hidden from the public website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const first = allServices[0];
            setIsNew(true);
            setEditing(emptyOffer(first?.name || 'Private Limited Company', first?.id || ''));
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] rounded-sm cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 text-[var(--brand-accent)]" />
          Add New Offer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {allOffers.map((offer) => {
          const expired = isOfferExpired(offer.validUntil);
          const visiblePublicly = offer.active && !expired;
          return (
            <div key={offer.id} className="bg-[var(--surface-card)] border border-[var(--surface-border)] flex flex-col">
              <div className="relative h-36 bg-[var(--brand-primary)] overflow-hidden">
                <SafeImage
                  src={offer.imageUrl}
                  alt={offer.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <span className="absolute bottom-2.5 left-3 text-xs font-medium text-[var(--brand-accent)]">
                  {visiblePublicly ? 'Live on Website' : expired ? 'Expired (Hidden)' : 'Paused (Hidden)'}
                </span>
              </div>

              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-display text-lg font-semibold text-[var(--brand-primary)] mb-1">
                  {offer.title}
                </h3>
                <p className="text-xs text-slate-500 mb-2">{offer.serviceName}</p>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="font-semibold text-[var(--brand-primary)] tabular-nums">
                    {formatINR(offer.offerPrice)}
                  </span>
                  <span className="text-xs text-slate-400 line-through tabular-nums">
                    {formatINR(offer.originalPrice)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-4 tabular-nums">
                  Valid until {formatDateDisplay(offer.validUntil)}
                </p>

                <div className="mt-auto pt-3 border-t border-[var(--surface-border)] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggle(offer)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-sm border cursor-pointer ${
                      offer.active
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-300'
                    }`}
                  >
                    {offer.active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {offer.active ? 'Active' : 'Inactive'}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setEditing({ ...offer });
                      }}
                      className="p-1.5 text-[var(--brand-primary)] hover:bg-[var(--surface-subtle)] border border-[var(--surface-border)] rounded-sm cursor-pointer"
                      aria-label={`Edit ${offer.title}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(offer)}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded-sm cursor-pointer"
                      aria-label={`Delete ${offer.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <AdminModal
          onClose={() => setEditing(null)}
          ariaLabel={isNew ? 'Add New Offer' : `Edit Offer: ${editing.title}`}
        >
          <form
            onSubmit={handleSave}
            className="bg-[var(--surface-card)] border border-[var(--surface-border)] w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl modal-enter"
          >
            <div className="px-6 py-4 bg-[var(--brand-primary)] text-white flex items-center justify-between shrink-0">
              <h3 className="font-display text-xl font-semibold">
                {isNew ? 'Add New Offer' : `Edit Offer: ${editing.title}`}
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

            <div className="p-6 space-y-4 overflow-y-auto flex-1 min-h-0">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Offer Title *
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Linked Service
                </label>
                <select
                  value={editing.serviceId}
                  onChange={(e) => {
                    const match = allServices.find((s) => s.id === e.target.value);
                    setEditing({
                      ...editing,
                      serviceId: e.target.value,
                      serviceName: match?.name || editing.serviceName,
                    });
                  }}
                  className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm bg-[var(--surface-card)] focus-ring"
                >
                  {allServices.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Original Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editing.originalPrice}
                    onChange={(e) =>
                      setEditing({ ...editing, originalPrice: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Offer Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editing.offerPrice}
                    onChange={(e) =>
                      setEditing({ ...editing, offerPrice: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Valid Until *
                  </label>
                  <input
                    type="date"
                    required
                    value={editing.validUntil}
                    onChange={(e) => setEditing({ ...editing, validUntil: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Offer Description
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                />
              </div>

              <AdminImageField
                label="Offer Banner Image"
                value={editing.imageUrl}
                onChange={(url) => setEditing({ ...editing, imageUrl: url })}
              />

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                  className="accent-[var(--brand-primary)]"
                />
                Offer Active (visible publicly while before validity date)
              </label>
            </div>

            <div className="px-6 py-4 bg-[var(--surface-subtle)] border-t border-[var(--surface-border)] flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs font-semibold border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] rounded-sm cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Offer'}
              </button>
            </div>
          </form>
        </AdminModal>
      )}

      {deleteTarget && (
        <AdminModal onClose={() => setDeleteTarget(null)} ariaLabel="Delete Offer">
          <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] max-w-md w-full p-6 shadow-2xl modal-enter">
            <h3 className="font-display text-xl font-semibold text-[var(--brand-primary)] mb-2">
              Delete Offer?
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              This will permanently remove <strong>{deleteTarget.title}</strong> from the special offers section.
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
                className="px-4 py-2 text-xs font-semibold bg-red-700 text-white rounded-sm cursor-pointer"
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
