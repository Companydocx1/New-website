import { ServiceCategory } from '../types';
import { ASSET_IMAGES } from '../lib/utils';

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'A',
    code: 'A',
    name: 'Company Formation & Corporate Compliance',
    shortName: 'Company Formation',
    description: 'Entity incorporation, LLP & partnership setup, HUF, FEMA/RBI, POSH compliance, and statutory closure.',
    iconName: 'Building2',
    defaultImage: ASSET_IMAGES.corporate,
  },
  {
    id: 'B',
    code: 'B',
    name: 'Intellectual Property Rights (IPR)',
    shortName: 'IPR Services',
    description: 'Trademark, patent, copyright, and industrial design registration with end-to-end prosecution support.',
    iconName: 'ShieldCheck',
    defaultImage: ASSET_IMAGES.ipr,
  },
  {
    id: 'C',
    code: 'C',
    name: 'Legal Documentation',
    shortName: 'Legal Drafting',
    description: 'Commercial agreements, legal document review, title & property verification, and written legal opinions.',
    iconName: 'FileSignature',
    defaultImage: ASSET_IMAGES.corporate,
  },
  {
    id: 'D',
    code: 'D',
    name: 'Startup & Government Registrations',
    shortName: 'Startup & Govt',
    description: 'DPIIT Startup India recognition, MSME / Udyam registration, and Class-3 Digital Signature Certificates.',
    iconName: 'Rocket',
    defaultImage: ASSET_IMAGES.accounting,
  },
  {
    id: 'E',
    code: 'E',
    name: 'NGO Registration & Compliance',
    shortName: 'NGO & Trusts',
    description: 'Trust, Society, and Section 8 Company setup alongside 12AB, 80G, DARPAN, CSR-1, FCRA, and annual filings.',
    iconName: 'Users',
    defaultImage: ASSET_IMAGES.corporate,
  },
  {
    id: 'F',
    code: 'F',
    name: 'GST, Tax & Accounting',
    shortName: 'GST, Tax & Audit',
    description: 'GST registration & returns, income tax filing, professional tax, audits, bookkeeping, and payroll.',
    iconName: 'Calculator',
    defaultImage: ASSET_IMAGES.accounting,
  },
  {
    id: 'G',
    code: 'G',
    name: 'Business Advisory',
    shortName: 'Business Advisory',
    description: 'Fundraising advisory, valuation reports, investor pitch decks, and strategic financial consulting.',
    iconName: 'TrendingUp',
    defaultImage: ASSET_IMAGES.hero,
  },
  {
    id: 'H',
    code: 'H',
    name: 'Licences & Certifications',
    shortName: 'Licences',
    description: 'FSSAI, ISO, IEC, Trade Licence, Shops & Establishments, Drug/Cosmetic, CLRA, PSARA, APEDA, and more.',
    iconName: 'Award',
    defaultImage: ASSET_IMAGES.ipr,
  },
  {
    id: 'I',
    code: 'I',
    name: 'Digital Services',
    shortName: 'Digital Services',
    description: 'Performance digital marketing, website development, Android & iOS apps, and custom business software.',
    iconName: 'Globe',
    defaultImage: ASSET_IMAGES.accounting,
  },
  {
    id: 'J',
    code: 'J',
    name: 'Additional Services',
    shortName: 'Additional',
    description: 'Halal, Barcode, Gazette name change, Police verification, ESI/EPFO, PAN/TAN, Fire NOC, and Stability Certificate.',
    iconName: 'Briefcase',
    defaultImage: ASSET_IMAGES.ipr,
  },
];

export function getCategoryById(id: string): ServiceCategory {
  return SERVICE_CATEGORIES.find((c) => c.id === id) || SERVICE_CATEGORIES[0];
}
