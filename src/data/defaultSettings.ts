import { SiteSettings } from '../types';
import { ASSET_IMAGES } from '../lib/utils';

export const DEFAULT_MAP_URL =
  'https://www.google.com/maps/place/Company+Docx/@13.0970569,80.2840281,17z/data=!3m1!4b1!4m6!3m5!1s0x3a526f4ac13c3391:0x53e7bddb0e60cdd3!8m2!3d13.0970517!4d80.286603!16s%2Fg%2F11ntfj4z9r?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D';

export const MAP_EMBED_URL =
  'https://maps.google.com/maps?q=13.0970517,80.286603+(Company+Docx)&z=17&output=embed';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  firmName: 'COMPANYDOCX',
  tagline: 'LAW & ACCOUNTING FIRM',
  heroHeading: 'Your Trusted Partner for Legal, Business & Accounting Solutions',
  heroSubheading:
    'Complete Business Registration, Legal Compliance, Intellectual Property and Accounting Services Under One Roof.',
  heroImageUrl: ASSET_IMAGES.hero,
  logoUrl: ASSET_IMAGES.logo,
  primaryColor: '#061D38',
  accentColor: '#C99A32',
  surfaceTheme: 'ivory',
  phone: '+91 8870002141 / 42 / 37 / 10',
  whatsapp: '918870002141',
  email: 'admin@companydocx.com',
  address: 'Flat no.137(68), Fathima Paradise, Prakasam Road, Broadway, Chennai - 600 001.',
  website: 'https://companydocx.com',
  reviewLink: 'https://g.page/r/CdPNYA7bvedTEBM/review',
  mapUrl: DEFAULT_MAP_URL,
  googleRatingLabel: '4.9 / 5.0',
  officeHours: 'Monday – Saturday: 9:30 AM – 6:30 PM (IST)',
  aboutIntro:
    'COMPANYDOCX is a full-service law, corporate compliance, and accounting firm headquartered in Broadway, Chennai. We assist entrepreneurs, MSMEs, NGOs, and established enterprises across India with incorporation, statutory filings, intellectual property protection, licensing, legal drafting, taxation, and strategic advisory.',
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
