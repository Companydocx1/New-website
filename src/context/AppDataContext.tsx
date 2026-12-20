import React, { useCallback, useContext, useEffect, useMemo, useState, createContext } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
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
  auth,
  AUTHORIZED_ADMIN_EMAILS,
  db,
  googleProvider,
  handleFirestoreError,
  isBootstrappedAdminEmail,
  OperationType,
  resolveAdminLoginIdentifier,
  testConnection,
} from '../lib/firebase';
import {
  generateEnquiryRef,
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
  user: User | null;
  isAdmin: boolean;
  authError: string | null;
  authNotice: string | null;
  clearAuthMessages: () => void;
  signInAdmin: () => Promise<void>;
  signInAdminWithCredentials: (identifier: string, password: string) => Promise<void>;
  registerAdminAccount: (identifier: string, password: string) => Promise<void>;
  sendAdminPasswordReset: (identifier: string) => Promise<void>;
  resendAdminVerification: () => Promise<void>;
  refreshAdminSession: () => Promise<void>;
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

function normalizeSettings(raw: Partial<SiteSettings> | undefined): SiteSettings {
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

function buildServiceUpdateFields(service: ServiceItem) {
  const id = sanitizeId(service.id || slugify(service.name));
  const slug = slugify(service.slug || service.name) || id.toLowerCase();
  const govtFee = Math.max(0, Number(service.govtFee) || 0);
  const professionalFee = Math.max(0, Number(service.professionalFee) || 0);
  const totalPrice =
    service.totalPrice !== undefined && service.totalPrice >= 0
      ? Number(service.totalPrice)
      : govtFee + professionalFee;

  return {
    slug: truncate(slug, 120),
    name: truncate(service.name, 140),
    categoryId: service.categoryId,
    categoryName: truncate(service.categoryName, 120),
    shortDescription: truncate(service.shortDescription || service.name, 320),
    description: truncate(service.description || service.shortDescription || service.name, 4000),
    imageUrl: (service.imageUrl || '').slice(0, 200000),
    iconName: truncate(service.iconName || 'Scale', 60),
    benefits: (service.benefits || []).map((b) => truncate(b, 260)).filter(Boolean).slice(0, 20),
    eligibility: (service.eligibility || []).map((e) => truncate(e, 260)).filter(Boolean).slice(0, 20),
    requiredDocuments: (service.requiredDocuments || []).map((d) => truncate(d, 260)).filter(Boolean).slice(0, 40),
    govtFee,
    govtFeeLabel: truncate(service.govtFeeLabel || 'As applicable', 120),
    professionalFee,
    totalPrice,
    showPrice: Boolean(service.showPrice),
    processingTime: truncate(service.processingTime || '5 – 10 working days', 120),
    faqs: (service.faqs || [])
      .filter((f) => f && f.question.trim() && f.answer.trim())
      .slice(0, 15)
      .map((f) => ({
        question: truncate(f.question, 300),
        answer: truncate(f.answer, 1200),
      })),
    active: Boolean(service.active),
    deleted: Boolean(service.deleted),
    featured: Boolean(service.featured),
    sortOrder: Number.isFinite(service.sortOrder) ? Number(service.sortOrder) : 999,
    updatedAt: serverTimestamp(),
  };
}

function buildServiceCreatePayload(service: ServiceItem, id: string) {
  return {
    id,
    ...buildServiceUpdateFields({ ...service, id }),
    createdAt: serverTimestamp(),
  };
}

function buildOfferUpdateFields(offer: OfferItem) {
  return {
    title: truncate(offer.title, 160),
    serviceName: truncate(offer.serviceName, 140),
    serviceId: truncate(offer.serviceId || '', 100),
    originalPrice: Math.max(0, Number(offer.originalPrice) || 0),
    offerPrice: Math.max(0, Number(offer.offerPrice) || 0),
    description: truncate(offer.description || '', 1000),
    imageUrl: (offer.imageUrl || '').slice(0, 200000),
    validUntil: /^\d{4}-\d{2}-\d{2}$/.test(offer.validUntil) ? offer.validUntil : '2027-06-30',
    active: Boolean(offer.active),
    deleted: Boolean(offer.deleted),
    updatedAt: serverTimestamp(),
  };
}

function buildOfferCreatePayload(offer: OfferItem, id: string) {
  return {
    id,
    ...buildOfferUpdateFields({ ...offer, id }),
    createdAt: serverTimestamp(),
  };
}

function buildClientUpdateFields(client: ClientItem) {
  return {
    name: truncate(client.name, 140),
    initials: truncate((client.initials || getInitials(client.name)).toUpperCase(), 6),
    entityType: truncate(client.entityType || 'Company', 60),
    city: truncate(client.city || 'Chennai', 60),
    servicesProvided: truncate(client.servicesProvided || '', 320),
    logoUrl: (client.logoUrl || '').slice(0, 200000),
    active: Boolean(client.active),
    deleted: Boolean(client.deleted),
    sortOrder: Number.isFinite(client.sortOrder) ? Number(client.sortOrder) : 99,
    updatedAt: serverTimestamp(),
  };
}

function buildClientCreatePayload(client: ClientItem, id: string) {
  return {
    id,
    ...buildClientUpdateFields({ ...client, id }),
    createdAt: serverTimestamp(),
  };
}

function buildReviewUpdateFields(review: ReviewItem) {
  const clampedRating = Math.min(5, Math.max(1, Number(review.rating) || 5));
  return {
    channel: review.channel === 'whatsapp' ? 'whatsapp' : 'google',
    authorName: truncate(review.authorName, 120),
    subtitle: truncate(review.subtitle || '', 160),
    serviceTag: truncate(review.serviceTag || '', 140),
    dateLabel: truncate(review.dateLabel || '', 40),
    rating: clampedRating,
    message: truncate(review.message || '', 1200),
    imageUrl: (review.imageUrl || '').slice(0, 200000),
    active: Boolean(review.active),
    deleted: Boolean(review.deleted),
    sortOrder: Number.isFinite(review.sortOrder) ? Number(review.sortOrder) : 99,
    updatedAt: serverTimestamp(),
  };
}

function buildReviewCreatePayload(review: ReviewItem, id: string) {
  return {
    id,
    ...buildReviewUpdateFields({ ...review, id }),
    createdAt: serverTimestamp(),
  };
}

function buildSettingsPayload(next: SiteSettings) {
  const primaryColor = isValidHexColor(next.primaryColor) ? next.primaryColor : DEFAULT_SITE_SETTINGS.primaryColor;
  const accentColor = isValidHexColor(next.accentColor) ? next.accentColor : DEFAULT_SITE_SETTINGS.accentColor;
  return {
    firmName: truncate(next.firmName || DEFAULT_SITE_SETTINGS.firmName, 120),
    tagline: truncate(next.tagline || '', 120),
    heroHeading: truncate(next.heroHeading || DEFAULT_SITE_SETTINGS.heroHeading, 220),
    heroSubheading: truncate(next.heroSubheading || '', 500),
    heroImageUrl: (next.heroImageUrl || '').slice(0, 200000),
    logoUrl: (next.logoUrl || '').slice(0, 200000),
    primaryColor,
    accentColor,
    surfaceTheme: next.surfaceTheme === 'ivory' || next.surfaceTheme === 'slate' ? next.surfaceTheme : 'light',
    phone: truncate(next.phone || '', 60),
    whatsapp: truncate(next.whatsapp || '', 30),
    email: truncate(next.email || DEFAULT_SITE_SETTINGS.email, 160),
    address: truncate(next.address || '', 300),
    website: truncate(next.website || '', 160),
    reviewLink: truncate(next.reviewLink || '', 300),
    mapUrl: truncate(next.mapUrl || DEFAULT_SITE_SETTINGS.mapUrl, 500),
    googleRatingLabel: truncate(next.googleRatingLabel || '4.9 / 5.0', 40),
    officeHours: truncate(next.officeHours || '', 120),
    aboutIntro: truncate(next.aboutIntro || '', 2000),
    mission: truncate(next.mission || '', 1000),
    vision: truncate(next.vision || '', 1000),
    announcementText: truncate(next.announcementText || '', 240),
    hiddenServiceIds: Array.from(new Set(next.hiddenServiceIds || [])).slice(0, 150),
    hiddenOfferIds: Array.from(new Set(next.hiddenOfferIds || [])).slice(0, 100),
    hiddenClientIds: Array.from(new Set(next.hiddenClientIds || [])).slice(0, 150),
    hiddenReviewIds: Array.from(new Set(next.hiddenReviewIds || [])).slice(0, 150),
    updatedAt: serverTimestamp(),
  };
}

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [firestoreServices, setFirestoreServices] = useState<ServiceItem[]>([]);
  const [firestoreOffers, setFirestoreOffers] = useState<OfferItem[]>([]);
  const [firestoreClients, setFirestoreClients] = useState<ClientItem[]>([]);
  const [firestoreReviews, setFirestoreReviews] = useState<ReviewItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [loadingPublic, setLoadingPublic] = useState<boolean>(true);
  const [loadingEnquiries, setLoadingEnquiries] = useState<boolean>(false);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const primary = isValidHexColor(settings.primaryColor) ? settings.primaryColor : '#061D38';
    const accent = isValidHexColor(settings.accentColor) ? settings.accentColor : '#C99A32';
    root.style.setProperty('--brand-primary', primary);
    root.style.setProperty('--brand-primary-deep', hexToDarkerShade(primary, 0.72));
    root.style.setProperty('--brand-accent', accent);
    root.style.setProperty('--brand-accent-hover', hexToDarkerShade(accent, 0.85));
    root.setAttribute('data-surface-theme', settings.surfaceTheme || 'ivory');
  }, [settings.primaryColor, settings.accentColor, settings.surfaceTheme]);

  useEffect(() => {
    void testConnection();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError(null);
      if (!currentUser) {
        setIsAdmin(false);
        setEnquiries([]);
        setAuthReady(true);
        return;
      }

      if (isBootstrappedAdminEmail(currentUser)) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      if (currentUser.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
          setIsAdmin(adminDoc.exists());
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const settingsSnap = await getDoc(doc(db, 'site_settings', 'global'));
      if (settingsSnap.exists()) {
        setSettings(normalizeSettings(settingsSnap.data() as Partial<SiteSettings>));
      }
    } catch {
      // Keep default settings silently
    }

    try {
      const sQuery = query(
        collection(db, 'services'),
        where('active', '==', true),
        where('deleted', '==', false),
        limit(200),
      );
      const sSnap = await getDocs(sQuery);
      setFirestoreServices(
        sSnap.docs.map((d) => ({
          ...(d.data() as ServiceItem),
          id: d.id,
          source: 'firestore',
        })),
      );
    } catch (err) {
      console.warn('Could not load Firestore services; using bundled catalog:', err);
    }

    try {
      const oQuery = query(
        collection(db, 'offers'),
        where('active', '==', true),
        where('deleted', '==', false),
        limit(100),
      );
      const oSnap = await getDocs(oQuery);
      setFirestoreOffers(
        oSnap.docs.map((d) => ({
          ...(d.data() as OfferItem),
          id: d.id,
          source: 'firestore',
        })),
      );
    } catch (err) {
      console.warn('Could not load Firestore offers; using bundled offers:', err);
    }

    try {
      const cQuery = query(
        collection(db, 'clients'),
        where('active', '==', true),
        where('deleted', '==', false),
        limit(100),
      );
      const cSnap = await getDocs(cQuery);
      setFirestoreClients(
        cSnap.docs.map((d) => ({
          ...(d.data() as ClientItem),
          id: d.id,
          source: 'firestore',
        })),
      );
    } catch (err) {
      console.warn('Could not load Firestore clients; using bundled clients:', err);
    }

    try {
      const rQuery = query(
        collection(db, 'reviews'),
        where('active', '==', true),
        where('deleted', '==', false),
        limit(100),
      );
      const rSnap = await getDocs(rQuery);
      setFirestoreReviews(
        rSnap.docs.map((d) => ({
          ...(d.data() as ReviewItem),
          id: d.id,
          source: 'firestore',
        })),
      );
    } catch (err) {
      console.warn('Could not load Firestore reviews; using bundled reviews:', err);
    }

    setLoadingPublic(false);
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingEnquiries(true);

    try {
      const sSnap = await getDocs(query(collection(db, 'services'), limit(250)));
      setFirestoreServices(
        sSnap.docs.map((d) => ({ ...(d.data() as ServiceItem), id: d.id, source: 'firestore' })),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'services');
    }

    try {
      const oSnap = await getDocs(query(collection(db, 'offers'), limit(120)));
      setFirestoreOffers(
        oSnap.docs.map((d) => ({ ...(d.data() as OfferItem), id: d.id, source: 'firestore' })),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'offers');
    }

    try {
      const cSnap = await getDocs(query(collection(db, 'clients'), limit(150)));
      setFirestoreClients(
        cSnap.docs.map((d) => ({ ...(d.data() as ClientItem), id: d.id, source: 'firestore' })),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'clients');
    }

    try {
      const rSnap = await getDocs(query(collection(db, 'reviews'), limit(150)));
      setFirestoreReviews(
        rSnap.docs.map((d) => ({ ...(d.data() as ReviewItem), id: d.id, source: 'firestore' })),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'reviews');
    }

    try {
      const eSnap = await getDocs(
        query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(200)),
      );
      setEnquiries(eSnap.docs.map((d) => ({ ...(d.data() as EnquiryItem), id: d.id })));
    } catch {
      try {
        const eSnapFallback = await getDocs(query(collection(db, 'enquiries'), limit(200)));
        const list = eSnapFallback.docs.map((d) => ({ ...(d.data() as EnquiryItem), id: d.id }));
        list.sort((a, b) => (b.submittedAtIso || '').localeCompare(a.submittedAtIso || ''));
        setEnquiries(list);
      } catch (err) {
        setLoadingEnquiries(false);
        handleFirestoreError(err, OperationType.LIST, 'enquiries');
      }
    }
    setLoadingEnquiries(false);
  }, [isAdmin]);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  // Merged lists
  const allServices = useMemo(() => {
    const map = new Map<string, ServiceItem>();
    const hiddenSet = new Set(settings.hiddenServiceIds || []);
    DEFAULT_SERVICES.forEach((s) => {
      map.set(s.id, { ...s, active: hiddenSet.has(s.id) ? false : s.active, source: 'default' });
    });
    firestoreServices.forEach((fs) => {
      if (fs.deleted) map.delete(fs.id);
      else map.set(fs.id, { ...fs, source: 'firestore' });
    });
    return Array.from(map.values()).sort((a, b) => (a.sortOrder || 999) - (b.sortOrder || 999));
  }, [firestoreServices, settings.hiddenServiceIds]);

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
    firestoreOffers.forEach((fo) => {
      if (fo.deleted) map.delete(fo.id);
      else map.set(fo.id, { ...fo, source: 'firestore' });
    });
    return Array.from(map.values());
  }, [firestoreOffers, settings.hiddenOfferIds]);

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
    firestoreClients.forEach((fc) => {
      if (fc.deleted) map.delete(fc.id);
      else map.set(fc.id, { ...fc, source: 'firestore' });
    });
    return Array.from(map.values()).sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
  }, [firestoreClients, settings.hiddenClientIds]);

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
    firestoreReviews.forEach((fr) => {
      if (fr.deleted) map.delete(fr.id);
      else map.set(fr.id, { ...fr, source: 'firestore' });
    });
    return Array.from(map.values()).sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
  }, [firestoreReviews, settings.hiddenReviewIds]);

  const publicReviews = useMemo(
    () => allReviews.filter((r) => r.active && !r.deleted),
    [allReviews],
  );

  const clearAuthMessages = useCallback(() => {
    setAuthError(null);
    setAuthNotice(null);
  }, []);

  const formatFirebaseAuthError = (err: unknown): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err && typeof (err as { code: unknown }).code === 'string'
        ? (err as { code: string }).code
        : '';
    switch (code) {
      case 'auth/unauthorized-domain': {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        return `This domain (${host}) is not authorized in Firebase Authentication yet. Open Firebase Console → Authentication → Settings → Authorized domains and add "${host}".`;
      }
      case 'auth/operation-not-allowed':
        return 'Email/Password sign-in is disabled in Firebase Console. Enable it under Authentication → Sign-in method → Email/Password → Enable → Save, or use Sign In with Google.';
      case 'auth/invalid-email':
        return 'Please enter a valid admin email address or the username Companydocx.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email/username or password. If this is your first time using email login, click "First time? Set password".';
      case 'auth/email-already-in-use':
        return 'An account for this email already exists. Please sign in or use "Forgot password?" to reset it.';
      case 'auth/weak-password':
        return 'Please choose a stronger password (at least 8 characters with letters and numbers).';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please wait a few minutes before trying again.';
      default:
        return err instanceof Error ? err.message : 'Sign-in failed. Please try again.';
    }
  };

  const evaluateAdminStatus = useCallback(async (targetUser: User) => {
    if (isBootstrappedAdminEmail(targetUser)) {
      setIsAdmin(true);
      return true;
    }
    if (targetUser.emailVerified) {
      try {
        const adminDoc = await getDoc(doc(db, 'admins', targetUser.uid));
        const ok = adminDoc.exists();
        setIsAdmin(ok);
        return ok;
      } catch {
        setIsAdmin(false);
        return false;
      }
    }
    setIsAdmin(false);
    return false;
  }, []);

  const signInAdmin = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const ok = await evaluateAdminStatus(cred.user);
      if (!ok) {
        setAuthError(
          `The account ${cred.user.email || 'signed in'} is not authorized as a CompanyDocx administrator.`,
        );
      }
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    }
  }, [evaluateAdminStatus]);

  const signInAdminWithCredentials = useCallback(
    async (identifier: string, password: string) => {
      setAuthError(null);
      setAuthNotice(null);
      const email = resolveAdminLoginIdentifier(identifier);
      if (!email || !email.includes('@')) {
        setAuthError('Enter the username Companydocx or an authorized admin email address.');
        return;
      }
      if (!password) {
        setAuthError('Please enter your password.');
        return;
      }
      try {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        if (!cred.user.emailVerified) {
          setIsAdmin(false);
          setAuthNotice(
            `Signed in as ${cred.user.email}. Please verify your email address using the link in your inbox before accessing admin controls.`,
          );
          return;
        }
        const ok = await evaluateAdminStatus(cred.user);
        if (!ok) {
          setAuthError(
            `The account ${cred.user.email || email} is not authorized as a CompanyDocx administrator.`,
          );
        }
      } catch (err) {
        setAuthError(formatFirebaseAuthError(err));
      }
    },
    [evaluateAdminStatus],
  );

  const registerAdminAccount = useCallback(async (identifier: string, password: string) => {
    setAuthError(null);
    setAuthNotice(null);
    const email = resolveAdminLoginIdentifier(identifier);
    if (!AUTHORIZED_ADMIN_EMAILS.includes(email)) {
      setAuthError(
        'Only authorized CompanyDocx admin emails (admin@companydocx.com or logaprasath@companydocx.com) can be registered here.',
      );
      return;
    }
    if (password.length < 8) {
      setAuthError('Choose a password that is at least 8 characters long.');
      return;
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(cred.user);
      setIsAdmin(false);
      setAuthNotice(
        `Account created and verification email sent to ${email}. Click the link in your inbox, then press "I've Verified — Refresh".`,
      );
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    }
  }, []);

  const sendAdminPasswordReset = useCallback(async (identifier: string) => {
    setAuthError(null);
    setAuthNotice(null);
    const email = resolveAdminLoginIdentifier(identifier);
    if (!email || !email.includes('@')) {
      setAuthError('Enter the username Companydocx or your admin email first, then click Forgot password.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setAuthNotice(
        `If an account exists for ${email}, a password reset link has been sent to that inbox.`,
      );
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    }
  }, []);

  const resendAdminVerification = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      setAuthNotice(`Verification email re-sent to ${auth.currentUser.email}.`);
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    }
  }, []);

  const refreshAdminSession = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    if (!auth.currentUser) return;
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      const refreshed = auth.currentUser;
      setUser(refreshed);
      if (!refreshed.emailVerified) {
        setAuthNotice('Your email is still pending verification. Please check your inbox and spam folder.');
        return;
      }
      const ok = await evaluateAdminStatus(refreshed);
      if (!ok) {
        setAuthError(
          `The account ${refreshed.email || ''} is not authorized as a CompanyDocx administrator.`,
        );
      }
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    }
  }, [evaluateAdminStatus]);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
    setEnquiries([]);
    setIsAdmin(false);
    setAuthError(null);
    setAuthNotice(null);
  }, []);

  const saveSiteSettings = useCallback(async (next: SiteSettings) => {
    const payload = buildSettingsPayload(next);
    try {
      await setDoc(doc(db, 'site_settings', 'global'), payload);
      setSettings(normalizeSettings(next));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'site_settings/global');
    }
  }, []);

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

  // Helper to toggle ID in SiteSettings hidden arrays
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
      const serviceRef = doc(db, 'services', id);
      const existingFs = firestoreServices.find((s) => s.id === id);
      let isCreate = !existingFs;
      try {
        if (!existingFs) {
          isCreate = !(await getDoc(serviceRef)).exists();
        }
        if (isCreate) {
          await setDoc(serviceRef, buildServiceCreatePayload({ ...service, deleted: false }, id));
        } else {
          await updateDoc(serviceRef, buildServiceUpdateFields({ ...service, id, deleted: false }));
        }
        setFirestoreServices((prev) => [
          ...prev.filter((item) => item.id !== id),
          { ...service, id, deleted: false, source: 'firestore' },
        ]);
        if (DEFAULT_SERVICES.some((d) => d.id === id)) {
          await syncHiddenId('hiddenServiceIds', id, !service.active);
        }
      } catch (err) {
        handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, `services/${id}`);
      }
    },
    [firestoreServices, syncHiddenId],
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
      const serviceRef = doc(db, 'services', id);
      try {
        if (isDefault) {
          const existsInDb =
            Boolean(firestoreServices.find((s) => s.id === id)) || (await getDoc(serviceRef)).exists();
          if (existsInDb) {
            await updateDoc(serviceRef, buildServiceUpdateFields({ ...service, active: false, deleted: true }));
          } else {
            await setDoc(serviceRef, buildServiceCreatePayload({ ...service, active: false, deleted: true }, id));
          }
          await syncHiddenId('hiddenServiceIds', id, true);
          setFirestoreServices((prev) => [
            ...prev.filter((item) => item.id !== id),
            { ...service, active: false, deleted: true, source: 'firestore' },
          ]);
        } else {
          await deleteDoc(serviceRef);
          setFirestoreServices((prev) => prev.filter((item) => item.id !== id));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `services/${id}`);
      }
    },
    [firestoreServices, syncHiddenId],
  );

  // --- Offers CRUD ---
  const saveOffer = useCallback(
    async (offer: OfferItem) => {
      const id = sanitizeId(offer.id || `offer-${slugify(offer.title)}`);
      const offerRef = doc(db, 'offers', id);
      const existingFs = firestoreOffers.find((o) => o.id === id);
      let isCreate = !existingFs;
      try {
        if (!existingFs) {
          isCreate = !(await getDoc(offerRef)).exists();
        }
        if (isCreate) {
          await setDoc(offerRef, buildOfferCreatePayload({ ...offer, deleted: false }, id));
        } else {
          await updateDoc(offerRef, buildOfferUpdateFields({ ...offer, id, deleted: false }));
        }
        setFirestoreOffers((prev) => [
          ...prev.filter((item) => item.id !== id),
          { ...offer, id, deleted: false, source: 'firestore' },
        ]);
        if (DEFAULT_OFFERS.some((d) => d.id === id)) {
          await syncHiddenId('hiddenOfferIds', id, !offer.active);
        }
      } catch (err) {
        handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, `offers/${id}`);
      }
    },
    [firestoreOffers, syncHiddenId],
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
      const offerRef = doc(db, 'offers', id);
      try {
        if (isDefault) {
          const existsInDb =
            Boolean(firestoreOffers.find((o) => o.id === id)) || (await getDoc(offerRef)).exists();
          if (existsInDb) {
            await updateDoc(offerRef, buildOfferUpdateFields({ ...offer, active: false, deleted: true }));
          } else {
            await setDoc(offerRef, buildOfferCreatePayload({ ...offer, active: false, deleted: true }, id));
          }
          await syncHiddenId('hiddenOfferIds', id, true);
          setFirestoreOffers((prev) => [
            ...prev.filter((item) => item.id !== id),
            { ...offer, active: false, deleted: true, source: 'firestore' },
          ]);
        } else {
          await deleteDoc(offerRef);
          setFirestoreOffers((prev) => prev.filter((item) => item.id !== id));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `offers/${id}`);
      }
    },
    [firestoreOffers, syncHiddenId],
  );

  // --- Clients CRUD (Admin Only) ---
  const saveClient = useCallback(
    async (client: ClientItem) => {
      const id = sanitizeId(client.id || `client-${slugify(client.name)}`);
      const clientRef = doc(db, 'clients', id);
      const existingFs = firestoreClients.find((c) => c.id === id);
      let isCreate = !existingFs;
      try {
        if (!existingFs) {
          isCreate = !(await getDoc(clientRef)).exists();
        }
        if (isCreate) {
          await setDoc(clientRef, buildClientCreatePayload({ ...client, deleted: false }, id));
        } else {
          await updateDoc(clientRef, buildClientUpdateFields({ ...client, id, deleted: false }));
        }
        setFirestoreClients((prev) => [
          ...prev.filter((item) => item.id !== id),
          {
            ...client,
            id,
            initials: (client.initials || getInitials(client.name)).toUpperCase().slice(0, 6),
            deleted: false,
            source: 'firestore',
          },
        ]);
        if (DEFAULT_CLIENTS.some((d) => d.id === id)) {
          await syncHiddenId('hiddenClientIds', id, !client.active);
        }
      } catch (err) {
        handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, `clients/${id}`);
      }
    },
    [firestoreClients, syncHiddenId],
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
      const clientRef = doc(db, 'clients', id);
      try {
        if (isDefault) {
          const existsInDb =
            Boolean(firestoreClients.find((c) => c.id === id)) || (await getDoc(clientRef)).exists();
          if (existsInDb) {
            await updateDoc(clientRef, buildClientUpdateFields({ ...client, active: false, deleted: true }));
          } else {
            await setDoc(clientRef, buildClientCreatePayload({ ...client, active: false, deleted: true }, id));
          }
          await syncHiddenId('hiddenClientIds', id, true);
          setFirestoreClients((prev) => [
            ...prev.filter((item) => item.id !== id),
            { ...client, active: false, deleted: true, source: 'firestore' },
          ]);
        } else {
          await deleteDoc(clientRef);
          setFirestoreClients((prev) => prev.filter((item) => item.id !== id));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `clients/${id}`);
      }
    },
    [firestoreClients, syncHiddenId],
  );

  // --- Reviews CRUD (Admin Only) ---
  const saveReview = useCallback(
    async (review: ReviewItem) => {
      const id = sanitizeId(review.id || `review-${slugify(review.authorName)}`);
      const reviewRef = doc(db, 'reviews', id);
      const existingFs = firestoreReviews.find((r) => r.id === id);
      let isCreate = !existingFs;
      try {
        if (!existingFs) {
          isCreate = !(await getDoc(reviewRef)).exists();
        }
        if (isCreate) {
          await setDoc(reviewRef, buildReviewCreatePayload({ ...review, deleted: false }, id));
        } else {
          await updateDoc(reviewRef, buildReviewUpdateFields({ ...review, id, deleted: false }));
        }
        setFirestoreReviews((prev) => [
          ...prev.filter((item) => item.id !== id),
          { ...review, id, deleted: false, source: 'firestore' },
        ]);
        if (DEFAULT_REVIEWS.some((d) => d.id === id)) {
          await syncHiddenId('hiddenReviewIds', id, !review.active);
        }
      } catch (err) {
        handleFirestoreError(err, isCreate ? OperationType.CREATE : OperationType.UPDATE, `reviews/${id}`);
      }
    },
    [firestoreReviews, syncHiddenId],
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
      const reviewRef = doc(db, 'reviews', id);
      try {
        if (isDefault) {
          const existsInDb =
            Boolean(firestoreReviews.find((r) => r.id === id)) || (await getDoc(reviewRef)).exists();
          if (existsInDb) {
            await updateDoc(reviewRef, buildReviewUpdateFields({ ...review, active: false, deleted: true }));
          } else {
            await setDoc(reviewRef, buildReviewCreatePayload({ ...review, active: false, deleted: true }, id));
          }
          await syncHiddenId('hiddenReviewIds', id, true);
          setFirestoreReviews((prev) => [
            ...prev.filter((item) => item.id !== id),
            { ...review, active: false, deleted: true, source: 'firestore' },
          ]);
        } else {
          await deleteDoc(reviewRef);
          setFirestoreReviews((prev) => prev.filter((item) => item.id !== id));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `reviews/${id}`);
      }
    },
    [firestoreReviews, syncHiddenId],
  );

  // --- Enquiries ---
  const submitEnquiry = useCallback(async (input: SubmitEnquiryInput): Promise<EnquiryItem> => {
    const enquiryRef = generateEnquiryRef();
    const id = sanitizeId(`enq-${enquiryRef.toLowerCase()}-${Date.now().toString(36)}`);
    const submittedAtIso = new Date().toISOString();
    const payload = {
      id,
      enquiryRef,
      customerName: truncate(input.customerName, 120),
      mobileNumber: truncate(input.mobileNumber, 24),
      whatsappNumber: truncate(input.whatsappNumber || input.mobileNumber, 24),
      email: truncate(input.email.toLowerCase(), 160),
      serviceCategory: truncate(input.serviceCategory || 'General Consultation', 120),
      serviceName: truncate(input.serviceName || 'General Enquiry', 160),
      serviceId: truncate(input.serviceId || '', 100),
      message: truncate(input.message || '', 2000),
      preferredContact: input.preferredContact,
      status: 'new' as EnquiryStatus,
      adminNotes: '',
      submittedAtIso,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'enquiries', id), payload);
      return { ...payload };
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `enquiries/${id}`);
    }
  }, []);

  const updateEnquiry = useCallback(
    async (enquiry: EnquiryItem, status: EnquiryStatus, adminNotes: string) => {
      const notes = truncate(adminNotes, 1500);
      try {
        await updateDoc(doc(db, 'enquiries', enquiry.id), {
          status,
          adminNotes: notes,
          updatedAt: serverTimestamp(),
        });
        setEnquiries((prev) =>
          prev.map((e) => (e.id === enquiry.id ? { ...e, status, adminNotes: notes } : e)),
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enquiry.id}`);
      }
    },
    [],
  );

  const deleteEnquiry = useCallback(async (enquiryId: string) => {
    try {
      await deleteDoc(doc(db, 'enquiries', enquiryId));
      setEnquiries((prev) => prev.filter((e) => e.id !== enquiryId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `enquiries/${enquiryId}`);
    }
  }, []);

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
        user,
        isAdmin,
        authError,
        authNotice,
        clearAuthMessages,
        signInAdmin,
        signInAdminWithCredentials,
        registerAdminAccount,
        sendAdminPasswordReset,
        resendAdminVerification,
        refreshAdminSession,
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
