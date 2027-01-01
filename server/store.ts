import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { AdminCredentialRecord } from './auth.ts';

export type StoredRecord = Record<string, unknown>;

export interface ServerDataStore {
  version: number;
  catalogSeeded?: boolean;
  adminCredential: AdminCredentialRecord | null;
  settings: StoredRecord | null;
  categories: Record<string, StoredRecord>;
  services: Record<string, StoredRecord>;
  offers: Record<string, StoredRecord>;
  clients: Record<string, StoredRecord>;
  reviews: Record<string, StoredRecord>;
  enquiries: Record<string, StoredRecord>;
}

const VALID_CONTACTS = new Set(['Call', 'WhatsApp', 'Email']);
const VALID_STATUSES = new Set(['new', 'pending', 'completed']);
const VALID_THEMES = new Set(['light', 'ivory', 'slate', 'custom']);
const VALID_CHANNELS = new Set(['google', 'whatsapp']);

function resolveDataDir(): string {
  const configured = (process.env.DATA_DIR || '').trim();
  if (configured) {
    return path.resolve(configured);
  }
  return path.resolve(process.cwd(), 'data');
}

export function getStoreFilePath(): string {
  return path.resolve(resolveDataDir(), 'companydocx-store.json');
}

function emptyStore(): ServerDataStore {
  return {
    version: 1,
    catalogSeeded: false,
    adminCredential: null,
    settings: null,
    categories: {},
    services: {},
    offers: {},
    clients: {},
    reviews: {},
    enquiries: {},
  };
}

let cachedStore: ServerDataStore | null = null;

function safeString(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function safeImageUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (trimmed.length > 200000) return '';
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('/') ||
    lower.startsWith('data:image/jpeg;base64,') ||
    lower.startsWith('data:image/png;base64,') ||
    lower.startsWith('data:image/webp;base64,')
  ) {
    return trimmed;
  }
  return '';
}

function safeWebUrl(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim().slice(0, maxLen);
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('https://') || lower.startsWith('http://')) {
    return trimmed;
  }
  return '';
}

function safeStringList(val: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function sanitizeId(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const cleaned = input
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
  return cleaned.length >= 1 ? cleaned : null;
}

export function isValidEmail(email: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && email.length <= 160;
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidHexColor(color: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(color);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export function generateEnquiryRef(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(4);
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars[bytes[i] % chars.length];
  }
  return `CDX-${y}${m}${d}-${rand}`;
}

export function readStore(): ServerDataStore {
  if (cachedStore) return cachedStore;
  const filePath = getStoreFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<ServerDataStore>;
      cachedStore = {
        version: 1,
        catalogSeeded: Boolean(parsed.catalogSeeded),
        adminCredential: parsed.adminCredential || null,
        settings: parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : null,
        categories: parsed.categories && typeof parsed.categories === 'object' ? parsed.categories : {},
        services: parsed.services && typeof parsed.services === 'object' ? parsed.services : {},
        offers: parsed.offers && typeof parsed.offers === 'object' ? parsed.offers : {},
        clients: parsed.clients && typeof parsed.clients === 'object' ? parsed.clients : {},
        reviews: parsed.reviews && typeof parsed.reviews === 'object' ? parsed.reviews : {},
        enquiries: parsed.enquiries && typeof parsed.enquiries === 'object' ? parsed.enquiries : {},
      };
      return cachedStore;
    }
  } catch (err) {
    console.error('Could not read server store; starting with empty state:', err);
  }
  cachedStore = emptyStore();
  return cachedStore;
}

export function writeStore(next: ServerDataStore): void {
  const dir = resolveDataDir();
  const filePath = getStoreFilePath();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  }
  const tmpPath = path.resolve(dir, `.companydocx-store-${crypto.randomBytes(6).toString('hex')}.tmp`);
  if (!tmpPath.startsWith(dir + path.sep)) {
    throw new Error('Invalid store temp path.');
  }
  const payload = JSON.stringify(next, null, 2);
  fs.writeFileSync(tmpPath, payload, { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, filePath);
  cachedStore = next;
}

export function resetStoreCache(): void {
  cachedStore = null;
}

