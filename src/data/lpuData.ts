export type ProgramCategory = 'PG' | 'UG' | 'Diploma';

export interface ProgramItem {
  id: string;
  category: ProgramCategory;
  shortCode: string;
  title: string;
  duration: string;
  semesters: number;
  feePerSem: number;
  lumpsumFee: number;
  specializationsCount?: number;
  specializations?: string[];
  eligibility: string;
  linkedinLearning: boolean;
  discipline: 'Management & Commerce' | 'Computer Applications & IT' | 'Science' | 'Arts';
  summary: string;
  highlights: string[];
  curriculumSample: { semester: string; courses: string[] }[];
  careerRoles: string[];
}

export interface RankingItem {
  id: string;
  organization: string;
  year: string;
  rankValue: string;
  rankUnit: string;
  scope: string;
  subBadge?: string;
  description: string;
  accentColor: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  role: string;
  department: string;
  credentials: string;
  focus: string;
  initials: string;
}

export interface TopperProfile {
  id: string;
  name: string;
  tgpa: string;
  program: string;
  batch: string;
  initials: string;
  quote: string;
}

export interface HiringPartner {
  name: string;
  sector: 'Tech & SaaS' | 'BFSI & FinTech' | 'EdTech & Travel' | 'Enterprise';
  tagline?: string;
}

export interface HeroSlide {
  id: string;
  label: string;
  kicker: string;
  headline: string;
  subheadline: string;
  deadlineLabel: string;
  deadlineValue: string;
  highlightStatLabel: string;
  highlightStat: string;
  ctaLabel: string;
  targetProgramId?: string;
  scholarshipMode?: 'standard' | 'jai-jawan' | 'student-grant';
}

export const TOP_NOTICES = [
  {
    id: 'ugc-equivalency',
    text: 'Click here to view UGC Equivalency Notice',
    tab: 'equivalency' as const,
  },
  {
    id: 'aicte-notice',
    text: 'UGC Notice on Non-Requirement of AICTE Approval',
    tab: 'aicte' as const,
  },
  {
    id: 'deadline-nov',
    text: "Application Deadline: 30th Nov '26 · January 2027 Session",
    tab: 'equivalency' as const,
  },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'winter-intake',
    label: 'Deadline 30 Nov',
    kicker: "Application Deadline: 30th Nov '26",
    headline: 'Before the winter sets in, set your learning plans in motion.',
    subheadline:
      'Earn the same UGC-entitled degree as on-campus graduates from NAAC A++ Lovely Professional University—built with live weekend faculty classes, flexible exam datesheets, and 400+ hours of recorded lectures.',
    deadlineLabel: 'Application Deadline',
    deadlineValue: '30 Nov 2026',
    highlightStatLabel: 'Semester Tuition Range',
    highlightStat: '₹14,400 – ₹40,400 / Sem',
    ctaLabel: 'Apply Now',
  },
  {
    id: 'career-turning-point',
    label: '20% Grant & EMI',
    kicker: 'Admissions Open · 20% Student Grant & No-Cost EMI',
    headline: 'Career Ka Turning Point — advance without pausing your work.',
    subheadline:
      'Unlock flexible degree pathways across MBA, MCA, M.Sc Data Science, BBA, and BCA with 20% Student Grant eligibility and structured No-Cost EMI options.',
    deadlineLabel: 'Financial Aid',
    deadlineValue: '20% Student Grant',
    highlightStatLabel: 'Flexible Payment',
    highlightStat: 'No-Cost EMI Available',
    ctaLabel: 'Apply Now',
    scholarshipMode: 'student-grant',
  },
  {
    id: 'linkedin-learning',
    label: 'LinkedIn Learning',
    kicker: 'Included Across LPU Online Programs',
    headline: 'All LPU Online programs now with access to LinkedIn Learning.',
    subheadline:
      'Pair your UGC-entitled university degree with industry-recognized LinkedIn Learning certifications in AI, Cloud, Corporate Finance, Product Management, and Leadership.',
    deadlineLabel: 'Skill Partner',
    deadlineValue: 'LinkedIn Learning',
    highlightStatLabel: 'Curriculum Bonus',
    highlightStat: 'Included at No Extra Cost',
    ctaLabel: 'Apply Now',
  },
  {
    id: 'jai-jawan',
    label: 'Jai Jawan 100%',
    kicker: 'Jai Jawan Scholarship · Armed & Paramilitary Forces',
    headline: '100% Scholarship for Defence and Paramilitary Forces personnel.',
    subheadline:
      'Dedicated 100% tuition scholarship on LPU Online UG & PG Programmes for active personnel serving in the Army, Navy, Air Force, CRPF, ITBP, BSF, and SSB.',
    deadlineLabel: 'Scholarship Waiver',
    deadlineValue: '100% Tuition Fee',
    highlightStatLabel: 'Eligible Services',
    highlightStat: 'Army, Navy, Air Force & CAPF',
    ctaLabel: 'Enquire Now',
    scholarshipMode: 'jai-jawan',
  },
  {
    id: 'head-start',
    label: 'Jan 2027 Session',
    kicker: 'Big Goals Deserve a Head Start · NAAC Grade A++',
    headline: 'Admissions open for the January 2027 academic session.',
    subheadline:
      'Join learners across India and abroad in NAAC A++ (3.68/4.00) accredited online programs backed by virtual placement drives and dedicated mentor support.',
    deadlineLabel: 'Next Session',
    deadlineValue: 'January 2027',
    highlightStatLabel: 'Global Standing',
    highlightStat: '4th in India · WURI 2026',
    ctaLabel: 'Apply Now',
  },
  {
    id: 'online-mba-emi',
    label: 'MBA ₹6,733/mo',
    kicker: 'Online MBA · 12 Industry Specializations',
    headline: 'Online MBA with LinkedIn Learning starting at ₹6,733 per month.',
    subheadline:
      'Master Finance, Marketing, Business Analytics, HRM, or International Business with No-Cost EMI plans and corporate capstone mentorship.',
    deadlineLabel: 'No-Cost EMI Starts At',
    deadlineValue: '₹6,733 / Month',
    highlightStatLabel: 'Semester Fee',
    highlightStat: '₹40,400 Per Sem',
    ctaLabel: 'Apply for Online MBA',
    targetProgramId: 'mba',
  },
];

