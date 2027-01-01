import React, { useCallback, useContext, useEffect, useMemo, useRef, useState, createContext } from 'react';
import {
  ClientItem,
  EnquiryItem,
  EnquiryStatus,
  OfferItem,
  PreferredContact,
  ReviewItem,
  ServiceItem,
  SiteSettings,
} from '../types';
import { DEFAULT_SERVICES } from '../data/defaultCatalog';
import { DEFAULT_OFFERS } from '../data/defaultOffers';
import { DEFAULT_CLIENTS } from '../data/defaultClients';
import { DEFAULT_REVIEWS } from '../data/defaultReviews';
import { DEFAULT_SITE_SETTINGS } from '../data/defaultSettings';
import {
  getInitials,
  hexToDarkerShade,
  isOfferExpired,
  isValidHexColor,
  sanitizeId,
  slugify,
  truncate,
} from '../lib/utils';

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
  authSource: 'env' | 'store';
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
  clearAuthMessages: () => void;
  refreshAuthStatus: () => Promise<void>;
  setupAdminAccount: (username: string, email: string, password: string) => Promise<boolean>;
  signInAdminWithCredentials: (identifier: string, password: string) => Promise<boolean>;
  changeAdminPassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  signOutOtherSessions: () => Promise<number>;
  signOutAdmin: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  loadAdminData: () => Promise<void>;
  saveService: (service: ServiceItem) => Promise<void>;
  toggleServicePrice: (service: ServiceItem) => Promise<void>;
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
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

const DEFAULT_AUTH_STATUS: AuthStatusInfo = {
  setupRequired: false,
  envConfigured: false,
  adminUsername: 'Companydocx',
  adminEmail: 'admin@companydocx.com',
};

