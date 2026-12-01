export interface AdmissionPageConfig {
  slug: string;
  navLabel: string;
  categoryBadge: string;
  titlePrefix: string;
  titleBold: string;
  subtitle: string;
  seoTitle: string;
  metaDescription: string;
  keywords: string[];
  heroStats: { label: string; value: string }[];
  ctaLabel: string;
  scholarshipMode?: 'standard' | 'jai-jawan' | 'student-grant';
  filterCategory?: 'PG' | 'UG' | 'Diploma';
  highlightsTitle: string;
  highlights: { title: string; description: string }[];
  stepsTitle?: string;
  steps?: { step: string; title: string; detail: string }[];
  datesTable?: { event: string; date: string; status: string }[];
  faqs?: { q: string; a: string }[];
  offices?: { city: string; address: string; phone: string; timing: string }[];
}

export interface BlogPostSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface BlogPostFaq {
  q: string;
  a: string;
}

export interface BlogInternalLink {
  label: string;
  path: string;
}

export interface BlogPostItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  seoTitle: string;
  metaDescription: string;
  focusKeywords: string[];
  category:
    | 'Online MBA'
    | 'Computer Applications'
    | 'Admissions & DEB-ID'
    | 'Career & Placements'
    | 'University Rankings';
  author: string;
  publishedDate: string;
  updatedDate?: string;
  readTime: string;
  featured?: boolean;
  status?: 'published' | 'draft';
  coverImage: string;
  coverImageAlt?: string;
  canonicalUrl?: string;
  robotsMeta?: 'index, follow' | 'noindex, follow' | 'index, nofollow' | 'noindex, nofollow';
  schemaType?: 'BlogPosting' | 'Article' | 'HowTo' | 'NewsArticle';
  ogTitle?: string;
  ogDescription?: string;
  sections: BlogPostSection[];
  faqs?: BlogPostFaq[];
  relatedPaths?: BlogInternalLink[];
}

export const ADMISSION_DROPDOWN_LINKS: {
  slug: string;
  title: string;
  badge?: string;
  description: string;
}[] = [
  {
    slug: 'post-graduate-admissions',
    title: 'Post Graduate Admissions',
    description: 'MBA, MCA, M.Sc Data Science, M.Com & M.A.',
  },
  {
    slug: 'under-graduate-admissions',
    title: 'Under Graduate Admissions',
    description: 'BBA, BCA & B.A. after 10+2',
  },
  {
    slug: 'diploma-admissions',
    title: 'Diploma Admissions',
    description: '1-Year Job-Ready DBA & DCA',
  },
  {
    slug: 'international-applicants',
    title: 'International Applicant',
    description: 'SAARC, Africa, Middle East & Global Learners',
  },
  {
    slug: 'jai-jawan-scholarship',
    title: 'Jai Jawan Scholarship',
    badge: 'New',
    description: '100% Tuition Waiver for Defence Forces',
  },
  {
    slug: 'alumni',
    title: 'Alumni Advantage',
    description: 'Exclusive Tuition Grant for LPU Graduates',
  },
  {
    slug: 'download-prospectus',
    title: 'Download Prospectus',
    description: 'Program Fees, Syllabus & Academic Guide',
  },
  {
    slug: 'why-lpu-online',
    title: 'Why LPU Online?',
    description: 'NAAC A++, UGC-DEB & LinkedIn Learning',
  },
  {
    slug: 'how-to-apply',
    title: 'How to Apply?',
    description: '4-Step Digital Registration & LMS Activation',
  },
  {
    slug: 'important-dates',
    title: 'Important dates',
    description: 'January 2027 Session & Exam Windows',
  },
  {
    slug: 'faq',
    title: 'FAQs',
    description: 'UGC Validity, AI-Proctored Exams & Fees',
  },
];