export const TRUST_STRIP_ITEMS = [
  {
    label: 'NAAC Accreditation',
    value: 'Grade A++',
    detail: '3.68 / 4.00 CGPA Score',
  },
  {
    label: 'Statutory Entitlement',
    value: 'UGC-DEB',
    detail: 'Equivalent to On-Campus Degree',
  },
  {
    label: 'Global Standing',
    value: '4th in India',
    detail: 'THE World University Rankings 2027',
  },
  {
    label: 'Admissions Helpline',
    value: '01824-520001',
    detail: 'Mon–Sat · 9:00 AM to 6:00 PM IST',
  },
];

export const RANKINGS: RankingItem[] = [
  {
    id: 'wuri-2026',
    organization: 'WURI Rankings',
    year: '2026',
    rankValue: '4th',
    rankUnit: 'In India',
    scope: 'Amongst all Government & Private Universities in India',
    description:
      'The prestigious World University Rankings for Innovation (WURI) 2026 ranked LPU 4th in India across both government and private universities.',
    accentColor: '#E11D48',
  },
  {
    id: 'nirf-2025',
    organization: 'NIRF Rankings',
    year: '2025',
    rankValue: '31st',
    rankUnit: 'In India',
    scope: 'Ministry of Education, Government of India',
    description:
      'LPU achieved 31st rank nationally among all government and private universities in the NIRF Rankings 2025 released by the Ministry of Education.',
    accentColor: '#EA580C',
  },
  {
    id: 'the-2027',
    organization: 'THE World University Rankings',
    year: '2027',
    rankValue: '4th',
    rankUnit: 'In India',
    scope: 'Worldwide 501–550 Band (Govt. & Pvt.)',
    description:
      'Times Higher Education World University Rankings 2027 placed LPU 4th amongst top universities in India and in the 501–550 global band.',
    accentColor: '#2563EB',
  },
  {
    id: 'naac-app',
    organization: 'NAAC Accreditation',
    year: 'Cycle II',
    rankValue: 'A++',
    rankUnit: '3.68 / 4.00',
    scope: 'National Assessment & Accreditation Council',
    description:
      'Awarded the highest NAAC Grade A++ with an institutional score of 3.68 out of 4.00, reflecting academic rigor and student outcomes.',
    accentColor: '#EA580C',
  },
  {
    id: 'ugc-deb',
    organization: 'UGC-DEB Entitled',
    year: '2026–27',
    rankValue: '100%',
    rankUnit: 'Equivalent',
    scope: 'Regulation 22 · UGC (ODL & Online) Regulations',
    description:
      'Degrees earned through LPU Online carry full statutory equivalence to regular on-campus degrees for higher education and employment.',
    accentColor: '#0F766E',
  },
  {
    id: 'wes-recognized',
    organization: 'Global Recognition',
    year: 'Verified',
    rankValue: 'WES',
    rankUnit: 'Approved',
    scope: 'International Credential Evaluation Ready',
    description:
      'LPU Online transcripts and degrees are recognized by World Education Services (WES) for international careers and overseas admissions.',
    accentColor: '#4F46E5',
  },
];

