import type { SeedServiceInput } from './seedCatalogA.ts';

export const SEED_SERVICES_PART_B: SeedServiceInput[] = [
  // === F. GST, TAX & ACCOUNTING (8) ===
  {
    name: 'GST Registration',
    categoryId: 'F',
    iconName: 'Receipt',
    featured: true,
    shortDescription:
      'Complete GSTIN registration, HSN/SAC mapping, Aadhaar authentication, and clarification support across India.',
    description:
      'Mandatory for businesses crossing statutory turnover limits, selling interstate, or trading on Amazon/Flipkart e-commerce platforms. We prepare and submit Form REG-01 accurately and resolve officer queries swiftly until your GSTIN certificate is issued.',
    benefits: [
      'Legally collect GST and claim Input Tax Credit on purchases',
      'Mandatory for interstate sales, B2B contracts & e-commerce selling',
      'Boosts credibility with corporate clients & tender departments',
      'Includes guidance on first monthly return calendar',
    ],
    eligibility: [
      'Annual turnover above ₹40L (goods) or ₹20L (services) — lower in special states',
      'E-commerce sellers, interstate suppliers & voluntary registrants',
    ],
    requiredDocuments: [
      'PAN Card of Business / Proprietor & Authorized Signatory',
      'Aadhaar Card of Proprietor / Partners / Directors',
      'Passport-size colour photograph of Promoters',
      'Business Address Proof (Electricity Bill / Property Tax Receipt)',
      'Rental Agreement & Owner NOC (if rented)',
      'Certificate of Incorporation / Partnership Deed / LLP Agreement',
      'Bank Passbook / Cancelled Cheque (updated after ARN if needed)',
    ],
    govtFee: 0,
    govtFeeLabel: 'Nil GST Portal statutory fee',
    professionalFee: 1499,
    processingTime: '3 – 7 working days',
    faqs: [
      {
        question: 'Is GST registration free from government charges?',
        answer: 'Yes. The GST Network charges zero statutory government fee for obtaining a new GSTIN.',
      },
      {
        question: 'Can I sell on Amazon or Flipkart without GST registration?',
        answer: 'No. Online marketplaces generally require an active regular GSTIN for taxable product sales across states.',
      },
      {
        question: 'Can I register my residential address as my GST place of business?',
        answer: 'Yes, with a recent utility bill, owner consent NOC, and clear proof of occupancy (or rental agreement if leased).',
      },
    ],
  },
  {
    name: 'GST Return Filing',
    categoryId: 'F',
    iconName: 'FileSpreadsheet',
    shortDescription:
      'Accurate monthly/quarterly GSTR-1, GSTR-3B, GSTR-2B ITC reconciliation, QRMP & Annual GSTR-9 filings.',
    description:
      'Avoid late fees, blocked GSTINs, and ITC mismatches. Our tax desk reconciles your purchase register against GSTR-2B every month, flags missing supplier invoices, prepares accurate returns, and files strictly before statutory due dates.',
    benefits: [
      'Protects Input Tax Credit through thorough GSTR-2B matching',
      'Zero missed deadlines and late-fee avoidance',
      'Dedicated advisory for e-commerce TCS, exports & LUT filings',
      'Includes quarterly review summaries for business owners',
    ],
    eligibility: [
      'All regular & composition GST-registered businesses (including Nil filers)',
    ],
    requiredDocuments: [
      'GST Portal Login Credentials',
      'Monthly Sales Register & Invoices (B2B, B2C, Exports & Credit Notes)',
      'Monthly Purchase Register & Vendor GST Bills',
      'Bank Statement Summary (for reconciliation)',
      'E-commerce TCS / Settlement Reports (if selling online)',
    ],
    govtFee: 0,
    govtFeeLabel: 'GST liability payable at actuals on govt. portal',
    professionalFee: 999,
    processingTime: '1 – 3 working days per return cycle',
    faqs: [
      {
        question: 'Do I still need to file GST returns if there were zero sales this month?',
        answer: 'Yes. Nil GSTR-1 and Nil GSTR-3B filings are mandatory even with zero transactions to prevent ₹20–₹50 per day late penalties.',
      },
      {
        question: 'What is GSTR-2B reconciliation?',
        answer: 'It matches your purchase bills against invoices uploaded by suppliers on the GST portal so you claim only eligible, notice-free Input Tax Credit.',
      },
      {
        question: 'Can small businesses opt for quarterly filing (QRMP)?',
        answer: 'Yes. Taxpayers with aggregate annual turnover up to ₹5 crore can opt for the Quarterly Return Monthly Payment (QRMP) scheme.',
      },
    ],
  },
  {
    name: 'Income Tax Return Filing',
    categoryId: 'F',
    iconName: 'Calculator',
    featured: true,
    shortDescription:
      'Expert ITR-1 to ITR-7 filing for salaried individuals, freelancers, business owners, capital gains, NRIs & companies.',
    description:
      'Maximize legitimate tax savings while ensuring 100% accuracy against Form 26AS, AIS, and TIS data. Our tax specialists compare Old vs. New tax regimes, handle stock/crypto/property capital gains, and file verified returns cleanly.',
    benefits: [
      'Side-by-side Old vs. New Regime tax optimization',
      'Full AIS, TIS & Form 26AS reconciliation to prevent notices',
      'Mandatory proof for bank loans, housing credit & visa applications',
      'Covers business P&L, balance sheets, F&O & capital gains',
    ],
    eligibility: [
      'Salaried employees, professionals, traders, NRIs, LLPs, Firms & Companies',
    ],
    requiredDocuments: [
      'PAN Card & Aadhaar Card (with linked mobile number)',
      'Form 16 / Salary Slips (for salaried individuals)',
      'Form 26AS & AIS/TIS Password/Portal Access',
      'Annual Bank Statements (all savings & current accounts)',
      'Investment & Deduction Proofs (80C, 80D, Home Loan Interest)',
      'Capital Gain Statements (Brokerage / Mutual Fund / Property Deed)',
      'Business Sales/Expense Records (for ITR-3 / ITR-4 / ITR-5 / ITR-6)',
    ],
    govtFee: 0,
    govtFeeLabel: 'Self-assessment tax payable directly to IT Dept. if applicable',
    professionalFee: 999,
    processingTime: '1 – 3 working days',
    faqs: [
      {
        question: 'Which tax regime is better — Old or New Regime?',
        answer: 'It depends on your deductions (HRA, 80C, 80D, home loan interest). We compute your tax liability under both regimes and recommend the lower one.',
      },
      {
        question: 'What is the penalty for filing a belated Income Tax Return?',
        answer: 'Late filing after the due date attracts fees of ₹1,000 (income up to ₹5 lakh) or ₹5,000 (income above ₹5 lakh), plus applicable interest on unpaid taxes.',
      },
      {
        question: 'Can I still file if I forgot to declare bank interest or freelance income earlier?',
        answer: 'Yes. You can file a Revised Return before the deadline or an Updated Return (ITR-U) within prescribed statutory windows.',
      },
    ],
  },
  {
    name: 'Tax Compliance',
    categoryId: 'F',
    iconName: 'ShieldCheck',
    shortDescription:
      'TDS/TCS return filing, advance tax calculations, Form 16/16A certificates, and tax notice reply handling.',
    description:
      'Stay protected from departmental defaults with systematic quarterly TDS/TCS return filing (24Q, 26Q, 27Q), advance tax schedules, lower deduction certificate guidance, and structured responses to GST or Income Tax notices.',
    benefits: [
      'Prevents TDS default interest and ₹200/day late filing fees',
      'Timely issuance of Form 16/16A vendor & employee certificates',
      'Proactive advance tax reminders across June/Sept/Dec/March',
      'Strategic notice responses drafted by experienced tax advisors',
    ],
    eligibility: [
      'Businesses deducting TDS/TCS, employers & taxpayers receiving notices',
    ],
    requiredDocuments: [
      'TAN / PAN & TRACES / Income Tax Portal Credentials',
      'Monthly Payment Summary with Deductee PAN & Section Code',
      'TDS / TCS Challan Payment Receipts',
      'Copy of Any Pending Notice / Intimation Order (if responding)',
      'Previous Quarter Return Conso / FVU Files',
    ],
    govtFee: 0,
    govtFeeLabel: 'Tax challans payable directly to Govt. treasury',
    professionalFee: 2499,
    processingTime: '2 – 5 working days',
    faqs: [
      {
        question: 'What are the quarterly due dates for TDS returns?',
        answer: 'Quarterly TDS returns are due on July 31 (Q1), October 31 (Q2), January 31 (Q3), and May 31 (Q4).',
      },
      {
        question: 'How quickly should I respond to an Income Tax or GST notice?',
        answer: 'Every notice carries a specific response deadline—typically 7 to 30 days. Share a PDF immediately so our advisors can reply before escalation.',
      },
      {
        question: 'Do small companies also need to pay Advance Tax?',
        answer: 'Yes. Any taxpayer (individual or company) whose net annual tax liability exceeds ₹10,000 must pay Advance Tax in four quarterly instalments.',
      },
    ],
  },
  {
    name: 'Professional Tax',
    categoryId: 'F',
    iconName: 'CreditCard',
    shortDescription:
      'State/Municipal Professional Tax (PT) registration, half-yearly employer filing, and salary deduction compliance.',
    description:
      'Applicable in Tamil Nadu, Maharashtra, Karnataka, Telangana, and other states, Professional Tax is levied on businesses, professionals, and salaried employees. We manage municipal/state PT enrollment, slab computation, and timely filings.',
    benefits: [
      'Ensures municipal & labour-law compliance for active employers',
      'Eliminates compounding penalties and local license renewal holds',
      'Accurate employee slab deduction schedules integrated with payroll',
      'Covers half-yearly / monthly filings based on state rules',
    ],
    eligibility: [
      'Companies, LLPs, shops, freelancers & employers in applicable states',
    ],
    requiredDocuments: [
      'Business Registration Certificate / COI / Shop & Establishment License',
      'PAN Card of Entity & Authorized Signatory',
      'Office Address Proof / Rental Agreement',
      'Employee Salary List (name & gross monthly pay, if hiring staff)',
      'Trade / Municipal Assessment Details (if existing premises)',
    ],
    govtFee: 0,
    govtFeeLabel: 'Slab tax paid to Municipal Corporation / State Dept. at actuals',
    professionalFee: 1999,
    processingTime: '5 – 10 working days',
    faqs: [
      {
        question: 'Is Professional Tax applicable in Chennai / Tamil Nadu?',
        answer: 'Yes. In Tamil Nadu, Professional Tax is collected half-yearly by the Greater Chennai Corporation or local municipality based on gross income slabs.',
      },
      {
        question: 'Who pays Professional Tax — the company or the employees?',
        answer: 'Both. Employers deduct PT from salaried employees exceeding the income threshold and also pay applicable company/professional PT.',
      },
      {
        question: 'Is Professional Tax deductible under Income Tax?',
        answer: 'Yes. Professional Tax paid by salaried employees is allowed as a deduction under Section 16(iii) in the Old Tax Regime.',
      },
    ],
  },
  {
    name: 'Audit & Assurance',
    categoryId: 'F',
    iconName: 'ClipboardList',
    shortDescription:
      'Statutory audits, Tax Audits (Sec 44AB), internal audits, GST audits, and certification reports by CAs.',
    description:
      'Reliable independent audit and assurance services strengthening financial integrity for shareholders, lenders, investors, and regulators. We prepare complete audit workpapers, ledger reconciliations, and coordinate timely CA sign-offs.',
    benefits: [
      'Full compliance with Companies Act & Income Tax Sec 44AB audits',
      'Enhances bank loan eligibility & investor due-diligence readiness',
      'Uncovers internal control gaps, leakage & tax risks early',
      'Includes net-worth, turnover & statutory CA certificates on request',
    ],
    eligibility: [
      'All Pvt Ltd/Public/Sec 8 Companies (Statutory Audit)',
      'LLPs & Businesses crossing statutory Tax Audit turnover thresholds',
    ],
    requiredDocuments: [
      'Complete Accounting Data (Tally / Zoho Books / QuickBooks export)',
      'Bank Statements & Loan/OD Statements for full Financial Year',
      'Sales, Purchase, Asset & Expense Invoices / Vouchers',
      'GST & TDS Returns filed during the year',
      'Previous Year Audited Financial Statements & Tax Audit Report',
      'Fixed Asset Register & Closing Stock Valuation Sheet',
    ],
    govtFee: 0,
    govtFeeLabel: 'No statutory govt. fee (MCA filing fees separate)',
    professionalFee: 14999,
    processingTime: '10 – 21 working days',
    faqs: [
      {
        question: 'When is a Statutory Audit mandatory in India?',
        answer: 'Every Private Limited, Public Limited, OPC, and Section 8 Company must undergo a Statutory Audit annually regardless of turnover.',
      },
      {
        question: 'What is the turnover limit for Income Tax Audit (Section 44AB)?',
        answer: 'Typically ₹1 crore for businesses (extended to ₹10 crore when cash receipts and payments remain under 5%) and ₹50 lakh for specified professions.',
      },
      {
        question: 'Do you also issue CA Turnover or Net Worth Certificates?',
        answer: 'Yes. Verified Turnover, Net Worth, and Financial Projection certificates can be arranged for tenders, visas, and banking requirements.',
      },
    ],
  },
  {
    name: 'Accounting & Bookkeeping',
    categoryId: 'F',
    iconName: 'BookOpen',
    shortDescription:
      'Monthly cloud accounting, ledger maintenance, bank reconciliations, receivables tracking & MIS reports.',
    description:
      'Focus on growing revenue while our accounting team keeps your books audit-ready every single month in Tally Prime, Zoho Books, or QuickBooks. Receive monthly Profit & Loss statements, Balance Sheets, and cash-flow snapshots.',
    benefits: [
      'Real-time visibility into profit margins, receivables & payables',
      'Audit-ready books simplifying year-end tax & ROC filings',
      'Dedicated monthly bank, GST & vendor reconciliations',
      'Cost-effective alternative to hiring a full-time senior accountant',
    ],
    eligibility: [
      'Startups, SMEs, clinics, e-commerce brands, agencies & NGOs',
    ],
    requiredDocuments: [
      'Sales Invoices, Credit Notes & Collection Receipts',
      'Purchase Bills, Expense Vouchers & Vendor Debit Notes',
      'Monthly Bank & Credit Card Statements (PDF/CSV)',
      'Petty Cash Book & Payroll Summary Sheet',
      'Existing Tally/Zoho Backup (if migrating mid-year)',
    ],
    govtFee: 0,
    govtFeeLabel: 'No statutory govt. fee',
    professionalFee: 3999,
    processingTime: 'Ongoing monthly retainer',
    faqs: [
      {
        question: 'Which accounting software platforms do you support?',
        answer: 'We work seamlessly with Tally Prime, Zoho Books, QuickBooks, Vyapar, and Excel-based cloud workflows.',
      },
      {
        question: 'Will I receive monthly financial reports?',
        answer: 'Yes. You get monthly Profit & Loss statements, Balance Sheets, debtor/creditor ageing summaries, and GST estimates.',
      },
      {
        question: 'Can you clean up backlog books for previous quarters or years?',
        answer: 'Yes. We offer catch-up and backlog bookkeeping packages to reconcile pending months before tax audits or bank loan applications.',
      },
    ],
  },
  {
    name: 'Payroll Services',
    categoryId: 'F',
    iconName: 'Wallet',
    shortDescription:
      'Automated monthly salary processing, payslips, PF/ESI/PT/TDS deductions, and statutory payroll filings.',
    description:
      'Run error-free monthly payroll for teams of 5 to 500+. Our payroll desk handles attendance & leave integration, CTC restructuring, payslip generation, Form 16, EPF/ESI challans, and salary TDS compliance.',
    benefits: [
      '100% accurate salary calculations with compliant payslips',
      'Automated EPF, ESI, Professional Tax & TDS deductions',
      'Improves employee trust and simplifies annual Form 16 issuance',
      'Strict confidentiality over executive compensation data',
    ],
    eligibility: [
      'Startups, SMEs, IT firms, retail chains & growing corporates',
    ],
    requiredDocuments: [
      'Employee Master Data (Name, PAN, Aadhaar, UAN, Bank Details & CTC)',
      'Monthly Attendance, Leave & Overtime Summary',
      'Incentive, Bonus, or Reimbursement Approvals',
      'PF, ESI, PT & TAN Login Credentials (if already registered)',
      'Employee Investment Declarations (80C, HRA, NPS for TDS)',
    ],
    govtFee: 0,
    govtFeeLabel: 'Statutory PF/ESI/TDS contributions paid directly at actuals',
    professionalFee: 2999,
    processingTime: '2 – 3 days before monthly pay date',
    faqs: [
      {
        question: 'Do you generate branded monthly PDF payslips for employees?',
        answer: 'Yes. Every processed employee receives a clean, itemized monthly payslip showing earnings, allowances, and statutory deductions.',
      },
      {
        question: 'Are PF, ESI, and Professional Tax returns included?',
        answer: 'Our integrated payroll retainer can handle monthly EPF ECR, ESI contributions, PT tracking, and quarterly Form 24Q TDS filings together.',
      },
      {
        question: 'Can you design tax-efficient CTC structures for new hires?',
        answer: 'Yes. We help structure basic pay, HRA, allowances, and reimbursements legally to balance employee take-home pay and statutory compliance.',
      },
    ],
  },

  // === G. BUSINESS ADVISORY (4) ===
  {
    name: 'Fundraising Support',
    categoryId: 'G',
    iconName: 'TrendingUp',
    shortDescription:
      'Strategic guidance on angel rounds, VC equity deals, bank term loans, CMA reports, and investor due diligence.',
    description:
      'Prepare your company to raise equity or debt capital confidently. We build financial projections, CMA data reports, data-room compliance checklists, cap-table models, and advise on term sheets & shareholder agreements.',
    benefits: [
      'Investor-ready financial model & clean compliance data room',
      'Supports equity seed rounds, Mudra/MSME loans & bank CC limits',
      'Reduces legal friction during investor due diligence',
      'Clear cap-table dilution & ESOP structuring advisory',
    ],
    eligibility: [
      'Startups, expanding SMEs & manufacturing businesses seeking capital',
    ],
    requiredDocuments: [
      'Company Incorporation Docs, MOA/AOA & Cap Table',
      'Last 3 Years Audited Financials (or YTD management accounts)',
      '12-Month Bank Statements & Existing Loan Sanctions',
      'Business Plan, Revenue Pipeline & Expansion Budget',
      'Promoter Profiles & KYC Documents',
    ],
    govtFee: 0,
    govtFeeLabel: 'No statutory govt. fee',
    professionalFee: 19999,
    processingTime: '2 – 4 weeks',
    faqs: [
      {
        question: 'Do you assist with both bank loans and equity fundraising?',
        answer: 'Yes. We prepare CMA data and DPRs for bank term/MSME loans as well as financial models, term-sheet reviews, and due diligence rooms for equity investors.',
      },
      {
        question: 'What is a CMA Data Report?',
        answer: 'Credit Monitoring Arrangement (CMA) data presents historical financials and projected ratios required by Indian banks before sanctioning working capital or term loans.',
      },
      {
        question: 'Do you charge guaranteed funding success fees?',
        answer: 'Our advisory covers preparation, documentation, structuring, and compliance readiness. Lending or investment decisions rest solely with banks or investors.',
      },
    ],
  },
  {
    name: 'Valuation Report',
    categoryId: 'G',
    iconName: 'BarChart3',
    shortDescription:
      'Certified DCF & Fair Market Value reports by IBBI Registered Valuer / CA for equity allotment, FDI & ESOPs.',
    description:
      'Required under the Companies Act, Income Tax Rules, and FEMA/RBI regulations whenever issuing shares to investors, foreign entities, or granting ESOPs. We coordinate realistic financial assumptions and deliver compliant signed valuation reports.',
    benefits: [
      'Legally accepted for MCA, RBI FC-GPR, Income Tax & investor negotiations',
      'Uses recognized DCF, NAV, or Comparable Multiples methodology',
      'Clear sensitivity assumptions ready for auditor scrutiny',
      'Fast coordination with IBBI Registered Valuers / Merchant Bankers',
    ],
    eligibility: [
      'Companies raising equity, executing share transfers, FDI, or ESOPs',
    ],
    requiredDocuments: [
      'Certificate of Incorporation, Cap Table & Shareholding Pattern',
      'Historical Audited Balance Sheets & P&L (up to 3 years)',
      '5-Year Financial Projections (Revenue, EBITDA, CapEx & Working Capital)',
      'Investor Term Sheet / Purpose of Valuation',
      'Details of Major Assets, Debt & Intellectual Property',
    ],
    govtFee: 0,
    govtFeeLabel: 'No statutory govt. fee',
    professionalFee: 14999,
    processingTime: '5 – 10 working days',
    faqs: [
      {
        question: 'When is an IBBI Registered Valuer report mandatory?',
        answer: 'Under the Companies Act, 2013, any private placement or preferential allotment of shares requires a valuation report issued by an IBBI Registered Valuer.',
      },
      {
        question: 'Which valuation method is most common for startups?',
        answer: 'Early-stage startups typically use the Discounted Cash Flow (DCF) method based on 5-year projected cash flows.',
      },
      {
        question: 'How long is a signed valuation report valid?',
        answer: 'Typically valid for the specific transaction date or within 6 months provided no material business event alters valuation assumptions.',
      },
    ],
  },
  {
    name: 'Pitch Deck Preparation',
    categoryId: 'G',
    iconName: 'Presentation',
    shortDescription:
      'Persuasive, visually compelling investor pitch decks structuring market size, traction, financials, and ask.',
    description:
      'Turn your vision into a crisp 12–18 slide investor deck that wins meetings. We combine business strategy, clean financial charts, competitive positioning, and executive design built specifically for angels, VCs, incubators, and banks.',
    benefits: [
      'Clear investor storytelling: Problem, Solution, Market, Traction & Ask',
      'Custom financial summary slides aligned with unit economics',
      'Delivered in editable PowerPoint/Google Slides + ready PDF',
      'Includes narrative refinement and revision round',
    ],
    eligibility: [
      'Pre-seed to Series A founders, DPIIT startups & corporate ventures',
    ],
    requiredDocuments: [
      'Company Overview, Vision & Product Demo / Screenshots',
      'Target Market, Pricing Model & Customer Acquisition Channels',
      'Current Traction Metrics (Revenue, Users, Orders, Retention)',
      'Core Team Bios & Key Milestones',
      'Funding Amount Required & Allocation Breakdown',
    ],
    govtFee: 0,
    govtFeeLabel: 'No statutory govt. fee',
    professionalFee: 9999,
    processingTime: '5 – 8 working days',
    faqs: [
      {
        question: 'How many slides are included in a standard investor pitch deck?',
        answer: 'Typically 12 to 18 focused slides covering executive summary, problem, solution, TAM/SAM/SOM, business model, traction, competition, team, financials, and funding ask.',
      },
      {
        question: 'Will I receive an editable source file?',
        answer: 'Yes. We deliver both a presentation-ready PDF and an editable PowerPoint/Slide deck so you can tweak numbers before meetings.',
      },
      {
        question: 'Can you help us draft DPIIT innovation briefs at the same time?',
        answer: 'Yes. Your pitch deck naturally supports both investor outreach and DPIIT Startup India recognition filings.',
      },
    ],
  },
  {
    name: 'Business Consulting',
    categoryId: 'G',
    iconName: 'Compass',
    shortDescription:
      'Executive advisory on entity structuring, tax planning, SOP design, market entry, and scaling operations.',
    description:
      'Make smarter strategic decisions with combined legal, tax, and financial insight under one roof. Our partners advise founders and directors on structuring multiple entities, optimizing GST/tax burdens, building SOPs, and resolving operational bottlenecks.',
    benefits: [
      'Holistic perspective spanning law, taxation, compliance & profitability',
      'Avoids costly restructuring mistakes early in your growth journey',
      'Structured advisory sessions with actionable written roadmaps',
      'Ideal for new ventures, family business transitions & expansion plans',
    ],
    eligibility: [
      'Entrepreneurs, SME directors, NRIs entering India & family businesses',
    ],
    requiredDocuments: [
      'Brief Business Summary & Key Questions / Challenges',
      'Current Entity Documents & Financial Snapshot (if operating)',
      'Existing Compliance Status (GST, ROC, Licenses)',
    ],
    govtFee: 0,
    govtFeeLabel: 'No statutory govt. fee',
    professionalFee: 4999,
    processingTime: '1 – 5 working days (scheduled advisory)',
    faqs: [
      {
        question: 'Can NRIs consult before starting an Indian subsidiary or business?',
        answer: 'Yes. We advise on Wholly Owned Subsidiaries, LLPs, FEMA compliance, resident director rules, and repatriation strategies.',
      },
      {
        question: 'Is online video consultation available for outstation clients?',
        answer: 'Yes. We conduct scheduled Zoom/Google Meet advisory sessions as well as in-person meetings at our Anna Salai, Chennai chamber.',
      },
      {
        question: 'Do you summarize agreed action points after the session?',
        answer: 'Yes. You receive a concise written action checklist outlining recommended registrations, risks, timelines, and indicative costs.',
      },
    ],
  },

  // === H. DIGITAL SERVICES (4) ===
  {
    name: 'Digital Marketing',
    categoryId: 'H',
    iconName: 'Megaphone',
    shortDescription:
      'Performance-driven SEO, Google Ads, Meta/Instagram campaigns, Google Business Profile optimization & lead generation.',
    description:
      'Grow qualified enquiries and brand visibility consistently across Google Search, Instagram, Facebook, LinkedIn, and local maps. We manage campaign setup, creative copies, conversion tracking, and transparent monthly ROI reporting.',
    benefits: [
      'Targeted lead-generation campaigns tuned to your ideal customer',
      'Local Google Business Profile ranking & review growth strategy',
      'SEO fundamentals driving long-term organic inbound traffic',
      'Monthly analytics reports tracking clicks, leads & cost-per-lead',
    ],
    eligibility: [
      'B2B services, local brands, e-commerce stores, clinics & startups',
    ],
    requiredDocuments: [
      'Brand Logo, Photos & Service/Product Catalogue',
      'Website URL & Social Media Page Access',
      'Target Cities, Audience Demographics & Monthly Ad Budget',
      'Dedicated WhatsApp / Phone Number for Lead Routing',
    ],
    govtFee: 0,
    govtFeeLabel: 'Paid ad spend billed directly to Google/Meta at actuals',
    professionalFee: 9999,
    processingTime: '5 – 7 days campaign launch (monthly retainer)',
    faqs: [
      {
        question: 'Is the Google or Instagram ad budget included in the management fee?',
        answer: 'No. Your advertising spend is paid directly to Google/Meta from your card or ad account for complete transparency.',
      },
      {
        question: 'How soon can we start receiving enquiries?',
        answer: 'Paid Search and Meta lead campaigns typically start generating enquiries within the first week; organic SEO builds strong compounding results over 3–6 months.',
      },
      {
        question: 'Do you optimize Google Business Profile (Maps) listings?',
        answer: 'Yes. Local SEO, category tuning, posting, and review-link workflows are included to improve local search visibility.',
      },
    ],
  },
  {
    name: 'Website Development & Update',
    categoryId: 'H',
    iconName: 'Globe',
    shortDescription:
      'Responsive corporate websites, landing pages, CMS portals, speed updates, and security maintenance.',
    description:
      'Launch a credible, mobile-responsive website designed to convert visitors into leads—or modernize your existing website with refreshed branding, SEO metadata, fast load times, WhatsApp integration, and enquiry management.',
    benefits: [
      'Clean, fast-loading responsive layouts across mobile & desktop',
      'Integrated contact/enquiry forms, WhatsApp chat & Google Maps',
      'Search-engine-friendly architecture, SSL & custom domain setup',
      'Flexible redesigns, content updates & ongoing maintenance plans',
    ],
    eligibility: [
      'Businesses, professionals, NGOs, startups & institutions',
    ],
    requiredDocuments: [
      'Company Logo, Brand Colours & Firm Profile Text',
      'Service/Product List, Pricing Preferences & Images',
      'Official Contact Details (Phone, WhatsApp, Email, Address)',
      'Domain / Hosting Login Access (if updating existing site)',
    ],
    govtFee: 0,
    govtFeeLabel: 'Domain & hosting renewals payable at actuals if new',
    professionalFee: 14999,
    processingTime: '1 – 3 weeks',
    faqs: [
      {
        question: 'Will my website work smoothly on mobile phones?',
        answer: 'Yes. Every website we build is fully responsive and tested across phones, tablets, and desktop screens.',
      },
      {
        question: 'Can you update or redesign my existing website?',
        answer: 'Yes. We can fix broken sections, update services/prices, add WhatsApp chat, improve SEO, or completely modernize the layout.',
      },
      {
        question: 'Will I own the domain name and website code?',
        answer: 'Yes. The domain, hosting account, and website deliverables belong fully to your business.',
      },
    ],
  },
  {
    name: 'Android & iOS App Development',
    categoryId: 'H',
    iconName: 'Smartphone',
    shortDescription:
      'Cross-platform mobile apps for customer ordering, booking, CRM, delivery, and service portals on Play Store & App Store.',
    description:
      'Build reliable, intuitive Android and iOS applications engineered for real business operations—covering UI/UX prototyping, API backend, push notifications, payment gateways, and complete Play Store / App Store submission.',
    benefits: [
      'Unified codebase reducing launch cost & maintenance time',
      'Secure payment gateway, OTP login & push notification support',
      'Includes admin dashboard to manage users, orders & content',
      'End-to-end publishing guidance for Google Play & Apple App Store',
    ],
    eligibility: [
      'Startups, D2C brands, service aggregators, schools & enterprises',
    ],
    requiredDocuments: [
      'Core Feature List / User Flow Brief (Customer & Admin roles)',
      'Brand Logo, App Name & Visual References',
      'Google Play Console / Apple Developer Account (we guide setup)',
      'Payment Gateway / SMS OTP Provider Preference (if required)',
    ],
    govtFee: 2100,
    govtFeeLabel: 'Play Store ($25 one-time) / Apple Dev ($99/yr) paid directly',
    professionalFee: 49999,
    processingTime: '4 – 10 weeks (scope dependent)',
    faqs: [
      {
        question: 'Do you develop apps for both Android and iOS together?',
        answer: 'Yes. We use modern cross-platform stacks so your app runs smoothly on both Android and iOS while cutting development and update effort.',
      },
      {
        question: 'Do you provide an Admin Panel to control the mobile app?',
        answer: 'Yes. Every dynamic app includes a web-based admin console to manage users, bookings, products, prices, and push alerts.',
      },
      {
        question: 'Is post-launch bug fix support included?',
        answer: 'Yes. We include a standard post-launch stabilization period and offer flexible annual maintenance retainers for OS updates and new features.',
      },
    ],
  },
  {
    name: 'Custom Software Development',
    categoryId: 'H',
    iconName: 'Code2',
    shortDescription:
      'Tailored ERP, billing, CRM, inventory, HR, and workflow automation web software built for your exact operations.',
    description:
      'Replace messy spreadsheets with secure, cloud-ready business software built around your team’s real workflow. From GST-ready billing and inventory tracking to client portals and role-based dashboards, we engineer reliable software from scratch.',
    benefits: [
      'Built strictly around your real approval, billing & reporting rules',
      'Role-based access controls, audit trails & cloud backups',
      'Eliminates manual data entry errors and spreadsheet silos',
      'Integrates with WhatsApp alerts, email, PDF invoicing & payment APIs',
    ],
    eligibility: [
      'SMEs, distributors, clinics, agencies, schools & logistics operators',
    ],
    requiredDocuments: [
      'Workflow Summary / Existing Excel Sheets or Sample Reports',
      'List of User Roles (Admin, Staff, Branch Manager, Client)',
      'Key Integrations Needed (WhatsApp, Payment, Tally/PDF Export)',
      'Approximate User Count & Deployment Preference',
    ],
    govtFee: 0,
    govtFeeLabel: 'Cloud server hosting billed at actuals per usage',
    professionalFee: 39999,
    processingTime: '4 – 12 weeks (scope dependent)',
    faqs: [
      {
        question: 'How is custom software priced?',
        answer: 'After a short workflow discovery call, we share a fixed milestone quote itemized by modules, integrations, and timeline—no surprise billing.',
      },
      {
        question: 'Can we start with core modules and add more features later?',
        answer: 'Yes. We design modular architectures so you can launch core billing/CRM quickly and add analytics or mobile modules in phase two.',
      },
      {
        question: 'Will our team receive training to use the software?',
        answer: 'Yes. Every delivery includes user onboarding sessions, documentation, and smooth handover.',
      },
    ],
  },

  // === I. LICENSES & CERTIFICATIONS (13) ===
  {
    name: 'FSSAI Registration',
    categoryId: 'I',
    iconName: 'Utensils',
    featured: true,
    shortDescription:
      'Basic, State & Central FSSAI food licenses for restaurants, cloud kitchens, bakeries, traders, and food manufacturers.',
    description:
      'Mandatory under the Food Safety and Standards Act for any food business operator in India. We identify the exact license tier based on turnover and activity, compile FSMS/layout documents, and handle FoSCoS filing through certificate issue.',
    benefits: [
      '100% legal authorization to prepare, store, distribute, or sell food',
      'Required by Swiggy, Zomato, Amazon Food & corporate caterers',
      'Builds customer confidence with official 14-digit FSSAI number',
      'Covers 1 to 5-year validity options & timely renewals',
    ],
    eligibility: [
      'Basic (up to ₹12L turnover) · State (₹12L–₹20Cr) · Central (₹20Cr+ / Import-Export)',
    ],
    requiredDocuments: [
      'PAN Card & Aadhaar Card of Proprietor / Partners / Directors',
      'Passport-size colour photograph of Applicant',
      'Premises Address Proof (Electricity Bill / Property Tax Receipt)',
      'Rental Agreement & Owner NOC (if rented)',
      'List of Food Products / Menu Categories',
      'Kitchen/Unit Layout Plan & Water Test Report (for State/Central Mfg.)',
      'Company Incorporation / Partnership Deed (if non-proprietorship)',
    ],
    govtFee: 100,
    govtFeeLabel: '₹100/yr Basic · ₹2,000–₹5,000/yr State · ₹7,500/yr Central',
    professionalFee: 1499,
    processingTime: '5 – 15 working days (tier dependent)',
    faqs: [
      {
        question: 'Which FSSAI license do I need for a home bakery or cloud kitchen?',
        answer: 'If annual turnover is up to ₹12 lakh, Basic Registration applies. Above ₹12 lakh (or certain delivery/catering categories), State License is required.',
      },
      {
        question: 'Is FSSAI required to list on Swiggy and Zomato?',
        answer: 'Yes. Online food delivery platforms strictly require an active FSSAI registration or license before onboarding.',
      },
      {
        question: 'Can I apply for 5-year FSSAI validity at once?',
        answer: 'Yes. You can choose validity anywhere from 1 to 5 years by paying the corresponding statutory government fee upfront.',
      },
    ],
  },
  {
    name: 'ISO Certification',
    categoryId: 'I',
    iconName: 'BadgeCheck',
    shortDescription:
      'ISO 9001:2015, ISO 14001, ISO 22000, ISO 27001 & GMP certifications for tenders, export quality, and credibility.',
    description:
      'Elevate operational standards and qualify for government tenders and international buyer contracts with accredited ISO certification. We assist with standard selection, gap checklist, SOP documentation, and audit coordination.',
    benefits: [
      'Essential eligibility criterion for many PSU & govt. tenders',
      'Enhances B2B buyer trust & export market acceptance',
      'Standardizes quality, food safety, environmental & info-security SOPs',
      '3-year certificate validity with annual surveillance support',
    ],
    eligibility: [
      'Manufacturing units, IT companies, hospitals, food units & service firms',
    ],
    requiredDocuments: [
      'Company Registration Certificate (COI / GST / Udyam / Shop Act)',
      'PAN Card of Business & Authorized Signatory',
      'Brief Scope of Activities, Products & Services',
      'Company Letterhead & Visiting Card',
      'Recent Sample Sales Invoice / Purchase Bill',
      'Employee Count & Branch Address List',
    ],
    govtFee: 0,
    govtFeeLabel: 'Accreditation body fee varies by IAF / Non-IAF & scope',
    professionalFee: 4999,
    processingTime: '5 – 12 working days',
    faqs: [
      {
        question: 'Which ISO standard is most common for general businesses?',
        answer: 'ISO 9001:2015 (Quality Management System) is the most widely requested standard across manufacturing, trading, and service companies.',
      },
      {
        question: 'What is the difference between IAF and Non-IAF ISO certificates?',
        answer: 'IAF-accredited certificates carry international recognition and are preferred for government tenders and global clients; Non-IAF certificates are budget-friendly options for general branding.',
      },
      {
        question: 'How long is an ISO certificate valid?',
        answer: 'An ISO certificate is typically valid for 3 years, subject to simple annual surveillance audits.',
      },
    ],
  },
  {
    name: 'Import Export Code (IEC)',
    categoryId: 'I',
    iconName: 'Ship',
    shortDescription:
      'Mandatory DGFT 10-digit Import Export Code for international trade, customs clearance, and global service payments.',
    description:
      'Start importing goods, exporting products worldwide, or receiving seamless foreign currency remittances with a permanent DGFT Import Export Code. Complete paperless filing, DSC/Aadhaar sign-off, and annual KYC reminder guidance.',
    benefits: [
      'Lifetime validity with zero recurring government renewal fees',
      'No monthly returns required (simple free annual profile update)',
      'Mandatory for customs clearance, bank SWIFT remittances & RoDTEP benefits',
      'Unlocks export promotion councils (APEDA, Spice Board, etc.)',
    ],
    eligibility: [
      'Proprietorships, Partnerships, LLPs, Companies & eligible Trusts',
    ],
    requiredDocuments: [
      'PAN Card of Business / Proprietor',
      'Aadhaar Card / Passport / Voter ID of Applicant',
      'Business Address Proof (Electricity Bill / Rent Agreement + NOC)',
      'Cancelled Cheque / Bank Certificate with Business Name & IFSC',
      'Incorporation Certificate / Partnership Deed / Udyam (if entity)',
      'Active Mobile Number, Email ID & DSC (for Companies/LLPs)',
    ],
    govtFee: 500,
    govtFeeLabel: '₹500 DGFT statutory government fee',
    professionalFee: 1999,
    processingTime: '2 – 4 working days',
    faqs: [
      {
        question: 'Do I need to file monthly returns after getting an IEC?',
        answer: 'No. There are no monthly tax returns for IEC; you only need to confirm/update your DGFT profile online once a year between April and June.',
      },
      {
        question: 'Can a Proprietorship apply for an Import Export Code?',
        answer: 'Yes. Individual proprietors can obtain an IEC using their personal PAN, Aadhaar, current account cancelled cheque, and address proof.',
      },
      {
        question: 'Is IEC required for service exporters or software freelancers?',
        answer: 'Yes if claiming export benefits under Foreign Trade Policy; for routine software exports it is often requested by banks for smooth inward remittance documentation.',
      },
    ],
  },
  {
    name: 'Trade License',
    categoryId: 'I',
    iconName: 'Store',
    shortDescription:
      'Local Municipal / Corporation Trade License for retail shops, warehouses, clinics, salons, and commercial units.',
    description:
      'Operate your commercial establishment legally within municipal limits and pass safety/health inspections cleanly. We handle Greater Chennai Corporation and municipal portal applications, documentation, fee challans, and renewals.',
    benefits: [
      'Authorizes lawful commercial activity in municipal zones',
      'Prevents sealing notices, municipal penalties & operational shutdowns',
      'Mandatory proof for banking, insurance & business tenders',
      'Covers new registration, modifications & annual renewals',
    ],
    eligibility: [
      'Retail shops, restaurants, workshops, offices, clinics & warehouses',
    ],
    requiredDocuments: [
      'PAN Card & Aadhaar Card of Applicant / Proprietor',
      'Latest Property Tax Receipt of Commercial Premises',
      'Rental Agreement / Lease Deed & Owner NOC',
      'Electricity Bill / EB Card Copy',
      'Passport-size photograph & Premises Front Photo',
      'Company Registration / GST / Partnership Deed (if applicable)',
      'Fire NOC / FSSAI / Pollution NOC (if hazardous/food trade)',
    ],
    govtFee: 1000,
    govtFeeLabel: 'Varies widely by municipal zone, sq.ft. area & trade type',
    professionalFee: 2499,
    processingTime: '7 – 21 working days',
    faqs: [
      {
        question: 'Does a Trade License require annual renewal?',
        answer: 'Yes. Municipal Trade Licenses are typically valid for one financial year and must be renewed before March 31 each year.',
      },
      {
        question: 'How is the municipal government fee calculated?',
        answer: 'It depends on your city corporation, nature of trade (retail, food, factory, service), and commercial floor area or horsepower.',
      },
      {
        question: 'Is a Trade License different from GST Registration?',
        answer: 'Yes. GST is a central/state indirect tax registration, whereas a Trade License is a municipal health, safety, and zoning approval for the physical premise.',
      },
    ],
  },
  {
    name: 'Shops & Establishments Registration',
    categoryId: 'I',
    iconName: 'Building',
    shortDescription:
      'State Labour Department Shop Act license for offices, retail stores, IT companies, and commercial workplaces.',
    description:
      'Regulates working hours, weekly offs, holidays, wages, and employee welfare at physical shops and offices. Essential legal proof for opening current bank accounts, vendor onboarding, and labour compliance.',
    benefits: [
      'Mandatory statutory registration for employing staff in commercial units',
      'Widely accepted business existence proof for current bank accounts',
      'Protects employers during Labour Department inspections',
      'Simple online application with nominal govt. fees',
    ],
    eligibility: [
      'All physical shops, offices, showrooms, agencies & service establishments',
    ],
    requiredDocuments: [
      'PAN & Aadhaar Card of Employer / Authorized Signatory',
      'Passport-size photo & Storefront Board Photo (with Tamil/English name as per state rule)',
      'Electricity Bill & Property Tax Receipt',
      'Rental Agreement & Owner NOC (if rented)',
      'Employee Count (Male/Female) & Working Hours Details',
      'Incorporation Certificate / Partnership Deed / GST (if applicable)',
    ],
    govtFee: 500,
    govtFeeLabel: 'Varies by state & employee count slab',
    professionalFee: 1999,
    processingTime: '5 – 12 working days',
    faqs: [
      {
        question: 'Is Shop & Establishment registration mandatory for IT/software offices?',
        answer: 'Yes. Even non-retail commercial offices, agencies, and IT startups must obtain Shop Act registration under state labour laws.',
      },
      {
        question: 'Can a business with zero employees apply?',
        answer: 'Yes. Self-operated shops and sole proprietorships frequently register under Shop & Establishment Act for legal proof and current bank accounts.',
      },
      {
        question: 'Is a local language nameplate required on the storefront?',
        answer: 'In states like Tamil Nadu, displaying the establishment name prominently in the local language (Tamil) alongside English is mandated on shop boards.',
      },
    ],
  },
  {
    name: 'Drug & Cosmetic License',
    categoryId: 'I',
    iconName: 'Pill',
    shortDescription:
      'Wholesale (20B/21B), Retail Pharmacy (20/21), and Cosmetic Manufacturing licensing under the Drugs & Cosmetics Act.',
    description:
      'Navigate strict State Drug Control Department rules effortlessly. We verify premise floor area, air-conditioning/refrigerator specs, registered pharmacist documents, and complete portal filings through inspection clearance.',
    benefits: [
      'Legal authority to stock, distribute, retail, or manufacture medicines/cosmetics',
      'Complete technical checklist verification prior to Drug Inspector visit',
      'Covers Retail Pharmacy, Wholesale Distribution & Cosmetic Mfg.',
      'Ongoing renewal & compliance intimation advisory',
    ],
    eligibility: [
      'Retail pharmacies, pharma wholesalers, distributors & cosmetic units',
      'Requires qualified Registered Pharmacist (Retail) or Competent Person (Wholesale)',
    ],
    requiredDocuments: [
      'Company/Firm Registration Deed, PAN & Director/Partner KYC',
      'Premises Blueprint / Site Plan (min. 10 sq.m. retail / 15 sq.m. wholesale)',
      'Lease Deed / Ownership Proof, Property Tax & EB Bill',
      'Registered Pharmacist Degree, Registration Cert & Consent Affidavit (Retail)',
      'Experience Certificate & Qualification Proof of Competent Person (Wholesale)',
      'Refrigerator & Air-Conditioner Purchase Invoice (cold-chain proof)',
    ],
    govtFee: 3000,
    govtFeeLabel: 'Varies by license form (20B/21B/20/21/Cosmetic) & state',
    professionalFee: 14999,
    processingTime: '30 – 60 working days',
    faqs: [
      {
        question: 'What minimum carpet area is required for a medical shop or wholesale license?',
        answer: 'Generally a minimum of 10 sq. metres for a retail pharmacy and 15 sq. metres for a combined wholesale and retail setup.',
      },
      {
        question: 'Is a Registered Pharmacist compulsory for retail pharmacy licensing?',
        answer: 'Yes. A pharmacist registered with the State Pharmacy Council must be appointed and present during dispensing hours.',
      },
      {
        question: 'Does the Drug Inspector inspect the premises before approval?',
        answer: 'Yes. A physical inspection verifies premise area, cold-storage refrigerator, lighting, and pharmacist records prior to license grant.',
      },
    ],
  },
  {
    name: 'CLRA Registration',
    categoryId: 'I',
    iconName: 'HardHat',
    shortDescription:
      'Contract Labour (Regulation & Abolition) Principal Employer registration & Contractor licensing.',
    description:
      'Required for establishments hiring 20 or more contract workers (or state-revised threshold) as well as manpower contractors deploying teams. We prepare Form I/IV applications, principal employer Form V certificates, and renewal filings.',
    benefits: [
      'Protects companies & contractors from labour department prosecutions',
      'Mandatory document for corporate security, housekeeping & factory tenders',
      'Clear guidance on wage registers, PF/ESI & muster roll compliance',
      'Covers both Principal Employer Registration & Contractor License',
    ],
    eligibility: [
      'Principal employers & contractors meeting state contract-worker thresholds',
    ],
    requiredDocuments: [
      'Company Registration Certificate / COI, PAN & GSTIN',
      'Director / Authorized Signatory PAN, Aadhaar & Photo',
      'Work Order / Service Agreement between Principal Employer & Contractor',
      'Form V Certificate issued by Principal Employer (for Contractor License)',
      'Shop & Establishment / Factory License of Premise',
      'EPF & ESI Registration Certificates & Worker Count Details',
    ],
    govtFee: 1000,
    govtFeeLabel: 'Based on number of contract workers & security deposit',
    professionalFee: 6999,
    processingTime: '15 – 30 working days',
    faqs: [
      {
        question: 'What is the difference between CLRA Registration and CLRA License?',
        answer: 'The Principal Employer (client company) obtains CLRA Registration, while the manpower/staffing agency obtains a CLRA Contractor License.',
      },
      {
        question: 'When is a CLRA License mandatory?',
        answer: 'Generally when 20 or more contract workmen are employed on any day in the preceding 12 months (thresholds may vary in select states).',
      },
      {
        question: 'Is a security deposit required from the contractor?',
        answer: 'Yes. Under central/state rules, contractors typically deposit a refundable per-worker security amount via treasury challan.',
      },
    ],
  },
  {
    name: 'PASARA License',
    categoryId: 'I',
    iconName: 'Shield',
    shortDescription:
      'PSARA (Private Security Agencies Regulation Act) license for operating legal security guard agencies.',
    description:
      'No private security agency can operate or deploy guards in India without a valid State Controlling Authority PSARA license. We manage Form I drafting, MOU with approved training institutes, police verification filing, and authority follow-up.',
    benefits: [
      '100% legal authorization to supply trained security guards across districts/state',
      'Mandatory qualification for corporate, hospital, apartment & govt. tenders',
      'Covers MOU tie-up with PSARA-recognized guard training institute',
      '5-year license validity (district-wise or statewide options)',
    ],
    eligibility: [
      'Indian-owned Proprietorship, Partnership, LLP, or Company',
      'Clean criminal background of all directors/partners',
    ],
    requiredDocuments: [
      'Incorporation Certificate / Partnership Deed, MOA/AOA, PAN & GSTIN',
      'PAN, Aadhaar & Address Proof of all Directors/Partners',
      'ITR Copies of Agency & Promoters (if existing)',
      'Signed MOU with Government-approved Security Training Institute',
      'Uniform Pattern Photograph, Logo & Office Premises Proof',
      'EPF, ESI & Shop Act Registrations + Police Verification Details',
    ],
    govtFee: 5000,
    govtFeeLabel: '₹5,000 (1 dist.) · ₹10,000 (up to 5 dists.) · ₹25,000 (statewide)',
    professionalFee: 24999,
    processingTime: '45 – 90 working days',
    faqs: [
      {
        question: 'How long is a PSARA license valid?',
        answer: 'A PSARA license is generally valid for 5 years in most Indian states and must be applied for renewal 45–90 days prior to expiry.',
      },
      {
        question: 'Can a security agency apply for a single-district license first?',
        answer: 'Yes. Choosing one district keeps the initial government fee low (₹5,000), and you can later apply to expand to more districts or statewide.',
      },
      {
        question: 'Is an MOU with a training institute compulsory?',
        answer: 'Yes. Agencies must execute an MOU with a PSARA-approved security training institute unless they run an authorized facility of their own.',
      },
    ],
  },
  {
    name: 'APEDA Registration',
    categoryId: 'I',
    iconName: 'Wheat',
    shortDescription:
      'APEDA RCMC registration for exporters of agricultural, processed food, dairy, honey, rice, and fruit products.',
    description:
      'Exporters dealing in scheduled agricultural and processed food products must hold an active APEDA Registration-Cum-Membership Certificate (RCMC). We complete DGFT/APEDA portal integration, product scheduling, and certification.',
    benefits: [
      'Legal approval to export scheduled agricultural & food products',
      'Access to APEDA financial assistance & international trade fairs',
      'Boosts credibility with overseas food importers & customs authorities',
      '5-year certificate validity with seamless online renewal',
    ],
    eligibility: [
      'Merchant or manufacturer exporters holding a valid IEC',
    ],
    requiredDocuments: [
      'Valid Import Export Code (IEC) Copy',
      'Bank Certificate signed by Branch Manager (confirming account details)',
      'Cancelled Cheque & Business PAN Card',
      'FSSAI Registration / License (for food manufacturers)',
      'Incorporation Certificate / Partnership Deed & GSTIN',
      'List of Scheduled Agri/Food Products planned for export',
    ],
    govtFee: 5000,
    govtFeeLabel: '₹5,000 + 18% GST APEDA statutory registration fee',
    professionalFee: 3499,
    processingTime: '5 – 10 working days',
    faqs: [
      {
        question: 'Is IEC mandatory before applying for APEDA RCMC?',
        answer: 'Yes. A valid DGFT Import Export Code is a compulsory prerequisite for APEDA registration.',
      },
      {
        question: 'Which products fall under APEDA?',
        answer: 'Fruits, vegetables, rice, wheat, processed foods, dairy, honey, poultry, meat, floriculture, jaggery, confectionery, and organic products.',
      },
      {
        question: 'How long is APEDA registration valid?',
        answer: 'APEDA RCMC is valid for 5 years from issuance and can be renewed online via the DGFT/APEDA portal.',
      },
    ],
  },
  {
    name: 'AD Code Registration',
    categoryId: 'I',
    iconName: 'Anchor',
    shortDescription:
      'Register your bank’s 14-digit Authorized Dealer (AD) Code on ICEGATE for customs shipping bills & export incentives.',
    description:
      'Before clearing your first export consignment at any Indian port or air cargo terminal, you must register your bank’s AD Code on the ICEGATE customs portal. We verify bank letters, upload documentation, and clear port approval.',
    benefits: [
      'Mandatory to generate Shipping Bills for commercial exports',
      'Enables direct bank credit of GST Refunds & Duty Drawback/RoDTEP',
      'One-time registration per port/location via ICEGATE',
      'Avoids last-minute shipment delays at customs',
    ],
    eligibility: [
      'Exporters holding active IEC, GSTIN & Current Bank Account',
    ],
    requiredDocuments: [
      'Authorized Dealer (AD) Code Letter from Bank (on official letterhead)',
      'Import Export Code (IEC) Copy & GST Registration Certificate',
      'Business PAN Card & Company Incorporation / Deed',
      'IFSC Code Letter & Cancelled Cheque for Incentive Credit',
      'ICEGATE Portal Login Credentials & Class 3 DSC',
      'Port Code(s) where shipments will be exported',
    ],
    govtFee: 0,
    govtFeeLabel: 'Nil ICEGATE portal statutory fee',
    professionalFee: 2499,
    processingTime: '2 – 5 working days',
    faqs: [
      {
        question: 'Where do I get the 14-digit AD Code letter?',
        answer: 'Your company’s current bank account branch (forex/international banking desk) issues the AD Code authorization letter on bank letterhead.',
      },
      {
        question: 'Do I need to register the AD Code separately for every port?',
        answer: 'Under updated ICEGATE rules, registering once with your primary port often auto-propagates, though additional port codes can be mapped cleanly if needed.',
      },
      {
        question: 'Is IFSC registration also done alongside AD Code?',
        answer: 'Yes. We map your IFSC bank account on ICEGATE simultaneously so Duty Drawback and IGST refunds credit smoothly.',
      },
    ],
  },
  {
    name: 'Legal Metrology Registration',
    categoryId: 'I',
    iconName: 'Scale',
    shortDescription:
      'LMPC Packer/Manufacturer/Importer registration mandatory for pre-packaged retail & imported commodities.',
    description:
      'Any company packing, manufacturing, or importing pre-packaged goods sold by weight, measure, or number in India must obtain Legal Metrology (LMPC) registration. We ensure compliant MRP label artwork and file central/state applications.',
    benefits: [
      'Prevents customs detention of imported pre-packaged consumer goods',
      'Ensures MRP, net weight, manufacturer & care labels meet LMPC rules',
      'Avoids heavy retail seizure fines from Legal Metrology inspectors',
      'Covers Manufacturer, Packer & Importer registrations',
    ],
    eligibility: [
      'Importers, manufacturers, packers & e-commerce brands selling pre-packed goods',
    ],
    requiredDocuments: [
      'IEC Copy (for Importers) / GSTIN & Udyam Certificate',
      'Company Incorporation Certificate / Partnership Deed & PAN',
      'KYC (PAN, Aadhaar & Photo) of all Directors/Partners',
      'Sample Packaging Label Artwork (showing MRP, Net Qty, Mfg./Import Info)',
      'Premises Address Proof, Lease Deed & Municipal/Factory Proof',
      'List of Pre-packaged Commodities Handled',
    ],
    govtFee: 500,
    govtFeeLabel: '₹500 Importer (Central) · varies for State Packer/Manufacturer',
    professionalFee: 6999,
    processingTime: '10 – 20 working days',
    faqs: [
      {
        question: 'Is LMPC registration required to import electronics, toys, or cosmetics?',
        answer: 'Yes. Customs authorities regularly require an Importer LMPC certificate before releasing pre-packaged goods intended for retail sale.',
      },
      {
        question: 'What details are mandatory on a pre-packaged commodity label?',
        answer: 'Name & address of manufacturer/importer, common name of product, net quantity, month/year of packing or import, MRP (incl. all taxes), and consumer care contact.',
      },
      {
        question: 'Do I apply with Central or State Legal Metrology?',
        answer: 'If selling across multiple states or importing, Central LMPC applies; operations confined strictly within one state apply under State Legal Metrology.',
      },
    ],
  },
  {
    name: 'Spice Board Registration',
    categoryId: 'I',
    iconName: 'Leaf',
    shortDescription:
      'Spice Board CRES (Certificate of Registration as Exporter of Spices) for cardamom, pepper, turmeric & masala exports.',
    description:
      'Mandatory for Indian exporters shipping whole, crushed, or blended spices overseas. We handle Spice Board online submission, GST/IEC matching, bank certificate verification, and merchant/manufacturer CRES certification.',
    benefits: [
      'Legally authorizes export of all 52 scheduled Indian spices',
      'Access to Spice Board quality testing, subsidies & branding schemes',
      'Preferred credibility among Gulf, EU & US spice buyers',
      '3-year certificate validity with straightforward renewal',
    ],
    eligibility: [
      'Merchant or manufacturer exporters holding valid IEC & GST',
    ],
    requiredDocuments: [
      'Import Export Code (IEC) Copy',
      'GST Registration Certificate & Business PAN',
      'Bank Confidential Report / Certificate (per Spice Board format)',
      'FSSAI License & MSME / Udyam Certificate (if manufacturer)',
      'Incorporation Certificate / Partnership Deed & Director KYC',
      'Passport-size colour photograph of Applicant',
    ],
    govtFee: 10000,
    govtFeeLabel: '₹10,000 Merchant Exporter · ₹15,000 Manufacturer + GST',
    professionalFee: 4499,
    processingTime: '10 – 20 working days',
    faqs: [
      {
        question: 'Is Spice Board registration separate from FSSAI and APEDA?',
        answer: 'Yes. Spices fall exclusively under the Spices Board of India (Ministry of Commerce), requiring a dedicated CRES certificate for export.',
      },
      {
        question: 'How long is the Spice Board CRES valid?',
        answer: 'A Certificate of Registration as Exporter of Spices (CRES) is valid for 3 years.',
      },
      {
        question: 'Can a new trader export spices without owning a factory?',
        answer: 'Yes. You can register under the Merchant Exporter category using valid IEC, GST, and bank verification.',
      },
    ],
  },
  {
    name: 'Legal Heir Certificate Assistance',
    categoryId: 'I',
    iconName: 'ScrollText',
    shortDescription:
      'End-to-end documentation & Tahsildar e-Sevai filing assistance to obtain a Legal Heir (Varisu) Certificate.',
    description:
      'After the passing of a family member, a Legal Heir Certificate is essential for settling bank accounts, insurance claims, pension transfers, vehicle ownership, and property mutation. We compile affidavits, family records, and guide the Revenue filing.',
    benefits: [
      'Smooth coordination of Revenue / Tahsildar e-Sevai application',
      'Eliminates missing-document rejections and repeated office visits',
      'Supports bank, PF, pension, insurance & property title claims',
      'Respectful, confidential handling of sensitive family matters',
    ],
    eligibility: [
      'Surviving spouse, children, or parents of the deceased resident',
    ],
    requiredDocuments: [
      'Original / Certified Death Certificate of the Deceased',
      'Aadhaar Card & Ration Card / Address Proof of the Deceased',
      'Aadhaar Card & Passport-size Photo of Applicant',
      'ID Proofs (Aadhaar / Birth Cert / Passport) of All Surviving Legal Heirs',
      'Self-Declaration Affidavit signed by Applicant',
      'VAO / RI Verification Contact Details (if field check needed)',
    ],
    govtFee: 60,
    govtFeeLabel: 'Nominal state e-Sevai / stamp affidavit fee',
    professionalFee: 2999,
    processingTime: '15 – 30 working days',
    faqs: [
      {
        question: 'What is the difference between a Legal Heir Certificate and a Succession Certificate?',
        answer: 'A Legal Heir Certificate is issued by the Tahsildar to establish surviving family relationships, while a Succession Certificate is issued by a civil court for disputed or large movable financial assets/securities.',
      },
      {
        question: 'Who is eligible to apply for a Legal Heir Certificate?',
        answer: 'Direct surviving legal heirs — typically spouse, sons, daughters, and mother (or father for unmarried deceased persons).',
      },
      {
        question: 'Is a self-declaration affidavit mandatory?',
        answer: 'Yes. A signed declaration confirming the list of surviving legal heirs is submitted along with supporting identity proofs.',
      },
    ],
  },

  // === J. ADDITIONAL SERVICES (9) ===
  {
    name: 'Halal Certificate Registration',
    categoryId: 'J',
    iconName: 'CheckCircle2',
    shortDescription:
      'Recognized Halal Certification assistance for food processors, restaurants, cosmetics, and Middle East/ASEAN exporters.',
    description:
      'Expand into domestic and global export markets (UAE, Saudi Arabia, Malaysia, Indonesia) with credible Halal compliance certification. We guide ingredient disclosure, hygiene audit preparation, and accredited certifying body submission.',
    benefits: [
      'Unlocks major Gulf, Southeast Asian & global export opportunities',
      'Boosts consumer trust for restaurants, meat, bakery & FMCG brands',
      'Streamlines ingredient traceability & hygiene documentation',
      'Valid for 1 year with simplified renewal audits',
    ],
    eligibility: [
      'Food manufacturers, restaurants, cosmetic & pharmaceutical producers',
    ],
    requiredDocuments: [
      'Company Registration Certificate / GSTIN / FSSAI License',
      'Complete List of Products & Raw Material / Ingredient Sources',
      'Manufacturing Process Flowchart & Supplier Certificates',
      'Premises Hygiene & Storage Layout Details',
      'Director / Proprietor PAN & Aadhaar Card',
    ],
    govtFee: 0,
    govtFeeLabel: 'Certifying body audit & issue fee varies by product count',
    professionalFee: 6999,
    processingTime: '10 – 20 working days',
    faqs: [
      {
        question: 'Is Halal certification mandatory for exporting food products to Gulf countries?',
        answer: 'For meat products it is strictly mandatory, and for processed foods, snacks, and cosmetics many importers in the Middle East and Malaysia strongly require it.',
      },
      {
        question: 'Do certifying bodies audit our factory or kitchen?',
        answer: 'Yes. Certifying agencies verify ingredients, separation from non-compliant items, and cleaning protocols via on-site or virtual audit.',
      },
      {
        question: 'How long is a Halal certificate valid?',
        answer: 'Most accredited Halal certificates are valid for 1 year and require annual renewal review.',
      },
    ],
  },
  {
    name: 'Barcode Registration (Product)',
    categoryId: 'J',
    iconName: 'Barcode',
    shortDescription:
      'Official GS1 India GTIN / EAN-13 retail barcodes accepted by supermarkets, Amazon, Flipkart, and global retailers.',
    description:
      'Get globally unique, scannable product barcodes (GTIN / EAN-13) registered under your company’s name through GS1 India so your FMCG, apparel, electronics, or food products pass retail and marketplace checks cleanly.',
    benefits: [
      'Globally unique 890-prefix barcodes verified on GS1 DataKart',
      'Required by Reliance Smart, DMart, BigBasket, Amazon & exports',
      'Enables smooth POS billing, warehouse & batch inventory tracking',
      'Choose bundles of 100, 1,000, or 10,000 product SKUs',
    ],
    eligibility: [
      'Brand owners, manufacturers, FMCG startups & retail product sellers',
    ],
    requiredDocuments: [
      'GST Registration Certificate & Business PAN Card',
      'Company Incorporation Certificate / Partnership Deed / Udyam',
      'Audited Balance Sheet / Latest Turnover Proof (determines GS1 fee slab)',
      'Cancelled Cheque & Official Request Letter on Letterhead',
      'Authorized Signatory PAN & Aadhaar Card',
    ],
    govtFee: 0,
    govtFeeLabel: 'GS1 India registration & annual fee varies by turnover & SKU count',
    professionalFee: 2999,
    processingTime: '5 – 10 working days',
    faqs: [
      {
        question: 'Why choose official GS1 India barcodes instead of cheap resellers?',
        answer: 'Major retail chains and marketplaces like Amazon verify barcode ownership directly in the GS1 registry. Unofficial barcodes risk product listing suspension.',
      },
      {
        question: 'Do I need a different barcode for each size or flavor?',
        answer: 'Yes. Every unique SKU variant (size, color, weight, or flavor) requires its own distinct GTIN / EAN-13 barcode.',
      },
      {
        question: 'What validity terms does GS1 India offer?',
        answer: 'GS1 India offers subscription plans ranging from 1 year to 10 years, renewable as your product line grows.',
      },
    ],
  },
  {
    name: 'Name Change in Gazette',
    categoryId: 'J',
    iconName: 'Newspaper',
    shortDescription:
      'Official legal Name Change / Spelling Correction via Affidavit, Newspaper Ads, and State/Central Gazette notification.',
    description:
      'Legally update your name, surname, post-marriage name, or spelling mismatch on Aadhaar, Passport, PAN, school records, and bank accounts. We draft the affidavit, arrange approved newspaper publications, and complete Gazette filing.',
    benefits: [
      'Permanent legally recognized name proof nationwide',
      'Accepted by Passport Office, UIDAI Aadhaar, PAN & Universities',
      'End-to-end drafting of affidavit, ads & Gazette CD/portal package',
      'Prevents visa, education & inheritance mismatch hurdles',
    ],
    eligibility: [
      'Major Indian citizens (and minors through parent/guardian declaration)',
    ],
    requiredDocuments: [
      'PAN Card & Aadhaar Card (showing old name)',
      '2 Passport-size colour photographs',
      'Address Proof (Voter ID / Utility Bill / Passport)',
      'Birth Certificate / School Leaving Cert (if minor name change)',
      'Marriage Certificate (if post-marriage surname update)',
      'Original Newspaper Pages (we coordinate publication)',
    ],
    govtFee: 1100,
    govtFeeLabel: '₹1,100 Central Gazette fee (newspaper ad costs extra at actuals)',
    professionalFee: 2999,
    processingTime: '30 – 45 working days',
    faqs: [
      {
        question: 'Is publishing in the Official Gazette mandatory for a Passport name change?',
        answer: 'Yes. Passport Seva Kendras and several government departments require Gazette publication along with newspaper cuttings and an affidavit.',
      },
      {
        question: 'How many newspapers must carry the name-change advertisement?',
        answer: 'Generally two newspapers (one local regional daily and one national English daily) for standard name changes.',
      },
      {
        question: 'Can parents change a minor child’s name via Gazette?',
        answer: 'Yes. Both parents sign the prescribed declaration and submit the child’s birth certificate and school proof.',
      },
    ],
  },
  {
    name: 'Police Verification Certificate',
    categoryId: 'J',
    iconName: 'UserCheck',
    shortDescription:
      'Police Verification / Clearance Certificate (PCC) assistance for employment, tenant checks, visas, and licenses.',
    description:
      'Obtain official Police Verification Reports quickly for corporate hiring, security/driver onboarding, tenant verification, domestic helper checks, PSARA compliance, or overseas employment/emigration requirements.',
    benefits: [
      'Fast online CCTNS / state police portal submission & tracking',
      'Essential for background screening, visas & regulatory licensing',
      'Clear checklist avoiding rejection at local station verification',
      'Covers individual job verification & tenant verification formats',
    ],
    eligibility: [
      'Indian residents, tenants, employees & license applicants',
    ],
    requiredDocuments: [
      'Aadhaar Card & PAN Card of Applicant',
      'Passport-size colour photograph',
      'Current Residential Address Proof (Rental Agreement / EB Bill)',
      'Passport Copy (mandatory for overseas visa / PCC)',
      'Employer / Embassy Request Letter (if applicable)',
    ],
    govtFee: 500,
    govtFeeLabel: 'Nominal state police portal fee (varies by verification type)',
    professionalFee: 1499,
    processingTime: '7 – 21 working days',
    faqs: [
      {
        question: 'Will a local police constable visit my residence for verification?',
        answer: 'Yes. For standard residence/job verification, the local police station may call you in or visit your address to verify identity originals.',
      },
      {
        question: 'Is Police Verification Certificate the same as Passport PCC?',
        answer: 'Domestic employment/tenant certificates come via state police portals, while international emigration/PR PCC is issued through Passport Seva Kendras.',
      },
      {
        question: 'How long is a Police Verification report valid?',
        answer: 'Most employers, landlords, and licensing authorities accept reports issued within the last 3 to 6 months.',
      },
    ],
  },
  {
    name: 'ESI & EPFO Registration',
    categoryId: 'J',
    iconName: 'HeartPulse',
    shortDescription:
      'Unified Shram Suvidha EPFO & ESIC employer registration covering employee provident fund & health insurance.',
    description:
      'Mandatory social security registration for growing businesses reaching statutory employee headcount thresholds—unlocking government tenders, employee retention benefits, and full labour-law compliance.',
    benefits: [
      'Single-window employer code issuance for both PF & ESI',
      'Provides employees medical, maternity & retirement protection',
      'Mandatory eligibility proof for corporate & PSU service tenders',
      'Includes UAN & IP number activation guidance',
    ],
    eligibility: [
      'EPFO mandatory at 20+ employees · ESIC mandatory at 10+ employees (eligible wage ceiling)',
      'Voluntary registration also allowed for smaller startups',
    ],
    requiredDocuments: [
      'Certificate of Incorporation / Partnership Deed / Shop Act',
      'Business PAN Card, GSTIN & Cancelled Cheque',
      'Director / Partner PAN, Aadhaar & Digital Signature (DSC)',
      'Premises Address Proof (Electricity Bill & Lease Agreement)',
      'Employee Details List (Name, DOB, DOJ, Salary, UAN/Nominee info)',
      'First Sales Invoice / Date of Commencement of Business',
    ],
    govtFee: 0,
    govtFeeLabel: 'Nil Shram Suvidha registration fee',
    professionalFee: 3499,
    processingTime: '5 – 12 working days',
    faqs: [
      {
        question: 'When are EPF and ESI registrations legally compulsory?',
        answer: 'ESIC applies from 10+ employees (earning up to ₹21,000/month gross) in most states, while EPFO becomes mandatory upon crossing 20 employees.',
      },
      {
        question: 'Can a smaller company register voluntarily for tenders?',
        answer: 'Yes. Businesses with fewer than 10 or 20 employees can opt for voluntary PF/ESI registration to qualify for corporate and government contracts.',
      },
      {
        question: 'What is the monthly due date for PF & ESI payments?',
        answer: 'Both EPF ECR and ESI monthly contributions must be deposited online on or before the 15th of the following month.',
      },
    ],
  },
  {
    name: 'PAN Apply / Correction',
    categoryId: 'J',
    iconName: 'CreditCard',
    shortDescription:
      'New PAN card applications (Individual, Firm, Company, Trust, HUF) and fast name/DOB/signature corrections.',
    description:
      'Get a fresh Permanent Account Number for yourself, your minor child, partnership firm, HUF, trust, or company—or accurately resolve spelling errors, date-of-birth corrections, photo updates, and lost card reprints.',
    benefits: [
      'Fast e-PAN PDF delivery + physical card courier dispatch',
      'Accurate matching against Aadhaar to avoid linking failures',
      'Covers Individual, NRI, Minor, Firm, HUF, Trust & Company PAN',
      'Fixes damaged/lost cards and father-name/DOB mismatches',
    ],
    eligibility: [
      'Individuals, minors, NRIs, HUFs, Partnerships, Trusts, LLPs & Companies',
    ],
    requiredDocuments: [
      'Aadhaar Card / Passport / Voter ID (ID & Address Proof)',
      '2 Passport-size colour photographs (if physical signing)',
      'Date of Birth Proof (Birth Cert / 10th Marksheet / Passport)',
      'Existing PAN Copy (for correction or reprint requests)',
      'Gazette / Marriage / Deed Proof (for legal name changes)',
      'Incorporation Cert / Partnership Deed (for entity PAN)',
    ],
    govtFee: 107,
    govtFeeLabel: '₹107 (India dispatch) · ₹1,017 (overseas dispatch)',
    professionalFee: 499,
    processingTime: '3 – 12 working days (e-PAN faster)',
    faqs: [
      {
        question: 'How quickly will I receive the e-PAN PDF?',
        answer: 'Paperless Aadhaar-OTP individual e-PANs can be delivered within 24–72 hours; physical cards arrive by post in roughly 10–15 days.',
      },
      {
        question: 'Can I correct my spelling or date of birth on an existing PAN?',
        answer: 'Yes. Submit your existing PAN number plus supporting Aadhaar/birth proof showing the exact verified details.',
      },
      {
        question: 'Do Partnership Firms and Trusts need a separate PAN card?',
        answer: 'Yes. Every separate legal entity (Partnership, LLP, Company, Trust, Society, HUF) must obtain its own PAN for banking and taxation.',
      },
    ],
  },
  {
    name: 'TAN Application',
    categoryId: 'J',
    iconName: 'FileDigit',
    shortDescription:
      'Tax Deduction and Collection Account Number (Form 49B) mandatory for deducting TDS or TCS.',
    description:
      'Every business, contractor, landlord-tenant (specified cases), or entity deducting TDS on salaries, vendor invoices, rent, or professional fees must hold a valid 10-digit alphanumeric TAN. We file Form 49B accurately and deliver your allotment letter.',
    benefits: [
      'Required to deposit monthly TDS/TCS challans & file quarterly returns',
      'Mandatory to issue Form 16 / 16A TDS certificates',
      'Prevents statutory ₹10,000 penalty for missing TAN on TDS filings',
      'Permanent lifetime validity',
    ],
    eligibility: [
      'Companies, LLPs, Partnerships, Proprietors, Trusts & Employers deducting TDS',
    ],
    requiredDocuments: [
      'Entity / Proprietor PAN Card',
      'Incorporation Certificate / Partnership Deed / Trust Deed',
      'Office Address Proof (Electricity Bill / Rent Agreement)',
      'Authorized Signatory KYC & Contact Details (Email & Mobile)',
    ],
    govtFee: 77,
    govtFeeLabel: 'Approx. ₹77 NSDL/Protean statutory fee',
    professionalFee: 699,
    processingTime: '3 – 7 working days',
    faqs: [
      {
        question: 'Is TAN different from PAN?',
        answer: 'Yes. PAN is used to pay your own income tax, whereas TAN is strictly required to deduct and deposit TDS/TCS on payments made to others.',
      },
      {
        question: 'Does a Private Limited Company get TAN during incorporation?',
        answer: 'Yes, SPICe+ usually allots TAN automatically. Existing proprietorships, firms, trusts, or older entities typically apply separately via Form 49B.',
      },
      {
        question: 'Does TAN expire?',
        answer: 'No. Once allotted, a TAN remains valid permanently unless surrendered upon closure of the business.',
      },
    ],
  },
  {
    name: 'Fire NOC',
    categoryId: 'J',
    iconName: 'Flame',
    shortDescription:
      'Fire & Rescue Services No Objection Certificate assistance for schools, hospitals, malls, hotels, and warehouses.',
    description:
      'Demonstrate statutory fire safety compliance and protect human life and commercial assets with a valid Fire Department NOC. We assist with floor-plan documentation, safety equipment checklists, portal filing, and inspection coordination.',
    benefits: [
      'Mandatory for schools, colleges, hospitals, hotels & high-rise offices',
      'Protects property insurance claims against fire-risk rejection',
      'Ensures compliance with National Building Code safety norms',
      'Assists with both fresh Fire NOC & annual renewal applications',
    ],
    eligibility: [
      'Educational institutions, hospitals, factories, multi-storey commercial & storage units',
    ],
    requiredDocuments: [
      'Building Plan Approval & Site Layout (showing exits, staircases & setbacks)',
      'Building Stability Certificate & Occupancy Proof',
      'Property Ownership / Lease Deed & Latest Property Tax Receipt',
      'Invoices & Test Reports of Fire Extinguishers / Hydrants / Alarms',
      'Applicant PAN, Aadhaar & Organization Registration Copy',
      'Premises Exterior & Safety Equipment Photographs',
    ],
    govtFee: 0,
    govtFeeLabel: 'State Fire & Rescue Services statutory inspection fee at actuals',
    professionalFee: 14999,
    processingTime: '20 – 45 working days',
    faqs: [
      {
        question: 'Which buildings require a mandatory Fire NOC?',
        answer: 'Schools, colleges, hospitals, nursing homes, marriage halls, hotels, malls, warehouses, factories, and multi-storey commercial buildings generally require Fire NOC.',
      },
      {
        question: 'Is annual renewal required after receiving a Fire NOC?',
        answer: 'Yes. Most states grant Fire NOC validity for 1 year, requiring safety equipment servicing and renewal before expiry.',
      },
      {
        question: 'Are fire extinguishers and exit signs checked during inspection?',
        answer: 'Yes. Officers physically verify working extinguishers, unobstructed emergency exits, hose reels/sprinklers (where required), and valid refills.',
      },
    ],
  },
  {
    name: 'Building Stability Certificate',
    categoryId: 'J',
    iconName: 'Building2',
    shortDescription:
      'Government-licensed Structural Engineer certified Building Stability Certificate (Form A/B/C) for schools & commercial licenses.',
    description:
      'Required for school recognition, hospital licensing, Fire NOC, Trade Licenses, and factory approvals—confirming a structure is physically safe for public occupancy. We coordinate certified structural engineer inspections and authorized Form documentation.',
    benefits: [
      'Issued & signed by Panel/Licensed Structural Engineer',
      'Mandatory document for School, College, Hospital & Fire NOC renewals',
      'Confirms load safety and structural integrity of premises',
      'Fast on-site inspection coordination in Chennai & Tamil Nadu',
    ],
    eligibility: [
      'Schools, nurseries, colleges, hospitals, theatres, factories & commercial units',
    ],
    requiredDocuments: [
      'Approved Building Plan & Floor Area Blueprint',
      'Property Ownership Deed / Registered Lease Agreement',
      'Latest Property Tax Receipt & Electricity Bill',
      'Previous Building Stability Certificate (if applying for renewal)',
      'Building Age & Construction Details (RCC/Tiled/Steel frame)',
      'Exterior & Interior Premise Photographs',
    ],
    govtFee: 0,
    govtFeeLabel: 'Challan/Collector endorsement fee extra if applicable',
    professionalFee: 7999,
    processingTime: '5 – 12 working days',
    faqs: [
      {
        question: 'How long is a Building Stability Certificate valid?',
        answer: 'Under Tamil Nadu Public Buildings (Licensing) Act norms, a Building Stability Certificate (Form C) is typically valid for 3 years.',
      },
      {
        question: 'Will a structural engineer physically inspect our building?',
        answer: 'Yes. On-site structural inspection of columns, beams, roofs, cracks, and floor area is mandatory before signing the certificate.',
      },
      {
        question: 'Can this certificate be used for Fire NOC and School Renewal together?',
        answer: 'Yes. A valid authorized Stability Certificate is a core attachment for Educational Department, Fire NOC, and Collectorate Building License renewals.',
      },
    ],
  },
];