function normalizeSettings(raw: Partial<SiteSettings> | null | undefined): SiteSettings {
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...(raw || {}),
    mapUrl: raw?.mapUrl || DEFAULT_SITE_SETTINGS.mapUrl,
    googleRatingLabel: raw?.googleRatingLabel || DEFAULT_SITE_SETTINGS.googleRatingLabel,
    hiddenServiceIds: Array.isArray(raw?.hiddenServiceIds) ? raw.hiddenServiceIds : [],
    hiddenOfferIds: Array.isArray(raw?.hiddenOfferIds) ? raw.hiddenOfferIds : [],
    hiddenClientIds: Array.isArray(raw?.hiddenClientIds) ? raw.hiddenClientIds : [],
    hiddenReviewIds: Array.isArray(raw?.hiddenReviewIds) ? raw.hiddenReviewIds : [],
  };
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
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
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

  const isAdmin = Boolean(adminSession && sessionTokenRef.current);

  useEffect(() => {
    const root = document.documentElement;
    const primary = isValidHexColor(settings.primaryColor) ? settings.primaryColor : '#051933';
    const accent = isValidHexColor(settings.accentColor) ? settings.accentColor : '#D4A53A';
    root.style.setProperty('--brand-primary', primary);
    root.style.setProperty('--brand-primary-deep', hexToDarkerShade(primary, 0.72));
    root.style.setProperty('--brand-accent', accent);
    root.style.setProperty('--brand-accent-hover', hexToDarkerShade(accent, 0.85));
    root.setAttribute('data-surface-theme', settings.surfaceTheme || 'ivory');
  }, [settings.primaryColor, settings.accentColor, settings.surfaceTheme]);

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
      if (!res.ok) return;
      const data = await parseJsonSafe(res);
      setAuthStatus({
        setupRequired: Boolean(data.setupRequired),
        envConfigured: Boolean(data.envConfigured),
        adminUsername: typeof data.adminUsername === 'string' ? data.adminUsername : 'Companydocx',
        adminEmail:
          typeof data.adminEmail === 'string' ? data.adminEmail : 'admin@companydocx.com',
      });
    } finally {
      setAuthReady(true);
    }
  }, []);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const res = await fetch('/api/public/data');
      if (res.ok) {
        const data = await parseJsonSafe(res);
        if (data.settings && typeof data.settings === 'object') {
          setSettings(normalizeSettings(data.settings as Partial<SiteSettings>));
        }
        if (Array.isArray(data.services)) setServerServices(data.services as ServiceItem[]);
        if (Array.isArray(data.offers)) setServerOffers(data.offers as OfferItem[]);
        if (Array.isArray(data.clients)) setServerClients(data.clients as ClientItem[]);
        if (Array.isArray(data.reviews)) setServerReviews(data.reviews as ReviewItem[]);
      }
    } catch {
      // Keep bundled defaults cleanly if server unreachable momentarily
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

  // Periodically refresh enquiries & verify active session while signed into /admin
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

  // Merged public & admin lists
  const allServices = useMemo(() => {
    const map = new Map<string, ServiceItem>();
    const hiddenSet = new Set(settings.hiddenServiceIds || []);
    DEFAULT_SERVICES.forEach((s) => {
      map.set(s.id, { ...s, active: hiddenSet.has(s.id) ? false : s.active, source: 'default' });
    });
    serverServices.forEach((fs) => {
      if (fs.deleted) map.delete(fs.id);
      else map.set(fs.id, { ...fs, source: 'server' });
    });
    return Array.from(map.values()).sort((a, b) => (a.sortOrder || 999) - (b.sortOrder || 999));
  }, [serverServices, settings.hiddenServiceIds]);

  const publicServices = useMemo(
    () => allServices.filter((s) => s.active && !s.deleted),
    [allServices],
  );

  const allOffers = useMemo(() => {
    const map = new Map<string, OfferItem>();
    const hiddenSet = new Set(settings.hiddenOfferIds || []);
    DEFAULT_OFFERS.forEach((o) => {
      map.set(o.id, { ...o, active: hiddenSet.has(o.id) ? false : o.active, source: 'default' });
    });
    serverOffers.forEach((fo) => {
      if (fo.deleted) map.delete(fo.id);
      else map.set(fo.id, { ...fo, source: 'server' });
    });
    return Array.from(map.values());
  }, [serverOffers, settings.hiddenOfferIds]);

  const publicOffers = useMemo(
    () => allOffers.filter((o) => o.active && !o.deleted && !isOfferExpired(o.validUntil)),
    [allOffers],
  );

  const allClients = useMemo(() => {
    const map = new Map<string, ClientItem>();
    const hiddenSet = new Set(settings.hiddenClientIds || []);
    DEFAULT_CLIENTS.forEach((c) => {
      map.set(c.id, { ...c, active: hiddenSet.has(c.id) ? false : c.active, source: 'default' });
    });
    serverClients.forEach((fc) => {
      if (fc.deleted) map.delete(fc.id);
      else map.set(fc.id, { ...fc, source: 'server' });
    });
    return Array.from(map.values()).sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
  }, [serverClients, settings.hiddenClientIds]);

  const publicClients = useMemo(
    () => allClients.filter((c) => c.active && !c.deleted),
    [allClients],
  );

  const allReviews = useMemo(() => {
    const map = new Map<string, ReviewItem>();
    const hiddenSet = new Set(settings.hiddenReviewIds || []);
    DEFAULT_REVIEWS.forEach((r) => {
      map.set(r.id, { ...r, active: hiddenSet.has(r.id) ? false : r.active, source: 'default' });
    });
    serverReviews.forEach((fr) => {
      if (fr.deleted) map.delete(fr.id);
      else map.set(fr.id, { ...fr, source: 'server' });
    });
    return Array.from(map.values()).sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
  }, [serverReviews, settings.hiddenReviewIds]);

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

  // --- Site Settings ---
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
      if (data.settings && typeof data.settings === 'object') {
        setSettings(normalizeSettings(data.settings as Partial<SiteSettings>));
      } else {
        setSettings(normalizeSettings(next));
      }
    },
    [adminFetch],
  );

  const resetSiteSettingsToDefaults = useCallback(async () => {
    await saveSiteSettings({
      ...DEFAULT_SITE_SETTINGS,
      hiddenServiceIds: settings.hiddenServiceIds || [],
      hiddenOfferIds: settings.hiddenOfferIds || [],
      hiddenClientIds: settings.hiddenClientIds || [],
      hiddenReviewIds: settings.hiddenReviewIds || [],
    });
  }, [
    saveSiteSettings,
    settings.hiddenClientIds,
    settings.hiddenOfferIds,
    settings.hiddenReviewIds,
    settings.hiddenServiceIds,
  ]);

  const syncHiddenId = useCallback(
    async (
      key: 'hiddenServiceIds' | 'hiddenOfferIds' | 'hiddenClientIds' | 'hiddenReviewIds',
      id: string,
      shouldHide: boolean,
    ) => {
      const current = new Set(settings[key] || []);
      if (shouldHide && !current.has(id)) {
        current.add(id);
        await saveSiteSettings({ ...settings, [key]: Array.from(current) });
      } else if (!shouldHide && current.delete(id)) {
        await saveSiteSettings({ ...settings, [key]: Array.from(current) });
      }
    },
    [saveSiteSettings, settings],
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
      if (DEFAULT_SERVICES.some((d) => d.id === id)) {
        await syncHiddenId('hiddenServiceIds', id, !saved.active);
      }
    },
    [adminFetch, syncHiddenId],
  );

  const toggleServicePrice = useCallback(
    async (service: ServiceItem) => {
      await saveService({ ...service, showPrice: !service.showPrice });
    },
    [saveService],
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
      const isDefault = DEFAULT_SERVICES.some((d) => d.id === id);
      if (isDefault) {
        const res = await adminFetch(`/api/admin/services/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify({ ...service, id, active: false, deleted: true }),
        });
        const data = await parseJsonSafe(res);
        if (!res.ok) {
          throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete service.');
        }
        await syncHiddenId('hiddenServiceIds', id, true);
        setServerServices((prev) => [
          ...prev.filter((item) => item.id !== id),
          { ...service, active: false, deleted: true, source: 'server' },
        ]);
      } else {
        const res = await adminFetch(`/api/admin/services/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (!res.ok) {
          const data = await parseJsonSafe(res);
          throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete service.');
        }
        setServerServices((prev) => prev.filter((item) => item.id !== id));
      }
    },
    [adminFetch, syncHiddenId],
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
      if (DEFAULT_OFFERS.some((d) => d.id === id)) {
        await syncHiddenId('hiddenOfferIds', id, !saved.active);
      }
    },
    [adminFetch, syncHiddenId],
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
      const isDefault = DEFAULT_OFFERS.some((d) => d.id === id);
      if (isDefault) {
        const res = await adminFetch(`/api/admin/offers/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify({ ...offer, id, active: false, deleted: true }),
        });
        if (!res.ok) {
          const data = await parseJsonSafe(res);
          throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete offer.');
        }
        await syncHiddenId('hiddenOfferIds', id, true);
        setServerOffers((prev) => [
          ...prev.filter((item) => item.id !== id),
          { ...offer, active: false, deleted: true, source: 'server' },
        ]);
      } else {
        const res = await adminFetch(`/api/admin/offers/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (!res.ok) {
          const data = await parseJsonSafe(res);
          throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete offer.');
        }
        setServerOffers((prev) => prev.filter((item) => item.id !== id));
      }
    },
    [adminFetch, syncHiddenId],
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
      if (DEFAULT_CLIENTS.some((d) => d.id === id)) {
        await syncHiddenId('hiddenClientIds', id, !saved.active);
      }
    },
    [adminFetch, syncHiddenId],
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
      const isDefault = DEFAULT_CLIENTS.some((d) => d.id === id);
      if (isDefault) {
        const res = await adminFetch(`/api/admin/clients/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify({ ...client, id, active: false, deleted: true }),
        });
        if (!res.ok) {
          const data = await parseJsonSafe(res);
          throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete client.');
        }
        await syncHiddenId('hiddenClientIds', id, true);
        setServerClients((prev) => [
          ...prev.filter((item) => item.id !== id),
          { ...client, active: false, deleted: true, source: 'server' },
        ]);
      } else {
        const res = await adminFetch(`/api/admin/clients/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (!res.ok) {
          const data = await parseJsonSafe(res);
          throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete client.');
        }
        setServerClients((prev) => prev.filter((item) => item.id !== id));
      }
    },
    [adminFetch, syncHiddenId],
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
      if (DEFAULT_REVIEWS.some((d) => d.id === id)) {
        await syncHiddenId('hiddenReviewIds', id, !saved.active);
      }
    },
    [adminFetch, syncHiddenId],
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
      const isDefault = DEFAULT_REVIEWS.some((d) => d.id === id);
      if (isDefault) {
        const res = await adminFetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify({ ...review, id, active: false, deleted: true }),
        });
        if (!res.ok) {
          const data = await parseJsonSafe(res);
          throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete review.');
        }
        await syncHiddenId('hiddenReviewIds', id, true);
        setServerReviews((prev) => [
          ...prev.filter((item) => item.id !== id),
          { ...review, active: false, deleted: true, source: 'server' },
        ]);
      } else {
        const res = await adminFetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (!res.ok) {
          const data = await parseJsonSafe(res);
          throw new Error(typeof data.error === 'string' ? data.error : 'Failed to delete review.');
        }
        setServerReviews((prev) => prev.filter((item) => item.id !== id));
      }
    },
    [adminFetch, syncHiddenId],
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
        clearAuthMessages,
        refreshAuthStatus,
        setupAdminAccount,
        signInAdminWithCredentials,
        changeAdminPassword,
        signOutOtherSessions,
        signOutAdmin,
        refreshPublicData,
        loadAdminData,
        saveService,
        toggleServicePrice,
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