export const PROGRAMS: ProgramItem[] = [
  {
    id: 'mba',
    category: 'PG',
    shortCode: 'MBA',
    title: 'Master of Business Administration',
    duration: '2 Years',
    semesters: 4,
    feePerSem: 40400,
    lumpsumFee: 145600,
    specializationsCount: 12,
    specializations: [
      'Finance',
      'Marketing',
      'Human Resource Management',
      'Data Science',
      'Operations Management',
      'International Business',
      'Digital Marketing',
      'Information Technology',
      'Banking & Financial Services',
      'Business Analytics',
      'Logistics & Supply Chain',
      'Hospital & Healthcare Management',
    ],
    eligibility: "Bachelor's degree in any discipline from a recognized university.",
    linkedinLearning: true,
    discipline: 'Management & Commerce',
    summary:
      'Industry-aligned postgraduate management degree featuring 12 high-growth specializations, real business case studies, and live corporate masterclasses.',
    highlights: [
      '12 career-focused specializations with dual elective flexibility',
      'Complimentary LinkedIn Learning subscription included',
      'Capstone project mentored by industry practitioners',
    ],
    curriculumSample: [
      {
        semester: 'Semester 1',
        courses: [
          'Financial Reporting, Statements & Analysis',
          'Managerial Economics',
          'Organizational Behaviour & Design',
          'Marketing Management',
        ],
      },
      {
        semester: 'Semester 2',
        courses: [
          'Corporate Finance & Valuation',
          'Business Analytics & Decision Modeling',
          'Operations & Supply Chain Strategy',
          'Human Resource Management',
        ],
      },
      {
        semester: 'Semester 3 & 4',
        courses: [
          'Strategic Management & Corporate Governance',
          'Specialization Core Electives (4 Courses)',
          'Industry Capstone Project & Viva Voce',
        ],
      },
    ],
    careerRoles: ['Management Consultant', 'Product Manager', 'Financial Analyst', 'Growth Lead'],
  },
  {
    id: 'mca',
    category: 'PG',
    shortCode: 'MCA',
    title: 'Master of Computer Applications',
    duration: '2 Years',
    semesters: 4,
    feePerSem: 32400,
    lumpsumFee: 116800,
    specializationsCount: 5,
    specializations: [
      'Data Science',
      'Machine Learning & AI',
      'Cybersecurity',
      'Full Stack Web Development',
      'Cloud Computing',
    ],
    eligibility: "BCA / B.Sc (CS/IT) or Bachelor's with Mathematics at 10+2 or graduation level.",
    linkedinLearning: true,
    discipline: 'Computer Applications & IT',
    summary:
      'AICTE-aligned postgraduate computing program designed for software engineers, cloud architects, and AI developers with hands-on virtual labs.',
    highlights: [
      '5 emerging technology specializations including ML & AI and Cloud',
      'Practical coding labs, Git workflows, and architecture reviews',
      'Complimentary LinkedIn Learning technical pathways',
    ],
    curriculumSample: [
      {
        semester: 'Semester 1',
        courses: [
          'Advanced Data Structures & Algorithms',
          'Modern Operating Systems & Linux',
          'Relational & NoSQL Database Systems',
          'Python Programming for Engineering',
        ],
      },
      {
        semester: 'Semester 2',
        courses: [
          'Full Stack Application Architecture',
          'Computer Networks & Cloud Foundations',
          'Software Engineering & Agile Delivery',
          'Discrete Mathematics & Applied Logic',
        ],
      },
      {
        semester: 'Semester 3 & 4',
        courses: [
          'Specialization Lab & Core Track',
          'Distributed Systems & DevOps',
          'Production Capstone Engineering Project',
        ],
      },
    ],
    careerRoles: ['Software Engineer', 'Cloud Solutions Architect', 'ML Engineer', 'Security Analyst'],
  },
  {
    id: 'msc-ds',
    category: 'PG',
    shortCode: 'M.Sc Data Science',
    title: 'Master of Science (Data Science)',
    duration: '2 Years',
    semesters: 4,
    feePerSem: 32400,
    lumpsumFee: 116800,
    eligibility: "Bachelor's degree with Statistics / Mathematics / Computer Science or Engineering.",
    linkedinLearning: true,
    discipline: 'Science',
    summary:
      'Rigorous quantitative graduate degree combining statistical inference, deep learning, big data engineering, and production model deployment.',
    highlights: [
      'Applied curriculum spanning Python, R, SQL, Spark, and PyTorch',
      'End-to-end statistical modeling and real-world dataset capstones',
      'Complimentary LinkedIn Learning data engineering tracks',
    ],
    curriculumSample: [
      {
        semester: 'Semester 1',
        courses: [
          'Probability & Statistical Inference',
          'Python & SQL for Data Engineering',
          'Linear Algebra for Machine Learning',
          'Exploratory Data Visualization',
        ],
      },
      {
        semester: 'Semester 2',
        courses: [
          'Supervised & Unsupervised Machine Learning',
          'Big Data Pipelines & Distributed Computing',
          'Time Series Forecasting',
          'Research Methodology',
        ],
      },
      {
        semester: 'Semester 3 & 4',
        courses: [
          'Deep Learning & Natural Language Processing',
          'MLOps & Model Deployment',
          'Thesis / Industry Data Science Capstone',
        ],
      },
    ],
    careerRoles: ['Data Scientist', 'Quantitative Analyst', 'BI Architect', 'AI Specialist'],
  },
  {
    id: 'mcom',
    category: 'PG',
    shortCode: 'M.Com',
    title: 'Master of Commerce',
    duration: '2 Years',
    semesters: 4,
    feePerSem: 19400,
    lumpsumFee: 70000,
    eligibility: "Bachelor's degree in Commerce, Management, or Economics.",
    linkedinLearning: true,
    discipline: 'Management & Commerce',
    summary:
      'Advanced postgraduate commerce curriculum covering corporate taxation, IFRS financial reporting, fintech compliance, and strategic accounting.',
    highlights: [
      'Aligned with modern corporate finance, GST, and audit standards',
      'Ideal foundation for CA, CMA, ACCA, and corporate finance roles',
      'Flexible online weekend seminars and recorded lectures',
    ],
    curriculumSample: [
      {
        semester: 'Semester 1',
        courses: [
          'Advanced Corporate Accounting',
          'Managerial Economics & Policy',
          'Corporate Legal Framework',
          'Statistical Analysis for Business',
        ],
      },
      {
        semester: 'Semester 2',
        courses: [
          'Direct & Indirect Tax Planning',
          'Financial Markets & Institutions',
          'Cost & Management Audit',
          'International Trade Operations',
        ],
      },
    ],
    careerRoles: ['Corporate Controller', 'Tax Consultant', 'Audit Manager', 'Financial Advisor'],
  },
  {
    id: 'msc-math',
    category: 'PG',
    shortCode: 'M.Sc Mathematics',
    title: 'Master of Science (Mathematics)',
    duration: '2 Years',
    semesters: 4,
    feePerSem: 19400,
    lumpsumFee: 70000,
    eligibility: "Bachelor's degree with Mathematics as a major subject.",
    linkedinLearning: false,
    discipline: 'Science',
    summary:
      'Pure and applied mathematical sciences spanning real & complex analysis, numerical computing, cryptography, and optimization theory.',
    highlights: [
      'Balanced theoretical rigor and computational problem solving',
      'Prepares learners for NET/GATE, research, and quantitative roles',
      'Guided faculty problem-solving sessions every weekend',
    ],
    curriculumSample: [
      {
        semester: 'Semester 1',
        courses: ['Real Analysis', 'Abstract Algebra', 'Ordinary Differential Equations', 'Topology'],
      },
      {
        semester: 'Semester 2',
        courses: ['Complex Analysis', 'Linear Programming & Optimization', 'Numerical Methods', 'Partial Differential Equations'],
      },
    ],
    careerRoles: ['Operations Researcher', 'Actuarial Analyst', 'Academic Lecturer', 'Quant Developer'],
  },
  {
    id: 'ma-english',
    category: 'PG',
    shortCode: 'M.A. Humanities',
    title: 'Master of Arts (English / History / Sociology / Pol. Sci.)',
    duration: '2 Years',
    semesters: 4,
    feePerSem: 16400,
    lumpsumFee: 59200,
    specializationsCount: 4,
    specializations: ['English', 'History', 'Sociology', 'Political Science'],
    eligibility: "Bachelor's degree in any discipline from a recognized university.",
    linkedinLearning: false,
    discipline: 'Arts',
    summary:
      'Comprehensive humanities and social science postgraduate programs tailored for civil services aspirants, educators, writers, and policy analysts.',
    highlights: [
      'Choice of 4 distinct humanities & social science streams',
      'Strong alignment with UPSC / State PSC analytical syllabi',
      'Digital library access to peer-reviewed journals and archives',
    ],
    curriculumSample: [
      {
        semester: 'Semester 1',
        courses: ['Foundations of Critical Theory / Historiography', 'Modern Indian Thought', 'Research Writing & Methodology'],
      },
      {
        semester: 'Semester 2',
        courses: ['Comparative Perspectives', 'Public Policy & Governance / Literary Criticism', 'Contemporary Global Studies'],
      },
    ],
    careerRoles: ['Policy Researcher', 'Editorial Lead', 'Civil Services Aspirant', 'Educator'],
  },
  {
    id: 'bba',
    category: 'UG',
    shortCode: 'BBA',
    title: 'Bachelor of Business Administration',
    duration: '3 Years',
    semesters: 6,
    feePerSem: 25400,
    lumpsumFee: 137000,
    specializationsCount: 4,
    specializations: ['General Management', 'Marketing', 'Finance', 'Digital Business'],
    eligibility: '10+2 pass in any stream from a recognized board.',
    linkedinLearning: true,
    discipline: 'Management & Commerce',
    summary:
      'Foundational undergraduate management degree building business fluency in finance, marketing, entrepreneurship, and digital operations.',
    highlights: [
      'Direct progression pathway into corporate roles or MBA',
      'Excel, business communication, and startup incubation workshops',
      'Complimentary LinkedIn Learning career skill certificates',
    ],
    curriculumSample: [
      {
        semester: 'Year 1',
        courses: ['Principles of Management', 'Financial Accounting', 'Business Economics', 'Business Communication'],
      },
      {
        semester: 'Year 2 & 3',
        courses: ['Corporate Finance', 'Consumer Behaviour', 'Entrepreneurship Development', 'Capstone Business Plan'],
      },
    ],
    careerRoles: ['Business Analyst', 'Marketing Associate', 'Operations Executive', 'Founder'],
  },
  {
    id: 'bca',
    category: 'UG',
    shortCode: 'BCA',
    title: 'Bachelor of Computer Applications',
    duration: '3 Years',
    semesters: 6,
    feePerSem: 25400,
    lumpsumFee: 137000,
    specializationsCount: 3,
    specializations: ['Software Engineering', 'Data Analytics', 'Cloud & Web Technologies'],
    eligibility: '10+2 pass in any stream from a recognized board.',
    linkedinLearning: true,
    discipline: 'Computer Applications & IT',
    summary:
      'Career-ready undergraduate software degree equipping 10+2 graduates with programming mastery in C++, Java, Python, SQL, and modern web frameworks.',
    highlights: [
      'Hands-on coding assignments and GitHub portfolio development',
      'Dedicated placement readiness & mock technical interviews',
      'Complimentary LinkedIn Learning developer courses',
    ],
    curriculumSample: [
      {
        semester: 'Year 1',
        courses: ['Programming in C & C++', 'Web Technologies (HTML, CSS, JS)', 'Database Management Systems', 'Computer Architecture'],
      },
      {
        semester: 'Year 2 & 3',
        courses: ['Data Structures & Java', 'Python & Data Analytics', 'Cloud Computing Essentials', 'Software Project'],
      },
    ],
    careerRoles: ['Junior Software Developer', 'QA Engineer', 'Web Developer', 'Database Administrator'],
  },
  {
    id: 'ba',
    category: 'UG',
    shortCode: 'B.A.',
    title: 'Bachelor of Arts (General)',
    duration: '3 Years',
    semesters: 6,
    feePerSem: 14400,
    lumpsumFee: 78000,
    eligibility: '10+2 pass in any stream from a recognized board.',
    linkedinLearning: false,
    discipline: 'Arts',
    summary:
      'Multidisciplinary undergraduate arts degree combining Political Science, History, Economics, Sociology, and English for broad analytical careers.',
    highlights: [
      'Flexible subject combinations suited for competitive exams',
      'Affordable semester structure with full e-library access',
      'Flexible exam datesheet scheduling via LPU LMS',
    ],
    curriculumSample: [
      {
        semester: 'Year 1',
        courses: ['English Communication', 'Indian Polity & Constitution', 'Microeconomics', 'History of Modern India'],
      },
      {
        semester: 'Year 2 & 3',
        courses: ['Public Administration', 'Sociological Perspectives', 'Macroeconomics', 'Research Seminar'],
      },
    ],
    careerRoles: ['Public Administration', 'Content Strategist', 'Social Sector Analyst', 'Civil Services'],
  },
  {
    id: 'dba',
    category: 'Diploma',
    shortCode: 'DBA',
    title: 'Diploma in Business Administration',
    duration: '1 Year',
    semesters: 2,
    feePerSem: 18400,
    lumpsumFee: 34800,
    eligibility: '10+2 pass from a recognized board.',
    linkedinLearning: true,
    discipline: 'Management & Commerce',
    summary:
      'Fast-track 1-year credential in core business operations, supervisory leadership, accounting fundamentals, and workplace communication.',
    highlights: [
      'Rapid 2-semester upskilling for working professionals',
      'Practical spreadsheets, CRM, and business writing modules',
      'Seamless credit pathway toward undergraduate management study',
    ],
    curriculumSample: [
      {
        semester: 'Semester 1',
        courses: ['Essentials of Management', 'Business Accounting Basics', 'Principles of Marketing'],
      },
      {
        semester: 'Semester 2',
        courses: ['Human Resource Practices', 'Business Ethics & Law', 'Applied Spreadsheet Analytics'],
      },
    ],
    careerRoles: ['Operations Coordinator', 'Sales Executive', 'Office Administrator'],
  },
  {
    id: 'dca',
    category: 'Diploma',
    shortCode: 'DCA',
    title: 'Diploma in Computer Applications',
    duration: '1 Year',
    semesters: 2,
    feePerSem: 18400,
    lumpsumFee: 34800,
    eligibility: '10+2 pass from a recognized board.',
    linkedinLearning: true,
    discipline: 'Computer Applications & IT',
    summary:
      'Practical 1-year computing diploma building fluency in office automation, relational databases, web authoring, and Python scripting.',
    highlights: [
      'Zero prior coding background required',
      'Project-driven assessments with recorded lab walkthroughs',
      'Complimentary LinkedIn Learning IT foundation courses',
    ],
    curriculumSample: [
      {
        semester: 'Semester 1',
        courses: ['Computer Fundamentals & OS', 'Office Productivity & Data Tools', 'Web Design Basics'],
      },
      {
        semester: 'Semester 2',
        courses: ['SQL & Database Design', 'Introduction to Python', 'Mini IT Application Project'],
      },
    ],
    careerRoles: ['IT Support Specialist', 'MIS Executive', 'Front-End Assistant'],
  },
];

