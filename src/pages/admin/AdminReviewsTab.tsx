import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, MessageCircle, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { ReviewChannel, ReviewItem } from '../../types';
import { useAppData } from '../../context/AppDataContext';
import { AdminModal } from '../../components/AdminModal';
import { SafeImage } from '../../components/SafeImage';
import { sanitizeId, slugify } from '../../lib/utils';
import { AdminImageField } from './AdminImageField';

interface AdminReviewsTabProps {
  onToast: (msg: string) => void;
}

function emptyReview(channel: ReviewChannel, nextOrder: number): ReviewItem {
  const nowLabel = new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  return {
    id: '',
    channel,
    authorName: '',
    subtitle: '',
    serviceTag: '',
    dateLabel: nowLabel,
    rating: 5,
    message: '',
    imageUrl: '',
    active: true,
    deleted: false,
    sortOrder: nextOrder,
  };
}

export const AdminReviewsTab: React.FC<AdminReviewsTabProps> = ({ onToast }) => {
  const { allReviews, saveReview, toggleReviewActive, deleteReview } = useAppData();
  const [filter, setFilter] = useState<'all' | ReviewChannel>('all');
  const [editing, setEditing] = useState<ReviewItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ReviewItem | null>(null);

  const filtered = useMemo(
    () => allReviews.filter((r) => filter === 'all' || r.channel === filter),
    [allReviews, filter],
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || editing.authorName.trim().length < 2 || editing.message.trim().length < 2) {
      onToast('Please provide client name and review/message text.');
      return;
    }
    const id = isNew
      ? sanitizeId(`${editing.channel}-${slugify(editing.authorName)}-${Date.now().toString(36)}`)
      : editing.id;
    setSaving(true);
    try {
      await saveReview({ ...editing, id });
      onToast(`Saved feedback from "${editing.authorName}".`);
      setEditing(null);
      setIsNew(false);
    } catch (err) {
      console.error(err);
      onToast(`Failed to save review. Please try again.`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (review: ReviewItem) => {
    try {
      await toggleReviewActive(review);
      onToast(
        `Feedback from "${review.authorName}" is now ${!review.active ? 'Visible' : 'Hidden'}.`,
      );
    } catch (err) {
      console.error(err);
      onToast('Failed to update feedback visibility.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteReview(deleteTarget);
      onToast(`Deleted feedback from "${deleteTarget.authorName}".`);
      setDeleteTarget(null);
    } catch (err) {
      console.error(err);
      onToast('Failed to delete feedback.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
            Client Reviews & WhatsApp Appreciation
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Add, edit, hide, or delete Google My Business reviews and WhatsApp client feedback messages/screenshots. Admin access only.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setEditing(emptyReview('google', (allReviews.length + 1) * 10));
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] rounded-sm cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
            Add Google Review
          </button>
          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setEditing(emptyReview('whatsapp', (allReviews.length + 1) * 10));
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#128C7E] text-white hover:bg-[#0E7266] rounded-sm cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add WhatsApp Message
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-[var(--surface-card)] border border-[var(--surface-border)] rounded-sm">
        {(
          [
            ['all', `All (${allReviews.length})`],
            ['google', `Google Reviews (${allReviews.filter((r) => r.channel === 'google').length})`],
            ['whatsapp', `WhatsApp (${allReviews.filter((r) => r.channel === 'whatsapp').length})`],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilter(val)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-sm cursor-pointer transition-colors whitespace-nowrap ${
              filter === val ? 'bg-[var(--brand-primary)] text-white' : 'text-slate-600 hover:text-[var(--brand-primary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((review) => (
          <div key={review.id} className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-5 flex flex-col">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold mb-1 text-slate-600">
                  {review.channel === 'google' ? (
                    <>
                      <Star className="w-3.5 h-3.5 text-[var(--brand-accent)] fill-[var(--brand-accent)]" />
                      Google Review
                    </>
                  ) : (
                    <>
                      <MessageCircle className="w-3.5 h-3.5 text-[#128C7E]" />
                      WhatsApp Feedback
                    </>
                  )}
                </span>
                <h3 className="font-display text-base font-semibold text-[var(--brand-primary)]">
                  {review.authorName}
                </h3>
                <p className="text-xs text-slate-500">
                  {[review.subtitle, review.serviceTag, review.dateLabel].filter(Boolean).join(' · ')}
                </p>
              </div>
              {review.channel === 'google' && (
                <div className="flex items-center gap-0.5 shrink-0">
                  {Array.from({ length: Math.round(review.rating) }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-[var(--brand-accent)] fill-[var(--brand-accent)]" />
                  ))}
                </div>
              )}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed mb-3 flex-1">
              &ldquo;{review.message}&rdquo;
            </p>

            {review.imageUrl && (
              <div className="mb-3 h-36 border border-[var(--surface-border)] bg-[var(--surface-subtle)] overflow-hidden">
                <SafeImage
                  src={review.imageUrl}
                  alt={`Feedback screenshot from ${review.authorName}`}
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            <div className="pt-3 border-t border-[var(--surface-border)] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleToggle(review)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-sm border cursor-pointer ${
                  review.active
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-300'
                }`}
              >
                {review.active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {review.active ? 'Visible' : 'Hidden'}
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsNew(false);
                    setEditing({ ...review });
                  }}
                  className="p-1.5 text-[var(--brand-primary)] hover:bg-[var(--surface-subtle)] border border-[var(--surface-border)] rounded-sm cursor-pointer"
                  aria-label={`Edit feedback from ${review.authorName}`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(review)}
                  className="p-1.5 text-red-700 hover:bg-red-50 rounded-sm cursor-pointer"
                  aria-label={`Delete feedback from ${review.authorName}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <AdminModal
          onClose={() => setEditing(null)}
          ariaLabel={
            isNew
              ? editing.channel === 'google'
                ? 'Add Google Review'
                : 'Add WhatsApp Client Feedback'
              : `Edit Feedback: ${editing.authorName}`
          }
        >
          <form
            onSubmit={handleSave}
            className="bg-[var(--surface-card)] border border-[var(--surface-border)] w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl modal-enter"
          >
            <div className="px-6 py-4 bg-[var(--brand-primary)] text-white flex items-center justify-between shrink-0">
              <h3 className="font-display text-xl font-semibold">
                {isNew
                  ? editing.channel === 'google'
                    ? 'Add Google Review'
                    : 'Add WhatsApp Client Feedback'
                  : `Edit Feedback: ${editing.authorName}`}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Feedback Type
                  </label>
                  <select
                    value={editing.channel}
                    onChange={(e) =>
                      setEditing({ ...editing, channel: e.target.value as ReviewChannel })
                    }
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm"
                  >
                    <option value="google">Google My Business Review</option>
                    <option value="whatsapp">WhatsApp Message / Photo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Star Rating (1–5)
                  </label>
                  <select
                    value={editing.rating}
                    onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) || 5 })}
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Star{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={editing.authorName}
                    onChange={(e) => setEditing({ ...editing, authorName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date Label
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={editing.dateLabel}
                    onChange={(e) => setEditing({ ...editing, dateLabel: e.target.value })}
                    placeholder="Nov 2026"
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Role / Company
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={editing.subtitle}
                    onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                    placeholder="Director, Meridian Exports Pvt. Ltd."
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Service Tag
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={editing.serviceTag}
                    onChange={(e) => setEditing({ ...editing, serviceTag: e.target.value })}
                    placeholder="GST & ICEGATE Registration"
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Review / Message Text *
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={1200}
                  value={editing.message}
                  onChange={(e) => setEditing({ ...editing, message: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                />
              </div>

              <AdminImageField
                label="Optional Screenshot / Client Photo (ideal for WhatsApp feedback)"
                value={editing.imageUrl}
                onChange={(url) => setEditing({ ...editing, imageUrl: url })}
                showPresets={false}
                previewClassName="h-24 w-36"
              />

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                  className="accent-[var(--brand-primary)]"
                />
                Visible on public website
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
                className="px-5 py-2 text-xs font-semibold bg-[var(--brand-primary)] text-white rounded-sm cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Feedback'}
              </button>
            </div>
          </form>
        </AdminModal>
      )}

      {deleteTarget && (
        <AdminModal onClose={() => setDeleteTarget(null)} ariaLabel="Delete Feedback">
          <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] max-w-md w-full p-6 shadow-2xl modal-enter">
            <h3 className="font-display text-xl font-semibold text-[var(--brand-primary)] mb-2">
              Delete Feedback?
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              This will permanently remove feedback from <strong>{deleteTarget.authorName}</strong>.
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
