import React, { useEffect, useState } from 'react';
import { Palette, RotateCcw, Save } from 'lucide-react';
import { SiteSettings } from '../../types';
import { DEFAULT_THEME_PALETTE, ThemePalette, useAppData } from '../../context/AppDataContext';
import { isValidHexColor } from '../../lib/utils';
import { AdminImageField } from './AdminImageField';

interface AdminSettingsTabProps {
  onToast: (msg: string) => void;
}

const THEME_PRESETS: { name: string; surfaceTheme: SiteSettings['surfaceTheme']; palette: ThemePalette }[] = [
  {
    name: 'Royal Sovereign Navy & Gold',
    surfaceTheme: 'ivory',
    palette: { ...DEFAULT_THEME_PALETTE },
  },
  {
    name: 'Imperial Burgundy & Champagne',
    surfaceTheme: 'ivory',
    palette: {
      primaryColor: '#360F1D',
      primaryDeepColor: '#210811',
      accentColor: '#D6A954',
      accentHoverColor: '#B5842A',
      canvasColor: '#FAF7F4',
      subtleSurfaceColor: '#F1EAE3',
      cardColor: '#FFFFFF',
      borderColor: '#E1D4C8',
      textPrimaryColor: '#230C15',
      textSecondaryColor: '#543A43',
      textMutedColor: '#755A63',
    },
  },
  {
    name: 'Chancery Emerald & Brass',
    surfaceTheme: 'ivory',
    palette: {
      primaryColor: '#0A2E26',
      primaryDeepColor: '#051D17',
      accentColor: '#D4A53A',
      accentHoverColor: '#AE801B',
      canvasColor: '#F7FAF8',
      subtleSurfaceColor: '#EBF2EE',
      cardColor: '#FFFFFF',
      borderColor: '#CFE0D7',
      textPrimaryColor: '#0A221C',
      textSecondaryColor: '#364F48',
      textMutedColor: '#59706A',
    },
  },
  {
    name: 'Midnight Obsidian & Gold',
    surfaceTheme: 'slate',
    palette: {
      primaryColor: '#14171F',
      primaryDeepColor: '#0B0D12',
      accentColor: '#D9AE4E',
      accentHoverColor: '#B68928',
      canvasColor: '#F5F6F8',
      subtleSurfaceColor: '#E9ECF1',
      cardColor: '#FFFFFF',
      borderColor: '#D2D7E0',
      textPrimaryColor: '#11141A',
      textSecondaryColor: '#3F4652',
      textMutedColor: '#666E7C',
    },
  },
  {
    name: 'Corporate Sapphire & White',
    surfaceTheme: 'light',
    palette: {
      primaryColor: '#0C2D57',
      primaryDeepColor: '#071B36',
      accentColor: '#C9972C',
      accentHoverColor: '#9E7318',
      canvasColor: '#FFFFFF',
      subtleSurfaceColor: '#F2F5FA',
      cardColor: '#FFFFFF',
      borderColor: '#DCE3EE',
      textPrimaryColor: '#0D1B2A',
      textSecondaryColor: '#3B4D63',
      textMutedColor: '#64748B',
    },
  },
  {
    name: 'Heritage Plum & Amber',
    surfaceTheme: 'ivory',
    palette: {
      primaryColor: '#2A183D',
      primaryDeepColor: '#190D26',
      accentColor: '#DFA94B',
      accentHoverColor: '#B88326',
      canvasColor: '#F9F7FB',
      subtleSurfaceColor: '#EFEAF4',
      cardColor: '#FFFFFF',
      borderColor: '#DBD0E5',
      textPrimaryColor: '#1F112E',
      textSecondaryColor: '#4B3C5C',
      textMutedColor: '#6F5F80',
    },
  },
];

