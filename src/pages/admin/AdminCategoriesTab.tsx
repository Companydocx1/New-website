import React, { useState } from 'react';
import { FolderKanban, Pencil, Plus, Trash2, X } from 'lucide-react';
import { ServiceCategory } from '../../types';
import { useAppData } from '../../context/AppDataContext';
import { AdminModal } from '../../components/AdminModal';
import { ASSET_IMAGES, sanitizeId, slugify } from '../../lib/utils';
import { AdminImageField } from './AdminImageField';

interface AdminCategoriesTabProps {
  onToast: (msg: string) => void;
}

const ICON_OPTIONS = [
  'Building2',
  'Scale',
  'ShieldCheck',
  'Landmark',
  'Calculator',
  'Receipt',
  'Briefcase',
  'FileSignature',
  'Award',
  'Globe',
  'Rocket',
  'Users',
  'FileCheck2',
  'TrendingUp',
];

function createEmptyCategory(nextOrder: number): ServiceCategory {
  return {
    id: '',
    code: '',
    name: '',
    shortName: '',
    description: '',
    iconName: 'Briefcase',
    defaultImage: ASSET_IMAGES.corporate,
    sortOrder: nextOrder,
  };
}

export const AdminCategoriesTab: React.FC<AdminCategoriesTabProps> = ({ onToast }) => {
  const { categories, allServices, saveCategory, deleteCategory } = useAppData();
  const [editing, setEditing] = useState<ServiceCategory | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceCategory | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.name.trim().length < 2) {
      onToast('Category name must be at least 2 characters.');
      return;
    }

    const code = (editing.code || editing.name.slice(0, 3)).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const id = isNew
      ? sanitizeId(code || slugify(editing.name))
      : editing.id;

    setSaving(true);
    try {
      await saveCategory({
        ...editing,
        id,
        code: code || id.toUpperCase().slice(0, 6),
        name: editing.name.trim(),
        shortName: (editing.shortName || editing.name).trim().slice(0, 40),
        description: editing.description.trim(),
      });
      onToast(`Saved category "${editing.name}".`);
      setEditing(null);
      setIsNew(false);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory(deleteTarget.id);
      onToast(`Deleted category "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete category.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--brand-primary)]">
            Service Categories & Divisions
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Create, modify, reorder, or delete the practice divisions displayed across navigation, filters, and forms.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setEditing(createEmptyCategory(categories.length + 1));
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:opacity-90 rounded-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 text-[var(--brand-accent)]" />
          Add Category
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-12 text-center space-y-3">
          <FolderKanban className="w-9 h-9 text-[var(--brand-accent)] mx-auto" strokeWidth={1.6} />
          <h3 className="font-display text-xl font-bold text-[var(--brand-primary)]">
            No categories created yet
          </h3>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
            All categories are managed exclusively by the administrator. Add your first division
            (e.g., Business Registration, GST & Taxation, IPR) to organize your services.
          </p>
          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setEditing(createEmptyCategory(1));
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[var(--brand-primary)] text-white rounded-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[var(--brand-accent)]" />
            Create First Category
          </button>
        </div>
      ) : (
        <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[var(--surface-border)] bg-[var(--surface-subtle)] text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-3">Category Name</th>
                <th className="py-3 px-3">Short Label</th>
                <th className="py-3 px-3 text-center">Services</th>
                <th className="py-3 px-3 text-center">Order</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--surface-border)] text-sm">
              {categories.map((cat) => {
                const count = allServices.filter((s) => s.categoryId === cat.id).length;
                return (
                  <tr key={cat.id} className="hover:bg-[var(--surface-subtle)]/40 transition-colors">
                    <td className="py-3 px-4 font-mono-data text-xs font-semibold text-[var(--brand-accent-hover)]">
                      {cat.code}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[var(--brand-primary)]">{cat.name}</div>
                      {cat.description && (
                        <div className="text-xs text-[var(--text-muted)] truncate max-w-sm">
                          {cat.description}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-xs text-[var(--text-secondary)]">{cat.shortName}</td>
                    <td className="py-3 px-3 text-center font-mono-data text-xs text-[var(--text-secondary)]">
                      {count}
                    </td>
                    <td className="py-3 px-3 text-center font-mono-data text-xs text-[var(--text-muted)]">
                      {cat.sortOrder ?? 99}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNew(false);
                          setEditing({ ...cat });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[var(--brand-primary)] hover:bg-[var(--surface-subtle)] border border-[var(--surface-border)] rounded-sm mr-1.5 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        aria-label={`Delete ${cat.name}`}
                        className="inline-flex items-center p-1.5 text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-sm cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <AdminModal
          onClose={() => setEditing(null)}
          ariaLabel={isNew ? 'Add New Category' : `Edit Category: ${editing.name}`}
        >
          <form
            onSubmit={handleSave}
            className="bg-[var(--surface-card)] border border-[var(--surface-border)] w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl modal-enter"
          >
            <div className="px-6 py-4 bg-[var(--brand-primary)] text-white flex items-center justify-between shrink-0">
              <h3 className="font-display text-xl font-bold">
                {isNew ? 'Add New Category' : `Edit Category: ${editing.name}`}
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Code (e.g. A, TAX)
                  </label>
                  <input
                    type="text"
                    maxLength={12}
                    disabled={!isNew}
                    value={editing.code}
                    onChange={(e) =>
                      setEditing({ ...editing, code: e.target.value.toUpperCase() })
                    }
                    placeholder="A"
                    className="w-full px-3 py-2 text-sm font-mono-data border border-[var(--surface-border)] rounded-sm disabled:bg-[var(--surface-subtle)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    placeholder="e.g. Business Registration & Incorporation"
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Short Label
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={editing.shortName}
                    onChange={(e) => setEditing({ ...editing, shortName: e.target.value })}
                    placeholder="e.g. Incorporation"
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Icon
                  </label>
                  <select
                    value={editing.iconName}
                    onChange={(e) => setEditing({ ...editing, iconName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm bg-[var(--surface-card)]"
                  >
                    {ICON_OPTIONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editing.sortOrder ?? 1}
                    onChange={(e) =>
                      setEditing({ ...editing, sortOrder: Math.max(1, Number(e.target.value) || 1) })
                    }
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                />
              </div>

              <AdminImageField
                label="Category Cover Image"
                value={editing.defaultImage}
                onChange={(url) => setEditing({ ...editing, defaultImage: url })}
              />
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
                {saving ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        </AdminModal>
      )}

      {deleteTarget && (
        <AdminModal onClose={() => setDeleteTarget(null)} ariaLabel="Delete Category">
          <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] max-w-md w-full p-6 shadow-2xl modal-enter">
            <h3 className="font-display text-xl font-bold text-[var(--brand-primary)] mb-2">
              Delete Category?
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mb-6">
              This will permanently remove <strong>{deleteTarget.name}</strong> from your website navigation and filters.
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
