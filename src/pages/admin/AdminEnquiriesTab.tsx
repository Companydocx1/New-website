import React, { useMemo, useState } from 'react';
import { Download, Mail, MessageCircle, Phone, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { EnquiryItem, EnquiryStatus } from '../../types';
import { useAppData } from '../../context/AppDataContext';
import { buildWhatsAppUrl, formatDateTimeDisplay, normalizeDigitsForTel } from '../../lib/utils';

interface AdminEnquiriesTabProps {
  onToast: (msg: string) => void;
}

export const AdminEnquiriesTab: React.FC<AdminEnquiriesTabProps> = ({ onToast }) => {
  const { enquiries, loadingEnquiries, loadAdminData, updateEnquiry, deleteEnquiry, settings } =
    useAppData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | 'ALL'>('ALL');
  const [selected, setSelected] = useState<EnquiryItem | null>(null);
  const [draftStatus, setDraftStatus] = useState<EnquiryStatus>('new');
  const [draftNotes, setDraftNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (statusFilter !== 'ALL' && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        e.enquiryRef.toLowerCase().includes(q) ||
        e.customerName.toLowerCase().includes(q) ||
        e.mobileNumber.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.serviceName.toLowerCase().includes(q)
      );
    });
  }, [enquiries, search, statusFilter]);

  const openDetail = (item: EnquiryItem) => {
    setSelected(item);
    setDraftStatus(item.status);
    setDraftNotes(item.adminNotes || '');
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await updateEnquiry(selected, draftStatus, draftNotes);
      setSelected({ ...selected, status: draftStatus, adminNotes: draftNotes });
      onToast(`Updated enquiry ${selected.enquiryRef}.`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, ref: string) => {
    await deleteEnquiry(id);
    if (selected?.id === id) setSelected(null);
    onToast(`Deleted enquiry ${ref}.`);
  };

  const exportCsv = () => {
    const headers = [
      'Enquiry ID',
      'Date',
      'Customer Name',
      'Mobile',
      'WhatsApp',
      'Email',
      'Category',
      'Service',
      'Preferred Contact',
      'Status',
      'Message',
      'Admin Notes',
    ];
    const rows = filtered.map((e) => [
      e.enquiryRef,
      formatDateTimeDisplay(e.submittedAtIso),
      e.customerName,
      e.mobileNumber,
      e.whatsappNumber,
      e.email,
      e.serviceCategory,
      e.serviceName,
      e.preferredContact,
      e.status,
      e.message,
      e.adminNotes,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `companydocx-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusLabel = (st: EnquiryStatus) => {
    if (st === 'completed') return 'Completed';
    if (st === 'pending') return 'Pending';
    return 'New';
  };

  const statusClass = (st: EnquiryStatus) => {
    if (st === 'completed') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    if (st === 'pending') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-blue-50 text-blue-800 border-blue-200';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#061D38]">
            Customer Enquiries
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            All enquiries submitted across the website are persisted securely in Firestore.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadAdminData()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#E2E6EC] bg-white text-[#061D38] hover:bg-[#F4F6F9] rounded-sm cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingEnquiries ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#061D38] text-white hover:bg-[#0A2B52] rounded-sm cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-[#C99A32]" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Enquiry ID, name, mobile, email, service..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-[#E2E6EC] rounded-sm bg-white focus-ring"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F4F6F9] border border-[#E2E6EC] rounded-sm">
          {(['ALL', 'new', 'pending', 'completed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 text-xs font-semibold rounded-sm cursor-pointer transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-white text-[#061D38] shadow-xs'
                  : 'text-slate-600 hover:text-[#061D38]'
              }`}
            >
              {st === 'ALL' ? `All (${enquiries.length})` : statusLabel(st)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E2E6EC] overflow-x-auto">
        {loadingEnquiries ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 bg-[#F4F6F9] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <h3 className="font-display text-lg font-semibold text-[#061D38] mb-1">
              No enquiries found
            </h3>
            <p className="text-xs text-slate-500">
              Submitted enquiries from the public website will appear in this table immediately.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-[#E2E6EC] bg-[#F4F6F9] text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Enquiry ID</th>
                <th className="py-3 px-3">Customer Name</th>
                <th className="py-3 px-3">Mobile Number</th>
                <th className="py-3 px-3">Email</th>
                <th className="py-3 px-3">Service</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] text-sm">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4 font-mono-data text-xs font-medium text-[#061D38] whitespace-nowrap">
                    {item.enquiryRef}
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-900">{item.customerName}</td>
                  <td className="py-3 px-3 tabular-nums text-slate-700 whitespace-nowrap">
                    {item.mobileNumber}
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-600">{item.email}</td>
                  <td className="py-3 px-3 text-xs text-slate-800 max-w-[200px] truncate">
                    {item.serviceName}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 text-[11px] font-semibold border rounded-sm ${statusClass(
                        item.status,
                      )}`}
                    >
                      {statusLabel(item.status)}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {formatDateTimeDisplay(item.submittedAtIso)}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openDetail(item)}
                      className="px-2.5 py-1 text-xs font-semibold text-[#061D38] border border-[#E2E6EC] hover:bg-[#F4F6F9] rounded-sm cursor-pointer"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E2E6EC] w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#061D38] text-white flex items-center justify-between">
              <div>
                <span className="font-mono-data text-xs text-[#C99A32] block">
                  {selected.enquiryRef}
                </span>
                <h3 className="font-display text-xl font-semibold">{selected.customerName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4 border-b border-[#E2E6EC]">
                <div>
                  <span className="text-[11px] text-slate-500 block">Service</span>
                  <span className="font-semibold text-[#061D38]">{selected.serviceName}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Category</span>
                  <span className="text-slate-800">{selected.serviceCategory}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Mobile</span>
                  <span className="tabular-nums text-slate-800">{selected.mobileNumber}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Preferred Contact</span>
                  <span className="text-slate-800">{selected.preferredContact}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[11px] text-slate-500 block">Email</span>
                  <span className="text-slate-800 break-all">{selected.email}</span>
                </div>
              </div>

              {selected.message && (
                <div>
                  <span className="text-xs font-semibold text-slate-700 block mb-1">
                    Customer Message
                  </span>
                  <p className="bg-[#F4F6F9] border border-[#E2E6EC] p-3 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {selected.message}
                  </p>
                </div>
              )}

              {/* Quick Outreach */}
              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${normalizeDigitsForTel(selected.mobileNumber)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#061D38]/25 text-[#061D38] rounded-sm"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call Customer
                </a>
                <a
                  href={buildWhatsAppUrl(
                    selected.whatsappNumber || selected.mobileNumber,
                    `Hello ${selected.customerName}, this is ${settings.firmName} following up on your enquiry ${selected.enquiryRef} for ${selected.serviceName}.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#128C7E] text-white rounded-sm"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(
                    `Re: Enquiry ${selected.enquiryRef} — ${selected.serviceName}`,
                  )}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#E2E6EC] text-slate-700 rounded-sm"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Email
                </a>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#E2E6EC]">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Enquiry Status
                  </label>
                  <select
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as EnquiryStatus)}
                    className="w-full px-3 py-2 text-sm border border-[#E2E6EC] bg-white rounded-sm focus-ring"
                  >
                    <option value="new">New</option>
                    <option value="pending">Pending Follow-Up</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Internal Admin Notes
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1500}
                    value={draftNotes}
                    onChange={(e) => setDraftNotes(e.target.value)}
                    placeholder="Record call summary, quotation sent, documents received..."
                    className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F4F6F9] border-t border-[#E2E6EC] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleDelete(selected.id, selected.enquiryRef)}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 rounded-sm cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 text-xs font-semibold border border-[#E2E6EC] bg-white rounded-sm cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold bg-[#061D38] text-white rounded-sm cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Update Enquiry'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
