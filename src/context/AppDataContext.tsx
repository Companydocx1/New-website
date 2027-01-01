import React, { useCallback, useContext, useEffect, useMemo, useRef, useState, createContext } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  ClientItem,
  EnquiryItem,
  EnquiryStatus,
  OfferItem,
  PreferredContact,
  ReviewItem,
  ServiceCategory,
  ServiceItem,
  SiteSettings,
} from '../types';
import {
  ASSET_IMAGES,
  getInitials,
  hexToDarkerShade,
  hexToLighterShade,
  hexToRgbCsv,
  isOfferExpired,
  isValidHexColor,
  sanitizeId,
  slugify,
  truncate,
} from '../lib/utils';
import { isHexColorDark } from '../lib/themePresets';

export interface ThemePalette {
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

export const DEFAULT_THEME_PALETTE: ThemePalette = {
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
};

const FALLBACK_SITE_SETTINGS: SiteSettings = {
  firmName: 'DILF COMPANYDOCX PRIVATE LIMITED',
  tagline: 'Your Trusted Legal & Accounting Partner',
  heroHeading: 'Commanding Legal Counsel & Accounting Precision for Growing Enterprises.',
  heroSubheading:
    'Corporate incorporation, statutory filings, IPR, licensing, GST, taxation, and financial advisory delivered from Anna Salai, Chennai across India.',
  heroImageUrl: ASSET_IMAGES.royalHero,
  logoUrl: ASSET_IMAGES.logo,
  ...DEFAULT_THEME_PALETTE,
  surfaceTheme: 'ivory',
  phone: '+91 8870002141 / 42 / 37 / 10',
  whatsapp: '918870002141',
  email: 'admin@companydocx.com',
  address: 'No. 623, Anna Salai, Thousand Lights, Chennai - 600006.',
  website: 'https://companydocx.com',
  reviewLink: '',
  mapUrl:
    'https://www.google.com/maps/search/?api=1&query=No.+623,+Anna+Salai,+Thousand+Lights,+Chennai+-+600006',
  googleRatingLabel: '4.9 / 5.0',
  officeHours: 'Mon – Sat: 9:30 AM – 7:00 PM',
  aboutIntro:
    'DILF COMPANYDOCX PRIVATE LIMITED provides end-to-end corporate registration, regulatory compliance, legal documentation, intellectual property, GST, taxation, and accounting advisory.',
  mission:
    'To deliver clear, timely, and compliant legal and financial execution for startups, SMEs, NGOs, and established enterprises.',
  vision:
    'To be the most trusted single-window corporate legal and accounting partner for ambitious businesses across India.',
  announcementText: '',
  hiddenServiceIds: [],
  hiddenOfferIds: [],
  hiddenClientIds: [],
  hiddenReviewIds: [],
};

export interface SubmitEnquiryInput {
  customerName: string;
  mobileNumber: string;
  whatsappNumber: string;
  email: string;
  serviceCategory: string;
  serviceName: string;
  serviceId?: string;
  message: string;
  preferredContact: PreferredContact;
  status?: EnquiryStatus;
  adminNotes?: string;
}

export interface AdminSessionInfo {
  sessionId: string;
  username: string;
  email: string;
  role: 'admin';
  authSource: 'env' | 'store' | 'google';
  createdAt: string;
  expiresAt: string;
  idleExpiresAt: string;
}

export interface AuthStatusInfo {
  setupRequired: boolean;
  envConfigured: boolean;
  adminUsername: string;
  adminEmail: string;
}

interface AppDataContextValue {
  settings: SiteSettings;
  categories: ServiceCategory[];
  getCategoryById: (id: string) => ServiceCategory;
  allServices: ServiceItem[];
  publicServices: ServiceItem[];
  allOffers: OfferItem[];
  publicOffers: OfferItem[];
  allClients: ClientItem[];
  publicClients: ClientItem[];
  allReviews: ReviewItem[];
  publicReviews: ReviewItem[];
  enquiries: EnquiryItem[];
  loadingPublic: boolean;
  loadingEnquiries: boolean;
  authReady: boolean;
  authStatus: AuthStatusInfo;
  adminSession: AdminSessionInfo | null;
  activeSessionsCount: number;
  isAdmin: boolean;
  authError: string | null;
  authNotice: string | null;
  backendError: string | null;
  backendErrorCode: string | null;
  clearAuthMessages: () => void;
  refreshAuthStatus: () => Promise<void>;
  setupAdminAccount: (username: string, email: string, password: string) => Promise<boolean>;
  signInAdminWithCredentials: (identifier: string, password: string) => Promise<boolean>;
  signInAdminWithGoogle: () => Promise<boolean>;
  changeAdminPassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  signOutOtherSessions: () => Promise<number>;
  signOutAdmin: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  loadAdminData: () => Promise<void>;
  saveCategory: (category: ServiceCategory) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  saveService: (service: ServiceItem) => Promise<void>;
  toggleServicePrice: (service: ServiceItem) => Promise<void>;
  bulkToggleAllPrices: (showPrice: boolean) => Promise<number>;
  toggleServiceActive: (service: ServiceItem) => Promise<void>;
  deleteService: (service: ServiceItem) => Promise<void>;
  saveOffer: (offer: OfferItem) => Promise<void>;
  toggleOfferActive: (offer: OfferItem) => Promise<void>;
  deleteOffer: (offer: OfferItem) => Promise<void>;
  saveClient: (client: ClientItem) => Promise<void>;
  toggleClientActive: (client: ClientItem) => Promise<void>;
  deleteClient: (client: ClientItem) => Promise<void>;
  saveReview: (review: ReviewItem) => Promise<void>;
  toggleReviewActive: (review: ReviewItem) => Promise<void>;
  deleteReview: (review: ReviewItem) => Promise<void>;
  submitEnquiry: (input: SubmitEnquiryInput) => Promise<EnquiryItem>;
  updateEnquiry: (enquiry: EnquiryItem, status: EnquiryStatus, adminNotes: string) => Promise<void>;
  deleteEnquiry: (enquiryId: string) => Promise<void>;
  saveSiteSettings: (next: SiteSettings) => Promise<void>;
  resetSiteSettingsToDefaults: () => Promise<void>;
  previewThemePalette: (palette: Partial<ThemePalette> | null) => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

const DEFAULT_AUTH_STATUS: AuthStatusInfo = {
  setupRequired: false,
  envConfigured: false,
  adminUsername: 'Companydocx',
  adminEmail: 'admin@companydocx.com',
};

function normalizeHex(val: unknown, fallback: string): string {
  return typeof val === 'string' && isValidHexColor(val) ? val : fallback;
}

function normalizeSettings(raw: Partial<SiteSettings> | null | undefined): SiteSettings {
  const primary = normalizeHex(raw?.primaryColor, DEFAULT_THEME_PALETTE.primaryColor);
  const accent = normalizeHex(raw?.accentColor, DEFAULT_THEME_PALETTE.accentColor);
  return {
    ...FALLBACK_SITE_SETTINGS,
    ...(raw || {}),
    primaryColor: primary,
    primaryDeepColor: normalizeHex(
      raw?.primaryDeepColor,
      raw?.primaryColor ? hexToDarkerShade(primary, 0.72) : DEFAULT_THEME_PALETTE.primaryDeepColor,
    ),
    accentColor: accent,
    accentHoverColor: normalizeHex(
      raw?.accentHoverColor,
      raw?.accentColor ? hexToDarkerShade(accent, 0.85) : DEFAULT_THEME_PALETTE.accentHoverColor,
    ),
    canvasColor: normalizeHex(raw?.canvasColor, DEFAULT_THEME_PALETTE.canvasColor),
    subtleSurfaceColor: normalizeHex(raw?.subtleSurfaceColor, DEFAULT_THEME_PALETTE.subtleSurfaceColor),
    cardColor: normalizeHex(raw?.cardColor, DEFAULT_THEME_PALETTE.cardColor),
    borderColor: normalizeHex(raw?.borderColor, DEFAULT_THEME_PALETTE.borderColor),
    textPrimaryColor: normalizeHex(raw?.textPrimaryColor, DEFAULT_THEME_PALETTE.textPrimaryColor),
    textSecondaryColor: normalizeHex(raw?.textSecondaryColor, DEFAULT_THEME_PALETTE.textSecondaryColor),
    textMutedColor: normalizeHex(raw?.textMutedColor, DEFAULT_THEME_PALETTE.textMutedColor),
    mapUrl: raw?.mapUrl || FALLBACK_SITE_SETTINGS.mapUrl,
    googleRatingLabel: raw?.googleRatingLabel || FALLBACK_SITE_SETTINGS.googleRatingLabel,
    hiddenServiceIds: Array.isArray(raw?.hiddenServiceIds) ? raw.hiddenServiceIds : [],
    hiddenOfferIds: Array.isArray(raw?.hiddenOfferIds) ? raw.hiddenOfferIds : [],
    hiddenClientIds: Array.isArray(raw?.hiddenClientIds) ? raw.hiddenClientIds : [],
    hiddenReviewIds: Array.isArray(raw?.hiddenReviewIds) ? raw.hiddenReviewIds : [],
  };
}

function applyThemeToRoot(theme: ThemePalette): void {
  const root = document.documentElement;
  const primary = normalizeHex(theme.primaryColor, DEFAULT_THEME_PALETTE.primaryColor);
  const primaryDeep = normalizeHex(theme.primaryDeepColor, hexToDarkerShade(primary, 0.72));
  const accent = normalizeHex(theme.accentColor, DEFAULT_THEME_PALETTE.accentColor);
  const accentHover = normalizeHex(theme.accentHoverColor, hexToDarkerShade(accent, 0.85));
  const canvas = normalizeHex(theme.canvasColor, DEFAULT_THEME_PALETTE.canvasColor);
  const subtle = normalizeHex(theme.subtleSurfaceColor, DEFAULT_THEME_PALETTE.subtleSurfaceColor);
  const card = normalizeHex(theme.cardColor, DEFAULT_THEME_PALETTE.cardColor);
  const border = normalizeHex(theme.borderColor, DEFAULT_THEME_PALETTE.borderColor);
  const textPrimary = normalizeHex(theme.textPrimaryColor, DEFAULT_THEME_PALETTE.textPrimaryColor);
  const textSecondary = normalizeHex(theme.textSecondaryColor, DEFAULT_THEME_PALETTE.textSecondaryColor);
  const textMuted = normalizeHex(theme.textMutedColor, DEFAULT_THEME_PALETTE.textMutedColor);

  root.style.setProperty('--brand-primary', primary);
  root.style.setProperty('--brand-primary-deep', primaryDeep);
  root.style.setProperty('--brand-primary-deep-rgb', hexToRgbCsv(primaryDeep, '3, 15, 31'));
  root.style.setProperty('--brand-accent', accent);
  root.style.setProperty('--brand-accent-rgb', hexToRgbCsv(accent, '212, 165, 58'));
  root.style.setProperty('--brand-accent-hover', accentHover);
  root.style.setProperty('--brand-accent-soft', hexToLighterShade(accent, 0.35));
  root.style.setProperty('--surface-canvas', canvas);
  root.style.setProperty('--surface-subtle', subtle);
  root.style.setProperty('--surface-card', card);
  root.style.setProperty('--surface-border', border);
  root.style.setProperty('--text-primary', textPrimary);
  root.style.setProperty('--text-secondary', textSecondary);
  root.style.setProperty('--text-muted', textMuted);
  root.setAttribute('data-theme-mode', isHexColorDark(canvas) ? 'dark' : 'light');
}

async function parseJsonSafe(res: Response): Promise<Record<string, unknown>> {
  try {
    const data = await res.json();
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SITE_SETTINGS);
  const [previewOverride, setPreviewOverride] = useState<Partial<ThemePalette> | null>(null);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [serverServices, setServerServices] = useState<ServiceItem[]>([]);
  const [serverOffers, setServerOffers] = useState<OfferItem[]>([]);
  const [serverClients, setServerClients] = useState<ClientItem[]>([]);
  const [serverReviews, setServerReviews] = useState<ReviewItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [loadingPublic, setLoadingPublic] = useState<boolean>(true);
  const [loadingEnquiries, setLoadingEnquiries] = useState<boolean>(false);

  // Strictly in-memory session token (never stored in localStorage or sessionStorage)
  const sessionTokenRef = useRef<string | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authStatus, setAuthStatus] = useState<AuthStatusInfo>(DEFAULT_AUTH_STATUS);
  const [adminSession, setAdminSession] = useState<AdminSessionInfo | null>(null);
  const [activeSessionsCount, setActiveSessionsCount] = useState<number>(1);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [backendErrorCode, setBackendErrorCode] = useState<string | null>(null);