export const FACULTY_MASTERS: FacultyMember[] = [
  {
    id: 'fac-1',
    name: 'Dr. Rajesh Verma',
    role: 'Professor & Senior Dean, Business',
    department: 'Mittal School of Business',
    credentials: 'Ph.D. Management · 22+ Yrs Experience',
    focus: 'Strategic Marketing & Consumer Analytics',
    initials: 'RV',
  },
  {
    id: 'fac-2',
    name: 'Dr. Harpreet Singh Kang',
    role: 'Professor of Computer Science',
    department: 'School of Computer Applications',
    credentials: 'Ph.D. AI & Distributed Systems · 18+ Yrs',
    focus: 'Cloud Architecture & Applied Machine Learning',
    initials: 'HK',
  },
  {
    id: 'fac-3',
    name: 'Prof. Anjali Mehta',
    role: 'Associate Dean, Online Pedagogy',
    department: 'Centre for Distance & Online Education',
    credentials: 'Ph.D. Finance · Corporate Advisory',
    focus: 'Corporate Valuation & FinTech Compliance',
    initials: 'AM',
  },
  {
    id: 'fac-4',
    name: 'Dr. Gurpreet Kaur',
    role: 'Lead Faculty, Data Science',
    department: 'School of Physical & Mathematical Sciences',
    credentials: 'Ph.D. Statistics · 15+ Yrs Research',
    focus: 'Statistical Inference & Predictive Modeling',
    initials: 'GK',
  },
];