export function validateCategoryPayload(raw: StoredRecord, forcedId?: string): StoredRecord | { error: string } {
  const name = safeString(raw.name, 120);
  if (name.length < 2) return { error: 'Category name must be at least 2 characters.' };
  const rawCode = safeString(raw.code, 12).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const id = sanitizeId(forcedId || raw.id || rawCode || slugify(name));
  if (!id) return { error: 'Invalid category identifier.' };
  const code = rawCode || id.toUpperCase().slice(0, 6);
  const shortName = safeString(raw.shortName, 40, name.slice(0, 40));

  return {
    id,
    code,
    name,
    shortName,
    description: safeString(raw.description, 400),
    iconName: safeString(raw.iconName, 60, 'Briefcase'),
    defaultImage: safeImageUrl(raw.defaultImage),
    sortOrder: Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : 99,
    updatedAt: new Date().toISOString(),
    source: 'server',
  };
}

export function validateServicePayload(raw: StoredRecord, forcedId?: string): StoredRecord | { error: string } {
  const name = safeString(raw.name, 140);
  if (name.length < 2) return { error: 'Service name must be at least 2 characters.' };
  const id = sanitizeId(forcedId || raw.id || slugify(name));
  if (!id) return { error: 'Invalid service identifier.' };
  const categoryId = sanitizeId(safeString(raw.categoryId, 24).toUpperCase());
  if (!categoryId) return { error: 'Please select or enter a valid service category.' };

  const govtFee = Math.max(0, Number(raw.govtFee) || 0);
  const professionalFee = Math.max(0, Number(raw.professionalFee) || 0);
  const rawTotal = Number(raw.totalPrice);
  const totalPrice = Number.isFinite(rawTotal) && rawTotal >= 0 ? rawTotal : govtFee + professionalFee;
  const faqsRaw = Array.isArray(raw.faqs) ? raw.faqs : [];
  const faqs = faqsRaw
    .filter((f): f is { question: unknown; answer: unknown } => typeof f === 'object' && f !== null)
    .map((f) => ({
      question: safeString(f.question, 300),
      answer: safeString(f.answer, 1200),
    }))
    .filter((f) => f.question && f.answer)
    .slice(0, 15);

  const slug = slugify(safeString(raw.slug, 120) || name) || id.toLowerCase();
  const nowIso = new Date().toISOString();

  return {
    id,
    slug,
    name,
    categoryId,
    categoryName: safeString(raw.categoryName, 120, `Category ${categoryId}`),
    shortDescription: safeString(raw.shortDescription, 320, name),
    description: safeString(raw.description, 4000, safeString(raw.shortDescription, 320, name)),
    imageUrl: safeImageUrl(raw.imageUrl),
    iconName: safeString(raw.iconName, 60, 'Scale'),
    benefits: safeStringList(raw.benefits, 20, 260),
    eligibility: safeStringList(raw.eligibility, 20, 260),
    requiredDocuments: safeStringList(raw.requiredDocuments, 40, 260),
    govtFee,
    govtFeeLabel: safeString(raw.govtFeeLabel, 120, 'As applicable'),
    professionalFee,
    totalPrice,
    showPrice: Boolean(raw.showPrice),
    processingTime: safeString(raw.processingTime, 120, '5 – 10 working days'),
    faqs,
    active: Boolean(raw.active),
    deleted: Boolean(raw.deleted),
    featured: Boolean(raw.featured),
    sortOrder: Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : 999,
    updatedAt: nowIso,
    source: 'server',
  };
}

export function validateOfferPayload(raw: StoredRecord, forcedId?: string): StoredRecord | { error: string } {
  const title = safeString(raw.title, 160);
  if (title.length < 2) return { error: 'Offer title must be at least 2 characters.' };
  const id = sanitizeId(forcedId || raw.id || `offer-${slugify(title)}`);
  if (!id) return { error: 'Invalid offer identifier.' };
  const validUntil = safeString(raw.validUntil, 10, '2027-06-30');
  const safeValidUntil = /^\d{4}-\d{2}-\d{2}$/.test(validUntil) ? validUntil : '2027-06-30';

  return {
    id,
    title,
    serviceName: safeString(raw.serviceName, 140, title),
    serviceId: safeString(raw.serviceId, 100),
    originalPrice: Math.max(0, Number(raw.originalPrice) || 0),
    offerPrice: Math.max(0, Number(raw.offerPrice) || 0),
    description: safeString(raw.description, 1000),
    imageUrl: safeImageUrl(raw.imageUrl),
    validUntil: safeValidUntil,
    active: Boolean(raw.active),
    deleted: Boolean(raw.deleted),
    updatedAt: new Date().toISOString(),
    source: 'server',
  };
}