  const isAdmin = Boolean(adminSession && sessionTokenRef.current);

  useEffect(() => {
    const activeTheme: ThemePalette = {
      primaryColor: previewOverride?.primaryColor ?? settings.primaryColor,
      primaryDeepColor: previewOverride?.primaryDeepColor ?? settings.primaryDeepColor,
      accentColor: previewOverride?.accentColor ?? settings.accentColor,
      accentHoverColor: previewOverride?.accentHoverColor ?? settings.accentHoverColor,
      canvasColor: previewOverride?.canvasColor ?? settings.canvasColor,
      subtleSurfaceColor: previewOverride?.subtleSurfaceColor ?? settings.subtleSurfaceColor,
      cardColor: previewOverride?.cardColor ?? settings.cardColor,
      borderColor: previewOverride?.borderColor ?? settings.borderColor,
      textPrimaryColor: previewOverride?.textPrimaryColor ?? settings.textPrimaryColor,
      textSecondaryColor: previewOverride?.textSecondaryColor ?? settings.textSecondaryColor,
      textMutedColor: previewOverride?.textMutedColor ?? settings.textMutedColor,
    };
    applyThemeToRoot(activeTheme);
    document.documentElement.setAttribute('data-surface-theme', settings.surfaceTheme || 'custom');
  }, [settings, previewOverride]);