export const BEYOND_DEGREE_BENEFITS = [
  {
    number: '01',
    title: 'Access to Exclusive Resources',
    points: [
      'Vast repository of online scholarly articles, case studies, and peer-reviewed journals',
      'Fulfill academic and research requirements through curated e-resources anytime',
    ],
  },
  {
    number: '02',
    title: 'Seminars & Workshops',
    points: [
      'Professional Enhancement Workshops and specialized technical seminars',
      'Learn directly from practitioners and gain current industry insights',
    ],
  },
  {
    number: '03',
    title: 'Webinars by Eminent Speakers',
    points: [
      'Educational perspectives grounded in real-world leadership experiences',
      'Broaden analytical thinking beyond standard textbook syllabi',
    ],
  },
  {
    number: '04',
    title: 'Mock Interviews',
    points: [
      'Structured 1-on-1 practice sessions to sharpen technical and behavioral responses',
      'Actionable rubric feedback before appearing in live recruitment drives',
    ],
  },
  {
    number: '05',
    title: 'Research Opportunities',
    points: [
      'Access institutional research frameworks and faculty co-authorship guidance',
      'Present papers at national and international academic symposia',
    ],
  },
  {
    number: '06',
    title: 'Incubation Centers',
    points: [
      'Provision for workspace, mentorship, and startup prototyping infrastructure',
      'Technology advisory and early-stage seed capital pathways for student founders',
    ],
  },
];