export const ADMISSION_PAGES: Record<string, AdmissionPageConfig> = {
  'post-graduate-admissions': {
    slug: 'post-graduate-admissions',
    navLabel: 'Post Graduate Admissions',
    categoryBadge: 'UGC-DEB Entitled · After Graduation',
    titlePrefix: 'Post Graduate',
    titleBold: 'Admissions',
    subtitle:
      'Advance your career with NAAC A++ accredited 2-year online Master’s degrees including AICTE-approved Online MBA & MCA, M.Sc Data Science, M.Com, and M.A.',
    seoTitle: 'Post Graduate Admissions | Online MBA, MCA, M.Sc & M.Com — LPU Online',
    metaDescription:
      'Apply for UGC-entitled LPU Online PG programs: MBA (12 specializations), MCA, M.Sc Data Science, M.Com, M.Sc Maths, and M.A. with No-Cost EMI.',
    keywords: ['LPU Online PG admissions', 'Online MBA admission', 'Online MCA India', 'M.Sc Data Science online'],
    heroStats: [
      { label: 'Duration', value: '2 Years (4 Sem)' },
      { label: 'Fee Starts From', value: '₹16,400 / Sem' },
      { label: 'Skill Partner', value: 'LinkedIn Learning' },
    ],
    ctaLabel: 'Apply for PG Admission',
    filterCategory: 'PG',
    highlightsTitle: 'Why Pursue a Postgraduate Degree with LPU Online?',
    highlights: [
      {
        title: '12 MBA & 5 MCA Industry Specializations',
        description:
          'Tailor your Master’s credential in Finance, Business Analytics, Machine Learning, Cloud Computing, HRM, or Marketing.',
      },
      {
        title: 'Equivalence Under UGC Regulation 22',
        description:
          'Your online PG degree carries full statutory equivalence with regular campus degrees for corporate jobs, UPSC, and Ph.D. eligibility.',
      },
      {
        title: 'Weekend Live Classes + 400+ Studio Hours',
        description:
          'Designed for working professionals with live Saturday–Sunday doubt-clearing sessions and self-scheduled online exam datesheets.',
      },
    ],
  },
  'under-graduate-admissions': {
    slug: 'under-graduate-admissions',
    navLabel: 'Under Graduate Admissions',
    categoryBadge: 'After 10+2 · 3-Year Online Degrees',
    titlePrefix: 'Under Graduate',
    titleBold: 'Admissions',
    subtitle:
      'Build strong foundational expertise straight after 10+2 with UGC-entitled Online BBA, BCA, and Bachelor of Arts (B.A.) programs taught by LPU faculty.',
    seoTitle: 'Under Graduate Admissions | Online BBA, BCA & BA — LPU Online',
    metaDescription:
      'Enroll in LPU Online Undergraduate degrees (BBA, BCA, BA) after 10+2. Earn a NAAC A++ UGC-entitled degree with live interactive classes and placement support.',
    keywords: ['Online BBA LPU', 'Online BCA admission', 'Online BA UGC entitled', 'LPU UG online admissions'],
    heroStats: [
      { label: 'Duration', value: '3 Years (6 Sem)' },
      { label: 'Fee Starts From', value: '₹14,400 / Sem' },
      { label: 'Eligibility', value: '10+2 Passed' },
    ],
    ctaLabel: 'Apply for UG Admission',
    filterCategory: 'UG',
    highlightsTitle: 'Undergraduate Advantage at LPU Online',
    highlights: [
      {
        title: 'Career-Ready Curriculum from Semester 1',
        description:
          'Hands-on coding in C++, Java, Python (BCA) or financial modeling, marketing, and business strategy (BBA) right from Year 1.',
      },
      {
        title: 'Zero Pause on Internships or Competitive Prep',
        description:
          'Study flexibly while preparing for CA, UPSC, State PSC, or gaining full-time work experience.',
      },
      {
        title: 'On-Campus Events & Placement Drives',
        description:
          'Online UG students receive full access to LPU placement preparation bootcamps, mock interviews, and student clubs.',
      },
    ],
  },
  'diploma-admissions': {
    slug: 'diploma-admissions',
    navLabel: 'Diploma Admissions',
    categoryBadge: '1-Year Fast-Track Upskilling',
    titlePrefix: 'Diploma',
    titleBold: 'Admissions',
    subtitle:
      'Upgrade your resume in 12 months with industry-focused Online Diploma in Business Administration (DBA) and Diploma in Computer Applications (DCA).',
    seoTitle: 'Online Diploma Programs | 1-Year DBA & DCA — LPU Online',
    metaDescription:
      'Join 1-year Online Diploma in Business Administration (DBA) and Computer Applications (DCA) at LPU Online. Fast-track career skills with LinkedIn Learning.',
    keywords: ['Diploma in Business Administration online', 'DCA online LPU', '1 year diploma online India'],
    heroStats: [
      { label: 'Duration', value: '1 Year (2 Sem)' },
      { label: 'Semester Fee', value: '₹18,400 / Sem' },
      { label: 'LinkedIn Learning', value: 'Included' },
    ],
    ctaLabel: 'Apply for Diploma',
    filterCategory: 'Diploma',
    highlightsTitle: 'Fast-Track Industry Credentials',
    highlights: [
      {
        title: 'Rapid 2-Semester Completion',
        description:
          'Focused practical training in office productivity, SQL, Python, spreadsheet analytics, and management foundations.',
      },
      {
        title: 'Ideal for Working Executives & Switchers',
        description:
          'Zero prior coding prerequisite for DCA; immediate workplace application for team leads and MIS executives.',
      },
      {
        title: 'Stackable Academic Pathway',
        description:
          'Earn an accredited LPU credential backed by WES-recognized academic transcripts.',
      },
    ],
  },
  'international-applicants': {
    slug: 'international-applicants',
    navLabel: 'International Applicant',
    categoryBadge: 'Global Learners · 40+ Countries',
    titlePrefix: 'International',
    titleBold: 'Applicant Portal',
    subtitle:
      'Study an internationally recognized Indian university degree from anywhere in the world—WES verified, AI-proctored online exams, and flexible timezone support.',
    seoTitle: 'International Applicants | Study LPU Online Worldwide',
    metaDescription:
      'Apply as an International Student for LPU Online UGC-entitled MBA, MCA, BBA, BCA, and Data Science programs with WES credential recognition.',
    keywords: ['LPU Online international students', 'WES approved online university India', 'Study online India from abroad'],
    heroStats: [
      { label: 'Global Recognition', value: 'WES Verified' },
      { label: 'World Ranking', value: 'THE 501–550 Band' },
      { label: 'Exam Mode', value: '100% Online' },
    ],
    ctaLabel: 'Apply as International Applicant',
    highlightsTitle: 'Built for Overseas & NRI Students',
    highlights: [
      {
        title: 'WES & Global Credential Recognition',
        description:
          'Transcripts and degree certificates are accepted by World Education Services (WES) for immigration and overseas careers.',
      },
      {
        title: 'Flexible Multi-Timezone Learning',
        description:
          'Watch HD recorded lectures anytime and choose convenient exam time windows via Draw Your Datesheet.',
      },
      {
        title: 'Zero Travel Visa Required',
        description:
          'Complete admission verification, fee payment, coursework, and graduation completely online.',
      },
    ],
  },
  'jai-jawan-scholarship': {
    slug: 'jai-jawan-scholarship',
    navLabel: 'Jai Jawan Scholarship',
    categoryBadge: '100% Tuition Fee Waiver',
    titlePrefix: 'Jai Jawan',
    titleBold: 'Scholarship',
    subtitle:
      'Saluting the service of Indian Armed Forces and Paramilitary personnel with a dedicated 100% Tuition Fee Scholarship across LPU Online UG & PG degree programs.',
    seoTitle: 'Jai Jawan Scholarship — 100% Fee Waiver for Defence Forces | LPU Online',
    metaDescription:
      'Eligible Army, Navy, Air Force, CRPF, BSF, ITBP & SSB personnel receive up to 100% tuition fee scholarship on LPU Online degree programs.',
    keywords: ['Jai Jawan Scholarship LPU', 'Defence scholarship online MBA', 'Army Navy Air Force online degree'],
    heroStats: [
      { label: 'Tuition Waiver', value: 'Up to 100%' },
      { label: 'Eligible Forces', value: 'Armed & CAPF' },
      { label: 'Study Mode', value: 'Mobile + Offline Sync' },
    ],
    ctaLabel: 'Claim Jai Jawan Scholarship',
    scholarshipMode: 'jai-jawan',
    highlightsTitle: 'Who Can Apply Under Jai Jawan Scholarship?',
    highlights: [
      {
        title: 'Serving Defence & Paramilitary Personnel',
        description:
          'Dedicated support for Indian Army, Indian Navy, Indian Air Force, BSF, CRPF, ITBP, SSB, and CISF personnel.',
      },
      {
        title: 'Learn Even During Remote Postings',
        description:
          'Download recorded classes on the LPU Touch app for offline study and pick exam slots around duty schedules.',
      },
      {
        title: 'Post-Service Career Transition Ready',
        description:
          'Build corporate management, IT, or data analytics credentials for seamless second-career placement.',
      },
    ],
  },
  alumni: {
    slug: 'alumni',
    navLabel: 'Alumni Advantage',
    categoryBadge: 'Exclusive LPU Graduate Privilege',
    titlePrefix: 'Alumni',
    titleBold: 'Advantage',
    subtitle:
      'Already an LPU graduate? Return to your alma mater for an online postgraduate or skill upgrade with dedicated Alumni Fee Grant benefits and lifetime career access.',
    seoTitle: 'LPU Alumni Advantage — Special Online Degree Grant | LPU Online',
    metaDescription:
      'Lovely Professional University alumni unlock special tuition grants, fast-track verification, and lifelong career mentorship on LPU Online programs.',
    keywords: ['LPU Alumni discount online', 'LPU Alumni Advantage', 'LPU Online student grant'],
    heroStats: [
      { label: 'Alumni Benefit', value: '20% Tuition Grant' },
      { label: 'Verification', value: 'Fast-Track ID' },
      { label: 'Career Network', value: '600+ Recruiters' },
    ],
    ctaLabel: 'Apply with Alumni Grant',
    scholarshipMode: 'student-grant',
    highlightsTitle: 'Benefits Exclusively for LPU Alumni',
    highlights: [
      {
        title: 'Priority Fee Grant Waiver',
        description:
          'Substantial tuition grant across MBA, MCA, M.Sc Data Science, and M.Com semester fees.',
      },
      {
        title: 'Streamlined Document Verification',
        description:
          'Rapid academic record lookup using your prior Lovely Professional University registration ID.',
      },
      {
        title: 'Executive Career Growth Network',
        description:
          'Access weekend corporate masterclasses, LinkedIn Learning tracks, and leadership placement drives.',
      },
    ],
  },
  'download-prospectus': {
    slug: 'download-prospectus',
    navLabel: 'Download Prospectus',
    categoryBadge: 'Official Academic Brochure 2027',
    titlePrefix: 'Download',
    titleBold: 'Prospectus',
    subtitle:
      'Explore complete semester-wise syllabi, fee plans, No-Cost EMI breakdowns, regulatory approvals, and LMS walkthroughs in the official LPU Online 2027 Prospectus.',
    seoTitle: 'Download LPU Online Prospectus 2027 | Fees & Curriculum Brochure',
    metaDescription:
      'Request the official LPU Online 2027 Prospectus with full syllabus, semester fee comparison, EMI plans, and UGC approval details.',
    keywords: ['LPU Online brochure download', 'LPU Online MBA syllabus PDF', 'LPU Online fee structure'],
    heroStats: [
      { label: 'Programs Covered', value: '11 Degrees & Diplomas' },
      { label: 'Session', value: 'January 2027' },
      { label: 'Format', value: 'Instant Advisory Copy' },
    ],
    ctaLabel: 'Get Prospectus & Fee Card',
    highlightsTitle: 'What Is Inside the LPU Online Prospectus?',
    highlights: [
      {
        title: 'Complete Semester-Wise Credit & Course Map',
        description:
          'Every core subject, elective track, capstone module, and credit value across PG, UG, and Diploma offerings.',
      },
      {
        title: 'Transparent Semester vs. Annual Fee Plans',
        description:
          'Clear breakdown of registration fee, exam fee inclusions, lump-sum savings, and No-Cost EMI monthly installments.',
      },
      {
        title: 'UGC-DEB Entitlement & Sample Degree Guide',
        description:
          'Verified regulatory documentation showing full degree parity with on-campus qualifications.',
      },
    ],
  },
  'why-lpu-online': {
    slug: 'why-lpu-online',
    navLabel: 'Why LPU Online?',
    categoryBadge: 'NAAC Grade A++ · 4th in India (WURI 2026)',
    titlePrefix: 'Why Choose',
    titleBold: 'LPU Online?',
    subtitle:
      'Designed for ambitious students and working executives—combining a top-ranked campus university ecosystem with an intuitive mobile LMS and real career outcomes.',
    seoTitle: 'Why Choose LPU Online? | Rankings, LMS & Placement Advantage',
    metaDescription:
      'Discover why thousands pick LPU Online: NAAC Grade A++ accreditation, 4th in India (THE & WURI), Draw Your Datesheet exams, and LinkedIn Learning access.',
    keywords: ['Why LPU Online', 'Is LPU Online worth it', 'NAAC A++ online university'],
    heroStats: [
      { label: 'NAAC Score', value: 'Grade A++ (3.68/4)' },
      { label: 'NIRF 2025', value: '31st Among Universities' },
      { label: 'LMS Content', value: '400+ Studio Hours' },
    ],
    ctaLabel: 'Start Your Application',
    highlightsTitle: 'Six Industry-First Pillars of LPU Online',
    highlights: [
      {
        title: 'Draw Your Own Exam Datesheet',
        description:
          'Select preferred exam slots around your office calendar during live online AI-proctored end-term exam windows.',
      },
      {
        title: 'Complimentary LinkedIn Learning',
        description:
          'Unlock curated skill certifications alongside your degree curriculum without paying extra.',
      },
      {
        title: 'Placement Drives & Mock Interviews',
        description:
          'Dedicated career services team assisting with CV reviews, aptitude prep, and employer hiring drives.',
      },
    ],
  },
  'how-to-apply': {
    slug: 'how-to-apply',
    navLabel: 'How to Apply?',
    categoryBadge: '4-Step Digital Admission Flow',
    titlePrefix: 'How',
    titleBold: 'to Apply?',
    subtitle:
      'Complete your online enrollment in minutes—no campus visit required. Follow our four guided digital steps from registration to LMS activation.',
    seoTitle: 'How to Apply for LPU Online Admissions 2027 | Step-by-Step Guide',
    metaDescription:
      'Step-by-step guide to apply for LPU Online admissions: registration, fee payment, document upload, DEB-ID verification, and LMS activation.',
    keywords: ['How to apply LPU Online', 'LPU Online admission process', 'LPU Online DEB ID steps'],
    heroStats: [
      { label: 'Application Mode', value: '100% Online' },
      { label: 'Processing Time', value: '24–48 Hours' },
      { label: 'Mandatory ID', value: 'UGC DEB-ID' },
    ],
    ctaLabel: 'Begin Step 1 Registration',
    highlightsTitle: 'Documents Required Before You Start',
    highlights: [
      {
        title: 'Academic Marksheets & Certificates',
        description:
          '10th, 12th marksheets for UG/Diploma; Graduation consolidated marksheets and degree certificate for PG applicants.',
      },
      {
        title: 'Government Photo ID & Passport Photo',
        description:
          'Clear digital scan of Aadhaar Card / Passport / PAN along with a recent passport-size photograph.',
      },
      {
        title: 'UGC DEB-ID (Generated via ABC ID)',
        description:
          'Our academic advisors guide you live through generating your unique DEB-ID in under five minutes.',
      },
    ],
    stepsTitle: '4-Step Online Admission Process',
    steps: [
      {
        step: '1',
        title: 'Registration',
        detail: 'Sign up online with your contact information and pay the initial registration fee.',
      },
      {
        step: '2',
        title: 'Online Application',
        detail:
          'Complete your personal and academic profile, upload scanned credentials, and select your semester/lumpsum fee plan.',
      },
      {
        step: '3',
        title: 'Provisional Registration & LMS Access',
        detail:
          'Receive your provisional registration number and login credentials for LPU e-Connect LMS over email.',
      },
      {
        step: '4',
        title: 'Document Verification & Admission Confirmation',
        detail:
          'University admissions verifies your uploaded records and confirms permanent enrollment.',
      },
    ],
  },
  'important-dates': {
    slug: 'important-dates',
    navLabel: 'Important dates',
    categoryBadge: 'January 2027 Academic Cycle',
    titlePrefix: 'Important',
    titleBold: 'Dates',
    subtitle:
      'Stay ahead of admission deadlines, scholarship cutoff windows, DEB-ID verification dates, and term-end exam cycles for the upcoming intake.',
    seoTitle: 'LPU Online Important Dates | January 2027 Session & Exam Schedule',
    metaDescription:
      'Check LPU Online application deadlines, fee submission cutoffs, orientation dates, and datesheet booking windows for January 2027 intake.',
    keywords: ['LPU Online last date', 'LPU Online admission deadline 2027', 'LPU Online exam dates'],
    heroStats: [
      { label: 'Application Deadline', value: "30th Nov '26" },
      { label: 'Academic Intake', value: 'January 2027' },
      { label: 'Early Grant Window', value: 'Open Now' },
    ],
    ctaLabel: 'Lock Your Seat Before Deadline',
    highlightsTitle: 'Key Deadlines Not to Miss',
    highlights: [
      {
        title: 'Zero Late-Fee Window Open',
        description:
          'Submit your application before the cutoff to avoid late registration surcharges and unlock priority batch orientation.',
      },
      {
        title: 'Early Scholarship Verification',
        description:
          'Jai Jawan Defence Scholarship and Alumni Grant approvals are verified ahead of semester fee lock-in.',
      },
      {
        title: 'Self-Service Datesheet Booking',
        description:
          'Enrolled students select preferred exam dates directly inside LPU e-Connect 3 weeks before term-end tests.',
      },
    ],
    datesTable: [
      { event: 'January 2027 Intake Applications Open', date: 'Ongoing', status: 'Open' },
      { event: 'Priority Scholarship & EMI Verification', date: '25 Nov 2026', status: 'Active' },
      { event: 'Standard Application Deadline', date: '30 Nov 2026', status: 'Closing Soon' },
      { event: 'LMS Orientation & Induction Session', date: 'January 2027', status: 'Scheduled' },
    ],
  },
  faq: {
    slug: 'faq',
    navLabel: 'FAQs',
    categoryBadge: 'Student Helpdesk & Regulatory Answers',
    titlePrefix: 'Frequently Asked',
    titleBold: 'Questions',
    subtitle:
      'Everything you need to know about UGC-DEB entitlement, government job eligibility, AI-proctored online exams, DEB-ID generation, and flexible fee plans.',
    seoTitle: 'FAQs | UGC Validity, Exams, Fees & LMS — LPU Online',
    metaDescription:
      'Answers to common questions about LPU Online degree validity, UGC-DEB recognition, AICTE approvals, online exam proctoring, and No-Cost EMI.',
    keywords: ['LPU Online FAQ', 'Is LPU Online degree valid for govt jobs', 'LPU Online exam mode'],
    heroStats: [
      { label: 'UGC Status', value: 'DEB Entitled' },
      { label: 'Exam System', value: 'AI-Proctored' },
      { label: 'Degree Print', value: 'Identical Parity' },
    ],
    ctaLabel: 'Ask an Academic Counselor',
    highlightsTitle: 'Quick Summary of Student Policies',
    highlights: [
      {
        title: 'Valid for UPSC, SSC, Banking & PSU Hiring',
        description:
          'Recognized under UGC (ODL & Online) Regulation 22 on par with regular on-campus degrees.',
      },
      {
        title: 'Flexible Exam Schedules via LMS',
        description:
          'Take proctored exams securely from home on dates you select via Draw Your Datesheet.',
      },
      {
        title: 'Transparent Zero-Cost EMI Options',
        description:
          'Pay semester-wise, annually, or split tuition into monthly installments with approved finance partners.',
      },
    ],
    faqs: [
      {
        q: 'Is LPU Online approved by UGC?',
        a: 'Yes, Lovely Professional University is approved by UGC-DEB to offer undergraduate and postgraduate degree programs in online mode.',
      },
      {
        q: 'Are LPU Online degrees valid for government jobs and higher studies?',
        a: 'Yes. Under UGC Regulation 22, online degrees awarded by entitled universities hold complete equivalence to regular on-campus degrees for government recruitment, UPSC, corporate jobs, and overseas admissions.',
      },
      {
        q: 'Does LPU Online have its own LMS and mobile app?',
        a: 'Yes, LPU e-Connect LMS and the LPU Touch mobile app deliver live interactive classes, 400+ hours of recorded lectures, digital study guides, assignments, and exam datesheet booking.',
      },
      {
        q: 'How are online examinations conducted at LPU Online?',
        a: 'Examinations are conducted online via our AI-proctored LMS platform. Students can choose convenient date slots through the Draw Your Datesheet tool.',
      },
      {
        q: 'What is DEB-ID and how do I generate it?',
        a: 'DEB-ID is a mandatory UGC student identifier linked to your Academic Bank of Credits (ABC ID). Our admission team guides every applicant step-by-step during registration.',
      },
    ],
  },
  'deb-id-generation': {
    slug: 'deb-id-generation',
    navLabel: 'DEB-ID Generation',
    categoryBadge: 'Mandatory UGC Requirement',
    titlePrefix: 'DEB-ID',
    titleBold: 'Generation Guide',
    subtitle:
      'Generate your mandatory UGC Distance Education Bureau Student ID (DEB-ID) in under 5 minutes to complete your LPU Online enrollment seamlessly.',
    seoTitle: 'How to Generate UGC DEB-ID for LPU Online Admissions',
    metaDescription:
      'Follow our step-by-step UGC DEB-ID creation guide using ABC ID / DigiLocker before applying to LPU Online programs.',
    keywords: ['DEB ID generation LPU', 'UGC DEB ID kaise banaye', 'ABC ID LPU Online'],
    heroStats: [
      { label: 'Time Needed', value: 'Under 5 Mins' },
      { label: 'Prerequisite', value: 'ABC ID / Aadhaar' },
      { label: 'Validity', value: 'All UGC Programs' },
    ],
    ctaLabel: 'Get Free DEB-ID Assistance',
    highlightsTitle: 'Step-by-Step DEB-ID Creation Flow',
    highlights: [
      {
        title: '1. Create Academic Bank of Credits (ABC ID)',
        description:
          'Log into DigiLocker using your Aadhaar-linked mobile number and generate your 12-digit ABC ID.',
      },
      {
        title: '2. Visit UGC-DEB Student Portal',
        description:
          'Enter your ABC ID and verify email/mobile details on the official UGC Distance Education Bureau portal.',
      },
      {
        title: '3. Submit Your DEB-ID on LPU Portal',
        description:
          'Copy your generated DEB-ID directly into your LPU Online admission form to unlock instant credential verification.',
      },
    ],
  },
  'approval-and-recognitions': {
    slug: 'approval-and-recognitions',
    navLabel: 'Recognitions & Rankings',
    categoryBadge: 'Global & National Accreditation',
    titlePrefix: 'Approvals &',
    titleBold: 'Recognitions',
    subtitle:
      'Lovely Professional University holds India’s highest institutional accreditation alongside leading global innovation and university rankings.',
    seoTitle: 'Approvals, NAAC A++ & Global Rankings — LPU Online',
    metaDescription:
      'Verify LPU Online recognitions: NAAC Grade A++ (3.68/4), UGC-DEB entitlement, AICTE MBA & MCA approval, NIRF 31st, THE World Rankings & WES.',
    keywords: ['LPU NAAC grade', 'LPU UGC DEB approval', 'LPU NIRF ranking', 'AICTE online MBA LPU'],
    heroStats: [
      { label: 'NAAC Grade', value: 'A++ (3.68/4.00)' },
      { label: 'THE Rankings 2027', value: '4th in India' },
      { label: 'WURI 2026', value: '4th in India' },
    ],
    ctaLabel: 'Apply to NAAC A++ LPU Online',
    highlightsTitle: 'Verified Statutory Approvals & Rankings',
    highlights: [
      {
        title: 'UGC-DEB & AICTE Approved',
        description:
          'All online UG/PG degrees are UGC-DEB entitled, with Online MBA and MCA additionally holding AICTE approvals.',
      },
      {
        title: 'Times Higher Education & QS World Rankings',
        description:
          'Ranked 4th in India in THE World University Rankings 2027 (501–550 global band) and top-ranked in QS Sustainability.',
      },
      {
        title: 'World Education Services (WES) Recognized',
        description:
          'Accepted globally for skilled immigration, international jobs, and postgraduate transfers.',
      },
    ],
  },
  'placement-support': {
    slug: 'placement-support',
    navLabel: 'Placement Support',
    categoryBadge: 'Career Readiness & Virtual Drives',
    titlePrefix: 'Placement',
    titleBold: 'Support',
    subtitle:
      'Bridge learning and earning with dedicated LPU Online placement drives, ATS resume workshops, 1-on-1 mock interviews, and 600+ hiring partners.',
    seoTitle: 'Placement Support & Hiring Partners — LPU Online',
    metaDescription:
      'Explore LPU Online Career Services: virtual placement drives, resume building, soft-skills bootcamps, and top recruiters like Amazon, HCLTech & Axis Bank.',
    keywords: ['LPU Online placements', 'LPU Online hiring partners', 'Online MBA placement India'],
    heroStats: [
      { label: 'Recruiting Network', value: '600+ Partners' },
      { label: 'Placement Support', value: 'Dedicated Cell' },
      { label: 'Skill Tracks', value: 'LinkedIn Learning' },
    ],
    ctaLabel: 'Enroll with Career Support',
    highlightsTitle: 'How Our Career Services Prepare You',
    highlights: [
      {
        title: 'Professional Enhancement Workshops',
        description:
          'Weekend bootcamps on Excel modeling, Git/GitHub, agile delivery, executive presentations, and ATS resume mastery.',
      },
      {
        title: 'Simulated Mock Interviews',
        description:
          'Practice technical, case, and HR interviews with structured feedback before meeting recruiters.',
      },
      {
        title: 'Virtual Recruitment Drives',
        description:
          'Direct interviews with corporate partners spanning IT, BFSI, FinTech, SaaS, and Consulting.',
      },
    ],
  },
  'jobs-at-lpuonline': {
    slug: 'jobs-at-lpuonline',
    navLabel: 'Jobs @ LPU Online',
    categoryBadge: 'Academic & Counseling Careers',
    titlePrefix: 'Careers @',
    titleBold: 'LPU Online',
    subtitle:
      'Join India’s fastest-growing online higher education team across faculty mentorship, curriculum design, student success, and academic counseling.',
    seoTitle: 'Careers & Jobs at LPU Online — Join Our Faculty & Team',
    metaDescription:
      'Explore faculty, instructional designer, and student counseling opportunities at Lovely Professional University Online.',
    keywords: ['Jobs at LPU Online', 'LPU Online faculty hiring', 'LPU Phagwara careers'],
    heroStats: [
      { label: 'Campus Hub', value: 'Phagwara, Punjab' },
      { label: 'Functions', value: 'Faculty · EdTech · Support' },
      { label: 'Culture', value: 'NAAC A++ Excellence' },
    ],
    ctaLabel: 'Submit Career / Program Inquiry',
    highlightsTitle: 'Key Talent Tracks at LPU Online',
    highlights: [
      {
        title: 'Adjunct & Full-Time Online Faculty',
        description:
          'Ph.D. scholars and corporate leaders passionate about delivering live interactive weekend masterclasses.',
      },
      {
        title: 'Instructional Video & Curriculum Specialists',
        description:
          'Pedagogy designers transforming complex technical and business subjects into engaging HD studio modules.',
      },
      {
        title: 'Student Success & Academic Advisors',
        description:
          'Dedicated mentors guiding learners from DEB-ID creation to datesheet planning and graduation.',
      },
    ],
  },
  'contact-us': {
    slug: 'contact-us',
    navLabel: 'Contact Us',
    categoryBadge: 'Admissions & Student Support',
    titlePrefix: 'Contact',
    titleBold: 'LPU Online',
    subtitle:
      'Connect directly with LPU Online Admissions Helpline, Existing Student Support, or visit any regional counseling center across India.',
    seoTitle: 'Contact LPU Online | Admissions Helpline, Email & Offices',
    metaDescription:
      'Reach LPU Online Head Office (Phagwara, Punjab), Admissions Helpline (01824-520001), email admissions@lpuonline.com, or regional offices.',
    keywords: ['LPU Online contact number', 'LPU Online email', 'LPU Delhi admission office'],
    heroStats: [
      { label: 'Admissions Helpline', value: '01824-520001' },
      { label: 'Student Support', value: '01824-520500' },
      { label: 'Official Email', value: 'admissions@lpuonline.com' },
    ],
    ctaLabel: 'Request Instant Callback',
    highlightsTitle: 'Head Office & Official Communication Channels',
    highlights: [
      {
        title: 'Head Office (University Campus)',
        description:
          'LPU Online, Block 32, Lovely Professional University, Jalandhar–Delhi G.T. Road, Phagwara, Punjab 144411.',
      },
      {
        title: 'Dedicated New Admissions Desk',
        description:
          'Call 01824-520001 or message our official advisor on WhatsApp/SMS (+91 6388603391) for eligibility & fee guidance.',
      },
      {
        title: 'Enrolled Student LMS & Exam Desk',
        description:
          'Existing learners can reach 01824-520500 for datesheet assistance, LMS credentials, and assignment support.',
      },
    ],
    offices: [
      {
        city: 'New Delhi',
        address: 'LPU Admission Office, 1-4 Ground Floor, World Trade Centre (Lalit Hotel), Barakhamba Lane',
        phone: '01824-520431',
        timing: '09:00 AM – 05:00 PM',
      },
      {
        city: 'Guwahati',
        address: '3rd Floor, Standard Chartered Bank Building, Opp. Rabindra Bhawan, G N Bardoloi Road',
        phone: '01824-520424',
        timing: '10:00 AM – 06:00 PM',
      },
      {
        city: 'Vijayawada',
        address: '#40-1-60, 1st Floor, Chand Imprea, Beside Yes Bank, Benz Circle',
        phone: '01824-520422',
        timing: '10:00 AM – 06:00 PM',
      },
      {
        city: 'Visakhapatnam',
        address: 'Rama Talkies Road, Asilmetta, Dwaraka Nagar',
        phone: '01824-520423',
        timing: '10:00 AM – 06:00 PM',
      },
    ],
  },
  convocation: {
    slug: 'convocation',
    navLabel: '12th Convocation',
    categoryBadge: 'Milestone Celebrations at Campus',
    titlePrefix: '12th Annual',
    titleBold: 'Convocation',
    subtitle:
      'Online degree graduates stand shoulder-to-shoulder with on-campus scholars at Lovely Professional University’s grand convocation ceremonies.',
    seoTitle: 'LPU 12th Convocation Highlights — LPU Online Graduates',
    metaDescription:
      'Celebrate LPU Online graduates receiving UGC-entitled degrees at Lovely Professional University Convocation in Phagwara, Punjab.',
    keywords: ['LPU 12th Convocation', 'LPU Online degree ceremony', 'LPU Phagwara convocation'],
    heroStats: [
      { label: 'Degree Parity', value: 'Same Campus Seal' },
      { label: 'Graduating Batch', value: 'UG & PG Online' },
      { label: 'Venue', value: 'LPU Campus, Punjab' },
    ],
    ctaLabel: 'Begin Your LPU Degree Journey',
    highlightsTitle: 'Equal Recognition at Every Milestone',
    highlights: [
      {
        title: 'Identical Convocation Honours',
        description:
          'High-achieving LPU Online rank holders and medalists are felicitated alongside regular campus graduates.',
      },
      {
        title: 'Official University Seal & Transcripts',
        description:
          'Every graduate receives official authenticated degree certificates verifiable digitally via university records.',
      },
      {
        title: 'Lifelong Alumni Community',
        description:
          'Connect with thousands of LPU alumni working at leading multinational enterprises across 40+ countries.',
      },
    ],
  },
};