const THEME_FIELDS: { key: keyof ThemePalette; label: string; group: 'brand' | 'surfaces' | 'text'; hint: string }[] = [
  { key: 'primaryColor', label: 'Primary Brand Color', group: 'brand', hint: 'Header, primary buttons, headings' },
  { key: 'primaryDeepColor', label: 'Deep Brand Surface', group: 'brand', hint: 'Hero banner, footer, admin sidebar' },
  { key: 'accentColor', label: 'Accent Highlight', group: 'brand', hint: 'Dividers, active tabs, CTAs, PDF accent' },
  { key: 'accentHoverColor', label: 'Accent Hover / Eyebrow', group: 'brand', hint: 'Hover state and uppercase eyebrows' },
  { key: 'canvasColor', label: 'Page Background', group: 'surfaces', hint: 'Main background across all pages' },
  { key: 'subtleSurfaceColor', label: 'Alternating Band', group: 'surfaces', hint: 'Section stripes & table headers' },
  { key: 'cardColor', label: 'Card & Form Surface', group: 'surfaces', hint: 'Cards, modals, panels, inputs' },
  { key: 'borderColor', label: 'Border Hairline', group: 'surfaces', hint: 'Card borders, dividers, table rules' },
  { key: 'textPrimaryColor', label: 'Primary Text', group: 'text', hint: 'Body copy & main labels' },
  { key: 'textSecondaryColor', label: 'Secondary Text', group: 'text', hint: 'Supporting paragraphs' },
  { key: 'textMutedColor', label: 'Muted Caption Text', group: 'text', hint: 'Timestamps, eyebrows, hints' },
];