export const CAREER_PILLARS = [
  {
    id: 'placement',
    title: 'Placement Support',
    bullets: [
      'Virtual placement drives with top national and global recruiters',
      'Expert CV-building workshops and 1-on-1 career counseling',
      'Opportunities across corporate industries and flexible remote roles',
    ],
  },
  {
    id: 'readiness',
    title: 'Industry Readiness',
    bullets: [
      'Masterclasses & bootcamps to sharpen domain-specific skills',
      'Hands-on training in Excel, executive presentations, and digital tools',
      'Direct insights from industry leaders and accomplished alumni',
    ],
  },
  {
    id: 'interview',
    title: 'Interview Preparation',
    bullets: [
      'Simulated mock interviews with structured recruiter feedback',
      'Soft skills training in executive communication and leadership',
      'Targeted preparation for technical, case, and HR interview rounds',
    ],
  },
  {
    id: 'network',
    title: 'Career Growth Network',
    bullets: [
      'Alumni & corporate connections across 600+ recruiting organizations',
      'Ongoing mentorship from experienced domain professionals',
      'Career transition guidance and alumni support after graduation',
    ],
  },
];

export const HIRING_PARTNERS: HiringPartner[] = [
  { name: 'Zielhoch', sector: 'Enterprise' },
  { name: 'Blue Tea', sector: 'Enterprise' },
  { name: 'Heleum', sector: 'BFSI & FinTech' },
  { name: 'InternsElite', sector: 'EdTech & Travel' },
  { name: 'Cvent', sector: 'Tech & SaaS' },
  { name: 'Leverage Edu', sector: 'EdTech & Travel' },
  { name: 'Agile Capital Services', sector: 'BFSI & FinTech' },
  { name: 'DeltaX', sector: 'Tech & SaaS' },
  { name: 'VFN Group', sector: 'BFSI & FinTech' },
  { name: 'Axis Bank', sector: 'BFSI & FinTech' },
  { name: 'Vidhyashala', sector: 'EdTech & Travel' },
  { name: 'Cashinvoice', sector: 'BFSI & FinTech' },
  { name: 'Codeyoung', sector: 'EdTech & Travel' },
  { name: 'Bajaj Finserv', sector: 'BFSI & FinTech' },
  { name: 'Internz Valley', sector: 'EdTech & Travel' },
  { name: 'EaseMyTrip', sector: 'EdTech & Travel' },
  { name: 'Amazon.in', sector: 'Tech & SaaS' },
  { name: 'Edumind Learning', sector: 'EdTech & Travel' },
];

