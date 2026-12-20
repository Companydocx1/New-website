import { OfferItem } from '../types';
import { ASSET_IMAGES } from '../lib/utils';

export const DEFAULT_OFFERS: OfferItem[] = [
  {
    id: 'offer-startup-launch',
    title: 'Startup Incorporation Bundle',
    serviceName: 'Private Limited Company',
    serviceId: 'private-limited-company',
    originalPrice: 14999,
    offerPrice: 9999,
    description:
      'Complete Private Limited Company incorporation including DSC, DIN, name reservation, MOA/AOA drafting, PAN, TAN, and complimentary MSME/Udyam advisory.',
    imageUrl: ASSET_IMAGES.offerBanner,
    validUntil: '2027-06-30',
    active: true,
    deleted: false,
    source: 'default',
  },
  {
    id: 'offer-trademark-protection',
    title: 'Brand Protection Filing Offer',
    serviceName: 'Trademark Registration',
    serviceId: 'trademark-registration',
    originalPrice: 8500,
    offerPrice: 6499,
    description:
      'Comprehensive trademark public search, class strategy consultation, and TM-A application drafting & filing for individuals, startups, and MSMEs.',
    imageUrl: ASSET_IMAGES.ipr,
    validUntil: '2027-06-30',
    active: true,
    deleted: false,
    source: 'default',
  },
  {
    id: 'offer-gst-compliance',
    title: 'GST Registration + First Return Setup',
    serviceName: 'GST Registration',
    serviceId: 'gst-registration',
    originalPrice: 3999,
    offerPrice: 2499,
    description:
      'End-to-end GST registration with HSN/SAC classification, documentation verification, and onboarding checklist for your first monthly or quarterly filing.',
    imageUrl: ASSET_IMAGES.accounting,
    validUntil: '2027-06-30',
    active: true,
    deleted: false,
    source: 'default',
  },
];
