// Edge-safe catalog seed builder (zero Node.js imports).
// Reuses the canonical service catalog arrays from server/seedCatalogA.ts and
// server/seedCatalogB.ts so Express and Cloudflare Pages stay in sync.

import { SEED_SERVICES_PART_A } from '../../server/seedCatalogA.ts';
import { SEED_SERVICES_PART_B } from '../../server/seedCatalogB.ts';

export type StoredRecord = Record<string, unknown>;

interface SeedCategoryInput {
  id: string;
  code: string;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
  defaultImage: string;
  sortOrder: number;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

const SEED_CATEGORIES: SeedCategoryInput[] = [
  {
    id: 'A',
    code: 'A',
    name: 'Company Formation & Corporate Compliances',
    shortName: 'Company Formation',
    description:
      'Private/Public Limited, OPC, Nidhi, Producer Company, LLP, Partnership, HUF, FEMA/RBI, POSH compliance, and company strike-off.',
    iconName: 'Building2',
    defaultImage: '/src/assets/images/fresh_corporate_desk_1798711726698.jpg',
    sortOrder: 1,
  },
  {
    id: 'B',
    code: 'B',
    name: 'Intellectual Property Rights (IPR)',
    shortName: 'IPR & Trademarks',
    description:
      'Protect your brand names, logos, inventions, creative works, and product shapes with Trademark, Patent, Copyright, and Design filings.',
    iconName: 'Lightbulb',
    defaultImage: '/src/assets/images/ipr_licensing_compliance_1797783405904.jpg',
    sortOrder: 2,
  },
  {
    id: 'C',
    code: 'C',
    name: 'Legal Documentation',
    shortName: 'Legal Docs',
    description:
      'Custom agreement drafting, redline legal contract reviews, 30-year property title verification, and signed written legal opinions.',
    iconName: 'FileSignature',
    defaultImage: '/src/assets/images/royal_gold_pillars_1798724749277.jpg',
    sortOrder: 3,
  },
  {
    id: 'D',
    code: 'D',
    name: 'Startup & Government Registrations',
    shortName: 'Startup & Govt.',
    description:
      'DPIIT Startup India recognition, lifetime MSME / Udyam certificates, and Class 3 Digital Signature Certificates (DSC).',
    iconName: 'Rocket',
    defaultImage: '/src/assets/images/royal_hero_chamber_1798724748838.jpg',
    sortOrder: 4,
  },
  {
    id: 'E',
    code: 'E',
    name: 'NGO Registration & Compliance',
    shortName: 'NGO & Trust',
    description:
      'Trust, Society, and Section 8 Company registrations alongside 12AA, 80G, NITI Aayog DARPAN, CSR-1, FCRA, and annual compliance.',
    iconName: 'Users',
    defaultImage: '/src/assets/images/fresh_offer_lounge_1798711726197.jpg',
    sortOrder: 5,
  },
  {
    id: 'F',
    code: 'F',
    name: 'GST, Tax & Accounting',
    shortName: 'GST & Tax',
    description:
      'GST registration & returns, Income Tax filing, TDS compliance, Professional Tax, statutory audits, bookkeeping, and payroll.',
    iconName: 'Calculator',
    defaultImage: '/src/assets/images/fresh_tax_ledger_1798711726312.jpg',
    sortOrder: 6,
  },
  {
    id: 'G',
    code: 'G',
    name: 'Business Advisory',
    shortName: 'Business Advisory',
    description:
      'Fundraising readiness, certified DCF valuation reports, investor pitch decks, and strategic corporate consulting.',
    iconName: 'TrendingUp',
    defaultImage: '/src/assets/images/royal_hero_chamber_1798724748838.jpg',
    sortOrder: 7,
  },
  {
    id: 'H',
    code: 'H',
    name: 'Digital Services',
    shortName: 'Digital Services',
    description:
      'Digital marketing, responsive websites, Android & iOS mobile apps, and custom business automation software.',
    iconName: 'Globe',
    defaultImage: '/src/assets/images/fresh_corporate_desk_1798711726698.jpg',
    sortOrder: 8,
  },
  {
    id: 'I',
    code: 'I',
    name: 'Licenses & Certifications',
    shortName: 'Licenses',
    description:
      'FSSAI, ISO, IEC, Trade, Shop Act, Drug & Cosmetic, CLRA, PSARA, APEDA, AD Code, Legal Metrology, Spice Board, and Legal Heir support.',
    iconName: 'Award',
    defaultImage: '/src/assets/images/ipr_licensing_compliance_1797783405904.jpg',
    sortOrder: 9,
  },
  {
    id: 'J',
    code: 'J',
    name: 'Additional Services',
    shortName: 'Additional',
    description:
      'Halal certificate, GS1 product barcodes, Gazette name change, Police Verification, ESI/EPFO, PAN, TAN, Fire NOC, and Building Stability.',
    iconName: 'ShieldCheck',
    defaultImage: '/src/assets/images/fresh_tax_ledger_1798711726312.jpg',
    sortOrder: 10,
  },
];

export function buildSeedCatalogRecords(): {
  categories: Record<string, StoredRecord>;
  services: Record<string, StoredRecord>;
} {
  const nowIso = new Date().toISOString();
  const categories: Record<string, StoredRecord> = {};
  const categoryNameMap = new Map<string, string>();
  const categoryImageMap = new Map<string, string>();

  for (const cat of SEED_CATEGORIES) {
    categoryNameMap.set(cat.id, cat.name);
    categoryImageMap.set(cat.id, cat.defaultImage);
    categories[cat.id] = {
      id: cat.id,
      code: cat.code,
      name: cat.name,
      shortName: cat.shortName,
      description: cat.description,
      iconName: cat.iconName,
      defaultImage: cat.defaultImage,
      sortOrder: cat.sortOrder,
      updatedAt: nowIso,
      source: 'server',
    };
  }

  const allServices = [...SEED_SERVICES_PART_A, ...SEED_SERVICES_PART_B];
  const services: Record<string, StoredRecord> = {};

  allServices.forEach((svc, index) => {
    const slug = slugify(svc.name);
    const id = slug;
    services[id] = {
      id,
      slug,
      name: svc.name,
      categoryId: svc.categoryId,
      categoryName: categoryNameMap.get(svc.categoryId) || 'General Services',
      shortDescription: svc.shortDescription,
      description: svc.description,
      imageUrl:
        categoryImageMap.get(svc.categoryId) ||
        '/src/assets/images/fresh_corporate_desk_1798711726698.jpg',
      iconName: svc.iconName,
      benefits: svc.benefits,
      eligibility: svc.eligibility,
      requiredDocuments: svc.requiredDocuments,
      govtFee: svc.govtFee,
      govtFeeLabel: svc.govtFeeLabel,
      professionalFee: svc.professionalFee,
      totalPrice: svc.govtFee + svc.professionalFee,
      showPrice: true,
      processingTime: svc.processingTime,
      faqs: svc.faqs,
      active: true,
      deleted: false,
      featured: Boolean(svc.featured),
      sortOrder: index + 1,
      createdAt: nowIso,
      updatedAt: nowIso,
      source: 'server',
    };
  });

  return { categories, services };
}
