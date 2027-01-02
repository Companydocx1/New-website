import React, { useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import { ClientItem } from '../../types';
import { useAppData } from '../../context/AppDataContext';
import { AdminModal } from '../../components/AdminModal';
import { SafeImage } from '../../components/SafeImage';
import { getInitials, sanitizeId, slugify } from '../../lib/utils';
import { AdminImageField } from './AdminImageField';

interface AdminClientsTabProps {
  onToast: (msg: string) => void;
}

function emptyClient(nextOrder: number): ClientItem {
  return {
    id: '',
    name: '',
    initials: '',
    entityType: 'Company',
    city: 'Chennai',
    servicesProvided: '',
    logoUrl: '',
    active: true,
    deleted: false,
    sortOrder: nextOrder,
  };
}

export const AdminClientsTab: React.FC<AdminClientsTabProps> = ({ onToast }) => {
  const { allClients, saveClient, toggleClientActive, deleteClient } = useAppData();
  const [editing, setEditing] = useState<ClientItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ClientItem | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || editing.name.trim().length < 2) {
      onToast('Please enter a valid client organization name.');
      return;
    }
    const id = isNew
      ? sanitizeId(`client-${slugify(editing.name)}-${Date.now().toString(36)}`)
      : editing.id;
    setSaving(true);
    try {
      await saveClient({
        ...editing,
        id,
        initials: (editing.initials.trim() || getInitials(editing.name)).toUpperCase().slice(0, 6),
      });
      onToast(`Saved client "${editing.name}".`);
      setEditing(null);
      setIsNew(false);
    } catch (err) {
      console.error(err);
      onToast(`Failed to save client "${editing.name}". Please try again.`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (client: ClientItem) => {
    try {
      await toggleClientActive(client);
      onToast(`"${client.name}" is now ${!client.active ? 'Visible' : 'Hidden'} on the website.`);
    } catch (err) {
      console.error(err);
      onToast(`Failed to update visibility for "${client.name}".`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteClient(deleteTarget);
      onToast(`Deleted client "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      console.error(err);
      onToast(`Failed to delete client "${deleteTarget.name}".`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
            Our Clients Management
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Add, edit, hide, or delete client organizations featured in the &ldquo;Our Clients&rdquo; section. Admin access only.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setEditing(emptyClient((allClients.length + 1) * 10));
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] rounded-sm cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 text-[var(--brand-accent)]" />
          Add Client
        </button>
      </div>

      {allClients.length === 0 ? (
        <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-12 text-center">
          <h3 className="font-display text-lg font-semibold text-[var(--brand-primary)] mb-1">
            No clients added yet
          </h3>
          <p className="text-xs text-slate-500">Click &ldquo;Add Client&rdquo; to showcase an organization.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {allClients.map((client) => (
            <div key={client.id} className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-5 flex flex-col">
              <div className="flex items-start gap-3.5 mb-3">
                {client.logoUrl ? (
                  <div className="w-12 h-12 rounded-sm border border-[var(--surface-border)] bg-white p-1 shrink-0 overflow-hidden">
                    <SafeImage
                      src={client.logoUrl}
                      alt={client.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <span className="w-12 h-12 rounded-sm bg-[var(--brand-primary)] text-[var(--brand-accent)] font-display font-bold text-sm flex items-center justify-center shrink-0">
                    {client.initials || getInitials(client.name)}
                  </span>
                )}
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold text-[var(--brand-primary)] leading-snug">
                    {client.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {client.entityType} · {client.city}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-4 flex-1">
                {client.servicesProvided}
              </p>

              <div className="pt-3 border-t border-[var(--surface-border)] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleToggle(client)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-sm border cursor-pointer ${
                    client.active
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-300'
                  }`}
                >
                  {client.active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {client.active ? 'Visible' : 'Hidden'}
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setEditing({ ...client });
                    }}
                    className="p-1.5 text-[var(--brand-primary)] hover:bg-[var(--surface-subtle)] border border-[var(--surface-border)] rounded-sm cursor-pointer"
                    aria-label={`Edit ${client.name}`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(client)}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded-sm cursor-pointer"
                    aria-label={`Delete ${client.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <AdminModal
          onClose={() => setEditing(null)}
          ariaLabel={isNew ? 'Add Client Organization' : `Edit Client: ${editing.name}`}
        >
          <form
            onSubmit={handleSave}
            className="bg-[var(--surface-card)] border border-[var(--surface-border)] w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl modal-enter"
          >
            <div className="px-6 py-4 bg-[var(--brand-primary)] text-white flex items-center justify-between shrink-0">
              <h3 className="font-display text-xl font-semibold">
                {isNew ? 'Add Client Organization' : `Edit Client: ${editing.name}`}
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
                  Organization Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="e.g. Meridian Exports Pvt. Ltd."
                  className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Initials (if no logo)
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={editing.initials}
                    onChange={(e) => setEditing({ ...editing, initials: e.target.value.toUpperCase() })}
                    placeholder="ME"
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Entity Type
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={editing.entityType}
                    onChange={(e) => setEditing({ ...editing, entityType: e.target.value })}
                    placeholder="Company / LLP / NGO"
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    maxLength={60}
                    value={editing.city}
                    onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                    placeholder="Chennai"
                    className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Services Provided
                </label>
                <textarea
                  rows={2}
                  maxLength={320}
                  value={editing.servicesProvided}
                  onChange={(e) => setEditing({ ...editing, servicesProvided: e.target.value })}
                  placeholder="Private Limited Incorporation, GST Monthly Filings, Trademark..."
                  className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                />
              </div>

              <AdminImageField
                label="Client Logo (Optional — leaves Navy/Gold initials badge if blank)"
                value={editing.logoUrl}
                onChange={(url) => setEditing({ ...editing, logoUrl: url })}
                showPresets={false}
                previewClassName="h-20 w-20"
              />

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.active}
                    onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                    className="accent-[var(--brand-primary)]"
                  />
                  Visible on public website
                </label>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-600">Order:</span>
                  <input
                    type="number"
                    value={editing.sortOrder}
                    onChange={(e) =>
                      setEditing({ ...editing, sortOrder: Number(e.target.value) || 0 })
                    }
                    className="w-16 px-2 py-1 border border-[var(--surface-border)] rounded-sm tabular-nums"
                  />
                </div>
              </div>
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
                {saving ? 'Saving...' : 'Save Client'}
              </button>
            </div>
          </form>
        </AdminModal>
      )}

      {deleteTarget && (
        <AdminModal onClose={() => setDeleteTarget(null)} ariaLabel="Delete Client">
          <div className="bg-[var(--surface-card)] border border-[var(--surface-border)] max-w-md w-full p-6 shadow-2xl modal-enter">
            <h3 className="font-display text-xl font-semibold text-[var(--brand-primary)] mb-2">
              Delete Client?
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              This will remove <strong>{deleteTarget.name}</strong> from the Our Clients section.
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
