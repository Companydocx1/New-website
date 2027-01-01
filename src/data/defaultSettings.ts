import { SiteSettings } from '../types';
import { ASSET_IMAGES } from '../lib/utils';

export const DEFAULT_MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=DILF+COMPANYDOCX+PRIVATE+LIMITED,+No.+623,+Anna+Salai,+Thousand+Lights,+Chennai+600006';

export const MAP_EMBED_URL =
  'https://maps.google.com/maps?q=DILF+COMPANYDOCX+PRIVATE+LIMITED,+No.+623,+Anna+Salai,+Thousand+Lights,+Chennai+600006&z=16&output=embed';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  firmName: 'DILF COMPANYDOCX PRIVATE LIMITED',
  tagline: 'LAW & ACCOUNTING FIRM',
  heroHeading: 'Your Trusted Partner for Legal, Business & Accounting Solutions',
  heroSubheading:
    'Complete Business Registration, Legal Compliance, Intellectual Property and Accounting Services Under One Roof.',
  heroImageUrl: ASSET_IMAGES.hero,
  logoUrl: ASSET_IMAGES.logo,
  primaryColor: '#051933',
  accentColor: '#D4A53A',
  surfaceTheme: 'ivory',
  phone: '+91 8870002141 / 42 / 37 / 10',
  whatsapp: '918870002141',
  email: 'admin@companydocx.com',
  address: 'No. 623, Anna Salai, Thousand Lights, Chennai - 600006.',
  website: 'https://companydocx.com',
  reviewLink: 'https://g.page/r/CdPNYA7bvedTEBM/review',
  mapUrl: DEFAULT_MAP_URL,
  googleRatingLabel: '4.9 / 5.0',
  officeHours: 'Monday – Saturday: 9:30 AM – 6:30 PM (IST)',
  aboutIntro:
    'DILF COMPANYDOCX PRIVATE LIMITED is a full-service law, corporate compliance, and accounting firm headquartered at Anna Salai, Thousand Lights, Chennai. We assist entrepreneurs, MSMEs, NGOs, and established enterprises across India with incorporation, statutory filings, intellectual property protection, licensing, legal drafting, taxation, and strategic advisory.',
  mission:
    'To deliver clear, timely, and dependable legal and accounting execution so business owners can build and scale without regulatory friction.',
  vision:
    'To be South India’s most trusted single-window partner for corporate law, compliance governance, taxation, and financial advisory.',
  announcementText: '',
  hiddenServiceIds: [],
  hiddenOfferIds: [],
  hiddenClientIds: [],
  hiddenReviewIds: [],
};