export const TOPPERS: TopperProfile[] = [
  {
    id: 'top-1',
    name: 'Ananya Sharma',
    tgpa: '9.00',
    program: 'Master of Computer Applications',
    batch: 'Batch 2025',
    initials: 'AS',
    quote: 'Recorded lectures and flexible datesheets allowed me to balance a full-time engineering role while scoring a 9.00 TGPA.',
  },
  {
    id: 'top-2',
    name: 'Nandini Gupta',
    tgpa: '9.00',
    program: 'Master of Computer Applications',
    batch: 'Batch 2025',
    initials: 'NG',
    quote: 'Weekend live faculty clinics clarified complex algorithms and helped me transition into a backend product role.',
  },
  {
    id: 'top-3',
    name: 'Vanshika Jaitik',
    tgpa: '8.83',
    program: 'Master of Computer Applications',
    batch: 'Batch 2025',
    initials: 'VJ',
    quote: 'The structured LMS roadmap and mock technical interviews gave me clarity and confidence during campus placement drives.',
  },
  {
    id: 'top-4',
    name: 'Sandeep Rawat',
    tgpa: '8.83',
    program: 'Master of Computer Applications',
    batch: 'Batch 2025',
    initials: 'SR',
    quote: 'LinkedIn Learning pathways alongside core MCA labs bridged the gap between academic theory and cloud production skills.',
  },
  {
    id: 'top-5',
    name: 'Raghav Malhotra',
    tgpa: '9.12',
    program: 'Master of Business Administration',
    batch: 'Batch 2025',
    initials: 'RM',
    quote: 'Case-based finance seminars and mentor feedback transformed how I lead quarterly planning at my company.',
  },
  {
    id: 'top-6',
    name: 'Meera Krishnan',
    tgpa: '8.95',
    program: 'Master of Science (Data Science)',
    batch: 'Batch 2025',
    initials: 'MK',
    quote: 'Every statistical modeling assignment had practical datasets and thorough faculty review—never felt isolated studying online.',
  },
];

