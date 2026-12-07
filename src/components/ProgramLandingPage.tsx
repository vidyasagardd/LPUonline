import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  IndianRupee,
  Maximize2,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FACULTY_MASTERS,
  OFFICIAL_DEGREE_HIGHLIGHTS,
  OFFICIAL_PROGRAM_FAQS,
  OFFICIAL_PROGRAM_USPS,
  PROGRAMS,
  ProgramItem,
  getOfficialWhyLpuReasons,
} from '../data/lpuData';
import { SubmittedApplication } from './Modals';
import { buildSmsUrl, buildWhatsAppUrl } from '../utils/messaging';
import { UNIVERSITY_IDENTITY } from '../lib/supabase';
import { submitLeadToSupabase } from '../services/leadsService';

interface ProgramLandingPageProps {
  program: ProgramItem;
  onNavigate: (path: string) => void;
  onApplyClick: (
    programId?: string,
    scholarshipMode?: 'standard' | 'jai-jawan' | 'student-grant'
  ) => void;
  onSubmittedLead: (app: SubmittedApplication) => void;
}

const HIRING_PARTNER_LOGOS = [
  { id: 'hcltech', name: 'HCLTech', src: '/assets/lpu-ref/hcltech.webp' },
  { id: 'amazon', name: 'Amazon', src: '/assets/lpu-ref/amazon.webp' },
  { id: 'axis-bank', name: 'Axis Bank', src: '/assets/lpu-ref/axis-bank.webp' },
  { id: 'myntra', name: 'Myntra', src: '/assets/lpu-ref/myntra.webp' },
  { id: 'hdfc-bank', name: 'HDFC Bank', src: '/assets/lpu-ref/hdfc-bank.webp' },
  { id: 'yatra', name: 'Yatra', src: '/assets/lpu-ref/yatra.webp' },
];