  const previewThemePalette = useCallback((palette: Partial<ThemePalette> | null) => {
    setPreviewOverride(palette);
  }, []);

  const clearSessionState = useCallback((message?: string) => {
    sessionTokenRef.current = null;
    setAdminSession(null);
    setEnquiries([]);
    setActiveSessionsCount(1);
    if (message) setAuthError(message);
  }, []);

  const adminFetch = useCallback(
    async (url: string, init?: RequestInit): Promise<Response> => {
      const token = sessionTokenRef.current;
      if (!token) {
        clearSessionState('Administrator session required. Please sign in.');
        throw new Error('Administrator session required.');
      }
      const headers = new Headers(init?.headers || {});
      headers.set('Authorization', `Bearer ${token}`);
      if (init?.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...init, headers });
      if (res.status === 401) {
        clearSessionState('Your session expired or was revoked. Please sign in again.');
        throw new Error('Session expired. Please sign in again.');
      }
      return res;
    },
    [clearSessionState],
  );

  const refreshAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) {
        setBackendError(
          'Backend API returned HTML instead of JSON. Ensure Cloudflare is deploying with wrangler.toml (main = "worker.ts") and npx wrangler deploy.',
        );
        setBackendErrorCode('API_NOT_JSON');
        return;
      }
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        setBackendError(
          typeof data.error === 'string'
            ? data.error
            : `Backend service unavailable (HTTP ${res.status}).`,
        );
        setBackendErrorCode(typeof data.code === 'string' ? data.code : `HTTP_${res.status}`);
        return;
      }
      setBackendError(null);
      setBackendErrorCode(null);
      setAuthStatus({
        setupRequired: Boolean(data.setupRequired),
        envConfigured: Boolean(data.envConfigured),
        adminUsername: typeof data.adminUsername === 'string' ? data.adminUsername : 'Companydocx',
        adminEmail:
          typeof data.adminEmail === 'string' ? data.adminEmail : 'admin@companydocx.com',
      });
    } catch {
      setBackendError('Unable to reach the backend API (/api/auth/status). Please try again.');
      setBackendErrorCode('NETWORK_ERROR');
    } finally {
      setAuthReady(true);
    }
  }, []);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const res = await fetch('/api/public/data');
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) {
        setBackendError((prev) =>
          prev ||
          'Backend API returned HTML instead of JSON. Ensure Cloudflare is deploying with wrangler.toml (main = "worker.ts") and npx wrangler deploy.',
        );
        setBackendErrorCode((prev) => prev || 'API_NOT_JSON');
        return;
      }
      const data = await parseJsonSafe(res);
      if (res.ok) {
        if (data.settings && typeof data.settings === 'object') {
          setSettings(normalizeSettings(data.settings as Partial<SiteSettings>));
        }
        if (Array.isArray(data.categories)) setCategories(data.categories as ServiceCategory[]);
        if (Array.isArray(data.services)) setServerServices(data.services as ServiceItem[]);
        if (Array.isArray(data.offers)) setServerOffers(data.offers as OfferItem[]);
        if (Array.isArray(data.clients)) setServerClients(data.clients as ClientItem[]);
        if (Array.isArray(data.reviews)) setServerReviews(data.reviews as ReviewItem[]);
      } else {
        setBackendError(
          typeof data.error === 'string'
            ? data.error
            : `Could not load website data (HTTP ${res.status}).`,
        );
        setBackendErrorCode(typeof data.code === 'string' ? data.code : `HTTP_${res.status}`);
      }
    } catch {
      // Keep neutral fallback settings if server is momentarily unreachable
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!sessionTokenRef.current) return;
    setLoadingEnquiries(true);
    try {
      const res = await adminFetch('/api/admin/data');
      if (!res.ok) {
        const err = await parseJsonSafe(res);
        throw new Error(typeof err.error === 'string' ? err.error : 'Failed to load admin data.');
      }
      const data = await parseJsonSafe(res);
      if (data.settings && typeof data.settings === 'object') {
        setSettings(normalizeSettings(data.settings as Partial<SiteSettings>));
      }
      if (Array.isArray(data.categories)) setCategories(data.categories as ServiceCategory[]);
      if (Array.isArray(data.services)) setServerServices(data.services as ServiceItem[]);
      if (Array.isArray(data.offers)) setServerOffers(data.offers as OfferItem[]);
      if (Array.isArray(data.clients)) setServerClients(data.clients as ClientItem[]);
      if (Array.isArray(data.reviews)) setServerReviews(data.reviews as ReviewItem[]);
      if (Array.isArray(data.enquiries)) setEnquiries(data.enquiries as EnquiryItem[]);
      if (typeof data.activeSessions === 'number') setActiveSessionsCount(data.activeSessions);
      if (data.session && typeof data.session === 'object') {
        setAdminSession(data.session as AdminSessionInfo);
      }
    } finally {
      setLoadingEnquiries(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    void refreshPublicData();
    void refreshAuthStatus();
  }, [refreshPublicData, refreshAuthStatus]);

  useEffect(() => {
    if (!isAdmin) return;
    void loadAdminData();
    const timer = setInterval(() => {
      if (!sessionTokenRef.current) return;
      void adminFetch('/api/admin/enquiries')
        .then(async (res) => {
          if (!res.ok) return;
          const data = await parseJsonSafe(res);
          if (Array.isArray(data.enquiries)) setEnquiries(data.enquiries as EnquiryItem[]);
        })
        .catch(() => {
          // 401 handler already clears session state
        });
    }, 25000);
    return () => clearInterval(timer);
  }, [isAdmin, loadAdminData, adminFetch]);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99)),
    [categories],
  );

  const getCategoryById = useCallback(
    (id: string): ServiceCategory => {
      const match = sortedCategories.find(
        (c) => c.id.toUpperCase() === (id || '').toUpperCase(),
      );
      if (match) return match;
      return {
        id: id || 'GENERAL',
        code: (id || 'GEN').toUpperCase().slice(0, 6),
        name: id || 'General Services',
        shortName: id || 'General',
        description: '',
        iconName: 'Briefcase',
        defaultImage: ASSET_IMAGES.corporate,
      };
    },
    [sortedCategories],
  );

  // Pure admin-managed lists (zero hardcoded defaults)
  const allServices = useMemo(
    () =>
      serverServices
        .filter((s) => !s.deleted)
        .sort((a, b) => (a.sortOrder || 999) - (b.sortOrder || 999)),
    [serverServices],
  );

  const publicServices = useMemo(
    () => allServices.filter((s) => s.active && !s.deleted),
    [allServices],
  );

  const allOffers = useMemo(
    () => serverOffers.filter((o) => !o.deleted),
    [serverOffers],
  );

  const publicOffers = useMemo(
    () => allOffers.filter((o) => o.active && !o.deleted && !isOfferExpired(o.validUntil)),
    [allOffers],
  );

  const allClients = useMemo(
    () =>
      serverClients
        .filter((c) => !c.deleted)
        .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99)),
    [serverClients],
  );

  const publicClients = useMemo(
    () => allClients.filter((c) => c.active && !c.deleted),
    [allClients],
  );

  const allReviews = useMemo(
    () =>
      serverReviews
        .filter((r) => !r.deleted)
        .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99)),
    [serverReviews],
  );

  const publicReviews = useMemo(
    () => allReviews.filter((r) => r.active && !r.deleted),
    [allReviews],
  );

  const clearAuthMessages = useCallback(() => {
    setAuthError(null);
    setAuthNotice(null);
  }, []);

  const setupAdminAccount = useCallback(
    async (username: string, email: string, password: string): Promise<boolean> => {
      setAuthError(null);
      setAuthNotice(null);
      try {
        const res = await fetch('/api/auth/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password }),
        });
        const data = await parseJsonSafe(res);
        if (!res.ok) {
          setAuthError(typeof data.error === 'string' ? data.error : 'Setup failed. Please try again.');
          return false;
        }
        if (typeof data.token === 'string' && data.session && typeof data.session === 'object') {
          sessionTokenRef.current = data.token;
          setAdminSession(data.session as AdminSessionInfo);
          setAuthStatus((prev) => ({
            ...prev,
            setupRequired: false,
            adminUsername: (data.session as AdminSessionInfo).username,
            adminEmail: (data.session as AdminSessionInfo).email,
          }));
          setAuthNotice('Administrator account initialized securely.');
          return true;
        }
        setAuthError('Unexpected response from server.');
        return false;
      } catch {
        setAuthError('Could not reach the authentication server. Please try again.');
        return false;
      }
    },
    [],
  );

  const signInAdminWithCredentials = useCallback(
    async (identifier: string, password: string): Promise<boolean> => {
      setAuthError(null);
      setAuthNotice(null);
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password }),
        });
        const data = await parseJsonSafe(res);
        if (!res.ok) {
          if (data.code === 'SETUP_REQUIRED') {
            setAuthStatus((prev) => ({ ...prev, setupRequired: true }));
          }
          setAuthError(typeof data.error === 'string' ? data.error : 'Sign-in failed.');
          return false;
        }
        if (typeof data.token === 'string' && data.session && typeof data.session === 'object') {
          sessionTokenRef.current = data.token;
          setAdminSession(data.session as AdminSessionInfo);
          return true;
        }
        setAuthError('Unexpected response from server.');
        return false;
      } catch {
        setAuthError('Could not reach the authentication server. Please try again.');
        return false;
      }
    },
    [],
  );

  const signInAdminWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    setAuthNotice(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const idToken = await cred.user.getIdToken(true);
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      const data = await parseJsonSafe(res);
      // Clear Firebase client cache after exchanging for our server-verified in-memory session
      await signOut(auth).catch(() => undefined);
      if (!res.ok) {
        setAuthError(
          typeof data.error === 'string'
            ? data.error
            : 'Google Sign-In could not be verified. Please try again.',
        );
        return false;
      }
      if (typeof data.token === 'string' && data.session && typeof data.session === 'object') {
        sessionTokenRef.current = data.token;
        setAdminSession(data.session as AdminSessionInfo);
        return true;
      }
      setAuthError('Unexpected response from authentication server.');
      return false;
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return false;
      }
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains to enable Google Sign-In here, or sign in with your username and password above.`,
        );
        return false;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the Google sign-in popup. Please allow popups and try again.');
        return false;
      }
      setAuthError('Google Sign-In failed. Please try again or use your username and password.');
      return false;
    }
  }, []);

  const changeAdminPassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<boolean> => {
      setAuthError(null);
      setAuthNotice(null);
      try {
        const res = await adminFetch('/api/auth/change-password', {
          method: 'POST',
          body: JSON.stringify({ currentPassword, newPassword }),
        });
        const data = await parseJsonSafe(res);
        if (!res.ok) {
          setAuthError(typeof data.error === 'string' ? data.error : 'Password update failed.');
          return false;
        }
        if (typeof data.token === 'string' && data.session && typeof data.session === 'object') {
          sessionTokenRef.current = data.token;
          setAdminSession(data.session as AdminSessionInfo);
          setActiveSessionsCount(1);
        }
        setAuthNotice(
          typeof data.message === 'string'
            ? data.message
            : 'Password updated and other sessions revoked.',
        );
        return true;
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Password update failed.');
        return false;
      }
    },
    [adminFetch],
  );

  const signOutOtherSessions = useCallback(async (): Promise<number> => {
    const res = await adminFetch('/api/auth/logout-all', { method: 'POST' });
    const data = await parseJsonSafe(res);
    if (!res.ok) {
      throw new Error(typeof data.error === 'string' ? data.error : 'Could not revoke sessions.');
    }
    setActiveSessionsCount(1);
    return typeof data.revokedCount === 'number' ? data.revokedCount : 0;
  }, [adminFetch]);

  const signOutAdmin = useCallback(async () => {
    const token = sessionTokenRef.current;
    clearSessionState();
    setAuthError(null);
    setAuthNotice(null);
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors during logout cleanup
      }
    }
  }, [clearSessionState]);

  // --- Site Settings & Full Website Colour Theme ---
  const saveSiteSettings = useCallback(
    async (next: SiteSettings) => {
      const res = await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(next),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to save settings.');
      }
      const saved =
        data.settings && typeof data.settings === 'object'
          ? normalizeSettings(data.settings as Partial<SiteSettings>)
          : normalizeSettings(next);
      setSettings(saved);
      setPreviewOverride(null);
    },
    [adminFetch],
  );

  const resetSiteSettingsToDefaults = useCallback(async () => {
    await saveSiteSettings({
      ...FALLBACK_SITE_SETTINGS,
      hiddenServiceIds: [],
      hiddenOfferIds: [],
      hiddenClientIds: [],
      hiddenReviewIds: [],
    });
  }, [saveSiteSettings]);

  // --- Categories CRUD ---
  const saveCategory = useCallback(
    async (category: ServiceCategory) => {
      const id = sanitizeId(category.id || category.code || slugify(category.name));
      const res = await adminFetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify({ ...category, id }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to save category.');
      }
      const saved = (data.category as ServiceCategory) || { ...category, id, source: 'server' };
      setCategories((prev) => [...prev.filter((item) => item.id !== id), saved]);
    },
    [adminFetch],
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      const res = await adminFetch(`/api/admin/categories/${encodeURIComponent(categoryId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await parseJsonSafe(res);
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete category.');
      }
      setCategories((prev) => prev.filter((item) => item.id !== categoryId));
    },
    [adminFetch],
  );

  // --- Services CRUD ---
  const saveService = useCallback(
    async (service: ServiceItem) => {
      const id = sanitizeId(service.id || slugify(service.name));
      const res = await adminFetch(`/api/admin/services/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify({ ...service, id, deleted: false }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to save service.');
      }
      const saved = (data.service as ServiceItem) || { ...service, id, deleted: false, source: 'server' };
      setServerServices((prev) => [...prev.filter((item) => item.id !== id), saved]);
    },
    [adminFetch],
  );

  const toggleServicePrice = useCallback(
    async (service: ServiceItem) => {
      await saveService({ ...service, showPrice: !service.showPrice });
    },
    [saveService],
  );

  const bulkToggleAllPrices = useCallback(
    async (showPrice: boolean): Promise<number> => {
      const res = await adminFetch('/api/admin/services/bulk-price', {
        method: 'POST',
        body: JSON.stringify({ showPrice }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to update price visibility.');
      }
      if (Array.isArray(data.services)) {
        setServerServices(data.services as ServiceItem[]);
      } else {
        setServerServices((prev) => prev.map((item) => ({ ...item, showPrice })));
      }
      return typeof data.updatedCount === 'number' ? data.updatedCount : 0;
    },
    [adminFetch],
  );

  const toggleServiceActive = useCallback(
    async (service: ServiceItem) => {
      await saveService({ ...service, active: !service.active });
    },
    [saveService],
  );

  const deleteService = useCallback(
    async (service: ServiceItem) => {
      const id = service.id;
      const res = await adminFetch(`/api/admin/services/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await parseJsonSafe(res);
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete service.');
      }
      setServerServices((prev) => prev.filter((item) => item.id !== id));
    },
    [adminFetch],
  );

  // --- Offers CRUD ---
  const saveOffer = useCallback(
    async (offer: OfferItem) => {
      const id = sanitizeId(offer.id || `offer-${slugify(offer.title)}`);
      const res = await adminFetch(`/api/admin/offers/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify({ ...offer, id, deleted: false }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to save offer.');
      }
      const saved = (data.offer as OfferItem) || { ...offer, id, deleted: false, source: 'server' };
      setServerOffers((prev) => [...prev.filter((item) => item.id !== id), saved]);
    },
    [adminFetch],
  );

  const toggleOfferActive = useCallback(
    async (offer: OfferItem) => {
      await saveOffer({ ...offer, active: !offer.active });
    },
    [saveOffer],
  );

  const deleteOffer = useCallback(
    async (offer: OfferItem) => {
      const id = offer.id;
      const res = await adminFetch(`/api/admin/offers/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await parseJsonSafe(res);
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete offer.');
      }
      setServerOffers((prev) => prev.filter((item) => item.id !== id));
    },
    [adminFetch],
  );

  // --- Clients CRUD ---
  const saveClient = useCallback(
    async (client: ClientItem) => {
      const id = sanitizeId(client.id || `client-${slugify(client.name)}`);
      const initials = (client.initials || getInitials(client.name)).toUpperCase().slice(0, 6);
      const res = await adminFetch(`/api/admin/clients/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify({ ...client, id, initials, deleted: false }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to save client.');
      }
      const saved =
        (data.client as ClientItem) || { ...client, id, initials, deleted: false, source: 'server' };
      setServerClients((prev) => [...prev.filter((item) => item.id !== id), saved]);
    },
    [adminFetch],
  );

  const toggleClientActive = useCallback(
    async (client: ClientItem) => {
      await saveClient({ ...client, active: !client.active });
    },
    [saveClient],
  );

  const deleteClient = useCallback(
    async (client: ClientItem) => {
      const id = client.id;
      const res = await adminFetch(`/api/admin/clients/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await parseJsonSafe(res);
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete client.');
      }
      setServerClients((prev) => prev.filter((item) => item.id !== id));
    },
    [adminFetch],
  );

  // --- Reviews CRUD ---
  const saveReview = useCallback(
    async (review: ReviewItem) => {
      const id = sanitizeId(review.id || `review-${slugify(review.authorName)}`);
      const res = await adminFetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify({ ...review, id, deleted: false }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to save review.');
      }
      const saved = (data.review as ReviewItem) || { ...review, id, deleted: false, source: 'server' };
      setServerReviews((prev) => [...prev.filter((item) => item.id !== id), saved]);
    },
    [adminFetch],
  );

  const toggleReviewActive = useCallback(
    async (review: ReviewItem) => {
      await saveReview({ ...review, active: !review.active });
    },
    [saveReview],
  );

  const deleteReview = useCallback(
    async (review: ReviewItem) => {
      const id = review.id;
      const res = await adminFetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await parseJsonSafe(res);
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete review.');
      }
      setServerReviews((prev) => prev.filter((item) => item.id !== id));
    },
    [adminFetch],
  );

  // --- Enquiries ---
  const submitEnquiry = useCallback(
    async (input: SubmitEnquiryInput): Promise<EnquiryItem> => {
      const payload = {
        customerName: truncate(input.customerName, 120),
        mobileNumber: truncate(input.mobileNumber, 24),
        whatsappNumber: truncate(input.whatsappNumber || input.mobileNumber, 24),
        email: truncate(input.email.toLowerCase(), 160),
        serviceCategory: truncate(input.serviceCategory || 'General Consultation', 120),
        serviceName: truncate(input.serviceName || 'General Enquiry', 160),
        serviceId: truncate(input.serviceId || '', 100),
        message: truncate(input.message || '', 2000),
        preferredContact: input.preferredContact,
      };

      const res = isAdmin
        ? await adminFetch('/api/admin/enquiries', {
            method: 'POST',
            body: JSON.stringify({
              ...payload,
              status: input.status || 'new',
              adminNotes: input.adminNotes || '',
            }),
          })
        : await fetch('/api/public/enquiries', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(
          typeof data.error === 'string' ? data.error : 'Could not submit enquiry. Please try again.',
        );
      }
      const savedItem = data.enquiry as EnquiryItem;
      if (isAdmin && savedItem) {
        setEnquiries((prev) => [savedItem, ...prev.filter((e) => e.id !== savedItem.id)]);
      }
      return savedItem;
    },
    [isAdmin, adminFetch],
  );

  const updateEnquiry = useCallback(
    async (enquiry: EnquiryItem, status: EnquiryStatus, adminNotes: string) => {
      const notes = truncate(adminNotes, 1500);
      const res = await adminFetch(`/api/admin/enquiries/${encodeURIComponent(enquiry.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNotes: notes }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to update enquiry.');
      }
      const updated = (data.enquiry as EnquiryItem) || { ...enquiry, status, adminNotes: notes };
      setEnquiries((prev) => prev.map((e) => (e.id === enquiry.id ? updated : e)));
    },
    [adminFetch],
  );

  const deleteEnquiry = useCallback(
    async (enquiryId: string) => {
      const res = await adminFetch(`/api/admin/enquiries/${encodeURIComponent(enquiryId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await parseJsonSafe(res);
        throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete enquiry.');
      }
      setEnquiries((prev) => prev.filter((e) => e.id !== enquiryId));
    },
    [adminFetch],
  );

  return (
    <AppDataContext.Provider
      value={{
        settings,
        categories: sortedCategories,
        getCategoryById,
        allServices,
        publicServices,
        allOffers,
        publicOffers,
        allClients,
        publicClients,
        allReviews,
        publicReviews,
        enquiries,
        loadingPublic,
        loadingEnquiries,
        authReady,
        authStatus,
        adminSession,
        activeSessionsCount,
        isAdmin,
        authError,
        authNotice,
        backendError,
        backendErrorCode,
        clearAuthMessages,
        refreshAuthStatus,
        setupAdminAccount,
        signInAdminWithCredentials,
        signInAdminWithGoogle,
        changeAdminPassword,
        signOutOtherSessions,
        signOutAdmin,
        refreshPublicData,
        loadAdminData,
        saveCategory,
        deleteCategory,
        saveService,
        toggleServicePrice,
        bulkToggleAllPrices,
        toggleServiceActive,
        deleteService,
        saveOffer,
        toggleOfferActive,
        deleteOffer,
        saveClient,
        toggleClientActive,
        deleteClient,
        saveReview,
        toggleReviewActive,
        deleteReview,
        submitEnquiry,
        updateEnquiry,
        deleteEnquiry,
        saveSiteSettings,
        resetSiteSettingsToDefaults,
        previewThemePalette,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
