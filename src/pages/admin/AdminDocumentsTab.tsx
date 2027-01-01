import React, { useMemo, useState } from 'react';
import { Download, Plus, Save, Search, Trash2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { downloadChecklistPdf } from '../../lib/utils';

interface AdminDocumentsTabProps {
  onToast: (msg: string) => void;
}

export const AdminDocumentsTab: React.FC<AdminDocumentsTabProps> = ({ onToast }) => {
  const { allServices, settings, saveService } = useAppData();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(allServices[0]?.id || '');
  const [draftDocs, setDraftDocs] = useState<string[] | null>(null);
  const [newDoc, setNewDoc] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allServices.filter((s) => !q || s.name.toLowerCase().includes(q));
  }, [allServices, search]);

  const activeService =
    allServices.find((s) => s.id === selectedId) || filtered[0] || allServices[0];

  const currentDocs = draftDocs ?? (activeService ? activeService.requiredDocuments : []);

  const selectService = (id: string) => {
    setSelectedId(id);
    setDraftDocs(null);
    setNewDoc('');
  };

  const addDocument = () => {
    const trimmed = newDoc.trim();
    if (!trimmed) return;
    setDraftDocs([...currentDocs, trimmed]);
    setNewDoc('');
  };

  const updateDocument = (idx: number, val: string) => {
    const next = [...currentDocs];
    next[idx] = val;
    setDraftDocs(next);
  };

  const removeDocument = (idx: number) => {
    setDraftDocs(currentDocs.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    if (!activeService) return;
    setSaving(true);
    try {
      const cleaned = currentDocs.map((d) => d.trim()).filter(Boolean).slice(0, 40);
      await saveService({ ...activeService, requiredDocuments: cleaned });
      setDraftDocs(null);
      onToast(`Updated required documents checklist for "${activeService.name}".`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[var(--brand-primary)]">
          Required Documents Manager
        </h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Add, edit, or delete required documents for any service. Changes reflect immediately on the public checklist and PDF export.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-[var(--surface-card)] border border-[var(--surface-border)]">
          <div className="p-3 border-b border-[var(--surface-border)] relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search service..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-[var(--surface-border)] rounded-sm focus-ring"
            />
          </div>
          <div className="max-h-[540px] overflow-y-auto divide-y divide-[var(--surface-border)]">
            {filtered.map((s) => {
              const selected = activeService?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectService(s.id)}
                  className={`w-full text-left px-4 py-3 text-xs cursor-pointer transition-colors ${
                    selected ? 'bg-[var(--brand-primary)] text-white' : 'hover:bg-[var(--surface-subtle)] text-slate-800'
                  }`}
                >
                  <div className="font-semibold truncate">{s.name}</div>
                  <div className={selected ? 'text-[var(--brand-accent)]' : 'text-slate-500'}>
                    {s.requiredDocuments.length} checklist items
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {activeService && (
          <div className="lg:col-span-8 bg-[var(--surface-card)] border border-[var(--surface-border)] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--surface-border)]">
              <div>
                <p className="text-[11px] font-medium text-[var(--brand-accent)] uppercase tracking-wider">
                  Category {activeService.categoryId}
                </p>
                <h3 className="font-display text-xl font-semibold text-[var(--brand-primary)]">
                  {activeService.name}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    downloadChecklistPdf(
                      { ...activeService, requiredDocuments: currentDocs.filter(Boolean) },
                      settings,
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--surface-border)] text-[var(--brand-primary)] hover:bg-[var(--surface-subtle)] rounded-sm cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Preview PDF
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || draftDocs === null}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-deep)] rounded-sm cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                  {saving ? 'Saving...' : 'Save Checklist'}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {currentDocs.map((docItem, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="font-mono-data text-xs text-slate-400 w-6 text-right shrink-0">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    maxLength={260}
                    value={docItem}
                    onChange={(e) => updateDocument(idx, e.target.value)}
                    className="flex-1 px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
                  />
                  <button
                    type="button"
                    onClick={() => removeDocument(idx)}
                    aria-label="Remove document"
                    className="p-2 text-red-700 hover:bg-red-50 rounded-sm cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--surface-border)] flex gap-2">
              <input
                type="text"
                value={newDoc}
                onChange={(e) => setNewDoc(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addDocument();
                  }
                }}
                placeholder="Type a new required document (e.g. Cancelled Cheque)..."
                className="flex-1 px-3 py-2 text-sm border border-[var(--surface-border)] rounded-sm focus-ring"
              />
              <button
                type="button"
                onClick={addDocument}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--brand-accent)] text-[var(--brand-primary)] hover:bg-[var(--brand-accent-hover)] rounded-sm cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Add Item
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