export const SAMPLE_DATESHEET_COURSES = [
  { code: 'CAP-501', name: 'Advanced Data Structures', defaultSlot: 'Sat · 10:00 AM' },
  { code: 'CAP-504', name: 'Cloud & Distributed Systems', defaultSlot: 'Sun · 02:00 PM' },
  { code: 'MGN-512', name: 'Corporate Strategy & Analytics', defaultSlot: 'Sat · 04:00 PM' },
];

export const DATESHEET_SLOTS = [
  'Sat · 10:00 AM',
  'Sat · 04:00 PM',
  'Sun · 10:00 AM',
  'Sun · 02:00 PM',
  'Wed · 07:00 PM',
];

export const FAQS = [
  {
    q: 'Are LPU Online degrees valid for government jobs and higher studies?',
    a: 'Yes. Under UGC (Open and Distance Learning Programmes and Online Programmes) Regulations, degrees awarded through LPU Online are treated as equivalent to regular on-campus degrees of Lovely Professional University for employment and higher education in India and abroad.',
  },
  {
    q: 'How does the "Draw Your Datesheet" feature work?',
    a: 'Prior to end-term examinations, learners log into the LPU Online LMS and select preferred exam dates and time slots from available windows—giving working professionals control over their schedule.',
  },
  {
    q: 'What is DEB-ID and why is it required during admission?',
    a: 'DEB-ID is a mandatory unique student identifier issued through the UGC Distance Education Bureau portal using your Academic Bank of Credits (ABC ID). Our admission counselors guide applicants through generating it in under 5 minutes.',
  },
  {
    q: 'Are EMI or semester-wise fee payment options available?',
    a: 'Yes. Students can pay semester-by-semester or choose annual/lump-sum fee plans with additional fee benefits, as well as zero-cost monthly EMI plans through approved financing partners.',
  },
];
