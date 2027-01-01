import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { compressImageFileToDataUrl, IMAGE_PRESET_OPTIONS } from '../../lib/utils';

interface AdminImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  showPresets?: boolean;
  previewClassName?: string;
}

export const AdminImageField: React.FC<AdminImageFieldProps> = ({
  label,
  value,
  onChange,
  showPresets = true,
  previewClassName = 'h-28 w-44',
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div
          className={`${previewClassName} shrink-0 border border-[var(--surface-border)] bg-[var(--surface-subtle)] overflow-hidden`}
        >
          <SafeImage src={value} alt={label} className="w-full h-full object-cover" />
        </div>

        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value.startsWith('data:') ? '[Uploaded image stored securely]' : value}
            onChange={(e) => {
              if (!e.target.value.startsWith('[Uploaded')) {
                onChange(e.target.value);
              }
            }}
            placeholder="Paste image URL or upload from device"
            className="w-full px-3 py-2 text-xs border border-[var(--surface-border)] rounded-sm bg-[var(--surface-card)] text-slate-900 focus-ring"
          />

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[var(--brand-primary)]/25 text-[var(--brand-primary)] hover:bg-[var(--surface-subtle)] rounded-sm cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" />
              {busy ? 'Compressing...' : 'Upload Image'}
            </button>

            {showPresets && (
              <select
                value={IMAGE_PRESET_OPTIONS.some((p) => p.url === value) ? value : ''}
                onChange={(e) => {
                  if (e.target.value) onChange(e.target.value);
                }}
                aria-label="Choose preset corporate image"
                className="px-2.5 py-1.5 text-xs border border-[var(--surface-border)] bg-[var(--surface-card)] text-slate-700 rounded-sm focus-ring"
              >
                <option value="">Choose library photo...</option>
                {IMAGE_PRESET_OPTIONS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          {error && <p className="text-xs text-red-700">{error}</p>}
        </div>
      </div>
    </div>
  );
};
