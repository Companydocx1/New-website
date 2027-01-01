import { SiteSettings } from '../types';

export interface ThemePaletteTokens {
  primaryColor: string;
  primaryDeepColor: string;
  accentColor: string;
  accentHoverColor: string;
  canvasColor: string;
  subtleSurfaceColor: string;
  cardColor: string;
  borderColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  textMutedColor: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  tagline: string;
  mode: 'light' | 'dark';
  surfaceTheme: SiteSettings['surfaceTheme'];
  palette: ThemePaletteTokens;
}

export const THEME_PRESETS: ThemePreset[] = [
  // --- Light Executive Themes (7) ---
  {
    id: 'royal-sovereign',
    name: 'Royal Sovereign Navy & Gold',
    tagline: 'Signature legal chamber ivory',
    mode: 'light',
    surfaceTheme: 'ivory',
    palette: {
      primaryColor: '#051933',
      primaryDeepColor: '#030F1F',
      accentColor: '#D4A53A',
      accentHoverColor: '#B8861E',
      canvasColor: '#F9F7F3',
      subtleSurfaceColor: '#EFEAE0',
      cardColor: '#FFFFFF',
      borderColor: '#DDD5C4',
      textPrimaryColor: '#081526',
      textSecondaryColor: '#394659',
      textMutedColor: '#5C6779',
    },
  },
  {
    id: 'imperial-burgundy',
    name: 'Imperial Burgundy & Champagne',
    tagline: 'Counsel claret & warm cream',
    mode: 'light',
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
    id: 'chancery-emerald',
    name: 'Chancery Emerald & Brass',
    tagline: 'Heritage green & burnished gold',
    mode: 'light',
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
    id: 'corporate-sapphire',
    name: 'Corporate Sapphire & White',
    tagline: 'Crisp boardroom authority',
    mode: 'light',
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
    id: 'heritage-plum',
    name: 'Heritage Plum & Amber',
    tagline: 'Executive dusk & satin amber',
    mode: 'light',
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
  {
    id: 'ivory-bronze',
    name: 'Ivory & Bronze Minimal',
    tagline: 'Warm parchment & antique bronze',
    mode: 'light',
    surfaceTheme: 'ivory',
    palette: {
      primaryColor: '#2C2118',
      primaryDeepColor: '#1A130D',
      accentColor: '#B87F3D',
      accentHoverColor: '#925F25',
      canvasColor: '#FAF8F4',
      subtleSurfaceColor: '#F0EBE2',
      cardColor: '#FFFFFF',
      borderColor: '#DFD6C7',
      textPrimaryColor: '#201812',
      textSecondaryColor: '#52453A',
      textMutedColor: '#75665A',
    },
  },
  {
    id: 'pearl-slate',
    name: 'Pearl Slate & Copper',
    tagline: 'Architectural cool stone & copper',
    mode: 'light',
    surfaceTheme: 'slate',
    palette: {
      primaryColor: '#1A2430',
      primaryDeepColor: '#101720',
      accentColor: '#C27848',
      accentHoverColor: '#9C592F',
      canvasColor: '#F5F7FA',
      subtleSurfaceColor: '#E9EEF4',
      cardColor: '#FFFFFF',
      borderColor: '#D0D8E3',
      textPrimaryColor: '#131C26',
      textSecondaryColor: '#414F60',
      textMutedColor: '#647488',
    },
  },

  // --- Dark Luxury Themes (3) ---
  {
    id: 'noir-obsidian',
    name: 'Noir Sovereign Obsidian',
    tagline: 'Ultra-luxury onyx & 24k gold',
    mode: 'dark',
    surfaceTheme: 'custom',
    palette: {
      primaryColor: '#21242E',
      primaryDeepColor: '#0A0B0F',
      accentColor: '#DFB14F',
      accentHoverColor: '#F0CB75',
      canvasColor: '#0E1015',
      subtleSurfaceColor: '#151821',
      cardColor: '#181B24',
      borderColor: '#2A2F3D',
      textPrimaryColor: '#F5F2EA',
      textSecondaryColor: '#C8C5BC',
      textMutedColor: '#9A9891',
    },
  },
  {
    id: 'royal-midnight',
    name: 'Royal Midnight Blue & Gold',
    tagline: 'Deep twilight navy & champagne',
    mode: 'dark',
    surfaceTheme: 'custom',
    palette: {
      primaryColor: '#163156',
      primaryDeepColor: '#060F1D',
      accentColor: '#E2B857',
      accentHoverColor: '#F2D07E',
      canvasColor: '#0A1424',
      subtleSurfaceColor: '#101E34',
      cardColor: '#12223B',
      borderColor: '#223656',
      textPrimaryColor: '#F3F5F8',
      textSecondaryColor: '#C2CDDE',
      textMutedColor: '#8FA2BE',
    },
  },
  {
    id: 'emerald-velvet',
    name: 'Emerald Velvet Dark',
    tagline: 'Private-banking forest & brass',
    mode: 'dark',
    surfaceTheme: 'custom',
    palette: {
      primaryColor: '#134034',
      primaryDeepColor: '#051511',
      accentColor: '#DCB14F',
      accentHoverColor: '#EECA76',
      canvasColor: '#081814',
      subtleSurfaceColor: '#0E241E',
      cardColor: '#102922',
      borderColor: '#1F4238',
      textPrimaryColor: '#F1F6F3',
      textSecondaryColor: '#BCD1C8',
      textMutedColor: '#8BA89C',
    },
  },
];

export function isHexColorDark(hex: string): boolean {
  const clean = (hex || '').replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  // Standard perceived luminance formula
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.48;
}

export function palettesMatch(
  a: Partial<ThemePaletteTokens>,
  b: ThemePaletteTokens,
): boolean {
  const keys = Object.keys(b) as (keyof ThemePaletteTokens)[];
  return keys.every(
    (k) => (a[k] || '').toUpperCase() === b[k].toUpperCase(),
  );
}
