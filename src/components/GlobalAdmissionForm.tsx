import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Loader2,
  MessageCircle,
  MessageSquare,
} from 'lucide-react';
import { PROGRAMS } from '../data/lpuData';
import { UNIVERSITY_IDENTITY } from '../lib/supabase';
import { submitLeadToSupabase } from '../services/leadsService';
import type { LeadSourceType } from '../types/cms';
import {
  buildSmsUrl,
  buildWhatsAppUrl,
  COUNSELOR_PHONE_DISPLAY,
} from '../utils/messaging';
import type { SubmittedApplication } from './Modals';

interface GlobalAdmissionFormProps {
  sourceType: LeadSourceType;
  sourcePage: string;
  sourceBlogTitle?: string;
  sourceBlogSlug?: string;
  formName?: string;
  defaultCourseId?: string;
  compact?: boolean;
  heading?: string;
  subheading?: string;
  submitLabel?: string;
  onSuccess?: (app: SubmittedApplication) => void;
}

export const GlobalAdmissionForm: React.FC<GlobalAdmissionFormProps> = ({
  sourceType,
  sourcePage,
  sourceBlogTitle,
  sourceBlogSlug,
  formName = 'Global Admission Form',
  defaultCourseId = '',
  compact = false,
  heading = 'Apply Now for LPU Online Admission',
  subheading = 'Get instant eligibility verification, semester fee details & scholarship counseling.',
  submitLabel = 'Apply Now',
  onSuccess,
}) => {
  const [studentName, setStudentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [courseId, setCourseId] = useState(() =>
    defaultCourseId && PROGRAMS.some((p) => p.id === defaultCourseId)
      ? defaultCourseId
      : ''
  );
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<SubmittedApplication | null>(null);

  useEffect(() => {
    if (defaultCourseId && PROGRAMS.some((p) => p.id === defaultCourseId)) {
      setCourseId(defaultCourseId);
    }
  }, [defaultCourseId]);

  const selectedProgram = PROGRAMS.find((p) => p.id === courseId) || null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (!studentName.trim() || studentName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!selectedProgram) {
      setError('Please select a course to continue.');
      return;
    }

    setSubmitting(true);

    const res = await submitLeadToSupabase({
      studentName,
      phone,
      email,
      course: `${selectedProgram.shortCode} — ${selectedProgram.title}`,
      city: 'India',
      universityName: UNIVERSITY_IDENTITY.universityName,
      universitySlug: UNIVERSITY_IDENTITY.websiteId,
      sourceType,
      sourcePage,
      sourceBlogTitle,
      sourceBlogSlug,
      formName,
      honeypot,
    });

    setSubmitting(false);

    if (!res.ok) {
      setError(res.message);
      return;
    }

    const appRecord: SubmittedApplication = {
      referenceId: res.referenceId,
      fullName: studentName.trim(),
      email: email.trim(),
      phone: cleanPhone,
      programId: selectedProgram.id,
      state: 'India',
      submittedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    setReceipt(appRecord);
    if (onSuccess) onSuccess(appRecord);
  };

  if (receipt && selectedProgram) {
    return (
      <div className="rounded-2xl bg-[#0F1F3D] text-white p-6 sm:p-8 relative overflow-hidden shadow-lg space-y-4">
        <div
          aria-hidden="true"
          className="absolute -top-14 -right-12 w-44 h-44 rounded-full bg-rose-500/15 pointer-events-none"
        />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2.5 text-emerald-300 font-bold text-base">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Application Submitted ({receipt.referenceId})</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">
            Thank you, <strong className="text-white">{receipt.fullName}</strong>. Your
            application for{' '}
            <strong className="text-white">{selectedProgram.title}</strong> at{' '}
            {UNIVERSITY_IDENTITY.universityName} has been saved. Our counselor will reach out
            on <span className="font-mono text-white">{receipt.phone}</span> shortly.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <a
              href={buildWhatsAppUrl({
                studentName: receipt.fullName,
                programTitle: selectedProgram.title,
                referenceId: receipt.referenceId,
                query: sourceBlogTitle
                  ? `Enquiry from blog: ${sourceBlogTitle}`
                  : 'Submitted online admission enquiry.',
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-[#25D366] hover:bg-[#1ebe5d] rounded-xl"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp ({COUNSELOR_PHONE_DISPLAY})
            </a>
            <a
              href={buildSmsUrl({
                studentName: receipt.fullName,
                programTitle: selectedProgram.title,
                referenceId: receipt.referenceId,
                query: sourceBlogTitle
                  ? `Enquiry from blog: ${sourceBlogTitle}`
                  : 'Submitted online admission enquiry.',
              })}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-xl"
            >
              <MessageSquare className="w-4 h-4 text-[#DC2626]" />
              SMS Advisor
            </a>
          </div>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              setStudentName('');
              setPhone('');
              setEmail('');
            }}
            className="text-xs font-semibold text-rose-300 hover:text-white hover:underline cursor-pointer"
          >
            Submit another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl bg-[#0F1F3D] text-white relative overflow-hidden shadow-lg ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      }`}
    >
      {/* Subtle decorative radial accent matching design */}
      <div
        aria-hidden="true"
        className="absolute -top-14 -right-12 w-48 h-48 rounded-full bg-rose-500/12 pointer-events-none"
      />

      <div className="relative z-10">
        <div className="text-center mb-6">
          <h3 className="font-display text-2xl sm:text-[26px] font-bold text-white leading-tight">
            {heading}
          </h3>
          {subheading && (
            <p className="text-sm text-slate-300 mt-1.5 max-w-xl mx-auto leading-relaxed">
              {subheading}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          {/* Honeypot anti-spam field */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
          />

          {error && (
            <div
              role="alert"
              className="px-4 py-2.5 text-xs text-red-100 bg-red-500/25 border border-red-400/40 rounded-xl font-medium"
            >
              {error}
            </div>
          )}

          <div
            className={`grid grid-cols-1 ${
              compact ? '' : 'sm:grid-cols-2'
            } gap-3.5`}
          >
            <div>
              <input
                type="text"
                aria-label="Your Name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Your Name *"
                required
                className="w-full px-4 py-3 text-sm bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
              />
            </div>

            <div>
              <input
                type="tel"
                aria-label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number *"
                required
                className="w-full px-4 py-3 text-sm bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
              />
            </div>

            <div>
              <input
                type="email"
                aria-label="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address *"
                required
                className="w-full px-4 py-3 text-sm bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-[#DC2626]"
              />
            </div>

            <div className="relative">
              <select
                aria-label="Select Course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                required
                className={`w-full appearance-none px-4 py-3 pr-10 text-sm bg-[#F8FAFC] rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-[#DC2626] cursor-pointer ${
                  courseId ? 'text-slate-900 font-medium' : 'text-slate-600'
                }`}
              >
                <option value="">Select Course *</option>
                {PROGRAMS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.shortCode} — {p.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-600 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white font-bold text-base rounded-xl shadow-md inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? 'Submitting...' : submitLabel}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
