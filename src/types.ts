export type CategoryId = string;

export interface ServiceCategory {
  id: CategoryId;
  code: string;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
  defaultImage: string;
  sortOrder?: number;
  updatedAt?: unknown;
  source?: 'server';
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  categoryId: CategoryId;
  categoryName: string;
  shortDescription: string;
  description: string;
  imageUrl: string;
  iconName: string;
  benefits: string[];
  eligibility: string[];
  requiredDocuments: string[];
  govtFee: number;
  govtFeeLabel: string;
  professionalFee: number;
  totalPrice: number;
  showPrice: boolean;
  processingTime: string;
  faqs: ServiceFaq[];
  active: boolean;
  deleted: boolean;
  featured: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  source?: 'default' | 'firestore' | 'server';
}

export interface OfferItem {
  id: string;
  title: string;
  serviceName: string;
  serviceId: string;
  originalPrice: number;
  offerPrice: number;
  description: string;
  imageUrl: string;
  validUntil: string; // YYYY-MM-DD
  active: boolean;
  deleted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  source?: 'default' | 'firestore' | 'server';
}

export type PreferredContact = 'Call' | 'WhatsApp' | 'Email';
export type EnquiryStatus = 'new' | 'pending' | 'completed';

export interface EnquiryItem {
  id: string;
  enquiryRef: string;
  customerName: string;
  mobileNumber: string;
  whatsappNumber: string;
  email: string;
  serviceCategory: string;
  serviceName: string;
  serviceId: string;
  message: string;
  preferredContact: PreferredContact;
  status: EnquiryStatus;
  adminNotes: string;
  submittedAtIso: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClientItem {
  id: string;
  name: string;
  initials: string;
  entityType: string;
  city: string;
  servicesProvided: string;
  logoUrl: string;
  active: boolean;
  deleted: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  source?: 'default' | 'firestore' | 'server';
}

export type ReviewChannel = 'google' | 'whatsapp';

export interface ReviewItem {
  id: string;
  channel: ReviewChannel;
  authorName: string;
  subtitle: string;
  serviceTag: string;
  dateLabel: string;
  rating: number;
  message: string;
  imageUrl: string;
  active: boolean;
  deleted: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  source?: 'default' | 'firestore' | 'server';
}

export type SurfaceTheme = 'light' | 'ivory' | 'slate' | 'custom';

export interface SiteSettings {
  firmName: string;
  tagline: string;
  heroHeading: string;
  heroSubheading: string;
  heroImageUrl: string;
  logoUrl: string;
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
  surfaceTheme: SurfaceTheme;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  website: string;
  reviewLink: string;
  mapUrl: string;
  googleRatingLabel: string;
  officeHours: string;
  aboutIntro: string;
  mission: string;
  vision: string;
  announcementText: string;
  hiddenServiceIds: string[];
  hiddenOfferIds: string[];
  hiddenClientIds: string[];
  hiddenReviewIds: string[];
  updatedAt?: unknown;
}

export type RouteState =
  | { page: 'home' }
  | { page: 'about' }
  | { page: 'services'; category?: CategoryId; query?: string }
  | { page: 'service-detail'; slug: string }
  | { page: 'documents'; category?: CategoryId; query?: string }
  | { page: 'enquiry'; serviceId?: string; category?: string }
  | { page: 'admin' };