function extractPalette(s: SiteSettings): ThemePalette {
  return {
    primaryColor: s.primaryColor,
    primaryDeepColor: s.primaryDeepColor,
    accentColor: s.accentColor,
    accentHoverColor: s.accentHoverColor,
    canvasColor: s.canvasColor,
    subtleSurfaceColor: s.subtleSurfaceColor,
    cardColor: s.cardColor,
    borderColor: s.borderColor,
    textPrimaryColor: s.textPrimaryColor,
    textSecondaryColor: s.textSecondaryColor,
    textMutedColor: s.textMutedColor,
  };
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({ onToast }) => {
  const { settings, saveSiteSettings, resetSiteSettingsToDefaults, previewThemePalette } =
    useAppData();
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  // Live preview the entire website while editing colors; clear override on unmount
  useEffect(() => {
    return () => {
      previewThemePalette(null);
    };
  }, [previewThemePalette]);

  const updateThemeColor = (key: keyof ThemePalette, value: string) => {
    const next = { ...draft, [key]: value, surfaceTheme: 'custom' as const };
    setDraft(next);
    if (isValidHexColor(value)) {
      previewThemePalette(extractPalette(next));
    }
  };

  const applyPreset = (preset: (typeof THEME_PRESETS)[number]) => {
    const next: SiteSettings = {
      ...draft,
      ...preset.palette,
      surfaceTheme: preset.surfaceTheme,
    };
    setDraft(next);
    previewThemePalette(preset.palette);
    onToast(`Previewing "${preset.name}". Click Save Changes to publish live.`);
  };

  const handleResetTheme = () => {
    const next: SiteSettings = {
      ...draft,
      ...DEFAULT_THEME_PALETTE,
      surfaceTheme: 'ivory',
    };
    setDraft(next);
    previewThemePalette(DEFAULT_THEME_PALETTE);
    onToast('Previewing default Royal Sovereign Navy & Gold theme. Click Save Changes to apply.');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(draft);
      onToast('Entire website colour theme & settings saved and applied live.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = async () => {
    setSaving(true);
    try {
      await resetSiteSettingsToDefaults();
      onToast('Website branding, theme, and contact details reset to defaults.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to reset settings.');
    } finally {
      setSaving(false);
    }
  };

  const renderColorGroup = (title: string, group: 'brand' | 'surfaces' | 'text') => (
    <div className="space-y-3">
      <h4 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--brand-accent-hover)]">
        {title}
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {THEME_FIELDS.filter((f) => f.group === group).map((field) => {
          const val = draft[field.key];
          const pickerVal = isValidHexColor(val) ? val : DEFAULT_THEME_PALETTE[field.key];
          return (
            <div
              key={field.key}
              className="border border-[var(--surface-border)] bg-[var(--surface-canvas)] p-3 space-y-2"
            >
              <div>
                <label className="block text-xs font-semibold text-[var(--text-primary)]">
                  {field.label}
                </label>
                <span className="block text-[11px] text-[var(--text-muted)] leading-snug">
                  {field.hint}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={pickerVal}
                  aria-label={field.label}
                  onChange={(e) => updateThemeColor(field.key, e.target.value)}
                  className="w-9 h-9 border border-[var(--surface-border)] cursor-pointer p-0.5 bg-[var(--surface-card)] shrink-0"
                />
                <input
                  type="text"
                  maxLength={7}
                  value={val}
                  onChange={(e) => updateThemeColor(field.key, e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono-data border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-primary)]"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--brand-primary)]">
            Website Customisation & Full Colour Theme
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Every colour, surface, text shade, banner, logo, and contact detail is controlled exclusively here and applied across the entire website and PDF checklists.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetAll}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[var(--surface-border)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] rounded-sm cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--brand-primary)] text-white hover:opacity-90 rounded-sm cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Entire Website Colour Theme */}
      <section className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--surface-border)]">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[var(--brand-accent)]" />
            <h3 className="font-display text-xl font-bold text-[var(--brand-primary)]">
              Entire Website Colour Theme
            </h3>
          </div>
          <button
            type="button"
            onClick={handleResetTheme}
            className="text-xs font-semibold text-[var(--brand-primary)] underline underline-offset-4 hover:text-[var(--brand-accent-hover)] cursor-pointer self-start sm:self-auto"
          >
            Reset Theme to Royal Default
          </button>
        </div>

        {/* One-Click Presets */}
        <div className="space-y-2.5">
          <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            One-Click Complete Palettes (live preview)
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {THEME_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => applyPreset(preset)}
                className="flex items-center gap-3 px-3 py-2.5 text-left text-xs font-semibold border border-[var(--surface-border)] hover:border-[var(--brand-accent)] bg-[var(--surface-canvas)] text-[var(--text-primary)] cursor-pointer transition-colors"
              >
                <span className="inline-flex shrink-0 border border-black/15">
                  <span className="w-4 h-6" style={{ backgroundColor: preset.palette.primaryDeepColor }} />
                  <span className="w-4 h-6" style={{ backgroundColor: preset.palette.primaryColor }} />
                  <span className="w-3 h-6" style={{ backgroundColor: preset.palette.accentColor }} />
                  <span className="w-3 h-6" style={{ backgroundColor: preset.palette.canvasColor }} />
                </span>
                <span className="truncate">{preset.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* All 11 Theme Color Tokens */}
        <div className="space-y-5 pt-2">
          {renderColorGroup('Brand & Accent Colours', 'brand')}
          {renderColorGroup('Backgrounds, Cards & Borders', 'surfaces')}
          {renderColorGroup('Typography Colours', 'text')}
        </div>

        {/* Live Miniature Website Preview */}
        <div className="border border-[var(--surface-border)] overflow-hidden">
          <div
            className="px-4 py-2.5 flex items-center justify-between border-b-2"
            style={{
              backgroundColor: draft.primaryDeepColor,
              borderColor: draft.accentColor,
            }}
          >
            <span className="font-display text-sm font-bold text-white truncate">
              {draft.firmName || 'Company Name'}
            </span>
            <span
              className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: draft.accentColor,
                color: draft.primaryDeepColor,
              }}
            >
              Book Consultation
            </span>
          </div>
          <div
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{ backgroundColor: draft.canvasColor }}
          >
            <div className="space-y-1">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.14em]"
                style={{ color: draft.accentHoverColor }}
              >
                Live Theme Preview
              </p>
              <p className="font-display text-lg font-bold" style={{ color: draft.primaryColor }}>
                Headings, Navigation & Buttons
              </p>
              <p className="text-xs" style={{ color: draft.textSecondaryColor }}>
                Secondary copy and body descriptions adapt instantly across all pages.
              </p>
              <p className="text-[11px]" style={{ color: draft.textMutedColor }}>
                Muted metadata, timelines & footer captions.
              </p>
            </div>
            <div
              className="p-3.5 shrink-0 min-w-[190px] border border-t-2"
              style={{
                backgroundColor: draft.cardColor,
                borderColor: draft.borderColor,
                borderTopColor: draft.accentColor,
              }}
            >
              <p className="text-xs font-bold" style={{ color: draft.textPrimaryColor }}>
                Service Card Sample
              </p>
              <p className="text-[11px] mt-1" style={{ color: draft.textMutedColor }}>
                Border, card & accent
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Logos & Images */}
      <section className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-6 space-y-5">
        <h3 className="font-display text-lg font-bold text-[var(--brand-primary)] pb-3 border-b border-[var(--surface-border)]">
          Brand Identity & Visuals
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Firm Name</label>
            <input
              type="text"
              maxLength={120}
              value={draft.firmName}
              onChange={(e) => setDraft({ ...draft, firmName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm focus-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Tagline</label>
            <input
              type="text"
              maxLength={120}
              value={draft.tagline}
              onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm focus-ring"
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
      <section className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[var(--brand-primary)] pb-3 border-b border-[var(--surface-border)]">
          Homepage & About Content
        </h3>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
            Optional Top Announcement Bar
          </label>
          <input
            type="text"
            maxLength={240}
            value={draft.announcementText}
            onChange={(e) => setDraft({ ...draft, announcementText: e.target.value })}
            placeholder="Leave blank to hide announcement bar"
            className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm focus-ring"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Hero Heading</label>
          <input
            type="text"
            minLength={5}
            maxLength={220}
            value={draft.heroHeading}
            onChange={(e) => setDraft({ ...draft, heroHeading: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm focus-ring"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Hero Subheading</label>
          <textarea
            rows={2}
            maxLength={500}
            value={draft.heroSubheading}
            onChange={(e) => setDraft({ ...draft, heroSubheading: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm focus-ring"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
            About Us Introduction
          </label>
          <textarea
            rows={3}
            maxLength={2000}
            value={draft.aboutIntro}
            onChange={(e) => setDraft({ ...draft, aboutIntro: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm focus-ring"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Our Mission</label>
            <textarea
              rows={3}
              maxLength={1000}
              value={draft.mission}
              onChange={(e) => setDraft({ ...draft, mission: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm focus-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Our Vision</label>
            <textarea
              rows={3}
              maxLength={1000}
              value={draft.vision}
              onChange={(e) => setDraft({ ...draft, vision: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm focus-ring"
            />
          </div>
        </div>
      </section>

      {/* Contact Details */}
      <section className="bg-[var(--surface-card)] border border-[var(--surface-border)] p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-[var(--brand-primary)] pb-3 border-b border-[var(--surface-border)]">
          Contact & Footer Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Phone Numbers (use / to separate)
            </label>
            <input
              type="text"
              maxLength={60}
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              placeholder="+91 8870002141 / 42 / 37 / 10"
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              WhatsApp Number (digits with country code)
            </label>
            <input
              type="text"
              maxLength={30}
              value={draft.whatsapp}
              onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Email</label>
            <input
              type="email"
              maxLength={160}
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Office Hours</label>
            <input
              type="text"
              maxLength={120}
              value={draft.officeHours}
              onChange={(e) => setDraft({ ...draft, officeHours: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Website URL</label>
            <input
              type="text"
              maxLength={160}
              value={draft.website}
              onChange={(e) => setDraft({ ...draft, website: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Google Review Link
            </label>
            <input
              type="text"
              maxLength={300}
              value={draft.reviewLink}
              onChange={(e) => setDraft({ ...draft, reviewLink: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Google Rating Display
            </label>
            <input
              type="text"
              maxLength={40}
              value={draft.googleRatingLabel}
              onChange={(e) => setDraft({ ...draft, googleRatingLabel: e.target.value })}
              placeholder="4.9 / 5.0"
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Google Maps Location URL
            </label>
            <input
              type="url"
              maxLength={500}
              value={draft.mapUrl}
              onChange={(e) => setDraft({ ...draft, mapUrl: e.target.value })}
              placeholder="https://www.google.com/maps/place/..."
              className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">Office Address</label>
          <textarea
            rows={2}
            maxLength={300}
            value={draft.address}
            onChange={(e) => setDraft({ ...draft, address: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-[var(--surface-border)] bg-[var(--surface-card)] rounded-sm focus-ring"
          />
        </div>
      </section>
    </form>
  );
};
