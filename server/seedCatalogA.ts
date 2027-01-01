export interface SeedServiceInput {
  name: string;
  categoryId: string;
  iconName: string;
  shortDescription: string;
  description: string;
  benefits: string[];
  eligibility: string[];
  requiredDocuments: string[];
  govtFee: number;
  govtFeeLabel: string;
  professionalFee: number;
  processingTime: string;
  featured?: boolean;
  faqs: Array<{ question: string; answer: string }>;
}

export const SEED_SERVICES_PART_A: SeedServiceInput[] = [
  // === A. COMPANY FORMATION & CORPORATE COMPLIANCES (12) ===
  {
    name: 'Private Limited Company',
    categoryId: 'A',
    iconName: 'Building2',
    featured: true,
    shortDescription:
      'End-to-end MCA incorporation for scalable startups and growing businesses with limited liability and investor readiness.',
    description:
      'A Private Limited Company is India’s most trusted corporate structure for raising capital, protecting personal assets, and building institutional credibility. Our team handles name reservation (RUN/SPICe+), DSC & DIN procurement, MOA/AOA drafting, Certificate of Incorporation, PAN, TAN, and post-incorporation bank account support.',
    benefits: [
      'Separate legal entity with limited liability protection',
      'Preferred structure for venture capital and bank funding',
      'Perpetual succession independent of shareholders',
      'High credibility with corporate vendors and government tenders',
    ],
    eligibility: [
      'Minimum 2 directors (at least 1 Indian resident)',
      'Minimum 2 shareholders (can be same as directors)',
      'Valid registered office address in India',
    ],
    requiredDocuments: [
      'PAN Card of all Directors & Shareholders',
      'Aadhaar Card / Passport / Voter ID of all Directors',
      'Latest Bank Statement or Utility Bill (not older than 2 months)',
      'Passport-size photographs of Directors',
      'Registered Office Electricity Bill / Water Bill',
      'Rental Agreement / Lease Deed (if rented)',
      'NOC from Property Owner',
      'Proposed Company Names (2–3 options) & Main Business Objects',
    ],
    govtFee: 2000,
    govtFeeLabel: 'Approx. stamp duty & MCA fee (varies by state & capital)',
    professionalFee: 7999,
    processingTime: '7 – 12 working days',
    faqs: [
      {
        question: 'How many directors and shareholders are required for a Private Limited Company?',
        answer: 'A minimum of 2 directors and 2 shareholders are required. The same two individuals can act as both directors and shareholders, provided at least one director is a resident in India.',
      },
      {
        question: 'Is there any minimum paid-up capital requirement?',
        answer: 'No. Under the Companies Act, 2013, there is no statutory minimum paid-up capital requirement to incorporate a Private Limited Company.',
      },
      {
        question: 'What documents are needed for the registered office address?',
        answer: 'You need a recent electricity or water bill (not older than 2 months), a rental agreement if leased, and a signed No Objection Certificate (NOC) from the property owner.',
      },
    ],
  },
  {
    name: 'Public Limited Company',
    categoryId: 'A',
    iconName: 'Landmark',
    shortDescription:
      'Incorporate a Public Limited Company designed for large-scale enterprises seeking public shareholding and expansion.',
    description:
      'A Public Limited Company enables large enterprises to raise capital from the public and institutional investors while maintaining structured corporate governance under the Companies Act, 2013. We manage SPICe+ filing, director DINs, charter documents, and statutory commencement formalities.',
    benefits: [
      'Ability to invite public investment and list on stock exchanges',
      'No upper limit on maximum number of shareholders',
      'Enhanced corporate governance and institutional trust',
      'Free transferability of shares',
    ],
    eligibility: [
      'Minimum 3 directors (at least 1 resident in India)',
      'Minimum 7 shareholders',
      'Valid Indian registered office address',
    ],
    requiredDocuments: [
      'PAN Card of all Directors & Shareholders (min. 7 members)',
      'Aadhaar Card / Passport / Driving License of all Directors',
      'Recent Bank Statement or Telephone Bill (address proof)',
      'Passport-size photographs of all Directors & Subscribers',
      'Registered Office Utility Bill (max 2 months old)',
      'Signed NOC from Landlord & Rental Agreement',
      'Draft Main Object Clause & Authorized Capital Details',
    ],
    govtFee: 5000,
    govtFeeLabel: 'Varies by authorized share capital & state stamp duty',
    professionalFee: 19999,
    processingTime: '12 – 18 working days',
    faqs: [
      {
        question: 'What is the minimum number of members for a Public Limited Company?',
        answer: 'At least 7 shareholders and 3 directors are required at the time of incorporation.',
      },
      {
        question: 'Can a Public Limited Company be listed on a stock exchange later?',
        answer: 'Yes. Once incorporated and meeting SEBI eligibility criteria, it can apply for listing on BSE, NSE, or SME platforms.',
      },
      {
        question: 'Are annual secretarial audits mandatory?',
        answer: 'Annual ROC filings (AOC-4, MGT-7) and statutory audits are mandatory; secretarial audit applies when prescribed turnover or capital thresholds are crossed.',
      },
    ],
  },
  {
    name: 'One Person Company (OPC)',
    categoryId: 'A',
    iconName: 'UserCheck',
    shortDescription:
      'Single-founder corporate registration combining full ownership control with limited liability protection.',
    description:
      'Ideal for solo entrepreneurs who want the prestige and limited liability of a company without needing a second director or shareholder. We complete DSC, DIN, nominee consent (INC-3), SPICe+ filing, Certificate of Incorporation, PAN, and TAN.',
    benefits: [
      '100% ownership and decision-making control by a single founder',
      'Limited personal liability protection',
      'Separate legal status for corporate banking and tenders',
      'Fewer annual compliance obligations than a standard Pvt Ltd',
    ],
    eligibility: [
      'Single Indian citizen and resident promoter',
      'One nominee designated via Form INC-3',
      'Only one OPC allowed per individual',
    ],
    requiredDocuments: [
      'PAN Card of Director & Nominee',
      'Aadhaar Card / Passport / Voter ID of Director & Nominee',
      'Recent Bank Statement or Mobile/Electricity Bill of both',
      'Passport-size photograph of Director & Nominee',
      'Signed Nominee Consent (Form INC-3 — we draft this)',
      'Registered Office Electricity Bill & Landlord NOC',
      'Rental Agreement (if office premises are leased)',
    ],
    govtFee: 1500,
    govtFeeLabel: 'Approx. MCA filing & state stamp duty',
    professionalFee: 6499,
    processingTime: '7 – 10 working days',
    faqs: [
      {
        question: 'Why is a nominee required in an One Person Company?',
        answer: 'The nominee ensures business continuity and takes over the shares in the unfortunate event of the sole member’s death or incapacity.',
      },
      {
        question: 'Can an OPC be converted into a Private Limited Company later?',
        answer: 'Yes. An OPC can voluntarily convert into a Private Limited Company anytime to onboard co-founders or external investors.',
      },
      {
        question: 'Can an NRI incorporate an OPC in India?',
        answer: 'Yes, an Indian citizen who is an NRI can incorporate an OPC, provided they stayed in India for at least 120 days in the preceding financial year.',
      },
    ],
  },
  {
    name: 'Nidhi Limited Company',
    categoryId: 'A',
    iconName: 'Vault',
    shortDescription:
      'Incorporate an NBFC-category mutual benefit Nidhi company to cultivate thrift and savings among members.',
    description:
      'Nidhi Companies operate as mutual benefit financial societies accepting deposits from and lending exclusively to members. We handle incorporation, charter compliance, NDH rule guidance, and statutory documentation required under the Nidhi Rules.',
    benefits: [
      'No separate RBI NBFC license required for incorporation',
      'Accepts member deposits and provides secured member loans',
      'Structured corporate governance under Ministry of Corporate Affairs',
      'Builds long-term community lending institutions',
    ],
    eligibility: [
      'Minimum 7 shareholders and 3 directors',
      'Minimum paid-up equity capital as prescribed under Nidhi Rules',
      'Must reach 200 members and prescribed Net Owned Funds within 1 year',
    ],
    requiredDocuments: [
      'PAN Card of all 3 Directors & 7 Shareholders',
      'Aadhaar Card / Passport / Voter ID of all Promoters',
      'Latest Bank Statement / Utility Bill (max 2 months old)',
      'Passport-size photographs of all Promoters',
      'Registered Office Electricity Bill & Property Tax Receipt',
      'Rental Agreement / Ownership Proof & Landlord NOC',
      'Object details focused exclusively on mutual benefit lending',
    ],
    govtFee: 10000,
    govtFeeLabel: 'Varies by state stamp duty & paid-up capital',
    professionalFee: 24999,
    processingTime: '15 – 25 working days',
    faqs: [
      {
        question: 'Can a Nidhi Company accept deposits from the general public?',
        answer: 'No. A Nidhi Company can accept deposits and grant loans strictly to its registered members only.',
      },
      {
        question: 'What is the mandatory member threshold after incorporation?',
        answer: 'Under current Nidhi Rules, the company must achieve at least 200 members and the prescribed Net Owned Funds ratio, and file Form NDH-4 for declaration as a Nidhi.',
      },
      {
        question: 'Can a Nidhi Company open branches immediately?',
        answer: 'Branches may be opened only after the company has filed NDH-4 approval and earned continuous net profits for three consecutive financial years as per rules.',
      },
    ],
  },
  {
    name: 'Producer Company',
    categoryId: 'A',
    iconName: 'Wheat',
    shortDescription:
      'Farmer Producer Organization (FPO) company formation for agri-producers, dairy, poultry, and rural collectives.',
    description:
      'A Producer Company blends the cooperative spirit with corporate professionalism under the Companies Act, enabling farmers and primary producers to market, process, and export collectively while accessing NABARD/SFAC grants.',
    benefits: [
      'Limited liability protection for farmer and producer members',
      'Eligible for government FPO schemes, subsidies, and NABARD support',
      'Collective bargaining power for procurement and exports',
      'Structured democratic voting (one member, one vote)',
    ],
    eligibility: [
      'Minimum 10 individual producers or 2 producer institutions',
      'Minimum 5 directors',
      'Active involvement in primary agricultural or allied production',
    ],
    requiredDocuments: [
      'PAN Card of all 5 Directors & 10 Promoter Members',
      'Aadhaar Card / Voter ID of all Promoters',
      'Passport-size photographs of all Directors & Members',
      'Bank Statement / Electricity Bill (address proof)',
      'Producer Certificate / Land Record (Patta/Chitta) or Village Officer letter',
      'Registered Office Electricity Bill, Rent Agreement & NOC',
      'Proposed Company Name & Primary Production Activities',
    ],
    govtFee: 3500,
    govtFeeLabel: 'Varies by state stamp duty & capital',
    professionalFee: 18999,
    processingTime: '15 – 22 working days',
    faqs: [
      {
        question: 'How many members are needed to register a Producer Company?',
        answer: 'A minimum of 10 individual primary producers (or 2 producer institutions) and at least 5 directors are required.',
      },
      {
        question: 'Is a Producer Certificate mandatory for every member?',
        answer: 'Yes. Supporting proof showing members are engaged in farming, dairy, fishing, handloom, or allied primary production must be submitted during incorporation.',
      },
      {
        question: 'Are Producer Companies eligible for government subsidies?',
        answer: 'Yes. Recognized FPOs can apply for central and state agricultural grants, equity matching schemes, and subsidized credit guarantees.',
      },
    ],
  },
  {
    name: 'Sole Proprietorship',
    categoryId: 'A',
    iconName: 'Store',
    shortDescription:
      'Fast, low-compliance business setup for individual traders, consultants, shops, and service professionals.',
    description:
      'A Sole Proprietorship is the simplest way to launch a business in India using statutory registrations like Udyam/MSME, GST, or Shop & Establishment license as legal proof of existence for opening a current bank account.',
    benefits: [
      'Lowest registration cost and minimal annual compliance',
      'Full operational control and 100% profit retention',
      'Quick current bank account opening with valid registration proofs',
      'Easy conversion to LLP or Pvt Ltd as business scales',
    ],
    eligibility: [
      'Single Indian resident individual over 18 years',
      'Valid PAN and Aadhaar card',
      'Indian business premise address',
    ],
    requiredDocuments: [
      'PAN Card of Proprietor',
      'Aadhaar Card of Proprietor',
      'Passport-size photograph',
      'Business Address Proof (Electricity Bill / Property Tax Receipt)',
      'Rental Agreement & Owner NOC (if rented)',
      'Personal Savings Bank Statement / Cancelled Cheque',
      'Proposed Trade Name & Nature of Business',
    ],
    govtFee: 0,
    govtFeeLabel: 'Nil for Udyam/GST; local fee applies for Shop Act',
    professionalFee: 1999,
    processingTime: '2 – 5 working days',
    faqs: [
      {
        question: 'Does a Sole Proprietorship receive a separate Certificate of Incorporation?',
        answer: 'No. In India, a proprietorship is established through GST Registration, Udyam MSME Certificate, and Shop & Establishment registration.',
      },
      {
        question: 'Can I open a current bank account for a proprietorship?',
        answer: 'Yes. Banks typically require two government business registrations (e.g., Udyam Certificate + GST or Shop License) along with your KYC.',
      },
      {
        question: 'How is proprietorship income taxed?',
        answer: 'Business profits are reported directly in the proprietor’s personal Income Tax Return (ITR-3 or ITR-4) at applicable individual slab rates.',
      },
    ],
  },
  {
    name: 'Partnership Firm',
    categoryId: 'A',
    iconName: 'Handshake',
    shortDescription:
      'Custom Partnership Deed drafting and Registrar of Firms (ROF) registration for co-owned businesses.',
    description:
      'Start a co-owned venture smoothly with a legally sound Partnership Deed clearly defining profit-sharing ratios, capital contributions, partner duties, banking authority, and dispute resolution—along with firm PAN and optional ROF registration.',
    benefits: [
      'Balanced workload, pooled capital, and shared expertise',
      'Flexible profit-sharing and capital clauses',
      'Registered firms can legally enforce contracts against third parties',
      'Lower compliance burden than Private Limited Companies',
    ],
    eligibility: [
      'Minimum 2 and maximum 50 partners',
      'All partners must be legally competent individuals',
      'Valid Indian principal place of business',
    ],
    requiredDocuments: [
      'PAN Card & Aadhaar Card of all Partners',
      'Passport-size photographs of all Partners',
      'Address Proof of Partners (Voter ID / Driving License / Bank Statement)',
      'Business Premises Electricity Bill & Property Tax Receipt',
      'Rental Agreement & Owner NOC (if rented)',
      'Agreed Firm Name, Capital Contribution & Profit-Sharing Ratio',
      'Stamp Paper value applicable for Partnership Deed in your state',
    ],
    govtFee: 1000,
    govtFeeLabel: 'Varies by state stamp duty & ROF registration fee',
    professionalFee: 3999,
    processingTime: '5 – 8 working days',
    faqs: [
      {
        question: 'Is registering a Partnership Deed with the Registrar of Firms mandatory?',
        answer: 'It is optional legally, but strongly recommended because an unregistered firm cannot file legal suits to enforce contract rights against third parties.',
      },
      {
        question: 'Will our Partnership Firm receive a separate PAN card?',
        answer: 'Yes. Once the Partnership Deed is executed, we apply for a dedicated Firm PAN card in the partnership’s name.',
      },
      {
        question: 'Can we change profit-sharing ratios or add a partner later?',
        answer: 'Yes. You can execute a Supplementary/Reconstitution Deed anytime and intimate the Registrar of Firms and Income Tax department.',
      },
    ],
  },
  {
    name: 'Limited Liability Partnership (LLP)',
    categoryId: 'A',
    iconName: 'UsersRound',
    shortDescription:
      'Register an LLP combining partnership flexibility with limited liability and low annual compliance.',
    description:
      'An LLP gives professionals, agencies, and family businesses the legal protection of a company without heavy board meeting rules or dividend distribution complexities. We execute name reservation, DPIN, FiLLiP incorporation, and bespoke LLP Agreement drafting.',
    benefits: [
      'Limited personal liability of designated partners',
      'Audit not mandatory below statutory turnover & capital limits',
      'No restriction on maximum number of partners',
      'Separate legal identity with perpetual succession',
    ],
    eligibility: [
      'Minimum 2 designated partners (at least 1 Indian resident)',
      'Valid registered office address in India',
      'Proposed LLP name distinct from existing companies/trademarks',
    ],
    requiredDocuments: [
      'PAN Card of all Partners',
      'Aadhaar Card / Passport / Voter ID of all Partners',
      'Latest Bank Statement or Utility Bill of each Partner',
      'Passport-size photographs of all Partners',
      'Registered Office Electricity Bill / Water Bill',
      'Rental Agreement & Landlord NOC',
      'Proposed LLP Name & Partner Contribution Ratio',
    ],
    govtFee: 1500,
    govtFeeLabel: 'MCA FiLLiP & LLP Agreement stamp duty (varies by capital)',
    professionalFee: 5999,
    processingTime: '7 – 12 working days',
    faqs: [
      {
        question: 'Is an LLP Agreement required after receiving the Certificate of Incorporation?',
        answer: 'Yes. Form 3 containing the signed LLP Agreement must be filed with MCA within 30 days of incorporation to avoid heavy daily late penalties.',
      },
      {
        question: 'When does statutory audit apply to an LLP?',
        answer: 'Audit is mandatory only if annual turnover exceeds ₹40 lakh or total partner capital contribution exceeds ₹25 lakh.',
      },
      {
        question: 'Can foreign nationals become partners in an Indian LLP?',
        answer: 'Yes. Foreign nationals can become partners in eligible sectors under automatic FDI routes, provided at least one designated partner is an Indian resident.',
      },
    ],
  },
  {
    name: 'HUF (Hindu Undivided Family)',
    categoryId: 'A',
    iconName: 'Home',
    shortDescription:
      'Legal HUF formation deed, Karta declaration, dedicated PAN card, and bank account setup support.',
    description:
      'A Hindu Undivided Family (HUF) is recognized as a separate taxable entity under the Income Tax Act, enabling eligible families to manage ancestral assets, rental income, and investments efficiently under a structured HUF Deed and separate PAN.',
    benefits: [
      'Separate legal tax entity with independent basic exemption & deductions',
      'Streamlined administration of ancestral and gifted family assets',
      'Dedicated HUF PAN card and bank/demat account',
      'Transparent succession planning across family generations',
    ],
    eligibility: [
      'Hindu, Buddhist, Jain, or Sikh married families',
      'Designated Karta (senior member) and coparceners/members',
      'Clear HUF corpus declaration (gift deed or ancestral source)',
    ],
    requiredDocuments: [
      'PAN Card & Aadhaar Card of Karta',
      'Aadhaar Card / ID Proof of all Coparceners & Members',
      'Passport-size photograph of Karta',
      'Proof of Residential Address (Electricity Bill / Utility Bill)',
      'Proposed HUF Name & Date of Creation (e.g., marriage date)',
      'Family Tree Details (names, DOB & relationship to Karta)',
    ],
    govtFee: 250,
    govtFeeLabel: 'Stamp paper & PAN application statutory charges',
    professionalFee: 2499,
    processingTime: '5 – 10 working days',
    faqs: [
      {
        question: 'Can a newly married couple create an HUF?',
        answer: 'Yes. Under Indian law, an HUF comes into existence automatically upon marriage and can obtain its own PAN and deed once documented.',
      },
      {
        question: 'Can a woman act as the Karta of an HUF?',
        answer: 'Yes. Following judicial precedents, a senior female coparcener can serve as the Karta of an HUF.',
      },
      {
        question: 'Can salaried individuals also form an HUF?',
        answer: 'Yes, though salary income remains taxed individually. Income earned from HUF corpus investments, rent, or business is taxed separately in the HUF’s hands.',
      },
    ],
  },
  {
    name: 'FEMA / RBI Compliances',
    categoryId: 'A',
    iconName: 'Globe2',
    shortDescription:
      'FC-GPR, FC-TRS, FLA Annual Return, ODI, and RBI compounding advisory for foreign investment transactions.',
    description:
      'Cross-border investments, foreign share allotments, and overseas subsidiaries require timely reporting on the RBI FIRMS portal. We handle FC-GPR, FC-TRS, FLA filings, valuation coordination, and FEMA regulatory compliance.',
    benefits: [
      'Protects companies from heavy RBI late-submission penalties',
      'Complete FIRMS portal entity & business user registration',
      'Seamless FDI, ODI, and share transfer reporting documentation',
      'Expert advisory on sectoral caps and pricing guidelines',
    ],
    eligibility: [
      'Indian companies receiving FDI or foreign share transfers',
      'Indian residents/entities investing in overseas companies (ODI)',
      'Startups issuing equity or convertible notes to non-residents',
    ],
    requiredDocuments: [
      'Certificate of Incorporation, MOA, AOA & Company PAN',
      'FIRC (Foreign Inward Remittance Certificate) & KYC Report from AD Bank',
      'Board Resolution & Shareholder Resolution for allotment/transfer',
      'Share Valuation Report (DCF / Fair Value by CA or Merchant Banker)',
      'Passport / Overseas Incorporation Proof of Foreign Investor',
      'CS Compliance Certificate & Shareholding Pattern (Pre & Post)',
      'Previous RBI UIN / FLA filings (if applicable)',
    ],
    govtFee: 0,
    govtFeeLabel: 'Nil for timely filing; LSF applies for delayed filings',
    professionalFee: 14999,
    processingTime: '7 – 15 working days',
    faqs: [
      {
        question: 'What is the due date for filing Form FC-GPR after foreign investment allotment?',
        answer: 'Form FC-GPR must be filed with the RBI via the FIRMS portal within 30 days from the date of allotment of shares or convertible instruments.',
      },
      {
        question: 'Who must file the FLA (Foreign Liabilities and Assets) Annual Return?',
        answer: 'Every Indian company or LLP that has received FDI or made overseas direct investment in the current or previous years must file FLA by July 15 every year.',
      },
      {
        question: 'What if we missed a past FEMA filing deadline?',
        answer: 'Delayed filings can typically be regularized by paying a Late Submission Fee (LSF) prescribed by RBI, or through compounding where required.',
      },
    ],
  },
  {
    name: 'POSH Compliance',
    categoryId: 'A',
    iconName: 'ShieldAlert',
    shortDescription:
      'Prevention of Sexual Harassment (POSH Act) policy drafting, Internal Committee setup, and annual reporting.',
    description:
      'Under the POSH Act, 2013, every workplace with 10 or more employees must adopt a formal policy, constitute an Internal Complaints Committee (IC), display workplace notices, conduct awareness training, and file annual returns with the District Officer.',
    benefits: [
      'Full legal compliance protecting employers from statutory fines',
      'Custom workplace POSH policy & compliant IC charter',
      'Mandatory poster design & Board Report disclosure templates',
      'Safer, more trustworthy workplace culture for employees & investors',
    ],
    eligibility: [
      'Mandatory for organizations with 10 or more employees',
      'Applies to companies, LLPs, partnerships, trusts, and branches',
    ],
    requiredDocuments: [
      'Company Registration Certificate / COI & PAN',
      'Current Employee Count & Office Branch Locations',
      'List of Proposed Internal Committee (IC) Members (min. 4 including Presiding Officer)',
      'External Member Bio / Consent Letter (we can help arrange)',
      'Existing HR Handbook / Employment Policy (if available)',
    ],
    govtFee: 0,
    govtFeeLabel: 'No statutory govt. filing fee',
    professionalFee: 8999,
    processingTime: '5 – 10 working days',
    faqs: [
      {
        question: 'When is forming an Internal Complaints Committee (IC) mandatory?',
        answer: 'Every workplace or branch with 10 or more employees (including contractual staff and interns) must form an IC headed by a senior female employee.',
      },
      {
        question: 'Is an external member compulsory in the Internal Committee?',
        answer: 'Yes. At least one member must be an independent external expert from an NGO, association, or legal professional familiar with sexual harassment issues.',
      },
      {
        question: 'What are the penalties for non-compliance with POSH Act?',
        answer: 'First-time non-compliance attracts fines up to ₹50,000, while repeat offences can result in doubled penalties and cancellation of business licenses.',
      },
    ],
  },
  {
    name: 'Company Closure / Strike Off',
    categoryId: 'A',
    iconName: 'FileX',
    shortDescription:
      'Legal MCA Fast-Track Exit (STK-2) closure for dormant Private Limited Companies, OPCs, and LLPs.',
    description:
      'Stop recurring annual ROC penalties and compliance costs for an inactive company or LLP. We clear pending accounts, draft indemnity bonds & affidavits, file Form STK-2 / Form 24, and monitor closure until final strike-off notification.',
    benefits: [
      'Eliminates future ROC filing obligations and late fees',
      'Clean legal exit protecting directors from disqualification',
      'Complete drafting of STK-3 Indemnity Bond & STK-4 Affidavits',
      'Dedicated handling of ROC clarifications until final strike-off',
    ],
    eligibility: [
      'Company must have NIL assets and NIL liabilities',
      'Inactive for 2 preceding FYs or did not commence business within 1 year',
      'Bank account must be formally closed prior to filing',
    ],
    requiredDocuments: [
      'Certificate of Incorporation, MOA, AOA & Company PAN',
      'PAN & Aadhaar Card of all Directors',
      'Bank Account Closure Certificate (NIL balance)',
      'Latest Statement of Accounts (not older than 30 days, CA certified)',
      'Board Resolution & Special Resolution / Consent of Members',
      'Copy of Latest Filed ITR & ROC Returns (if any)',
      'Signed Indemnity Bond (STK-3) & Affidavit (STK-4)',
    ],
    govtFee: 10000,
    govtFeeLabel: 'MCA Form STK-2 statutory fee (₹10,000 for companies)',
    professionalFee: 9999,
    processingTime: '90 – 150 working days',
    faqs: [
      {
        question: 'Can a company with active bank balances or pending loans apply for Strike Off?',
        answer: 'No. All liabilities must be settled, remaining balances withdrawn, and the company’s bank account formally closed before submitting Form STK-2.',
      },
      {
        question: 'Do pending annual returns need to be filed before Strike Off?',
        answer: 'Overdue returns for financial years when the company was active generally need to be regularized before ROC approves closure.',
      },
      {
        question: 'How long does the Ministry of Corporate Affairs take to strike off a company?',
        answer: 'After Form STK-2 filing and publication in the Official Gazette, final strike-off confirmation typically takes 3 to 6 months.',
      },
    ],
  },

  // === B. INTELLECTUAL PROPERTY RIGHTS (IPR) (4) ===
  {
    name: 'Trademark Registration',
    categoryId: 'B',
    iconName: 'Award',
    featured: true,
    shortDescription:
      'Protect your brand name, logo, and tagline nationwide with IP India TM-A filing and ™ usage rights.',
    description:
      'Secure exclusive legal ownership over your brand identity across India under the Trademarks Act, 1999. We run comprehensive conflict searches across classes, recommend the right trademark class, draft the TM-A application, and provide filing acknowledgment for immediate ™ use.',
    benefits: [
      'Exclusive nationwide legal rights to use your brand name or logo',
      'Start using the ™ symbol immediately upon filing acknowledgment',
      'Protection against counterfeiters, copycats, and domain hijackers',
      'Valuable intangible asset transferable via licensing or franchising',
    ],
    eligibility: [
      'Individuals, Startups, MSMEs, LLPs, Companies, and Trusts',
      'Distinctive brand name, logo, monogram, or tagline',
    ],
    requiredDocuments: [
      'Applicant PAN Card & Aadhaar Card (or Incorporation Certificate)',
      'Clear High-Resolution Logo Image (if applying for device/logo mark)',
      'Udyam / MSME Certificate or DPIIT Certificate (for 50% govt. fee rebate)',
      'Signed Power of Attorney (Form TM-48 — drafted by us)',
      'Date of First Commercial Use & Supporting Invoices (if already in use)',
      'Brief description of goods or services offered',
    ],
    govtFee: 4500,
    govtFeeLabel: '₹4,500 for Individual/MSME/Startup · ₹9,000 for Large Entities per class',
    professionalFee: 2499,
    processingTime: '1 – 2 days for ™ filing (6 – 18 months final ®)',
    faqs: [
      {
        question: 'When can I start using the ™ symbol next to my brand name?',
        answer: 'You can legally display the ™ symbol immediately after we file your TM-A application and share the official IP India receipt.',
      },
      {
        question: 'How long is a registered Trademark valid?',
        answer: 'A registered trademark is valid for 10 years from the date of filing and can be renewed indefinitely every 10 years.',
      },
      {
        question: 'How do I qualify for the 50% government fee concession?',
        answer: 'Individuals, startups with DPIIT recognition, and businesses holding a valid Udyam / MSME registration pay ₹4,500 per class instead of ₹9,000.',
      },
    ],
  },
  {
    name: 'Patent Registration',
    categoryId: 'B',
    iconName: 'Lightbulb',
    shortDescription:
      'Protect novel inventions and technical innovations with Provisional or Complete Patent Specification filing.',
    description:
      'Safeguard groundbreaking products, devices, and industrial processes from unauthorized copying for 20 years. We assist with prior-art patentability searches, provisional/complete drafting, IP India filing, and examination coordination.',
    benefits: [
      '20-year exclusive monopoly to manufacture, use, or license your invention',
      'Strong competitive moat for fundraising and commercial valuation',
      'Priority date protection with quick Provisional Specification filing',
      'Substantial govt. fee discounts for startups, individuals & MSMEs',
    ],
    eligibility: [
      'Must demonstrate novelty, inventive step, and industrial applicability',
      'Individuals, academic institutions, startups, and corporate entities',
    ],
    requiredDocuments: [
      'Detailed Invention Disclosure (problem, solution & working mechanism)',
      'Technical Drawings, Flowcharts, or CAD Diagrams (if applicable)',
      'Inventor(s) Full Name, Nationality & Address Proof',
      'Applicant PAN / Certificate of Incorporation',
      'Udyam / DPIIT Startup Certificate (for reduced govt. fees)',
      'Signed Form 1, Form 2, Form 3, Form 5 & Power of Attorney (we prepare)',
    ],
    govtFee: 1600,
    govtFeeLabel: '₹1,600 for Individuals/Startups/MSMEs · ₹8,000 for Large Entities',
    professionalFee: 19999,
    processingTime: '3 – 7 days filing (12 – 24 months examination)',
    faqs: [
      {
        question: 'Should I file a Provisional or Complete Patent Specification first?',
        answer: 'If your prototype is still evolving, a Provisional Specification locks your priority date quickly and gives you 12 months to file the Complete Specification.',
      },
      {
        question: 'Can software or business ideas be patented in India?',
        answer: 'Pure algorithms or abstract business ideas are not patentable in India, but technical inventions combining software with novel hardware or technical effects may qualify.',
      },
      {
        question: 'Should I publish or showcase my invention before filing?',
        answer: 'No. Public disclosure before filing can destroy novelty and disqualify your patent application. Always file at least a provisional application first.',
      },
    ],
  },
  {
    name: 'Copyright Registration',
    categoryId: 'B',
    iconName: 'BookMarked',
    shortDescription:
      'Register copyrights for software code, books, music, videos, artistic logos, and training material.',
    description:
      'Obtain enforceable statutory proof of authorship for creative and original works including books, website content, mobile app source code, artistic graphics, songs, films, and course modules under the Copyright Act, 1957.',
    benefits: [
      'Prima facie legal proof of ownership in Indian courts',
      'Protects software code, literary content, designs, and media assets',
      'Recognized across 170+ countries under the Berne Convention',
      'Enables licensing, royalty collection, and DMCA takedowns',
    ],
    eligibility: [
      'Original literary, artistic, musical, dramatic, software, or video works',
      'Creator/author or legal assignee holding ownership rights',
    ],
    requiredDocuments: [
      'Copy of the Original Work (PDF, source code snippet, audio/video, or artwork)',
      'Applicant & Author PAN Card / Aadhaar Card',
      'NOC from Author (if applicant is a company/publisher other than author)',
      'TM-60 / Search Certificate (mandatory for artistic works used as logos)',
      'Signed Power of Attorney (drafted by our team)',
      'Title, Year of Creation & First Publication Details',
    ],
    govtFee: 500,
    govtFeeLabel: '₹500 for literary/artistic/software · ₹2,000–₹5,000 for sound/film',
    professionalFee: 3499,
    processingTime: '2 – 4 days filing (3 – 8 months certification)',
    faqs: [
      {
        question: 'Can I register my brand logo under both Trademark and Copyright?',
        answer: 'Yes. Trademark protects brand identity in commerce, while Copyright protects the unique artistic illustration/artwork in the logo.',
      },
      {
        question: 'How long does Copyright protection last in India?',
        answer: 'For literary, musical, and artistic works by individuals, copyright lasts for the author’s lifetime plus 60 years.',
      },
      {
        question: 'Can computer software or mobile app source code be copyrighted?',
        answer: 'Yes. Software source code and object code qualify as literary works under the Indian Copyright Act.',
      },
    ],
  },
  {
    name: 'Design Registration',
    categoryId: 'B',
    iconName: 'Compass',
    shortDescription:
      'Protect unique product shapes, packaging, industrial contours, and visual appearance under Designs Act.',
    description:
      'Prevent competitors from copying the distinctive visual shape, surface pattern, or industrial ornamentation of your products, packaging, bottles, furniture, or consumer gadgets with official IP India Design Registration.',
    benefits: [
      'Exclusive aesthetic protection for up to 15 years (10 + 5 renewal)',
      'Stops knock-off product shapes and packaging lookalikes',
      'Affordable statutory filing fee for startups and MSMEs',
      'Enhances retail brand differentiation and licensing value',
    ],
    eligibility: [
      'Design must be new, original, and not previously published in India',
      'Applies solely to visual appeal (shape, configuration, pattern, ornament)',
    ],
    requiredDocuments: [
      'High-resolution drawings/photos showing 6 views (Front, Back, Left, Right, Top, Bottom & Perspective)',
      'Applicant PAN Card / Incorporation Certificate',
      'Udyam / MSME / Startup India Certificate (for fee concession)',
      'Signed Power of Attorney (Form 21)',
      'Brief statement of novelty and product category (Locarno class)',
    ],
    govtFee: 1000,
    govtFeeLabel: '₹1,000 for Individuals/Startups/MSMEs · ₹4,000 for Large Entities',
    professionalFee: 5999,
    processingTime: '3 – 6 days filing (4 – 9 months approval)',
    faqs: [
      {
        question: 'What is the difference between a Patent and a Design Registration?',
        answer: 'A Patent protects how a product works functionally, whereas a Design Registration protects how a product looks aesthetically.',
      },
      {
        question: 'How long is an Indian Design Registration valid?',
        answer: 'It is initially valid for 10 years from the filing date and extendable by an additional 5 years (15 years total).',
      },
      {
        question: 'Are multiple product views required for submission?',
        answer: 'Yes. Clear line drawings or white-background photographs showing front, rear, side, top, bottom, and perspective angles are required.',
      },
    ],
  },

  // === C. LEGAL DOCUMENTATION (4) ===
  {
    name: 'All Types of Agreement Drafting',
    categoryId: 'C',
    iconName: 'FileSignature',
    featured: true,
    shortDescription:
      'Custom commercial, employment, founders, NDA, lease, vendor, franchise, and service agreements drafted by legal counsel.',
    description:
      'Avoid risky internet templates. Our corporate lawyers draft clear, enforceable, Indian-law-compliant agreements tailored to your business model—covering payment terms, IP ownership, confidentiality, termination, indemnity, and arbitration.',
    benefits: [
      'Bespoke clauses protecting payment, IP, and exit rights',
      'Covers Founders Agreements, NDAs, MSAs, SLAs, Franchise & Lease Deeds',
      'Minimizes commercial litigation and ambiguity risk',
      'Includes revision round to reflect negotiation feedback',
    ],
    eligibility: [
      'Startups, SMEs, landlords, freelancers, agencies & corporates',
      'Clear summary of commercial terms between parties',
    ],
    requiredDocuments: [
      'Full Legal Names, PAN/CIN & Addresses of all Contracting Parties',
      'Key Commercial Terms (scope, deliverables, payment schedule, tenure)',
      'Termination, Notice Period & Confidentiality Expectations',
      'Jurisdiction / Arbitration City Preference',
      'Supporting Annexures or Existing Drafts (if amending)',
    ],
    govtFee: 0,
    govtFeeLabel: 'Stamp duty extra as per state & agreement type',
    professionalFee: 3499,
    processingTime: '2 – 5 working days',
    faqs: [
      {
        question: 'What types of agreements do you draft?',
        answer: 'We draft Founders Agreements, Shareholder Agreements, NDAs, Employment/Offer Contracts, Vendor/SaaS MSAs, Franchise Agreements, Commercial Leases, MOUs, and Loan Agreements.',
      },
      {
        question: 'Are stamp duty and notarization included in drafting fees?',
        answer: 'No. Applicable state stamp duty and e-stamp/notarization expenses depend on agreement value and state law and are charged at actuals if required.',
      },
      {
        question: 'Can we request edits after reviewing the first draft?',
        answer: 'Yes. Every agreement drafting mandate includes revision support so final clauses match both parties’ negotiated commercial terms.',
      },
    ],
  },
  {
    name: 'Legal Document Review',
    categoryId: 'C',
    iconName: 'FileSearch',
    shortDescription:
      'Redline risk review and plain-language clause analysis before you sign vendor, lease, investor, or client contracts.',
    description:
      'Protect yourself from hidden indemnity traps, unfair exclusivity, automatic lock-ins, or penalty clauses. Our legal desk performs a line-by-line review of your document and returns tracked redlines plus a concise risk summary.',
    benefits: [
      'Identifies hidden financial, IP, and liability exposure before signing',
      'Delivers actionable MS Word tracked changes & counter-language',
      'Fast turnaround for urgent deal closures',
      'Plain-English summary for founders and decision-makers',
    ],
    eligibility: [
      'Any individual or business reviewing a draft contract or deed',
      'Applicable to English/Tamil legal instruments under Indian law',
    ],
    requiredDocuments: [
      'Complete Draft Agreement / Deed (Word or PDF format)',
      'Background summary of the commercial transaction & your role',
      'Specific clauses or risks you are most concerned about',
      'Annexures, Term Sheets, or Prior Email Offers referenced in the contract',
    ],
    govtFee: 0,
    govtFeeLabel: 'No statutory govt. fee',
    professionalFee: 2499,
    processingTime: '1 – 3 working days',
    faqs: [
      {
        question: 'In what format will I receive the reviewed document?',
        answer: 'You receive a tracked-changes Word document showing suggested edits alongside a brief memo highlighting high-risk clauses.',
      },
      {
        question: 'Can you review term sheets, commercial leases, and foreign client MSAs?',
        answer: 'Yes. We regularly review SaaS/IT contracts, overseas client NDAs/MSAs, commercial leases, investor term sheets, and partnership deeds.',
      },
      {
        question: 'How fast can urgent contract reviews be completed?',
        answer: 'Standard reviews take 1–3 working days; priority same-day or 24-hour reviews can be requested based on document length.',
      },
    ],
  },
  {
    name: 'Property Verification',
    categoryId: 'C',
    iconName: 'Home',
    shortDescription:
      'Comprehensive real estate title check, Encumbrance Certificate verification, and legal due diligence before purchase.',
    description:
      'Buying land, an apartment, or commercial property requires strict title verification to rule out disputes, hidden mortgages, or unapproved layouts. Our advocates trace parent deeds, verify EC/Patta records, and issue a thorough title opinion.',
    benefits: [
      'Verifies clean, marketable ownership free from hidden liens or litigation',
      'Protects homebuyers and commercial investors from title fraud',
      'Includes chain-of-title tracing (up to 30 years parent documents)',
      'Accepted guidance prior to registration or bank loan commitment',
    ],
    eligibility: [
      'Residential, commercial, industrial, or agricultural property buyers',
      'Banks, developers, and corporate real estate lessees',
    ],
    requiredDocuments: [
      'Sale Deed / Mother Deed & Prior Link Documents (up to 30 years)',
      'Latest Encumbrance Certificate (EC)',
      'Patta, Chitta, Adangal / Town Survey Land Register (TSLR)',
      'CMDA / DTCP Layout & Building Plan Approval Copy',
      'Latest Property Tax & Water/Electricity Receipts',
      'Legal Heir / Partition / Settlement Deeds (if inherited property)',
    ],
    govtFee: 500,
    govtFeeLabel: 'Actual EC / portal certified copy fee if requested',
    professionalFee: 6999,
    processingTime: '5 – 7 working days',
    faqs: [
      {
        question: 'Why is a 30-year title trace recommended?',
        answer: 'Reviewing 30 years of link deeds and Encumbrance Certificates helps detect unresolved mortgages, court attachments, minor share claims, or defective gifts.',
      },
      {
        question: 'Should I verify property documents before paying a large advance?',
        answer: 'Yes. Always complete legal title verification before executing a binding sale agreement or transferring substantial token money.',
      },
      {
        question: 'Do you cover properties outside Chennai?',
        answer: 'Yes. We conduct title verification across Tamil Nadu districts using uploaded scanned deeds and online state land portals.',
      },
    ],
  },
  {
    name: 'Legal Opinion',
    categoryId: 'C',
    iconName: 'Scale',
    shortDescription:
      'Written, reasoned Legal Opinion on corporate disputes, regulatory notices, property title, or statutory interpretation.',
    description:
      'Make high-stakes corporate, tax, compliance, or property decisions with confidence. Our advocates prepare formal, signed written legal opinions analyzing applicable statutes, judicial precedents, risk exposure, and recommended courses of action.',
    benefits: [
      'Signed written opinion on advocate/firm letterhead',
      'Clear risk assessment backed by statutory provisions and case law',
      'Helps boards, investors, and banks justify compliance decisions',
      'Actionable next-step roadmap covering notices, filings, or settlements',
    ],
    eligibility: [
      'Businesses, directors, NRIs, property owners, and NGOs',
      'Requires complete factual chronology and supporting documents',
    ],
    requiredDocuments: [
      'Brief Written Fact Summary & Specific Questions to be answered',
      'All Relevant Contracts, Notices, Letters, or Court Orders',
      'Registration Certificates / Corporate Records (if corporate matter)',
      'Property Link Deeds / EC (if real estate opinion)',
    ],
    govtFee: 0,
    govtFeeLabel: 'No statutory govt. fee',
    professionalFee: 4999,
    processingTime: '3 – 6 working days',
    faqs: [
      {
        question: 'Will I receive a signed written opinion?',
        answer: 'Yes. Every formal legal opinion is delivered as a signed PDF referencing the reviewed documents, applicable law, and clear recommendations.',
      },
      {
        question: 'Can I book a consultation call before commissioning a written opinion?',
        answer: 'Yes. We review your brief first to confirm scope, documents required, exact turnaround time, and fees before starting.',
      },
      {
        question: 'What matters do you typically issue opinions on?',
        answer: 'Corporate structuring, RBI/FEMA queries, property title, tax/GST notices, contract enforceability, trademark conflicts, and employment exits.',
      },
    ],
  },

  // === D. STARTUP & GOVERNMENT REGISTRATIONS (3) ===
  {
    name: 'DPIIT Startup India Registration',
    categoryId: 'D',
    iconName: 'Rocket',
    featured: true,
    shortDescription:
      'Official DPIIT Startup recognition unlocking tax exemptions, patent rebates, self-certification, and Govt. tenders.',
    description:
      'Get recognized as an official Startup under the Government of India’s Startup India initiative. We craft a compelling innovation write-up/pitch brief, validate eligibility, prepare supporting declarations, and file directly on the NSWS/DPIIT portal.',
    benefits: [
      'Eligibility for Section 80-IAC 3-year income tax holiday',
      '80% rebate on patent fees & 50% rebate on trademark govt. fees',
      'Easier public procurement norms & GeM Startup Runway access',
      'Self-certification relief under select labour & environment laws',
    ],
    eligibility: [
      'Private Limited Company, LLP, or Registered Partnership Firm',
      'Age under 10 years from incorporation; turnover under ₹100 Cr',
      'Must demonstrate innovation, improvement, or scalable business model',
    ],
    requiredDocuments: [
      'Certificate of Incorporation / LLP Registration Certificate',
      'Company PAN Card & Director/Partner KYC Details',
      'Detailed Write-up on Innovation, Problem Solved & Scalability',
      'Company Website Link, Mobile App URL, or Pitch Deck (PDF)',
      'Authorized Signatory Letter & Contact Details',
      'Prior Awards / Patent / Trademark Details (if any)',
    ],
    govtFee: 0,
    govtFeeLabel: 'Nil statutory fee on DPIIT/NSWS portal',
    professionalFee: 3999,
    processingTime: '5 – 10 working days',
    faqs: [
      {
        question: 'Can a Sole Proprietorship apply for DPIIT Startup India registration?',
        answer: 'No. Only Private Limited Companies, LLPs, and Registered Partnership Firms are eligible for DPIIT recognition.',
      },
      {
        question: 'Does DPIIT recognition automatically grant Section 80-IAC tax exemption?',
        answer: 'No. DPIIT recognition is step one; a separate Inter-Ministerial Board (IMB) application is required for the 3-year 80-IAC tax exemption.',
      },
      {
        question: 'Is there any government fee for DPIIT recognition?',
        answer: 'No. The Government of India charges zero statutory fee for DPIIT Startup recognition.',
      },
    ],
  },
  {
    name: 'MSME / Udyam Registration',
    categoryId: 'D',
    iconName: 'Briefcase',
    shortDescription:
      'Instant government Udyam Registration certificate for micro, small, and medium enterprises across India.',
    description:
      'Unlock collateral-free bank credit, lower loan interest rates, subsidy eligibility, protection against delayed buyer payments, and 50% trademark fee rebates with a lifetime-valid Udyam Registration Certificate.',
    benefits: [
      'Lifetime validity with zero renewal fees',
      'Access to priority-sector lending & collateral-free MSME loans',
      'Protection against delayed payments (45-day buyer mandate)',
      '50% government fee discount on Trademark & Patent filings',
    ],
    eligibility: [
      'Proprietorships, Partnerships, LLPs, Companies, Trusts & Societies',
      'Engaged in manufacturing or eligible service activities',
    ],
    requiredDocuments: [
      'Aadhaar Card of Proprietor / Managing Partner / Director (OTP linked)',
      'PAN Card of Business / Entity & Authorized Signatory',
      'GSTIN (if GST registered)',
      'Business Address & Official Email / Mobile Number',
      'Bank Account Number & IFSC Code',
      'Main Activity Details (NIC Code), Employee Count & Investment Value',
    ],
    govtFee: 0,
    govtFeeLabel: 'Nil government statutory fee',
    professionalFee: 999,
    processingTime: '1 – 2 working days',
    faqs: [
      {
        question: 'Does an Udyam Registration Certificate expire?',
        answer: 'No. Once issued, the Udyam Registration Certificate has lifetime validity and does not require annual renewal.',
      },
      {
        question: 'Is GST mandatory to obtain MSME / Udyam registration?',
        answer: 'If your business is legally exempt from GST, you can still obtain Udyam registration using your PAN and Aadhaar.',
      },
      {
        question: 'Is the mobile number linked to Aadhaar mandatory?',
        answer: 'Yes. OTP verification on the Aadhaar-linked mobile number of the promoter/director is mandatory to complete the filing.',
      },
    ],
  },
  {
    name: 'Digital Signature Certificate (DSC)',
    categoryId: 'D',
    iconName: 'KeyRound',
    shortDescription:
      'Class 3 Digital Signature Certificate with USB crypto token for MCA, GST, Income Tax, e-Tenders & IP India.',
    description:
      'Fast-track issuance of Class 3 Digital Signature Certificates (Signing & Encryption combos) for directors, partners, proprietors, and tender bidders—complete with video e-KYC support and doorstep USB token delivery.',
    benefits: [
      'Valid for MCA ROC, GST, Income Tax, DGFT, IP India & e-Tendering',
      'Available in 1, 2, or 3-year validity options',
      'Includes secure FIPS-compliant USB crypto token',
      '100% paperless online video verification process',
    ],
    eligibility: [
      'Indian citizens, directors, authorized signatories & foreign nationals',
      'Requires working email, mobile number & smartphone for video e-KYC',
    ],
    requiredDocuments: [
      'PAN Card Copy of Applicant',
      'Aadhaar Card / Passport / Driving License (address proof)',
      'Passport-size colour photograph',
      'Active Mobile Number & Email Address (for OTP verification)',
      '30-second Video Verification recording (completed via CA portal link)',
    ],
    govtFee: 0,
    govtFeeLabel: 'CA licensing & USB token charges included in package',
    professionalFee: 1499,
    processingTime: 'Same day – 1 working day',
    faqs: [
      {
        question: 'Which class of DSC is used for Company Incorporation, GST, and Tenders?',
        answer: 'Currently, Class 3 DSC is the unified standard required for MCA filings, GST, Income Tax, Trademark, IEC/DGFT, and government e-tenders.',
      },
      {
        question: 'What is the difference between Signing DSC and Combo (Signing + Encryption)?',
        answer: 'Signing DSC works for MCA, GST, and ITR. Combo DSC (Signing + Encryption) is required for government e-tenders and e-procurement portals.',
      },
      {
        question: 'How long does DSC validity last?',
        answer: 'You can choose 2-year or 3-year validity certificates; after expiry, a fresh certificate can be re-issued seamlessly using the same USB token.',
      },
    ],
  },

  // === E. NGO REGISTRATION & COMPLIANCE (9) ===
  {
    name: 'Trust Registration',
    categoryId: 'E',
    iconName: 'HeartHandshake',
    shortDescription:
      'Public Charitable or Private Family Trust Deed drafting and Sub-Registrar registration.',
    description:
      'Establish a charitable, educational, religious, or family welfare Trust legally with clear trustee powers, objectives, succession clauses, and Sub-Registrar execution—plus PAN card guidance to begin operations immediately.',
    benefits: [
      'Simple governance and low annual compliance cost',
      'Ideal for family-founded schools, temples, hospitals, and charities',
      'Eligible to apply for 12AA, 80G & CSR funding after registration',
      'Clear asset protection and irrevocable charitable purpose',
    ],
    eligibility: [
      'Minimum 2 trustees (1 Settlor + at least 2 Trustees)',
      'Valid registered office proof within Sub-Registrar jurisdiction',
    ],
    requiredDocuments: [
      'PAN & Aadhaar Card of Settlor & all Trustees',
      'Passport-size photographs of Settlor & Trustees',
      '2 Witnesses’ Aadhaar / ID Proof (present at Sub-Registrar if required)',
      'Trust Office Electricity Bill / Property Tax Receipt',
      'Rental Agreement & Owner NOC (if rented)',
      'Proposed Trust Name, Charitable Objects & Initial Corpus Amount',
    ],
    govtFee: 1500,
    govtFeeLabel: 'Varies by state stamp duty & Sub-Registrar fee',
    professionalFee: 6999,
    processingTime: '7 – 14 working days',
    faqs: [
      {
        question: 'How many people are required to register a Public Charitable Trust?',
        answer: 'At least 2 individuals (one Settlor and one or more Trustees) are required, though having 3–5 trustees is recommended for smooth governance.',
      },
      {
        question: 'Can a registered Trust apply for 12AA and 80G tax exemptions?',
        answer: 'Yes. Immediately after Trust Deed registration and PAN allotment, you can apply for provisional 12A and 80G approval.',
      },
      {
        question: 'Do trustees have to visit the Sub-Registrar office in person?',
        answer: 'Yes. Typically the Settlor, Trustees, and two witnesses attend the local Sub-Registrar office once for biometric execution and deed registration.',
      },
    ],
  },
  {
    name: 'Society Registration',
    categoryId: 'E',
    iconName: 'Users',
    shortDescription:
      'Register charitable, cultural, sports, alumni, or resident welfare associations under the Societies Registration Act.',
    description:
      'A registered Society suits democratic community organizations managed by elected office-bearers such as associations, cultural clubs, research groups, and Resident Welfare Associations (RWAs). We draft the MOA, Rules & Regulations, and handle Registrar filings.',
    benefits: [
      'Democratic management through elected President, Secretary & Treasurer',
      'Ideal for educational associations, clubs, RWAs & cultural bodies',
      'Eligible for 12A, 80G, DARPAN & government welfare grants',
      'Legal identity to hold bank accounts and property',
    ],
    eligibility: [
      'Minimum 7 members (state-level) or 8 members across states (national)',
      'Members must not be directly disqualified under Society Act rules',
    ],
    requiredDocuments: [
      'PAN Card & Aadhaar Card of all 7+ Promoter Members',
      'Passport-size photographs of all Governing Body Members',
      'Office Address Proof (Electricity Bill / Property Tax Receipt)',
      'Rental Agreement / NOC from Property Owner',
      'Proposed Society Name, Aims & Objectives',
      'Office-bearer Designations (President, Secretary, Treasurer, etc.)',
    ],
    govtFee: 2000,
    govtFeeLabel: 'Varies by State Registrar of Societies',
    professionalFee: 7999,
    processingTime: '15 – 25 working days',
    faqs: [
      {
        question: 'How is a Society different from a Trust?',
        answer: 'A Society has at least 7 members and operates democratically via periodic elections, while a Trust is controlled by a Settlor and Trustees named in the deed.',
      },
      {
        question: 'Can family members form a Society together?',
        answer: 'Rules vary by state; in several states, restrictions apply regarding all 7 founding members belonging to the same immediate family.',
      },
      {
        question: 'Are annual filings mandatory for a registered Society?',
        answer: 'Yes. Societies must hold annual general meetings, file renewed member lists, and submit audited financials with the Registrar of Societies.',
      },
    ],
  },
  {
    name: 'Section 8 Company Registration',
    categoryId: 'E',
    iconName: 'Sprout',
    featured: true,
    shortDescription:
      'The most credible NGO structure in India, licensed by the Central Government (MCA) for charitable & CSR impact.',
    description:
      'Preferred by institutional donors, foundations, and CSR committees, a Section 8 Company offers the highest transparency and governance standards for non-profits working in education, healthcare, environment, art, or social welfare.',
    benefits: [
      'Highest credibility among corporate CSR teams & international donors',
      'No minimum capital requirement & 100% exempt from "Pvt Ltd" suffix',
      'Separate legal identity with limited liability protection',
      'Fast-track eligibility for 12A, 80G, CSR-1 & DARPAN',
    ],
    eligibility: [
      'Minimum 2 directors and 2 shareholders (no profit distribution)',
      'Solely charitable, social, educational, or scientific objects',
    ],
    requiredDocuments: [
      'PAN Card & Aadhaar Card of all Directors/Subscribers',
      'Latest Bank Statement / Utility Bill of Directors (max 2 months old)',
      'Passport-size photographs of all Directors',
      'Registered Office Electricity Bill, Rent Agreement & Landlord NOC',
      'Estimated 3-Year Income & Expenditure Statement',
      'Proposed Name & Detailed Charitable Object Clause',
    ],
    govtFee: 2500,
    govtFeeLabel: 'Includes MCA Section 8 license & SPICe+ filing (state stamp duty varies)',
    professionalFee: 9999,
    processingTime: '12 – 18 working days',
    faqs: [
      {
        question: 'Why do most corporate CSR donors prefer Section 8 Companies?',
        answer: 'Section 8 Companies are regulated directly by the Ministry of Corporate Affairs (MCA) with transparent annual disclosures, giving donors higher confidence.',
      },
      {
        question: 'Can directors of a Section 8 Company receive dividends?',
        answer: 'No. All profits and surplus funds must be reinvested exclusively to promote the company’s charitable objectives.',
      },
      {
        question: 'Does a Section 8 Company automatically get 80G tax exemption?',
        answer: 'No. Once incorporated, separate applications must be filed on the Income Tax portal for 12A and 80G registration.',
      },
    ],
  },
  {
    name: 'NGO Annual Compliances',
    categoryId: 'E',
    iconName: 'ClipboardCheck',
    shortDescription:
      'Complete annual accounting, audit, ITR-7, Form 10B/10BB, ROC filings, and 12A/80G donor statement (Form 10BD).',
    description:
      'Keep your Trust, Society, or Section 8 Company compliant year after year and safeguard your 12A/80G tax-exempt status with timely audit coordination, ITR-7 filing, Form 10BD donor statements, and MCA/Registrar submissions.',
    benefits: [
      'Protects active 12A, 80G & CSR-1 registrations from cancellation',
      'Timely Form 10BD / 10BE donor certificate generation',
      'Dedicated NGO accounting, utilization tracking & audit packs',
      'Covers Section 8 AOC-4, MGT-7A & DIR-3 KYC filings',
    ],
    eligibility: [
      'Registered Public Trusts, Societies & Section 8 Companies',
    ],
    requiredDocuments: [
      'Trust Deed / Society Cert / Section 8 COI & NGO PAN Card',
      'Complete Bank Statements for the Financial Year (all accounts)',
      'Donation Register (donor name, PAN/Aadhaar, amount, mode & date)',
      'Expense Vouchers, Project Bills & Grant Utilization Records',
      'Previous Year Audit Report, ITR-7 & 12A / 80G Certificates',
    ],
    govtFee: 600,
    govtFeeLabel: 'Actual MCA filing fees if Section 8 Company',
    professionalFee: 7999,
    processingTime: '7 – 15 working days',
    faqs: [
      {
        question: 'What is Form 10BD and why is it critical for 80G NGOs?',
        answer: 'Form 10BD is the annual statement of donations that NGOs must file by May 31 so donors can legally claim 80G tax deductions via Form 10BE.',
      },
      {
        question: 'Which Income Tax Return form do NGOs file?',
        answer: 'Registered Trusts, Societies, and Section 8 Companies claiming charitable exemption file ITR-7 along with Audit Report Form 10B or 10BB.',
      },
      {
        question: 'What happens if annual filings are missed?',
        answer: 'Late fees apply under Section 234F/234G, and repeated non-compliance can risk suspension of 12A/80G tax exemptions.',
      },
    ],
  },
  {
    name: '12AA Registration',
    categoryId: 'E',
    iconName: 'BadgeCheck',
    shortDescription:
      'Income Tax Section 12A / 12AB registration so your NGO’s genuine charitable income remains tax-exempt.',
    description:
      'Obtain provisional or regular 12A (Form 10A/10AB) approval from the Income Tax Department so grants, donations, and charitable surpluses utilized for noble purposes are exempt from income tax.',
    benefits: [
      'Exempts NGO surplus income applied to charitable purposes from tax',
      'Prerequisite for applying to CSR funding & government grants',
      'Strengthens donor trust and financial sustainability',
      'Full end-to-end e-filing & department query response support',
    ],
    eligibility: [
      'Registered Trust, Society, or Section 8 Company with non-profit objects',
    ],
    requiredDocuments: [
      'Registration Certificate / Trust Deed / MOA & AOA',
      'NGO PAN Card & Official Email/Mobile Number',
      'PAN & Aadhaar Card of all Trustees / Directors / Office-bearers',
      'Activity Report detailing charitable projects carried out',
      'Audited Financials & Bank Statements (up to last 3 years, if operational)',
      'DARPAN ID (if already obtained)',
    ],
    govtFee: 0,
    govtFeeLabel: 'Nil Income Tax statutory filing fee',
    professionalFee: 5999,
    processingTime: '15 – 45 working days',
    faqs: [
      {
        question: 'Are 12AA and 12AB the same thing?',
        answer: 'Yes. Legacy Section 12AA approvals were migrated into the current Section 12AB regime requiring periodic renewal every 5 years.',
      },
      {
        question: 'Can a newly registered NGO apply for 12A immediately?',
        answer: 'Yes. New NGOs can apply for Provisional 12A registration (valid for 3 years) even before commencing major donation activities.',
      },
      {
        question: 'Can we apply for 12A and 80G together?',
        answer: 'Yes. We recommend submitting provisional 12A and 80G applications simultaneously to save time and start issuing eligible receipts sooner.',
      },
    ],
  },
  {
    name: '80G Certificate',
    categoryId: 'E',
    iconName: 'HandCoins',
    shortDescription:
      'Enable donors to claim up to 50% Income Tax deduction on contributions made to your non-profit organization.',
    description:
      'Attract higher donations from individuals and corporates by obtaining Section 80G approval via Form 10A/10AB. Our team handles compliance drafting, activity notes, e-filing, and Income Tax query replies.',
    benefits: [
      'Donors receive tax deductions on eligible charitable contributions',
      'Increases fundraising conversion from corporate & individual donors',
      'Official Income Tax approval order validating your NGO’s credibility',
      'Guidance on ongoing Form 10BD / 10BE donor certificate rules',
    ],
    eligibility: [
      'Charitable NGO holding or simultaneously applying for 12A/12AB',
      'Strictly non-religious/charitable secular activity compliance',
    ],
    requiredDocuments: [
      'Trust Deed / Society Registration / Section 8 COI',
      '12A / 12AB Registration Order (or apply together)',
      'NGO PAN Card & Active Bank Account Proof',
      'KYC (PAN & Aadhaar) of all Trustees / Directors',
      'Audited Accounts & Activity Report (last 3 years if existing)',
      'Donation Receipt Format Sample',
    ],
    govtFee: 0,
    govtFeeLabel: 'Nil statutory govt. filing fee',
    professionalFee: 5999,
    processingTime: '15 – 45 working days',
    faqs: [
      {
        question: 'How much tax deduction do donors get under 80G?',
        answer: 'Eligible donors can generally claim a 50% deduction on qualifying donations (subject to 10% adjusted gross total income cap under old tax regime).',
      },
      {
        question: 'Are cash donations above ₹2,000 eligible for 80G deduction?',
        answer: 'No. Any cash donation exceeding ₹2,000 does not qualify for 80G deduction. Donors must pay via UPI, cheque, NEFT, or card.',
      },
      {
        question: 'When must provisional 80G be converted into regular 5-year approval?',
        answer: 'Within 6 months of commencing charitable activities or at least 6 months before the provisional validity expires, whichever is earlier.',
      },
    ],
  },
  {
    name: 'NITI Aayog DARPAN Registration',
    categoryId: 'E',
    iconName: 'Landmark',
    shortDescription:
      'Generate your Unique NGO DARPAN ID required for central/state government grants and FCRA filings.',
    description:
      'NGO DARPAN is the official NITI Aayog portal connecting voluntary organizations with central ministries and grant schemes. We verify member PAN/Aadhaar records, register your NGO profile, and secure your Unique DARPAN ID.',
    benefits: [
      'Mandatory prerequisite for government ministry grants & subsidies',
      'Required before filing FCRA and several CSR applications',
      'Official listing in the national NITI Aayog NGO directory',
      'Centralized compliance profile for trustees and office-bearers',
    ],
    eligibility: [
      'Registered Trust, Society, or Section 8 Company',
      'Minimum 3 governing members with valid PAN & Aadhaar',
    ],
    requiredDocuments: [
      'NGO Registration Certificate / Deed / COI',
      'NGO PAN Card',
      'PAN & Aadhaar Card of minimum 3 Key Members (President, Secretary, Treasurer)',
      'Email ID & Active Mobile Number of Key Members',
      'Details of Key Working Sectors & Operational Districts',
      'Previous Govt. Grants Received (if any)',
    ],
    govtFee: 0,
    govtFeeLabel: 'Nil NITI Aayog statutory fee',
    professionalFee: 2499,
    processingTime: '3 – 7 working days',
    faqs: [
      {
        question: 'Is NGO DARPAN ID mandatory for receiving CSR or government grants?',
        answer: 'Yes. Nearly all government ministries and several institutional grantmakers require a valid Unique DARPAN ID.',
      },
      {
        question: 'Does the NITI Aayog DARPAN registration expire?',
        answer: 'It remains valid continuously, provided you update governing body member changes and annual activity details whenever modified.',
      },
      {
        question: 'How many members are needed for DARPAN registration?',
        answer: 'At least 3 governing members (with verified PAN matching Aadhaar details) must be entered on the portal.',
      },
    ],
  },
  {
    name: 'CSR-1 Registration',
    categoryId: 'E',
    iconName: 'HandCoins',
    shortDescription:
      'Mandatory MCA Form CSR-1 approval enabling your NGO to receive Corporate Social Responsibility funds.',
    description:
      'Under Companies (CSR Policy) Rules, every implementing agency receiving CSR funding from Indian corporates must hold an active CSR-1 Registration Number issued by the Ministry of Corporate Affairs. We handle verification, certification, and portal filing.',
    benefits: [
      'Legally qualifies your NGO to receive corporate CSR grants',
      'Permanent CSR Registration Number searchable by corporate boards',
      'Professionally certified by practicing CS/CA/CMA',
      'Fast digital turnaround with zero govt. fees',
    ],
    eligibility: [
      'Section 8 Company, Registered Public Trust, or Registered Society',
      'Must hold active 12A and 80G approvals',
    ],
    requiredDocuments: [
      'Registration Certificate / Trust Deed / Society Cert / Section 8 COI',
      'NGO PAN Card & Official Email ID (for OTP verification)',
      'Active Section 12A & 80G Registration Orders',
      'DSC of Authorized Signatory (Director/Trustee/Secretary)',
      'PAN & DIN/KYC Details of Directors / Trustees / Members',
    ],
    govtFee: 0,
    govtFeeLabel: 'Nil MCA statutory fee',
    professionalFee: 3499,
    processingTime: '3 – 7 working days',
    faqs: [
      {
        question: 'Can a newly formed NGO get CSR-1 registration immediately?',
        answer: 'If registered as a Section 8 Company, Trust, or Society holding valid 12A and 80G orders, CSR-1 can be obtained promptly—though individual corporate donors may require a 3-year track record.',
      },
      {
        question: 'Is 12A and 80G mandatory before filing Form CSR-1?',
        answer: 'Yes. For non-government implementing entities, valid 12A and 80G certificates are mandatory attachments on MCA Form CSR-1.',
      },
      {
        question: 'Does CSR-1 registration need annual renewal?',
        answer: 'No. The CSR-1 Unique Registration Number is a one-time approval valid permanently as long as your 12A/80G remains active.',
      },
    ],
  },
  {
    name: 'FCRA Registration',
    categoryId: 'E',
    iconName: 'Globe',
    shortDescription:
      'MHA Foreign Contribution Regulation Act (FCRA) registration or Prior Permission to receive foreign donations.',
    description:
      'Receiving overseas donations, international grants, or foreign foundation funds legally requires approval from the Ministry of Home Affairs (MHA). We prepare eligibility checks, DARPAN alignment, SBI Main Account guidance, and Form FC-3A/3B filings.',
    benefits: [
      'Legal authorization to accept international donations & grants',
      'Covers both 5-Year Regular Registration & Prior Permission routes',
      'Dedicated compliance review of utilization rules & admin caps',
      'Ongoing FC-4 annual return advisory support',
    ],
    eligibility: [
      '3+ years operational history & ₹15 Lakh+ charitable spend (Regular FCRA)',
      'Or project-specific foreign grant letter (Prior Permission route)',
    ],
    requiredDocuments: [
      'NGO Registration Certificate / Deed & NGO PAN Card',
      'Active NITI Aayog DARPAN Unique ID',
      'Active 12A & 80G Registration Orders',
      'Last 3 Years Audited Financial Statements & Activity Reports',
      'Key Functionary KYC (PAN, Aadhaar, Passport if any) & Affidavits',
      'FCRA Designated SBI Bank Account (New Delhi Main Branch) details',
      'Donor Commitment Letter (required for Prior Permission)',
    ],
    govtFee: 10000,
    govtFeeLabel: '₹10,000 Regular Registration · ₹5,000 Prior Permission',
    professionalFee: 24999,
    processingTime: '90 – 180 working days (MHA timeline)',
    faqs: [
      {
        question: 'What is the difference between FCRA Registration and Prior Permission?',
        answer: 'Regular Registration requires 3 years of active work and ₹15L charitable spend and lasts 5 years. Prior Permission lets newer NGOs accept a specific grant from an identified foreign donor.',
      },
      {
        question: 'Is opening an SBI account in New Delhi mandatory?',
        answer: 'Yes. Under amended FCRA law, all foreign contributions must first be received strictly into a designated FCRA account at SBI Main Branch, New Delhi.',
      },
      {
        question: 'When must FCRA annual return (Form FC-4) be filed?',
        answer: 'Every FCRA-registered NGO must file Form FC-4 online with the Ministry of Home Affairs by December 31 following each financial year.',
      },
    ],
  },
];