export const ProgramLandingPage: React.FC<ProgramLandingPageProps> = ({
  program,
  onNavigate,
  onApplyClick,
  onSubmittedLead,
}) => {
  const [activeSemIdx, setActiveSemIdx] = useState(0);
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>(
    program.specializations?.[0] || ''
  );

  // Official Fee & Eligibility Interactive Tabs
  const [feeEligTab, setFeeEligTab] = useState<'fee' | 'eligibility'>('fee');
  const [applicantType, setApplicantType] = useState<'indian' | 'international'>('indian');
  const [paymentPref, setPaymentPref] = useState<'emi' | 'standard'>('emi');
  const [feeType, setFeeType] = useState<'semester' | 'lumpsum'>('semester');

  // Degree Preview & FAQ Accordions
  const [degreeLightboxOpen, setDegreeLightboxOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Direct Database Lead Form State (Hero)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredSpec, setPreferredSpec] = useState(program.specializations?.[0] || '');
  const [formError, setFormError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<SubmittedApplication | null>(null);
  const [submittingLead, setSubmittingLead] = useState(false);

  const examFee = program.examFeePerSem ?? 2000;
  const registrationFee = program.registrationFee ?? 1000;
  const actualSemFee = program.actualFeePerSem ?? Math.round((program.feePerSem - examFee) / 0.8 + examFee);
  const actualLumpsumFee = actualSemFee * program.semesters;
  const applicableFeeDisplay =
    applicantType === 'indian'
      ? feeType === 'semester'
        ? program.feePerSem
        : program.lumpsumFee
      : feeType === 'semester'
        ? program.intlFeePerSemUsd ?? 1600
        : (program.intlFeePerSemUsd ?? 1600) * program.semesters;
  const actualFeeDisplay =
    applicantType === 'indian'
      ? feeType === 'semester'
        ? actualSemFee
        : actualLumpsumFee
      : Math.round((program.intlFeePerSemUsd ?? 1600) * 1.15) *
        (feeType === 'semester' ? 1 : program.semesters);

  const monthlyEmi6 = Math.round(program.feePerSem / 6);
  const monthlyEmi12 = Math.round((program.feePerSem * 2) / 12);

  const otherPrograms = useMemo(
    () => PROGRAMS.filter((p) => p.id !== program.id).slice(0, 4),
    [program.id]
  );

  const whyLpuReasons = useMemo(
    () => getOfficialWhyLpuReasons(program.title, program.shortCode),
    [program.title, program.shortCode]
  );

  const curriculumSemesters = useMemo(() => {
    if (program.curriculumDetails && program.curriculumDetails.length > 0) {
      return program.curriculumDetails;
    }
    return program.curriculumSample.map((s) => ({
      semester: s.semester,
      courses: s.courses.map((courseName, idx) => ({
        code: `${program.shortCode.replace(/[^A-Z]/gi, '').slice(0, 3).toUpperCase() || 'LPU'}-${101 + idx}`,
        name: courseName,
        type: 'Core' as const,
        note: undefined,
      })),
    }));
  }, [program]);

  const eligibilityList =
    program.eligibilityPoints && program.eligibilityPoints.length > 0
      ? program.eligibilityPoints
      : [
          program.eligibility,
          'Applicants awaiting final-year qualifying results may apply provisionally subject to verification deadlines.',
          'Minimum eligibility criteria and admission rules are governed by Lovely Professional University and UGC-DEB guidelines.',
        ];

  const sectionAnchors = useMemo(
    () => [
      ...(program.specializations && program.specializations.length > 0
        ? [{ label: 'Specializations', id: 'specializations' }]
        : []),
      { label: 'Why LPU Online', id: 'whylpuonline' },
      { label: 'Fee & Eligibility', id: 'fee-eligibility' },
      { label: 'Program USPs', id: 'program-usps' },
      { label: 'Curriculum', id: 'curriculum' },
      { label: 'Instructors', id: 'instructors' },
      { label: 'Degree Sample', id: 'degree' },
      { label: 'Careers', id: 'career-placements' },
      { label: 'FAQs', id: 'faq' },
    ],
    [program.specializations]
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleQuickLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingLead) return;
    setFormError('');
    setSubmittingLead(true);

    const courseSummary = preferredSpec
      ? `${program.shortCode} — ${program.title} (${preferredSpec})`
      : `${program.shortCode} — ${program.title}`;

    const res = await submitLeadToSupabase({
      studentName: fullName.trim(),
      email: email.trim(),
      phone,
      course: courseSummary,
      city: applicantType === 'international' ? 'International Applicant' : 'India',
      universityName: UNIVERSITY_IDENTITY.universityName,
      universitySlug: UNIVERSITY_IDENTITY.websiteId,
      sourceType: 'landing_page',
      sourcePage: `/programs/${program.id}`,
      formName: `${program.shortCode} Course Page Direct Enquiry`,
    });

    setSubmittingLead(false);

    if (!res.ok) {
      setFormError(res.message);
      return;
    }

    const record: SubmittedApplication = {
      referenceId: res.referenceId,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.replace(/\D/g, ''),
      programId: program.id,
      state: `${program.shortCode} Official Course Page`,
      submittedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    onSubmittedLead(record);
    setSubmittedRecord(record);
    setFullName('');
    setEmail('');
    setPhone('');
  };

  return (
    <div className="bg-white text-zinc-900">
      {/* Breadcrumb Strip */}
      <div className="border-b border-zinc-200 bg-zinc-50">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 text-xs text-zinc-600">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hover:text-[#F37321] cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  program.category === 'PG'
                    ? '/admissions/post-graduate-admissions'
                    : program.category === 'UG'
                      ? '/admissions/under-graduate-admissions'
                      : '/admissions/diploma-admissions'
                )
              }
              className="hover:text-[#F37321] cursor-pointer"
            >
              {program.category} Programs
            </button>
            <span>/</span>
            <span className="font-semibold text-zinc-950">Online {program.shortCode}</span>
          </nav>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 font-semibold text-zinc-700 hover:text-[#F37321] cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </button>
        </div>
      </div>

      {/* Official Course Hero Banner + Direct Supabase Lead Capture Form */}
      <section className="py-10 lg:py-14 bg-gradient-to-br from-[#1f202e] via-[#272839] to-[#171824] text-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              {/* Unboxed Editorial Recognition Line */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-orange-300">
                <span>{program.category} Degree · UGC-DEB Entitled</span>
                <span aria-hidden="true" className="text-zinc-500">
                  ·
                </span>
                <span className="text-zinc-200">NAAC Grade A++ (3.68 / 4.00)</span>
                {program.linkedinLearning && (
                  <>
                    <span aria-hidden="true" className="text-zinc-500">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-sky-300">
                      <Sparkles className="w-3.5 h-3.5" />
                      Now With LinkedIn Learning*
                    </span>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight [text-wrap:balance]">
                Online {program.shortCode}{' '}
                <span className="text-[#F37321]">({program.title})</span>
              </h1>

              <p className="text-sm sm:text-[15.5px] text-zinc-200 leading-relaxed max-w-2xl">
                {program.summary}
              </p>

              {/* Official Quick Stats Row (Fee, Duration, Commitment, Model) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="bg-white/10 border border-white/15 rounded-lg p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                    <IndianRupee className="w-3.5 h-3.5 text-[#F37321]" />
                    <span>Fee</span>
                  </div>
                  <p className="font-display text-base font-bold mt-1 tabular-nums">
                    ₹{program.feePerSem.toLocaleString('en-IN')}/Sem.
                  </p>
                  <p className="text-[11px] text-emerald-300">No-Cost EMI available</p>
                </div>

                <div className="bg-white/10 border border-white/15 rounded-lg p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                    <Clock className="w-3.5 h-3.5 text-[#F37321]" />
                    <span>Duration</span>
                  </div>
                  <p className="font-display text-base font-bold mt-1">{program.duration}</p>
                  <p className="text-[11px] text-zinc-300">Total of {program.semesters} semesters</p>
                </div>

                <div className="bg-white/10 border border-white/15 rounded-lg p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                    <Award className="w-3.5 h-3.5 text-[#F37321]" />
                    <span>Commitment</span>
                  </div>
                  <p className="font-display text-base font-bold mt-1">
                    {program.commitment || '8-10 hrs/wk'}
                  </p>
                  <p className="text-[11px] text-zinc-300">
                    {program.credits ? `${program.credits} Credits` : 'Credit-backed'}
                  </p>
                </div>

                <div className="bg-white/10 border border-white/15 rounded-lg p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                    <GraduationCap className="w-3.5 h-3.5 text-[#F37321]" />
                    <span>Delivery Model</span>
                  </div>
                  <p className="font-display text-sm font-bold mt-1 leading-snug">
                    {program.deliveryModel || 'LIVE + Recorded'}
                  </p>
                  <p className="text-[11px] text-zinc-300">Weekend Faculty Classes</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onApplyClick(program.id, 'standard')}
                  className="bg-[#F37321] hover:bg-[#dc6214] text-white font-semibold px-6 py-3 rounded-lg text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  Apply Now for {program.shortCode}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('degree')}
                  className="bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold px-5 py-3 rounded-lg text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  View Sample Degree
                </button>
                <button
                  type="button"
                  onClick={() => onApplyClick(program.id, 'student-grant')}
                  className="bg-transparent hover:bg-white/10 text-orange-300 border border-orange-400/40 font-semibold px-4 py-3 rounded-lg text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  20% Student Grant
                </button>
              </div>
            </div>

            {/* Right: Lead Capture Form -> Saves Directly to Supabase leads Table */}
            <div className="lg:col-span-5">
              <div className="bg-white text-zinc-900 rounded-xl p-6 shadow-2xl border border-zinc-200">
                <span className="inline-block text-xs font-semibold text-[#F37321]">
                  January 2027 Session · Batches Open
                </span>
                <h2 className="font-display text-xl font-bold text-zinc-950 mt-1">
                  Apply / Download {program.shortCode} Brochure
                </h2>
                <p className="text-xs text-zinc-600 mt-1">
                  Get fee waiver details, No-Cost EMI breakdown, and full syllabus guidance.
                </p>

                {submittedRecord ? (
                  <div className="mt-5 p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Application Recorded ({submittedRecord.referenceId})</span>
                    </div>
                    <p className="text-xs text-zinc-700 leading-relaxed">
                      Thank you, <strong>{submittedRecord.fullName}</strong>. Your enquiry for{' '}
                      <strong>{program.title}</strong> is saved and our admission counselor will call{' '}
                      <span className="tabular-nums">{submittedRecord.phone}</span> shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedRecord(null)}
                      className="text-xs font-semibold text-[#F37321] hover:underline cursor-pointer"
                    >
                      Submit another enquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleQuickLead} className="mt-4 space-y-3" noValidate>
                    {formError && (
                      <div
                        role="alert"
                        className="p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md"
                      >
                        {formError}
                      </div>
                    )}
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name *"
                      className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#F37321]"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address *"
                      className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#F37321]"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-Digit Mobile Number *"
                      className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#F37321]"
                    />
                    {program.specializations && program.specializations.length > 0 && (
                      <select
                        aria-label="Preferred specialization"
                        value={preferredSpec}
                        onChange={(e) => setPreferredSpec(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-md bg-white text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#F37321]"
                      >
                        {program.specializations.map((spec) => (
                          <option key={spec} value={spec}>
                            Specialization: {spec}
                          </option>
                        ))}
                      </select>
                    )}
                    <button
                      type="submit"
                      disabled={submittingLead}
                      className="w-full py-3 bg-[#F37321] hover:bg-[#dc6214] disabled:opacity-60 text-white font-semibold text-sm rounded-md transition-colors cursor-pointer"
                    >
                      {submittingLead ? 'Submitting...' : `Apply Now & Get ${program.shortCode} Details`}
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-zinc-200">
                  <a
                    href={buildWhatsAppUrl({
                      studentName: fullName,
                      programTitle: program.title,
                      query: `Interested in Online ${program.shortCode} fees and admission.`,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-[#25D366] hover:bg-[#1ebe5d] rounded-md whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                  <a
                    href={buildSmsUrl({
                      studentName: fullName,
                      programTitle: program.title,
                      query: `Interested in Online ${program.shortCode} fees and admission.`,
                    })}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-md whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#F37321]" />
                    Normal SMS
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Official Sticky Quick-Jump Navigation Strip */}
      <div className="border-b border-zinc-200 bg-white sticky top-[68px] sm:top-[74px] z-30 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 overflow-x-auto">
          <nav
            aria-label="Course Sections"
            className="flex items-center gap-1 sm:gap-2 py-2.5 text-xs sm:text-[13px] font-semibold text-zinc-700"
          >
            {sectionAnchors.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="px-3 py-1.5 rounded-md hover:bg-orange-50 hover:text-[#F37321] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {sec.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Section 1: Specializations (Single / Dual) */}
      {program.specializations && program.specializations.length > 0 && (
        <section id="specializations" className="py-12 lg:py-16 bg-zinc-50 border-b border-zinc-200 scroll-mt-28">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-[32px] text-zinc-800 leading-tight">
                  <span className="border-b-[3px] border-[#f58225] pb-1 inline-block font-normal tracking-tight mr-2">
                    Specializations
                  </span>
                  <span className="font-bold tracking-tight">
                    ({program.id === 'mba' ? 'Single / Dual' : `${program.specializations.length} Electives`})
                  </span>
                </h2>
                <p className="text-sm text-zinc-600 mt-3 max-w-3xl leading-relaxed">
                  {program.id === 'mba'
                    ? 'LPU Online offers both Single and Dual Specialization options in Online MBA across 12 industry-aligned tracks. Select a track below to apply with your preferred specialization.'
                    : `Choose from ${program.specializations.length} career-aligned specialization pathways inside Online ${program.shortCode}.`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onApplyClick(program.id, 'standard')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F37321] hover:bg-[#dc6214] text-white text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Apply With Selected Track
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-7">
              {program.specializations.map((spec, idx) => {
                const isSelected = selectedSpecialization === spec;
                return (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => {
                      setSelectedSpecialization(spec);
                      setPreferredSpec(spec);
                    }}
                    className={`text-left rounded-xl p-4 border transition-all flex items-center gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-orange-50/70 border-[#F37321] shadow-xs'
                        : 'bg-white border-zinc-200 hover:border-orange-300'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                        isSelected
                          ? 'bg-[#F37321] text-white'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-semibold text-zinc-900 leading-snug">
                      {spec}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section 2: 5 Reasons Why LPU Online Offers the Best Online Program */}
      <section id="whylpuonline" className="py-12 lg:py-16 bg-white border-b border-zinc-200 scroll-mt-28">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl sm:text-[32px] text-zinc-800 leading-tight [text-wrap:balance]">
            <span className="border-b-[3px] border-[#f58225] pb-1 inline-block font-normal tracking-tight mr-2">
              5 Reasons Why LPU Online
            </span>
            <span className="font-bold tracking-tight">
              Offers the Best Online {program.shortCode} Program in India
            </span>
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 mt-9 items-center">
            <ul className="lg:col-span-7 space-y-6">
              {whyLpuReasons.map((reason) => (
                <li key={reason.num} className="flex items-start gap-5">
                  <span
                    className="font-display text-[54px] sm:text-[64px] leading-none font-bold text-white shrink-0 select-none tabular-nums"
                    style={{
                      WebkitTextStrokeWidth: '1.5px',
                      WebkitTextStrokeColor: '#f58220',
                    }}
                  >
                    {reason.num}
                  </span>
                  <div className="pt-1">
                    <h3 className="font-display text-lg font-bold text-zinc-900">
                      {reason.title}
                    </h3>
                    <p className="text-sm text-zinc-600 mt-1 leading-relaxed">
                      {reason.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-[440px] rounded-2xl bg-zinc-50 border border-zinc-200 p-4">
                <img
                  src="/assets/lpu-ref/lpu-degree-showcase.png"
                  alt={`Why LPU Online Offers the Best Online ${program.shortCode} Program`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Official Fee & Eligibility Interactive Section */}
      <section id="fee-eligibility" className="py-12 lg:py-16 bg-zinc-50 border-b border-zinc-200 scroll-mt-28">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-[32px] text-zinc-800 leading-tight">
              <span className="border-b-[3px] border-[#f58225] pb-1 inline-block font-normal tracking-tight mr-2">
                Fee &amp;
              </span>
              <span className="font-bold tracking-tight">Eligibility</span>
            </h2>

            {/* Primary Switch: Fee vs Eligibility */}
            <div
              role="tablist"
              aria-label="Fee and Eligibility Switch"
              className="inline-flex bg-white border border-zinc-200 rounded-lg p-1 self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={feeEligTab === 'fee'}
                onClick={() => setFeeEligTab('fee')}
                className={`px-5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  feeEligTab === 'fee'
                    ? 'bg-[#F37321] text-white'
                    : 'text-zinc-700 hover:text-zinc-950'
                }`}
              >
                Fee Structure
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={feeEligTab === 'eligibility'}
                onClick={() => setFeeEligTab('eligibility')}
                className={`px-5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  feeEligTab === 'eligibility'
                    ? 'bg-[#F37321] text-white'
                    : 'text-zinc-700 hover:text-zinc-950'
                }`}
              >
                Eligibility Criteria
              </button>
            </div>
          </div>

          {feeEligTab === 'fee' ? (
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left 8 Cols: Official Interactive Fee Estimator */}
              <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col justify-between">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <p className="text-xs font-semibold text-zinc-500 mb-2">
                        Applicant Type
                      </p>
                      <div className="inline-flex w-full bg-zinc-100 p-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setApplicantType('indian')}
                          className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                            applicantType === 'indian'
                              ? 'bg-white text-zinc-950 shadow-xs'
                              : 'text-zinc-600'
                          }`}
                        >
                          Indian
                        </button>
                        <button
                          type="button"
                          onClick={() => setApplicantType('international')}
                          className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                            applicantType === 'international'
                              ? 'bg-white text-zinc-950 shadow-xs'
                              : 'text-zinc-600'
                          }`}
                        >
                          International
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-zinc-500 mb-2">
                        Payment Preference
                      </p>
                      <div className="inline-flex w-full bg-zinc-100 p-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setPaymentPref('emi')}
                          className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                            paymentPref === 'emi'
                              ? 'bg-white text-zinc-950 shadow-xs'
                              : 'text-zinc-600'
                          }`}
                        >
                          No-Cost EMI
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentPref('standard')}
                          className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                            paymentPref === 'standard'
                              ? 'bg-white text-zinc-950 shadow-xs'
                              : 'text-zinc-600'
                          }`}
                        >
                          Standard
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-zinc-500 mb-2">Fee Type</p>
                      <div className="inline-flex w-full bg-zinc-100 p-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setFeeType('semester')}
                          className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                            feeType === 'semester'
                              ? 'bg-white text-zinc-950 shadow-xs'
                              : 'text-zinc-600'
                          }`}
                        >
                          Semester
                        </button>
                        <button
                          type="button"
                          onClick={() => setFeeType('lumpsum')}
                          className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                            feeType === 'lumpsum'
                              ? 'bg-white text-zinc-950 shadow-xs'
                              : 'text-zinc-600'
                          }`}
                        >
                          Lumpsum
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Fee Result Box */}
                  <div className="bg-orange-50/70 border border-orange-200 rounded-xl p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-zinc-600">
                          Actual Fee:{' '}
                          <span className="line-through text-zinc-500 tabular-nums">
                            {applicantType === 'indian'
                              ? `Rs. ${actualFeeDisplay.toLocaleString('en-IN')}`
                              : `$${actualFeeDisplay.toLocaleString('en-US')}`}
                          </span>
                        </p>
                        <div className="mt-1 flex items-baseline gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-zinc-800">
                            Applicable Fee:
                          </span>
                          <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#F37321] tabular-nums">
                            {applicantType === 'indian'
                              ? `Rs. ${applicableFeeDisplay.toLocaleString('en-IN')}`
                              : `$${applicableFeeDisplay.toLocaleString('en-US')}`}
                          </span>
                          <span className="text-xs font-semibold text-zinc-600">
                            {feeType === 'semester' ? '/ Semester' : 'Total Program Fee'}
                          </span>
                        </div>
                        {applicantType === 'indian' && paymentPref === 'emi' && (
                          <p className="text-xs font-semibold text-emerald-700 mt-1.5 tabular-nums">
                            No-Cost EMI Option: Rs. {monthlyEmi6.toLocaleString('en-IN')}/mo (6
                            months) or Rs. {monthlyEmi12.toLocaleString('en-IN')}/mo (12 months)
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onApplyClick(program.id, 'standard')}
                          className="px-5 py-2.5 bg-[#F37321] hover:bg-[#dc6214] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          APPLY NOW
                        </button>
                        <a
                          href="tel:01824520001"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-zinc-300 hover:border-[#F37321] text-zinc-800 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap"
                        >
                          <PhoneCall className="w-3.5 h-3.5 text-[#F37321]" />
                          Call Now
                        </a>
                      </div>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-orange-200/70 space-y-1 text-xs text-zinc-600">
                      <p>
                        · Applicable for applicants from India, Sri Lanka, Bhutan, Nepal, Bangladesh, and Afghanistan.
                      </p>
                      <p>
                        · Includes examination fee of ₹{examFee.toLocaleString('en-IN')} per semester and excludes initial non-refundable registration fee of ₹{registrationFee.toLocaleString('en-IN')}.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 4 Cols: Institutional Achievement Scholarship Card */}
              <div className="lg:col-span-4 bg-[#232433] text-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-[#F37321]">
                    Merit, Sports &amp; Defence Grants
                  </span>
                  <h3 className="font-display text-xl font-bold mt-2 leading-snug">
                    Your achievement can fund your upskilling dreams
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 mt-3 leading-relaxed">
                    Applicants with verifiable National/International achievements in Sports, R&amp;D, Social Science, Cultural, or active Defence/CAPF service can qualify for up to 100% tuition grant.
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/15 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => onApplyClick(program.id, 'student-grant')}
                    className="w-full py-2.5 px-4 bg-[#F37321] hover:bg-[#dc6214] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Apply With 20% Student Grant
                  </button>
                  <button
                    type="button"
                    onClick={() => onApplyClick(program.id, 'jai-jawan')}
                    className="w-full py-2.5 px-4 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Check 100% Jai Jawan Scholarship
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-8 bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-xs">
              <h3 className="font-display text-lg sm:text-xl font-bold text-zinc-950">
                Eligibility Criteria for Online {program.shortCode} ({program.title})
              </h3>
              <ul className="mt-5 space-y-3.5">
                {eligibilityList.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm sm:text-base text-zinc-700">
                    <Check
                      className="w-5 h-5 text-[#F37321] shrink-0 mt-0.5 stroke-[2.25]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-5 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-zinc-500">
                  Note: All LPU Online programs are delivered in English medium (except select Hindi electives in BA).
                </p>
                <button
                  type="button"
                  onClick={() => onApplyClick(program.id, 'standard')}
                  className="px-5 py-2.5 bg-[#F37321] hover:bg-[#dc6214] text-white text-xs sm:text-sm font-semibold rounded-lg cursor-pointer"
                >
                  Check Eligibility &amp; Apply Now
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 4: Online Program USPs */}
      <section id="program-usps" className="py-12 lg:py-16 bg-white border-b border-zinc-200 scroll-mt-28">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl sm:text-[32px] text-zinc-800 leading-tight">
            <span className="border-b-[3px] border-[#f58225] pb-1 inline-block font-normal tracking-tight mr-2">
              Online {program.shortCode} Degree
            </span>
            <span className="font-bold tracking-tight">Program USPs</span>
          </h2>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {OFFICIAL_PROGRAM_USPS.map((usp, idx) => (
              <div
                key={usp.title}
                className="bg-zinc-50 border border-zinc-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-[#F37321] tabular-nums">
                    0{idx + 1}.
                  </span>
                  <h3 className="font-display text-lg font-bold text-zinc-950 mt-1.5">
                    {usp.title}
                  </h3>
                  <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                    {usp.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Curriculum Structure with Course Codes & Notes */}
      <section id="curriculum" className="py-12 lg:py-16 bg-zinc-50 border-b border-zinc-200 scroll-mt-28">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-[32px] text-zinc-800 leading-tight">
                <span className="border-b-[3px] border-[#f58225] pb-1 inline-block font-normal tracking-tight mr-2">
                  Curriculum
                </span>
                <span className="font-bold tracking-tight">Structure</span>
              </h2>
              <p className="text-sm text-zinc-600 mt-3">
                Credit-backed academic structure featuring Core courses, Discipline Specific Electives (DSE), Generic Electives (GE), and live faculty clinics.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {curriculumSemesters.map((sem, idx) => (
                <button
                  key={sem.semester}
                  type="button"
                  onClick={() => setActiveSemIdx(idx)}
                  className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                    activeSemIdx === idx
                      ? 'bg-[#F37321] text-white'
                      : 'bg-white border border-zinc-200 text-zinc-700 hover:border-[#F37321]'
                  }`}
                >
                  {sem.semester}
                </button>
              ))}
            </div>
          </div>

          {/* Academic Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="bg-white border border-zinc-200 rounded-xl p-4">
              <p className="text-xs text-zinc-500">Total Credits</p>
              <p className="font-display text-xl font-bold text-zinc-950 mt-0.5 tabular-nums">
                {program.credits || program.semesters * 24} Credits
              </p>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl p-4">
              <p className="text-xs text-zinc-500">Semesters</p>
              <p className="font-display text-xl font-bold text-zinc-950 mt-0.5 tabular-nums">
                {program.semesters} Semesters
              </p>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl p-4">
              <p className="text-xs text-zinc-500">Weekly Commitment</p>
              <p className="font-display text-xl font-bold text-zinc-950 mt-0.5">
                {program.commitment || '8–10 hrs'}
              </p>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl p-4">
              <p className="text-xs text-zinc-500">Learning Format</p>
              <p className="font-display text-xl font-bold text-[#F37321] mt-0.5">
                LIVE + Recorded
              </p>
            </div>
          </div>

          <div className="bg-white border border-zinc-200 rounded-2xl p-5 sm:p-7">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {curriculumSemesters[
                Math.min(activeSemIdx, curriculumSemesters.length - 1)
              ]?.courses.map((course) => (
                <div
                  key={`${course.code}-${course.name}`}
                  className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 flex items-start gap-3.5"
                >
                  <BookOpen className="w-4 h-4 text-[#F37321] shrink-0 mt-1" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-zinc-500">
                      <span className="font-mono text-[#F37321]">{course.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.type} Course</span>
                    </div>
                    <h3 className="text-sm font-bold text-zinc-950 mt-0.5">{course.name}</h3>
                    {course.note && (
                      <p className="text-xs text-zinc-600 mt-1 leading-relaxed">{course.note}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Expert Instructors */}
      <section id="instructors" className="py-12 lg:py-16 bg-white border-b border-zinc-200 scroll-mt-28">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl sm:text-[32px] text-zinc-800 leading-tight">
            <span className="border-b-[3px] border-[#f58225] pb-1 inline-block font-normal tracking-tight mr-2">
              Meet Your
            </span>
            <span className="font-bold tracking-tight">Instructors &amp; Senior Faculty</span>
          </h2>
          <p className="text-sm text-zinc-600 mt-3 max-w-2xl">
            Learn through live weekend lectures, case-study discussions, and mentorship from LPU&apos;s doctoral professors and academic leaders.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FACULTY_MASTERS.map((fac) => (
              <article
                key={fac.id}
                className="bg-zinc-50 border border-zinc-200 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-full bg-[#232433] text-white font-display font-bold text-sm flex items-center justify-center">
                    {fac.initials}
                  </div>
                  <h3 className="font-display text-base font-bold text-zinc-950 mt-3.5">
                    {fac.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#F37321] mt-0.5">{fac.role}</p>
                  <p className="text-xs text-zinc-600 mt-2">{fac.department}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-200 text-[11px] text-zinc-600 space-y-1">
                  <p className="font-semibold text-zinc-800">{fac.credentials}</p>
                  <p>Focus: {fac.focus}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Official Online Degree & Sample Degree Certificate Photo (Official LPU Online Style) */}
      <section
        id="degree"
        className="py-12 lg:py-16 bg-gradient-to-br from-[#F37321] to-[#dc6214] text-white scroll-mt-28"
      >
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left 7 Cols: Official 3 Degree Highlights + Supabase Apply CTA */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-100">
                  Official Sample Degree Certificate
                </p>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-[36px] font-extrabold mt-1 leading-tight">
                  Online {program.shortCode} Degree from NAAC A++ University
                </h2>
                <p className="text-sm sm:text-base text-orange-50 mt-2 leading-relaxed">
                  Receive a globally respected, UGC-DEB Entitled degree conferred by Lovely Professional University upon successful completion of {program.shortCode}.
                </p>
              </div>

              <div className="space-y-4">
                {OFFICIAL_DEGREE_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white/10 border border-white/20 rounded-xl p-4 sm:p-5 flex items-start gap-3.5"
                  >
                    <ShieldCheck className="w-5 h-5 text-white shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-base font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-orange-50/95 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onApplyClick(program.id, 'standard')}
                  className="bg-white text-[#F37321] hover:bg-orange-50 px-6 py-3 rounded-lg text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Apply Now for {program.shortCode} Degree
                </button>
                <button
                  type="button"
                  onClick={() => setDegreeLightboxOpen(true)}
                  className="inline-flex items-center gap-2 bg-zinc-950/25 hover:bg-zinc-950/40 text-white border border-white/30 px-5 py-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                  Zoom Sample Degree Photo
                </button>
              </div>
            </div>

            {/* Right 5 Cols: Official LPU Online Sample Degree Certificate Photo */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <button
                type="button"
                onClick={() => setDegreeLightboxOpen(true)}
                className="group relative bg-white p-3 sm:p-4 rounded-xl shadow-2xl border-4 border-white/30 cursor-pointer focus:outline-none focus:ring-2 focus:ring-white"
                aria-label={`Enlarge Official LPU Online ${program.shortCode} Sample Degree Certificate`}
              >
                <img
                  src="/assets/lpu-ref/sample-certificate.webp"
                  alt={`Official LPU Online ${program.title} Sample Degree Certificate`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full max-w-[380px] h-auto object-contain rounded"
                />
                <span className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-[#F37321] group-hover:underline">
                  <Maximize2 className="w-3.5 h-3.5" />
                  Official LPU {program.shortCode} Sample Degree · Click to Enlarge
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Career Opportunities, Recruiters & Program FAQs */}
      <section id="career-placements" className="py-12 lg:py-16 bg-white border-b border-zinc-200 scroll-mt-28">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 space-y-12">
          <div>
            <h2 className="font-display text-2xl sm:text-[32px] text-zinc-800 leading-tight">
              <span className="border-b-[3px] border-[#f58225] pb-1 inline-block font-normal tracking-tight mr-2">
                Career Opportunities
              </span>
              <span className="font-bold tracking-tight">After Online {program.shortCode}</span>
            </h2>

            {program.jobOpportunities && program.jobOpportunities.length > 0 ? (
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {program.jobOpportunities.map((job) => (
                  <div
                    key={job.name}
                    className="bg-zinc-50 border border-zinc-200 rounded-xl p-5 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-zinc-950">{job.name}</h3>
                      <Briefcase className="w-4 h-4 text-[#F37321] shrink-0 mt-0.5" />
                    </div>
                    <div className="mt-3 pt-3 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-600 tabular-nums">
                      <span>{job.openings} · {job.experience}</span>
                      <span className="font-bold text-zinc-900">{job.salaryRange}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {program.careerRoles.map((role) => (
                  <div
                    key={role}
                    className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 flex items-center gap-2.5"
                  >
                    <Briefcase className="w-4 h-4 text-[#F37321] shrink-0" />
                    <span className="text-sm font-semibold text-zinc-900">{role}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Hiring Partners Strip */}
          <div className="pt-4 border-t border-zinc-200">
            <h3 className="font-display text-xl font-bold text-zinc-950 mb-4">
              Top Hiring Partners &amp; Recruiters
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {HIRING_PARTNER_LOGOS.map((company) => (
                <div
                  key={company.id}
                  className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 h-[74px] flex items-center justify-center"
                >
                  <img
                    src={company.src}
                    alt={`${company.name} logo`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 9: Official Program FAQs Accordion */}
      <section id="faq" className="py-12 lg:py-16 bg-zinc-50 border-b border-zinc-200 scroll-mt-28">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl sm:text-[32px] text-zinc-800 leading-tight mb-7">
            <span className="border-b-[3px] border-[#f58225] pb-1 inline-block font-normal tracking-tight mr-2">
              Frequently Asked
            </span>
            <span className="font-bold tracking-tight">Questions ({program.shortCode})</span>
          </h2>

          <div className="space-y-3">
            {OFFICIAL_PROGRAM_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.q}
                  className="bg-white border border-zinc-200 rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-display font-bold text-sm sm:text-base text-zinc-900 hover:text-[#F37321] cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[#F37321] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-zinc-600 leading-relaxed border-t border-zinc-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Explore Other LPU Online Programs */}
      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-2xl font-bold text-zinc-900">
              Explore Other <span className="text-[#F37321]">LPU Online Programs</span>
            </h2>
            <button
              type="button"
              onClick={() => onApplyClick(program.id, 'standard')}
              className="px-5 py-2.5 bg-[#F37321] hover:bg-[#dc6214] text-white text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap cursor-pointer self-start"
            >
              Ready to Enroll? Apply for {program.shortCode}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {otherPrograms.map((other) => (
              <button
                key={other.id}
                type="button"
                onClick={() => {
                  setActiveSemIdx(0);
                  onNavigate(`/programs/${other.id}`);
                }}
                className="bg-zinc-50 border border-zinc-200 hover:border-[#F37321] rounded-xl p-5 text-left transition-colors cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase text-[#F37321]">
                    {other.category} · {other.duration}
                  </span>
                  <h3 className="font-display text-base font-bold text-zinc-900 mt-1.5">
                    {other.title}
                  </h3>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-200 flex items-center justify-between text-xs font-semibold text-zinc-700 tabular-nums">
                  <span>₹{other.feePerSem.toLocaleString('en-IN')}/Sem</span>
                  <ArrowRight className="w-4 h-4 text-[#F37321]" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Enlarged Sample Degree Certificate Preview Modal */}
      {degreeLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Official LPU Online ${program.shortCode} Sample Degree Certificate`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/75 backdrop-blur-xs"
          onClick={() => setDegreeLightboxOpen(false)}
        >
          <div
            className="relative bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-zinc-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-zinc-200">
              <div>
                <h3 className="font-display text-base sm:text-lg font-bold text-zinc-950">
                  Official Sample Degree — Online {program.shortCode} ({program.title})
                </h3>
                <p className="text-xs text-zinc-500">
                  UGC-DEB Entitled · NAAC Grade A++ · Issued by Lovely Professional University
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDegreeLightboxOpen(false)}
                aria-label="Close sample degree preview"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 flex justify-center bg-zinc-50 rounded-xl p-4 border border-zinc-200">
              <img
                src="/assets/lpu-ref/sample-certificate.webp"
                alt={`Enlarged LPU Online ${program.title} Sample Degree Certificate`}
                decoding="async"
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto object-contain rounded shadow-sm"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-zinc-600">
                Ready to earn your official LPU Online {program.shortCode} degree?
              </p>
              <button
                type="button"
                onClick={() => {
                  setDegreeLightboxOpen(false);
                  onApplyClick(program.id, 'standard');
                }}
                className="px-5 py-2.5 bg-[#F37321] hover:bg-[#dc6214] text-white text-xs sm:text-sm font-semibold rounded-lg cursor-pointer"
              >
                Apply Now for {program.shortCode}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