export function validateClientPayload(raw: StoredRecord, forcedId?: string): StoredRecord | { error: string } {
  const name = safeString(raw.name, 140);
  if (name.length < 2) return { error: 'Client name must be at least 2 characters.' };
  const id = sanitizeId(forcedId || raw.id || `client-${slugify(name)}`);
  if (!id) return { error: 'Invalid client identifier.' };

  return {
    id,
    name,
    initials: safeString(raw.initials, 6).toUpperCase(),
    entityType: safeString(raw.entityType, 60, 'Company'),
    city: safeString(raw.city, 60, 'Chennai'),
    servicesProvided: safeString(raw.servicesProvided, 320),
    logoUrl: safeImageUrl(raw.logoUrl),
    active: Boolean(raw.active),
    deleted: Boolean(raw.deleted),
    sortOrder: Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : 99,
    updatedAt: new Date().toISOString(),
    source: 'server',
  };
}

export function validateReviewPayload(raw: StoredRecord, forcedId?: string): StoredRecord | { error: string } {
  const authorName = safeString(raw.authorName, 120);
  if (authorName.length < 2) return { error: 'Author name must be at least 2 characters.' };
  const message = safeString(raw.message, 1200);
  if (message.length < 2) return { error: 'Review message must be at least 2 characters.' };
  const id = sanitizeId(forcedId || raw.id || `review-${slugify(authorName)}`);
  if (!id) return { error: 'Invalid review identifier.' };
  const rawChannel = safeString(raw.channel, 16, 'google');
  const channel = VALID_CHANNELS.has(rawChannel) ? rawChannel : 'google';
  const rating = Math.min(5, Math.max(1, Math.round(Number(raw.rating) || 5)));

  return {
    id,
    channel,
    authorName,
    subtitle: safeString(raw.subtitle, 160),
    serviceTag: safeString(raw.serviceTag, 140),
    dateLabel: safeString(raw.dateLabel, 40),
    rating,
    message,
    imageUrl: safeImageUrl(raw.imageUrl),
    active: Boolean(raw.active),
    deleted: Boolean(raw.deleted),
    sortOrder: Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : 99,
    updatedAt: new Date().toISOString(),
    source: 'server',
  };
}

