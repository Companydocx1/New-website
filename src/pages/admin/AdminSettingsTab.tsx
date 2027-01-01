import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { SiteSettings, SurfaceTheme } from '../../types';
import { useAppData } from '../../context/AppDataContext';
import { AdminImageField } from './AdminImageField';

interface AdminSettingsTabProps {
  onToast: (msg: string) => void;
}

const COLOR_PRESETS = [
  { name: 'Royal Sovereign Navy & Gold', primary: '#051933', accent: '#D4A53A' },
  { name: 'Imperial Burgundy', primary: '#2B111C', accent: '#D4A53A' },
  { name: 'Chancery Emerald', primary: '#082921', accent: '#D9AC42' },
  { name: 'Obsidian Gold', primary: '#11151C', accent: '#D4A53A' },
];

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({ onToast }) => {
  const { settings, saveSiteSettings, resetSiteSettingsToDefaults } = useAppData();
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(draft);
      onToast('Website customization saved and applied live across the site.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      await resetSiteSettingsToDefaults();
      onToast('Website branding and address reset to DILF COMPANYDOCX PRIVATE LIMITED defaults.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#061D38]">
            Website Customisation
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Changes apply immediately across header, footer, About page, PDF checklists, and embedded office map.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#E2E6EC] bg-white text-slate-700 hover:bg-[#F4F6F9] rounded-sm cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#061D38] text-white hover:bg-[#0A2B52] rounded-sm cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5 text-[#C99A32]" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Colors & Theme */}
      <section className="bg-white border border-[#E2E6EC] p-6 space-y-5">
        <h3 className="font-display text-lg font-semibold text-[#061D38] pb-3 border-b border-[#E2E6EC]">
          Brand Colours & Surface Theme
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Primary Color (Navy)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={draft.primaryColor}
                onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })}
                className="w-10 h-10 border border-[#E2E6EC] rounded-sm cursor-pointer p-0.5 bg-white"
              />
              <input
                type="text"
                value={draft.primaryColor}
                onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })}
                className="flex-1 px-3 py-2 text-xs font-mono-data border border-[#E2E6EC] rounded-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Accent Color (Royal Gold)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={draft.accentColor}
                onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })}
                className="w-10 h-10 border border-[#E2E6EC] rounded-sm cursor-pointer p-0.5 bg-white"
              />
              <input
                type="text"
                value={draft.accentColor}
                onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })}
                className="flex-1 px-3 py-2 text-xs font-mono-data border border-[#E2E6EC] rounded-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Background Theme
            </label>
            <select
              value={draft.surfaceTheme}
              onChange={(e) => setDraft({ ...draft, surfaceTheme: e.target.value as SurfaceTheme })}
              className="w-full px-3 py-2.5 text-sm border border-[#E2E6EC] bg-white rounded-sm focus-ring"
            >
              <option value="light">Crisp Corporate White</option>
              <option value="ivory">Warm Editorial Ivory</option>
              <option value="slate">Soft Cool Slate</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  primaryColor: preset.primary,
                  accentColor: preset.accent,
                })
              }
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border border-[#E2E6EC] hover:border-[#061D38] bg-white rounded-sm cursor-pointer"
            >
              <span className="inline-flex overflow-hidden rounded-xs border border-black/10">
                <span className="w-3 h-3" style={{ backgroundColor: preset.primary }} />
                <span className="w-3 h-3" style={{ backgroundColor: preset.accent }} />
              </span>
              {preset.name}
            </button>
          ))}
        </div>
      </section>

      {/* Logos & Images */}
      <section className="bg-white border border-[#E2E6EC] p-6 space-y-5">
        <h3 className="font-display text-lg font-semibold text-[#061D38] pb-3 border-b border-[#E2E6EC]">
          Brand Identity & Visuals
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Firm Name</label>
            <input
              type="text"
              maxLength={120}
              value={draft.firmName}
              onChange={(e) => setDraft({ ...draft, firmName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
            <input
              type="text"
              maxLength={120}
              value={draft.tagline}
              onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
            />
          </div>
        </div>

        <AdminImageField
          label="Company Logo"
          value={draft.logoUrl}
          onChange={(url) => setDraft({ ...draft, logoUrl: url })}
          showPresets={false}
          previewClassName="h-24 w-24"
        />

        <AdminImageField
          label="Homepage Hero Banner Image"
          value={draft.heroImageUrl}
          onChange={(url) => setDraft({ ...draft, heroImageUrl: url })}
        />
      </section>

      {/* Homepage & About Content */}
      <section className="bg-white border border-[#E2E6EC] p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#061D38] pb-3 border-b border-[#E2E6EC]">
          Homepage & About Content
        </h3>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Optional Top Announcement Bar
          </label>
          <input
            type="text"
            maxLength={240}
            value={draft.announcementText}
            onChange={(e) => setDraft({ ...draft, announcementText: e.target.value })}
            placeholder="Leave blank to hide announcement bar"
            className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Heading</label>
          <input
            type="text"
            minLength={5}
            maxLength={220}
            value={draft.heroHeading}
            onChange={(e) => setDraft({ ...draft, heroHeading: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Subheading</label>
          <textarea
            rows={2}
            maxLength={500}
            value={draft.heroSubheading}
            onChange={(e) => setDraft({ ...draft, heroSubheading: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            About Us Introduction
          </label>
          <textarea
            rows={3}
            maxLength={2000}
            value={draft.aboutIntro}
            onChange={(e) => setDraft({ ...draft, aboutIntro: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Our Mission</label>
            <textarea
              rows={3}
              maxLength={1000}
              value={draft.mission}
              onChange={(e) => setDraft({ ...draft, mission: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Our Vision</label>
            <textarea
              rows={3}
              maxLength={1000}
              value={draft.vision}
              onChange={(e) => setDraft({ ...draft, vision: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
            />
          </div>
        </div>
      </section>

      {/* Contact Details */}
      <section className="bg-white border border-[#E2E6EC] p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#061D38] pb-3 border-b border-[#E2E6EC]">
          Contact & Footer Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phone Numbers (use / to separate)
            </label>
            <input
              type="text"
              maxLength={60}
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              placeholder="+91 8870002141 / 42 / 37 / 10"
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              WhatsApp Number (digits with country code)
            </label>
            <input
              type="text"
              maxLength={30}
              value={draft.whatsapp}
              onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              maxLength={160}
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Office Hours</label>
            <input
              type="text"
              maxLength={120}
              value={draft.officeHours}
              onChange={(e) => setDraft({ ...draft, officeHours: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Website URL</label>
            <input
              type="text"
              maxLength={160}
              value={draft.website}
              onChange={(e) => setDraft({ ...draft, website: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Google Review Link
            </label>
            <input
              type="text"
              maxLength={300}
              value={draft.reviewLink}
              onChange={(e) => setDraft({ ...draft, reviewLink: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Google Rating Display
            </label>
            <input
              type="text"
              maxLength={40}
              value={draft.googleRatingLabel}
              onChange={(e) => setDraft({ ...draft, googleRatingLabel: e.target.value })}
              placeholder="4.9 / 5.0"
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Google Maps Location URL
            </label>
            <input
              type="url"
              maxLength={500}
              value={draft.mapUrl}
              onChange={(e) => setDraft({ ...draft, mapUrl: e.target.value })}
              placeholder="https://www.google.com/maps/place/..."
              className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Office Address</label>
          <textarea
            rows={2}
            maxLength={300}
            value={draft.address}
            onChange={(e) => setDraft({ ...draft, address: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[#E2E6EC] rounded-sm focus-ring"
          />
        </div>
      </section>
    </form>
  );
};
