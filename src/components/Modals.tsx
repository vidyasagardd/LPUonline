import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Lock,
  MessageCircle,
  MessageSquare,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PROGRAMS, ProgramItem } from '../data/lpuData';
import {
  buildSmsUrl,
  buildWhatsAppUrl,
  COUNSELOR_PHONE_DISPLAY,
} from '../utils/messaging';
import { UNIVERSITY_IDENTITY } from '../lib/supabase';
import { submitLeadToSupabase } from '../services/leadsService';
import type { LeadSourceType } from '../types/cms';

interface ModalBackdropProps {
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

const ModalBackdrop: React.FC<ModalBackdropProps> = ({
  onClose,
  title,
  children,
  maxWidth = 'max-w-2xl',
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`relative w-full ${maxWidth} bg-white border border-zinc-200 rounded-xl shadow-xl my-8 max-h-[90vh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-zinc-200 shrink-0">
          <h2 className="font-display text-lg font-bold text-zinc-950 truncate">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

/* 1. Program Detail & Fee Estimator Modal */
export const ProgramDetailModal: React.FC<{
  program: ProgramItem | null;
  onClose: () => void;
  onApply: (programId: string) => void;
}> = ({ program, onClose, onApply }) => {
  const [paymentPlan, setPaymentPlan] = useState<'semester' | 'lumpsum'>('semester');

  if (!program) return null;

  const totalBySem = program.feePerSem * program.semesters;
  const savings = totalBySem - program.lumpsumFee;
  const estimatedEmi = Math.round(program.feePerSem / 6);

  return (
    <ModalBackdrop
      onClose={onClose}
      title={`${program.title} (${program.shortCode})`}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600">
          <span className="font-semibold text-orange-700">{program.category} Program</span>
          <span aria-hidden="true">·</span>
          <span>Duration: {program.duration}</span>
          <span aria-hidden="true">·</span>
          <span>{program.semesters} Semesters</span>
          {program.linkedinLearning && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-sky-700">Includes LinkedIn Learning</span>
            </>
          )}
        </div>

        <p className="text-sm text-zinc-700 leading-relaxed">{program.summary}</p>

        {/* Fee & Payment Plan Calculator */}
        <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 className="font-display text-sm font-bold text-zinc-950">
              Fee Structure & Payment Plan
            </h3>
            <div className="inline-flex p-1 bg-zinc-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setPaymentPlan('semester')}
                className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  paymentPlan === 'semester'
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-600'
                }`}
              >
                Semester-Wise
              </button>
              <button
                type="button"
                onClick={() => setPaymentPlan('lumpsum')}
                className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  paymentPlan === 'lumpsum'
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-600'
                }`}
              >
                Lump-Sum Plan
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-zinc-200 rounded-lg p-3.5">
              <span className="text-xs text-zinc-500">
                {paymentPlan === 'semester' ? 'Payable Per Semester' : 'One-Time Program Fee'}
              </span>
              <p className="font-mono text-xl font-bold text-zinc-950 mt-1 tabular-nums">
                ₹{' '}
                {(paymentPlan === 'semester'
                  ? program.feePerSem
                  : program.lumpsumFee
                ).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-white border border-zinc-200 rounded-lg p-3.5">
              <span className="text-xs text-zinc-500">Total Program Tuition</span>
              <p className="font-mono text-xl font-bold text-zinc-950 mt-1 tabular-nums">
                ₹{' '}
                {(paymentPlan === 'semester' ? totalBySem : program.lumpsumFee).toLocaleString(
                  'en-IN'
                )}
              </p>
            </div>
            <div className="bg-white border border-zinc-200 rounded-lg p-3.5">
              <span className="text-xs text-zinc-500">
                {paymentPlan === 'lumpsum' ? 'Lump-Sum Savings' : 'Zero-Cost EMI Est.'}
              </span>
              <p className="font-mono text-xl font-bold text-orange-600 mt-1 tabular-nums">
                {paymentPlan === 'lumpsum'
                  ? `₹ ${savings.toLocaleString('en-IN')}`
                  : `₹ ${estimatedEmi.toLocaleString('en-IN')}/mo`}
              </p>
            </div>
          </div>
        </div>

        {/* Specializations */}
        {program.specializations && program.specializations.length > 0 && (
          <div>
            <h3 className="font-display text-sm font-bold text-zinc-950 mb-2.5">
              Available Specializations ({program.specializations.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {program.specializations.map((spec) => (
                <div
                  key={spec}
                  className="text-xs font-medium text-zinc-800 bg-zinc-50 border border-zinc-200 rounded-md px-3 py-2"
                >
                  {spec}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Eligibility */}
        <div className="border-t border-zinc-200 pt-4">
          <h3 className="font-display text-sm font-bold text-zinc-950">Eligibility Criteria</h3>
          <p className="text-sm text-zinc-600 mt-1">{program.eligibility}</p>
        </div>

        {/* Sample Curriculum */}
        <div className="border-t border-zinc-200 pt-4">
          <h3 className="font-display text-sm font-bold text-zinc-950 mb-3">
            Curriculum Overview
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {program.curriculumSample.map((term) => (
              <div key={term.semester} className="bg-zinc-50 border border-zinc-200 rounded-lg p-4">
                <p className="text-xs font-bold text-orange-700 mb-2">{term.semester}</p>
                <ul className="space-y-1.5 text-xs text-zinc-700">
                  {term.courses.map((c) => (
                    <li key={c}>· {c}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-zinc-500">
            Career Outcomes: {program.careerRoles.join(' · ')}
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onApply(program.id);
            }}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
          >
            Proceed to Application
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* 2. Application Form Modal */
export interface SubmittedApplication {
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  programId: string;
  state: string;
  submittedAt: string;
}

export interface ApplicationModalLeadContext {
  sourceType?: LeadSourceType;
  sourcePage?: string;
  sourceBlogTitle?: string;
  sourceBlogSlug?: string;
  formName?: string;
}

export const ApplicationModal: React.FC<{
  open: boolean;
  initialProgramId: string;
  initialScholarshipMode?: 'standard' | 'jai-jawan' | 'student-grant';
  leadContext?: ApplicationModalLeadContext;
  onClose: () => void;
  onSubmitted: (app: SubmittedApplication) => void;
}> = ({
  open,
  initialProgramId,
  initialScholarshipMode = 'standard',
  leadContext,
  onClose,
  onSubmitted,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [programId, setProgramId] = useState(initialProgramId || 'mba');
  const [scholarshipMode, setScholarshipMode] = useState<
    'standard' | 'jai-jawan' | 'student-grant'
  >(initialScholarshipMode);
  const [stateName, setStateName] = useState('Punjab');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<SubmittedApplication | null>(null);

  React.useEffect(() => {
    if (initialProgramId) setProgramId(initialProgramId);
  }, [initialProgramId]);

  React.useEffect(() => {
    setScholarshipMode(initialScholarshipMode);
  }, [initialScholarshipMode]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);

    const selectedProg = PROGRAMS.find((p) => p.id === programId);
    const courseLabel = selectedProg
      ? `${selectedProg.shortCode} — ${selectedProg.title}`
      : programId;

    const currentPath =
      typeof window !== 'undefined' ? window.location.pathname || '/' : '/';

    const res = await submitLeadToSupabase({
      studentName: fullName.trim(),
      email: email.trim(),
      phone,
      course: courseLabel,
      city: stateName,
      universityName: UNIVERSITY_IDENTITY.universityName,
      universitySlug: UNIVERSITY_IDENTITY.websiteId,
      sourceType: leadContext?.sourceType || 'website',
      sourcePage: leadContext?.sourcePage || currentPath,
      sourceBlogTitle: leadContext?.sourceBlogTitle,
      sourceBlogSlug: leadContext?.sourceBlogSlug,
      formName:
        leadContext?.formName ||
        (scholarshipMode === 'jai-jawan'
          ? 'Jai Jawan Scholarship Application Modal'
          : 'LPU Online Apply Now Modal'),
      notes: `Scholarship: ${scholarshipMode}`,
      honeypot,
    });

    setSubmitting(false);

    if (!res.ok) {
      setError(res.message);
      return;
    }

    const submitted: SubmittedApplication = {
      referenceId: res.referenceId,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.replace(/\D/g, ''),
      programId,
      state: stateName,
      submittedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    onSubmitted(submitted);
    setReceipt(submitted);
  };

  return (
    <ModalBackdrop
      onClose={() => {
        setReceipt(null);
        onClose();
      }}
      title={
        scholarshipMode === 'jai-jawan'
          ? 'Jai Jawan 100% Scholarship Enquiry · Jan 2027'
          : 'LPU Online Admission Application · Jan 2027'
      }
      maxWidth="max-w-lg"
    >
      {receipt ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-mono text-zinc-500">
              Reference ID: {receipt.referenceId}
            </p>
            <h3 className="font-display text-xl font-bold text-zinc-950 mt-1">
              Application Registered
            </h3>
            <p className="text-sm text-zinc-600 mt-2">
              Thank you, {receipt.fullName}. An LPU Online admission counselor will contact you at{' '}
              <span className="font-mono text-zinc-900">{receipt.phone}</span> with DEB-ID verification and fee payment steps.
            </p>
          </div>
          <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-4 text-left text-xs space-y-1.5">
            <p>
              <span className="text-zinc-500">Program:</span>{' '}
              <span className="font-semibold text-zinc-900">
                {PROGRAMS.find((p) => p.id === receipt.programId)?.title}
              </span>
            </p>
            <p>
              <span className="text-zinc-500">Scholarship / Plan:</span>{' '}
              <span className="font-semibold text-zinc-900">
                {scholarshipMode === 'jai-jawan'
                  ? 'Jai Jawan 100% Defence & Paramilitary Scholarship'
                  : scholarshipMode === 'student-grant'
                  ? '20% Student Grant & No-Cost EMI'
                  : 'Standard Semester / No-Cost EMI'}
              </span>
            </p>
            <p>
              <span className="text-zinc-500">Admission Helpline:</span>{' '}
              <span className="font-mono text-zinc-900">01824-520001 / +91 {COUNSELOR_PHONE_DISPLAY}</span>
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={buildWhatsAppUrl({
                studentName: receipt.fullName,
                programTitle:
                  PROGRAMS.find((p) => p.id === receipt.programId)?.title ||
                  receipt.programId,
                referenceId: receipt.referenceId,
                query: 'Submitted online admission application.',
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-[#25D366] hover:bg-[#1ebe5d] rounded-lg transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp ({COUNSELOR_PHONE_DISPLAY})
            </a>
            <a
              href={buildSmsUrl({
                studentName: receipt.fullName,
                programTitle:
                  PROGRAMS.find((p) => p.id === receipt.programId)?.title ||
                  receipt.programId,
                referenceId: receipt.referenceId,
                query: 'Submitted online admission application.',
              })}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-[#F37321] hover:bg-[#dc6214] rounded-lg transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Normal SMS ({COUNSELOR_PHONE_DISPLAY})
            </a>
          </div>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              onClose();
            }}
            className="w-full py-2.5 text-sm font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
          />
          <p className="text-xs text-zinc-600">
            Register for the January 2027 session (Deadline: 30 Nov). Same UGC-entitled degree as regular LPU campus.
          </p>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="modal-fullname" className="block text-xs font-medium text-zinc-700 mb-1">
              Full Name
            </label>
            <input
              id="modal-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Ananya Sharma"
              required
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="modal-email" className="block text-xs font-medium text-zinc-700 mb-1">
                Email Address
              </label>
              <input
                id="modal-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>
            <div>
              <label htmlFor="modal-phone" className="block text-xs font-medium text-zinc-700 mb-1">
                Mobile Number
              </label>
              <input
                id="modal-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile"
                required
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="modal-program" className="block text-xs font-medium text-zinc-700 mb-1">
              Select Program
            </label>
            <select
              id="modal-program"
              value={programId}
              onChange={(e) => setProgramId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-600"
            >
              {PROGRAMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.shortCode} — {p.title} (₹{p.feePerSem.toLocaleString('en-IN')}/sem)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="modal-scholarship" className="block text-xs font-medium text-zinc-700 mb-1">
              Fee Plan / Scholarship Category
            </label>
            <select
              id="modal-scholarship"
              value={scholarshipMode}
              onChange={(e) =>
                setScholarshipMode(
                  e.target.value as 'standard' | 'jai-jawan' | 'student-grant'
                )
              }
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-600"
            >
              <option value="standard">Standard Semester / No-Cost EMI</option>
              <option value="student-grant">20% Student Grant & No-Cost EMI</option>
              <option value="jai-jawan">
                Jai Jawan 100% Scholarship (Army / Navy / Air Force / CAPF)
              </option>
            </select>
          </div>

          <div>
            <label htmlFor="modal-state" className="block text-xs font-medium text-zinc-700 mb-1">
              State / Region
            </label>
            <select
              id="modal-state"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-600"
            >
              {[
                'Punjab',
                'Delhi NCR',
                'Maharashtra',
                'Karnataka',
                'Uttar Pradesh',
                'Telangana',
                'Tamil Nadu',
                'West Bengal',
                'Gujarat',
                'International Applicant',
              ].map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            {submitting ? 'Saving to LPU Admissions...' : 'Submit Application Inquiry'}
          </button>
        </form>
      )}
    </ModalBackdrop>
  );
};

/* 3. UGC Equivalency & AICTE Notice Modal */
export const UgcNoticeModal: React.FC<{
  open: boolean;
  initialTab?: 'equivalency' | 'aicte';
  onClose: () => void;
}> = ({ open, initialTab = 'equivalency', onClose }) => {
  const [activeTab, setActiveTab] = useState<'equivalency' | 'aicte'>(initialTab);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  if (!open) return null;
  return (
    <ModalBackdrop onClose={onClose} title="Official UGC Notices & DEB-ID Guidelines">
      <div className="space-y-4 text-sm text-zinc-700 leading-relaxed">
        <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-100 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('equivalency')}
            className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'equivalency'
                ? 'bg-white text-zinc-950 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            UGC Equivalency &amp; DEB-ID
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('aicte')}
            className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'aicte'
                ? 'bg-white text-zinc-950 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Non-Requirement of AICTE Approval
          </button>
        </div>

        {activeTab === 'equivalency' ? (
          <>
            <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-950">
                  UGC Regulation 22 Degree Equivalence
                </p>
                <p className="text-xs text-zinc-700 mt-1">
                  Degrees acquired through Online mode from UGC-entitled Higher Educational Institutions are treated as equivalent to corresponding degrees offered through conventional on-campus mode.
                </p>
              </div>
            </div>

            <h3 className="font-display font-bold text-zinc-950">
              Mandatory DEB-ID Requirement for Admissions
            </h3>
            <p>
              As per UGC Distance Education Bureau directives, every applicant enrolling in an online degree program must generate a unique DEB-ID linked to their Academic Bank of Credits (ABC ID) prior to admission confirmation.
            </p>
            <ul className="space-y-2 text-xs text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-lg p-4">
              <li>1. Create your ABC ID via DigiLocker or abc.gov.in using Aadhaar verification.</li>
              <li>2. Generate your DEB-ID on deb.ugc.ac.in using your ABC ID.</li>
              <li>3. Submit the DEB-ID during Step 2 of your LPU Online admission application.</li>
            </ul>
          </>
        ) : (
          <>
            <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-zinc-950">
                  UGC Notice on Non-Requirement of AICTE Approval for Universities
                </p>
                <p className="text-xs text-zinc-700 mt-1">
                  As per UGC public notices and Supreme Court precedents, recognized universities established under an Act of State Legislature or Parliament do not require separate AICTE approval to offer Online Management (MBA) and Computer Applications (MCA) programmes—UGC-DEB entitlement is the statutory governing authority.
                </p>
              </div>
            </div>
            <p className="text-xs text-zinc-600">
              Lovely Professional University (NAAC Grade A++, Category-I University) is duly entitled by the University Grants Commission (UGC) to offer its online degree programmes across Management, Computer Applications, Commerce, Science, and Arts.
            </p>
          </>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg cursor-pointer"
          >
            Understood
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* 4. Student LMS Login Modal */
export const StudentLoginModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const [regNo, setRegNo] = useState('');
  const [password, setPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  if (!open) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNo.trim() || !password.trim()) {
      setStatusMsg('Enter your Registration / Application Number and Password.');
      return;
    }
    setStatusMsg(
      'Portal authentication requires an active LPU e-Connect student account. For LMS login help, call 01824-520500.'
    );
  };

  return (
    <ModalBackdrop onClose={onClose} title="LPU Online Student & Applicant Login" maxWidth="max-w-md">
      <form onSubmit={handleLogin} className="space-y-4">
        <div className="flex items-center gap-2 text-xs text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-lg p-3">
          <Lock className="w-4 h-4 text-orange-600 shrink-0" />
          <span>Sign in to LPU e-Connect LMS, Live Classes, or Admission Dashboard.</span>
        </div>

        <div>
          <label htmlFor="lms-reg" className="block text-xs font-medium text-zinc-700 mb-1">
            Registration / Application Number
          </label>
          <input
            id="lms-reg"
            type="text"
            value={regNo}
            onChange={(e) => setRegNo(e.target.value)}
            placeholder="e.g. 12504821"
            className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>

        <div>
          <label htmlFor="lms-pass" className="block text-xs font-medium text-zinc-700 mb-1">
            Password
          </label>
          <input
            id="lms-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600"
          />
        </div>

        {statusMsg && (
          <p className="text-xs text-orange-800 bg-orange-50 border border-orange-200 rounded-lg p-3">
            {statusMsg}
          </p>
        )}

        <button
          type="submit"
          className="w-full py-2.5 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
        >
          Sign In to LMS
        </button>

        <p className="text-xs text-zinc-500 text-center">
          Existing Student Support: <span className="font-mono text-zinc-800">01824-520500</span>
        </p>
      </form>
    </ModalBackdrop>
  );
};

/* 5. Interactive LMS Tour Modal */
export const LmsTourModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const [step, setStep] = useState(0);
  if (!open) return null;

  const steps = [
    {
      title: '01. Unified Dashboard & Live Class Calendar',
      body: 'View upcoming weekend live classes, assignment submission windows, and faculty announcements in one chronological timeline.',
    },
    {
      title: '02. 400+ Hours of Indexed Recorded Content',
      body: 'Every unit includes HD studio lectures, downloadable PPT slide packs, and e-books accessible on desktop and the LPU Touch mobile app.',
    },
    {
      title: '03. Draw Your Datesheet & Online Proctored Exams',
      body: 'Select your preferred exam dates and time slots ahead of term-end examinations, then appear from home via secure AI-assisted proctoring.',
    },
    {
      title: '04. Placement Portal & LinkedIn Learning Sync',
      body: 'Track virtual recruitment drives, book mock interviews with mentors, and launch included LinkedIn Learning tracks directly from your LMS profile.',
    },
  ];

  return (
    <ModalBackdrop onClose={onClose} title="Step-by-Step Guide to LPU Online LMS">
      <div className="space-y-5">
        <div className="grid grid-cols-4 gap-2">
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setStep(idx)}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                step === idx
                  ? 'bg-orange-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:text-zinc-950'
              }`}
            >
              Step 0{idx + 1}
            </button>
          ))}
        </div>

        <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-6">
          <div className="flex items-center gap-2 text-xs font-mono text-orange-700 mb-2">
            <GraduationCap className="w-4 h-4" />
            <span>LPU e-Connect Module</span>
          </div>
          <h3 className="font-display text-lg font-bold text-zinc-950">
            {steps[step].title}
          </h3>
          <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
            {steps[step].body}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="px-4 py-2 text-xs font-semibold border border-zinc-200 rounded-lg text-zinc-700 disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="px-4 py-2 text-xs font-semibold bg-zinc-900 text-white rounded-lg cursor-pointer"
            >
              Next Step
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold bg-orange-600 text-white rounded-lg cursor-pointer"
            >
              Finish Guide
            </button>
          )}
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* 6. Compare Shortlisted Programs Modal */
export const CompareModal: React.FC<{
  open: boolean;
  shortlistIds: string[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onApply: (id: string) => void;
}> = ({ open, shortlistIds, onClose, onRemove, onApply }) => {
  if (!open) return null;
  const items = PROGRAMS.filter((p) => shortlistIds.includes(p.id));

  return (
    <ModalBackdrop onClose={onClose} title="Compare Shortlisted Programs" maxWidth="max-w-4xl">
      {items.length === 0 ? (
        <p className="text-sm text-zinc-600 py-6 text-center">
          No programs shortlisted yet. Click &ldquo;Compare&rdquo; on any program card to compare fees and duration side-by-side.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-200">
                <th className="py-3 pr-4 text-xs font-semibold text-zinc-500">Attribute</th>
                {items.map((item) => (
                  <th key={item.id} className="py-3 px-4 font-display font-bold text-zinc-950">
                    <div className="flex items-center justify-between gap-2">
                      <span>{item.shortCode}</span>
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        className="text-xs font-normal text-zinc-400 hover:text-red-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              <tr>
                <td className="py-3 pr-4 text-xs text-zinc-500">Degree Title</td>
                {items.map((item) => (
                  <td key={item.id} className="py-3 px-4 font-medium text-zinc-900">
                    {item.title}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs text-zinc-500">Duration</td>
                {items.map((item) => (
                  <td key={item.id} className="py-3 px-4 text-zinc-700 tabular-nums">
                    {item.duration} ({item.semesters} Sem)
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs text-zinc-500">Fee / Semester</td>
                {items.map((item) => (
                  <td key={item.id} className="py-3 px-4 font-mono font-bold text-zinc-950 tabular-nums">
                    ₹ {item.feePerSem.toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs text-zinc-500">Lump-sum Fee</td>
                {items.map((item) => (
                  <td key={item.id} className="py-3 px-4 font-mono text-zinc-700 tabular-nums">
                    ₹ {item.lumpsumFee.toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs text-zinc-500">LinkedIn Learning</td>
                {items.map((item) => (
                  <td key={item.id} className="py-3 px-4 text-zinc-700">
                    {item.linkedinLearning ? 'Included' : 'Standard LMS'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-xs text-zinc-500">Action</td>
                {items.map((item) => (
                  <td key={item.id} className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onApply(item.id);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md cursor-pointer"
                    >
                      Apply
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </ModalBackdrop>
  );
};