export function validateSiteSettingsPayload(raw: StoredRecord): StoredRecord | { error: string } {
  const firmName = safeString(raw.firmName, 120);
  if (firmName.length < 2) return { error: 'Firm name must be at least 2 characters.' };
  const email = safeString(raw.email, 160).toLowerCase();
  if (!isValidEmail(email)) return { error: 'Please provide a valid contact email address.' };
  const pickHex = (val: unknown, fallback: string): string => {
    const str = safeString(val, 7, fallback);
    return isValidHexColor(str) ? str : fallback;
  };
  const rawTheme = safeString(raw.surfaceTheme, 12, 'ivory');

  return {
    firmName,
    tagline: safeString(raw.tagline, 120),
    heroHeading: safeString(raw.heroHeading, 220),
    heroSubheading: safeString(raw.heroSubheading, 500),
    heroImageUrl: safeImageUrl(raw.heroImageUrl),
    logoUrl: safeImageUrl(raw.logoUrl),
    primaryColor: pickHex(raw.primaryColor, '#051933'),
    primaryDeepColor: pickHex(raw.primaryDeepColor, '#030F1F'),
    accentColor: pickHex(raw.accentColor, '#D4A53A'),
    accentHoverColor: pickHex(raw.accentHoverColor, '#B8861E'),
    canvasColor: pickHex(raw.canvasColor, '#F9F7F3'),
    subtleSurfaceColor: pickHex(raw.subtleSurfaceColor, '#EFEAE0'),
    cardColor: pickHex(raw.cardColor, '#FFFFFF'),
    borderColor: pickHex(raw.borderColor, '#DDD5C4'),
    textPrimaryColor: pickHex(raw.textPrimaryColor, '#081526'),
    textSecondaryColor: pickHex(raw.textSecondaryColor, '#394659'),
    textMutedColor: pickHex(raw.textMutedColor, '#5C6779'),
    surfaceTheme: VALID_THEMES.has(rawTheme) ? rawTheme : 'ivory',
    phone: safeString(raw.phone, 60),
    whatsapp: safeString(raw.whatsapp, 30),
    email,
    address: safeString(raw.address, 300),
    website: safeWebUrl(raw.website, 160),
    reviewLink: safeWebUrl(raw.reviewLink, 300),
    mapUrl: safeWebUrl(raw.mapUrl, 500),
    googleRatingLabel: safeString(raw.googleRatingLabel, 40, '4.9 / 5.0'),
    officeHours: safeString(raw.officeHours, 120),
    aboutIntro: safeString(raw.aboutIntro, 2000),
    mission: safeString(raw.mission, 1000),
    vision: safeString(raw.vision, 1000),
    announcementText: safeString(raw.announcementText, 240),
    hiddenServiceIds: Array.from(new Set(safeStringList(raw.hiddenServiceIds, 150, 100))),
    hiddenOfferIds: Array.from(new Set(safeStringList(raw.hiddenOfferIds, 100, 100))),
    hiddenClientIds: Array.from(new Set(safeStringList(raw.hiddenClientIds, 150, 100))),
    hiddenReviewIds: Array.from(new Set(safeStringList(raw.hiddenReviewIds, 150, 100))),
    updatedAt: new Date().toISOString(),
  };
}

export function validateNewEnquiryPayload(
  raw: StoredRecord,
  allowAdminFields = false,
): StoredRecord | { error: string } {
  const customerName = safeString(raw.customerName, 120);
  if (customerName.length < 2) return { error: 'Please enter your full name.' };
  const mobileNumber = safeString(raw.mobileNumber, 24);
  if (!isValidPhone(mobileNumber)) {
    return { error: 'Please enter a valid mobile number (7–15 digits).' };
  }
  const whatsappRaw = safeString(raw.whatsappNumber, 24) || mobileNumber;
  if (!isValidPhone(whatsappRaw)) {
    return { error: 'Please enter a valid WhatsApp number.' };
  }
  const email = safeString(raw.email, 160).toLowerCase();
  if (!isValidEmail(email)) return { error: 'Please enter a valid email address.' };
  const serviceName = safeString(raw.serviceName, 160);
  if (serviceName.length < 2) return { error: 'Please select a service.' };

  const rawContact = safeString(raw.preferredContact, 20, 'WhatsApp');
  const preferredContact = VALID_CONTACTS.has(rawContact) ? rawContact : 'WhatsApp';

  const rawStatus = allowAdminFields ? safeString(raw.status, 20, 'new') : 'new';
  const status = VALID_STATUSES.has(rawStatus) ? rawStatus : 'new';

  const enquiryRef = generateEnquiryRef();
  const id = sanitizeId(`enq-${enquiryRef.toLowerCase()}-${Date.now().toString(36)}`)!;
  const nowIso = new Date().toISOString();

  return {
    id,
    enquiryRef,
    customerName,
    mobileNumber,
    whatsappNumber: whatsappRaw,
    email,
    serviceCategory: safeString(raw.serviceCategory, 120, 'General Consultation'),
    serviceName,
    serviceId: safeString(raw.serviceId, 100),
    message: safeString(raw.message, 2000),
    preferredContact,
    status,
    adminNotes: allowAdminFields ? safeString(raw.adminNotes, 1500) : '',
    submittedAtIso: nowIso,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function validateEnquiryUpdatePayload(raw: StoredRecord): { status: string; adminNotes: string } | { error: string } {
  const status = safeString(raw.status, 20);
  if (!VALID_STATUSES.has(status)) return { error: 'Invalid enquiry status.' };
  const adminNotes = safeString(raw.adminNotes, 1500);
  return { status, adminNotes };
}
