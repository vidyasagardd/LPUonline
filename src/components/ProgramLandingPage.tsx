import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  IndianRupee,
  MessageCircle,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { PROGRAMS, ProgramItem } from '../data/lpuData';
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

export const ProgramLandingPage: React.FC<ProgramLandingPageProps> = ({
  program,
  onNavigate,
  onApplyClick,
  onSubmittedLead,
}) => {
  const [activeSemIdx, setActiveSemIdx] = useState(0);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<SubmittedApplication | null>(
    null
  );

  const [submittingLead, setSubmittingLead] = useState(false);

  const monthlyEmi = Math.round(program.feePerSem / 6).toLocaleString('en-IN');
  const otherPrograms = PROGRAMS.filter((p) => p.id !== program.id).slice(0, 4);

  const handleQuickLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingLead) return;
    setFormError('');
    setSubmittingLead(true);

    const res = await submitLeadToSupabase({
      studentName: fullName.trim(),
      email: email.trim(),
      phone,
      course: `${program.shortCode} — ${program.title}`,
      city: 'India',
      universityName: UNIVERSITY_IDENTITY.universityName,
      universitySlug: UNIVERSITY_IDENTITY.websiteId,
      sourceType: 'landing_page',
      sourcePage: `/programs/${program.id}`,
      formName: `${program.shortCode} Program Landing Form`,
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
      state: `${program.shortCode} Landing Page`,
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
    <div className="bg-white">
      {/* Breadcrumb Bar */}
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
            <span className="font-semibold text-zinc-900">{program.shortCode}</span>
          </nav>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 font-semibold text-zinc-700 hover:text-[#F37321] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-12 lg:py-16 bg-gradient-to-br from-[#232433] via-[#2b2c3d] to-[#1a1b26] text-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                <span className="px-3 py-1 rounded bg-[#F37321] text-white">
                  {program.category} Program · UGC-DEB Entitled
                </span>
                <span className="px-3 py-1 rounded bg-white/10 text-zinc-100 border border-white/15">
                  NAAC Grade A++ (3.68 / 4.00)
                </span>
                {program.linkedinLearning && (
                  <span className="px-3 py-1 rounded bg-[#0A66C2] text-white inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    LinkedIn Learning Included
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-tight">
                Online {program.title}{' '}
                <span className="text-[#F37321]">({program.shortCode})</span>
              </h1>

              <p className="text-sm sm:text-base text-zinc-200 leading-relaxed max-w-2xl">
                {program.summary}
              </p>

              {/* Key Program Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-white/10 border border-white/15 rounded-lg p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                    <Clock className="w-3.5 h-3.5 text-[#F37321]" />
                    <span>Duration</span>
                  </div>
                  <p className="font-display text-base font-bold mt-1">{program.duration}</p>
                  <p className="text-[11px] text-zinc-300">{program.semesters} Semesters</p>
                </div>
                <div className="bg-white/10 border border-white/15 rounded-lg p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                    <IndianRupee className="w-3.5 h-3.5 text-[#F37321]" />
                    <span>Semester Fee</span>
                  </div>
                  <p className="font-display text-base font-bold mt-1 tabular-nums">
                    ₹{program.feePerSem.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-zinc-300">EMI from ₹{monthlyEmi}/mo</p>
                </div>
                <div className="bg-white/10 border border-white/15 rounded-lg p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                    <Award className="w-3.5 h-3.5 text-[#F37321]" />
                    <span>Lumpsum Plan</span>
                  </div>
                  <p className="font-display text-base font-bold mt-1 tabular-nums">
                    ₹{program.lumpsumFee.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-emerald-300">Direct Fee Saving</p>
                </div>
                <div className="bg-white/10 border border-white/15 rounded-lg p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                    <GraduationCap className="w-3.5 h-3.5 text-[#F37321]" />
                    <span>Discipline</span>
                  </div>
                  <p className="font-display text-sm font-bold mt-1 leading-snug">
                    {program.discipline}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onApplyClick(program.id, 'standard')}
                  className="bg-[#F37321] hover:bg-[#dc6214] text-white font-semibold px-6 py-3 rounded-md text-sm transition-colors cursor-pointer"
                >
                  Apply Now for {program.shortCode}
                </button>
                <button
                  type="button"
                  onClick={() => onApplyClick(program.id, 'student-grant')}
                  className="bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold px-5 py-3 rounded-md text-sm transition-colors cursor-pointer"
                >
                  Check 20% Student Grant
                </button>
              </div>
            </div>

            {/* Right: Lead Conversion Form Card */}
            <div className="lg:col-span-5">
              <div className="bg-white text-zinc-900 rounded-xl p-6 shadow-2xl border border-zinc-200">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#F37321]">
                  January 2027 Intake · Open
                </span>
                <h2 className="font-display text-xl font-bold text-zinc-900 mt-1">
                  Request {program.shortCode} Brochure & Fee Details
                </h2>
                <p className="text-xs text-zinc-600 mt-1">
                  Get instant eligibility check, No-Cost EMI breakdown, and syllabus PDF guidance.
                </p>

                {submittedRecord ? (
                  <div className="mt-5 p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Application Request Saved ({submittedRecord.referenceId})</span>
                    </div>
                    <p className="text-xs text-zinc-700">
                      Thank you, {submittedRecord.fullName}. Our {program.shortCode} admission
                      advisor will contact {submittedRecord.phone} shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedRecord(null)}
                      className="text-xs font-semibold text-[#F37321] hover:underline cursor-pointer"
                    >
                      Submit another query
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleQuickLead} className="mt-4 space-y-3" noValidate>
                    {formError && (
                      <div
                        role="alert"
                        className="p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded"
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
                    <button
                      type="submit"
                      disabled={submittingLead}
                      className="w-full py-3 bg-[#F37321] hover:bg-[#dc6214] disabled:opacity-60 text-white font-semibold text-sm rounded-md transition-colors cursor-pointer"
                    >
                      {submittingLead ? 'Submitting...' : 'Get Free Counseling & Brochure'}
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
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-[#25D366] hover:bg-[#1ebe5d] rounded-md"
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
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-md"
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

      {/* Program Highlights & Eligibility */}
      <section className="py-12 lg:py-16 border-b border-zinc-200">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
                Key Program <span className="text-[#F37321]">Highlights</span>
              </h2>
              <div className="mt-6 space-y-4">
                {program.highlights.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 p-4 rounded-xl bg-zinc-50 border border-zinc-200"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#F37321] shrink-0 mt-0.5" />
                    <p className="text-sm sm:text-base text-zinc-800">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-zinc-50 border border-zinc-200 rounded-xl p-6 space-y-5">
              <div>
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  Eligibility Criteria
                </h3>
                <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                  {program.eligibility}
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-200">
                <h3 className="font-display text-lg font-bold text-zinc-900 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#F37321]" />
                  Target Career Roles
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {program.careerRoles.map((role) => (
                    <span
                      key={role}
                      className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 rounded-md text-zinc-800"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specializations Grid (if program offers specializations) */}
      {program.specializations && program.specializations.length > 0 && (
        <section className="py-12 lg:py-16 bg-zinc-50 border-b border-zinc-200">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
              {program.specializations.length} Industry{' '}
              <span className="text-[#F37321]">Specializations</span>
            </h2>
            <p className="text-sm text-zinc-600 mt-1.5">
              Choose a specialization aligned with your target domain and career goals.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
              {program.specializations.map((spec, idx) => (
                <div
                  key={spec}
                  className="bg-white border border-zinc-200 rounded-xl p-4 flex items-center gap-3 shadow-xs"
                >
                  <span className="w-8 h-8 rounded-lg bg-[#F37321]/10 text-[#F37321] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-semibold text-zinc-900">{spec}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Semester-Wise Curriculum */}
      <section className="py-12 lg:py-16 border-b border-zinc-200">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
                Curriculum <span className="text-[#F37321]">Structure</span>
              </h2>
              <p className="text-sm text-zinc-600 mt-1">
                Credit-backed academic structure with recorded lectures and live faculty clinics.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {program.curriculumSample.map((sem, idx) => (
                <button
                  key={sem.semester}
                  type="button"
                  onClick={() => setActiveSemIdx(idx)}
                  className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                    activeSemIdx === idx
                      ? 'bg-[#F37321] text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {sem.semester}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {program.curriculumSample[
                Math.min(activeSemIdx, program.curriculumSample.length - 1)
              ]?.courses.map((course) => (
                <div
                  key={course}
                  className="bg-white border border-zinc-200 rounded-lg p-4 flex items-center gap-3"
                >
                  <BookOpen className="w-4 h-4 text-[#F37321] shrink-0" />
                  <span className="text-sm font-medium text-zinc-900">{course}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Explore More LPU Online Programs */}
      <section className="py-12 lg:py-16 bg-zinc-50">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl font-bold text-zinc-900 mb-6">
            Explore Other <span className="text-[#F37321]">LPU Online Programs</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {otherPrograms.map((other) => (
              <button
                key={other.id}
                type="button"
                onClick={() => {
                  setActiveSemIdx(0);
                  onNavigate(`/programs/${other.id}`);
                }}
                className="bg-white border border-zinc-200 hover:border-[#F37321] rounded-xl p-5 text-left transition-colors cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase text-[#F37321]">
                    {other.category} · {other.duration}
                  </span>
                  <h3 className="font-display text-base font-bold text-zinc-900 mt-1.5">
                    {other.title}
                  </h3>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs font-semibold text-zinc-700">
                  <span>₹{other.feePerSem.toLocaleString('en-IN')}/Sem</span>
                  <ArrowRight className="w-4 h-4 text-[#F37321]" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