export const INITIAL_BLOG_POSTS: BlogPostItem[] = [
  {
    id: 'blog-mba-ib-fees',
    slug: 'online-mba-international-business-duration-fees-study-mode',
    title: 'Online MBA in International Business: Duration, Fees & Study Mode Overview',
    excerpt:
      'Explore LPU Online MBA International Business 2-year curriculum, ₹40,400 semester fee structure, LinkedIn Learning access, and weekend live classes.',
    seoTitle: 'Online MBA in International Business: Fees & LMS | LPU Online',
    metaDescription:
      'Complete guide to LPU Online MBA in International Business: check 2-year duration, semester fee ₹40,400, No-Cost EMI, UGC validity & placement support.',
    focusKeywords: ['Online MBA International Business', 'LPU Online MBA fees', 'UGC entitled MBA'],
    category: 'Online MBA',
    author: 'LPU Editorial Desk',
    publishedDate: 'Sep 11, 2026',
    updatedDate: 'Nov 20, 2026',
    readTime: '5 min read',
    featured: true,
    status: 'published',
    coverImage: '/assets/lpu-ref/placement-support.webp',
    coverImageAlt: 'LPU Online MBA students attending career readiness mentoring session',
    robotsMeta: 'index, follow',
    schemaType: 'BlogPosting',
    sections: [
      {
        heading: 'Program Duration & UGC-DEB Recognition',
        body: 'The Online MBA at Lovely Professional University spans 2 years across 4 semesters. Entitled by UGC-DEB and approved by AICTE, the degree holds complete parity with regular on-campus MBA degrees across corporate and government hiring.',
        bullets: [
          'Duration: 2 Years (4 Semesters, Maximum 4 Years flexibility)',
          'Eligibility: Bachelor’s degree in any discipline from a recognized university',
          'Approval: UGC-DEB Entitled, AICTE Approved, NAAC Grade A++ University',
        ],
      },
      {
        heading: 'Transparent Semester Fees & No-Cost EMI',
        body: 'Learners can choose semester-by-semester tuition of ₹40,400 or opt for lump-sum fee savings and No-Cost EMI plans starting from ₹6,733/month—making executive management education accessible without career breaks.',
      },
    ],
    faqs: [
      {
        q: 'What is the semester fee for LPU Online MBA?',
        a: 'The Online MBA semester fee is ₹40,400 per semester with zero-cost EMI options and lump-sum discounts.',
      },
      {
        q: 'Is LPU Online MBA AICTE approved?',
        a: 'Yes, Lovely Professional University Online MBA is both UGC-DEB entitled and AICTE approved.',
      },
    ],
    relatedPaths: [
      { label: 'Explore Online MBA Program', path: '/programs/mba' },
      { label: 'Post Graduate Admissions Guide', path: '/admissions/post-graduate-admissions' },
    ],
  },
  {
    id: 'blog-ugc-equivalence',
    slug: 'online-vs-regular-mba-ugc-equivalence-degree-validity-2026',
    title: 'Online vs Regular Degree Equivalence Under UGC: Complete Validity Guide 2026',
    excerpt:
      'Understand Regulation 22 of UGC (ODL & Online) rules ensuring online degrees hold equal value for UPSC, PSUs, MNC recruitment, and foreign evaluation.',
    seoTitle: 'Online vs Regular Degree Equivalence | UGC Rules — LPU Online',
    metaDescription:
      'Verify how UGC Regulation 22 guarantees full equivalence between LPU Online UG/PG degrees and regular on-campus degrees for jobs and higher studies.',
    focusKeywords: ['UGC Regulation 22', 'Is LPU Online degree valid', 'Online vs regular degree India'],
    category: 'University Rankings',
    author: 'Academic Governance Cell',
    publishedDate: 'Sep 08, 2026',
    updatedDate: 'Nov 18, 2026',
    readTime: '4 min read',
    featured: true,
    status: 'published',
    coverImage: '/assets/lpu-ref/industry-readiness.webp',
    coverImageAlt: 'Executive academic session on UGC degree equivalence and rankings at LPU Online',
    robotsMeta: 'index, follow',
    schemaType: 'Article',
    sections: [
      {
        heading: 'What UGC Regulation 22 Guarantees Students',
        body: 'Under Clause 22 of the University Grants Commission (Open and Distance Learning Programmes and Online Programmes) Regulations, degrees awarded in online mode by a NAAC A++ entitled university carry identical academic and employment parity.',
        bullets: [
          'Valid for Central and State Government recruitment, UPSC, and PSU exams',
          'Accepted for Ph.D. admissions and higher education globally',
          'Verified by World Education Services (WES) for international mobility',
        ],
      },
      {
        heading: 'Why NAAC Grade A++ Accreditation Matters for Employers',
        body: 'Employers verify institutional quality alongside UGC entitlement. With a NAAC score of 3.68/4.00 and NIRF ranking, LPU Online transcripts carry recognized institutional credibility.',
      },
    ],
    faqs: [
      {
        q: 'Are LPU Online degrees valid for UPSC and State PSC?',
        a: 'Yes, under UGC Regulation 22, online degrees from entitled institutions are treated at par with conventional degrees for government examinations.',
      },
    ],
    relatedPaths: [
      { label: 'View Approvals & Recognitions', path: '/admissions/approval-and-recognitions' },
      { label: 'Why Choose LPU Online?', path: '/admissions/why-lpu-online' },
    ],
  },
  {
    id: 'blog-deb-id-guide',
    slug: 'how-to-generate-ugc-deb-id-for-online-admissions-step-by-step',
    title: 'How to Generate Your UGC DEB-ID Using ABC ID: 5-Minute Step-by-Step Guide',
    excerpt:
      'Mandatory for all UGC online degree admissions—follow this clear walkthrough to create your DigiLocker ABC ID and generate your DEB-ID effortlessly.',
    seoTitle: 'How to Generate UGC DEB-ID for Online Admissions | LPU Online',
    metaDescription:
      'Step-by-step tutorial to generate your mandatory UGC DEB-ID via DigiLocker ABC ID for LPU Online MBA, MCA, BBA, BCA, and MA admissions.',
    focusKeywords: ['How to generate DEB ID', 'UGC DEB ID step by step', 'LPU Online DEB ID'],
    category: 'Admissions & DEB-ID',
    author: 'Admissions Advisory Team',
    publishedDate: 'Sep 04, 2026',
    updatedDate: 'Nov 15, 2026',
    readTime: '3 min read',
    featured: false,
    status: 'published',
    coverImage: '/assets/lpu-ref/interview-preparation.webp',
    coverImageAlt: 'Admissions counselor guiding learner through UGC DEB-ID verification step',
    robotsMeta: 'index, follow',
    schemaType: 'HowTo',
    sections: [
      {
        heading: 'Step 1: Verify Your Academic Bank of Credits (ABC ID)',
        body: 'Log in to DigiLocker using your Aadhaar-linked phone number and fetch your 12-digit ABC ID before starting the DEB portal verification.',
        bullets: [
          'Keep your Aadhaar-linked mobile handy for instant OTP verification',
          'Confirm exact full name & date of birth matching your 10th/graduation marksheet',
          'Paste the generated DEB-ID directly into Step 2 of your LPU Online form',
        ],
      },
      {
        heading: 'Step 2: Link Your DEB-ID on LPU Admission Portal',
        body: 'Once your unique DEB-ID is generated on the UGC-DEB portal, submit it in your LPU Online application form so document verification completes within 24–48 hours.',
      },
    ],
    relatedPaths: [
      { label: 'Complete DEB-ID Generation Guide', path: '/admissions/deb-id-generation' },
      { label: 'How to Apply Online', path: '/admissions/how-to-apply' },
    ],
  },
  {
    id: 'blog-mca-specializations',
    slug: 'lpu-online-mca-cloud-ai-cybersecurity-career-scope-2026',
    title: 'LPU Online MCA: AI, Cloud Computing & Cybersecurity Career Scope in 2026',
    excerpt:
      'Discover how hands-on coding labs, LinkedIn Learning tracks, and AICTE-approved specializations prepare MCA graduates for senior engineering roles.',
    seoTitle: 'LPU Online MCA 2026: Specializations & Fees | LPU Online',
    metaDescription:
      'Explore LPU Online MCA in ML & AI, Cloud Computing, Data Science, Full Stack & Cybersecurity. View fees, eligibility, and hiring partners.',
    focusKeywords: ['LPU Online MCA', 'Online MCA AI Cloud', 'MCA career scope India'],
    category: 'Computer Applications',
    author: 'Dr. Harpreet Singh Kang',
    publishedDate: 'Aug 29, 2026',
    updatedDate: 'Nov 12, 2026',
    readTime: '6 min read',
    featured: false,
    status: 'published',
    coverImage: '/assets/lpu-ref/career-growth-network.webp',
    coverImageAlt: 'Software engineering learner reviewing cloud computing growth metrics at LPU Online',
    robotsMeta: 'index, follow',
    schemaType: 'BlogPosting',
    sections: [
      {
        heading: '5 High-Demand Tech Specializations',
        body: 'Whether you want to build cloud-native backends or deploy production machine learning systems, LPU Online MCA combines core CS algorithms with dedicated practical labs.',
        bullets: [
          'Machine Learning & Artificial Intelligence',
          'Cloud Computing & Distributed Architecture',
          'Cybersecurity & Full Stack Web Development',
        ],
      },
      {
        heading: 'Career Pathways & Virtual Placement Support',
        body: 'Online MCA graduates gain access to simulated coding interviews, resume reviews, and virtual recruitment drives alongside complimentary LinkedIn Learning certifications.',
      },
    ],
    relatedPaths: [
      { label: 'Explore Online MCA Program', path: '/programs/mca' },
      { label: 'View Placement Support', path: '/admissions/placement-support' },
    ],
  },
];
