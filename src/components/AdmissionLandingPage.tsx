import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Eye,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { PROGRAMS } from '../data/lpuData';
import { ADMISSION_DROPDOWN_LINKS, AdmissionPageConfig } from '../data/pagesData';
import { SubmittedApplication } from './Modals';
import { buildSmsUrl, buildWhatsAppUrl } from '../utils/messaging';
import { UNIVERSITY_IDENTITY } from '../lib/supabase';
import { submitLeadToSupabase } from '../services/leadsService';

interface AdmissionLandingPageProps {
  page: AdmissionPageConfig;
  onNavigate: (path: string) => void;
  onApplyClick: (
    programId?: string,
    scholarshipMode?: 'standard' | 'jai-jawan' | 'student-grant'
  ) => void;
  onSubmittedLead: (app: SubmittedApplication) => void;
}

export const AdmissionLandingPage: React.FC<AdmissionLandingPageProps> = ({
  page,
  onNavigate,
  onApplyClick,
  onSubmittedLead,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [programId, setProgramId] = useState('mba');
  const [honeypot, setHoneypot] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<SubmittedApplication | null>(
    null
  );

  const [submittingLead, setSubmittingLead] = useState(false);

  const matchingPrograms = page.filterCategory
    ? PROGRAMS.filter((p) => p.category === page.filterCategory)
    : [];

  const handleQuickInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingLead) return;
    setFormError('');
    setSubmittingLead(true);

    const selectedProg = PROGRAMS.find((p) => p.id === programId);
    const courseLabel = selectedProg
      ? `${selectedProg.shortCode} — ${selectedProg.title}`
      : programId;

    const res = await submitLeadToSupabase({
      studentName: fullName.trim(),
      email: email.trim(),
      phone,
      course: courseLabel,
      city: 'India',
      universityName: UNIVERSITY_IDENTITY.universityName,
      universitySlug: UNIVERSITY_IDENTITY.websiteId,
      sourceType: 'admission_page',
      sourcePage: `/admissions/${page.slug}`,
      formName: `Admission Page Form (${page.navLabel})`,
      honeypot,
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
      programId,
      state: page.navLabel,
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
          <nav aria-label="Breadcrumb" className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hover:text-[#F37321] cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <span>Admissions</span>
            <span>/</span>
            <span className="font-semibold text-zinc-900">{page.navLabel}</span>
          </nav>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 font-semibold text-zinc-700 hover:text-[#F37321] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-12 lg:py-16 border-b border-zinc-200 bg-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block px-3 py-1 rounded bg-orange-50 text-[#F37321] border border-orange-200 text-xs font-semibold">
                {page.categoryBadge}
              </span>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] text-zinc-800 leading-tight">
                <span className="border-b-[3px] border-[#F37321] pb-1 inline-block font-normal mr-2.5">
                  {page.titlePrefix}
                </span>
                <span className="font-extrabold">{page.titleBold}</span>
              </h1>

              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-2xl">
                {page.subtitle}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {page.heroStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-zinc-50 border border-zinc-200 rounded-lg p-4"
                  >
                    <p className="text-[11px] font-medium text-zinc-500 uppercase tracking-wide">
                      {stat.label}
                    </p>
                    <p className="font-display text-base font-bold text-zinc-900 mt-1">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onApplyClick(undefined, page.scholarshipMode || 'standard')}
                  className="bg-[#F37321] hover:bg-[#dc6214] text-white font-semibold px-6 py-3 rounded-md text-sm transition-colors cursor-pointer"
                >
                  {page.ctaLabel}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/blogs')}
                  className="bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-semibold px-5 py-3 rounded-md text-sm transition-colors cursor-pointer"
                >
                  Read Student Guides & Blogs
                </button>
              </div>
            </div>

            {/* Right: Instant Admission Inquiry Form */}
            <div className="lg:col-span-5">
              <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-6 shadow-sm">
                <h2 className="font-display text-xl font-bold text-zinc-900">
                  Request Guidance — {page.navLabel}
                </h2>
                <p className="text-xs text-zinc-600 mt-1">
                  Speak directly with an LPU Online advisor for eligibility, scholarship & fee help.
                </p>

                {submittedRecord ? (
                  <div className="mt-5 p-4 rounded-lg bg-white border border-emerald-200 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Inquiry Submitted ({submittedRecord.referenceId})</span>
                    </div>
                    <p className="text-xs text-zinc-600">
                      Thank you, {submittedRecord.fullName}. Our team will connect at{' '}
                      <span className="font-mono">{submittedRecord.phone}</span>.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedRecord(null)}
                      className="text-xs font-semibold text-[#F37321] cursor-pointer"
                    >
                      Submit another inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleQuickInquiry} className="mt-4 space-y-3" noValidate>
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      className="hidden"
                    />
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
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#F37321]"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address *"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#F37321]"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Mobile Number *"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#F37321]"
                    />
                    <select
                      aria-label="Select program"
                      value={programId}
                      onChange={(e) => setProgramId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#F37321]"
                    >
                      {PROGRAMS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.shortCode} — {p.title}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={submittingLead}
                      className="w-full py-3 bg-[#F37321] hover:bg-[#dc6214] disabled:opacity-60 text-white font-semibold text-sm rounded-md transition-colors cursor-pointer"
                    >
                      {submittingLead ? 'Submitting...' : 'Submit Inquiry'}
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-zinc-200">
                  <a
                    href={buildWhatsAppUrl({
                      studentName: fullName,
                      programTitle: page.navLabel,
                      query: `Need details regarding ${page.navLabel}.`,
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
                      programTitle: page.navLabel,
                      query: `Need details regarding ${page.navLabel}.`,
                    })}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-zinc-900 bg-white border border-zinc-300 hover:bg-zinc-100 rounded-md"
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

      {/* Highlights Section */}
      <section className="py-12 lg:py-16 bg-zinc-50 border-b border-zinc-200">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 mb-8">
            {page.highlightsTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {page.highlights.map((item) => (
              <article
                key={item.title}
                className="bg-white border border-zinc-200 rounded-xl p-6 shadow-xs"
              >
                <CheckCircle2 className="w-6 h-6 text-[#F37321] mb-3" />
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  {item.title}
                </h3>
                <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Filtered Programs Catalog (for PG, UG, Diploma Admissions pages) */}
      {matchingPrograms.length > 0 && (
        <section className="py-12 lg:py-16 bg-white border-b border-zinc-200">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 mb-6">
              Available <span className="text-[#F37321]">{page.filterCategory} Degrees</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matchingPrograms.map((prog) => (
                <article
                  key={prog.id}
                  className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between shadow-sm"
                >
                  <div>
                    <span className="text-xs font-bold text-[#F37321] uppercase">
                      {prog.duration} · {prog.semesters} Semesters
                    </span>
                    <h3 className="font-display text-lg font-bold text-zinc-900 mt-1.5">
                      {prog.title}
                    </h3>
                    <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                      {prog.summary}
                    </p>
                    <p className="mt-4 font-mono text-sm font-bold text-zinc-900">
                      Fee: ₹{prog.feePerSem.toLocaleString('en-IN')} / Sem
                    </p>
                  </div>
                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onApplyClick(prog.id, 'standard')}
                      className="flex-1 py-2.5 px-3 text-xs font-semibold text-white bg-[#F37321] hover:bg-[#dc6214] rounded-md whitespace-nowrap cursor-pointer"
                    >
                      Apply Now
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/programs/${prog.id}`)}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-zinc-800 hover:text-[#F37321] border border-zinc-300 hover:border-[#F37321] hover:bg-orange-50/50 rounded-md whitespace-nowrap cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>View Details</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Optional 4-Step Flow (How to Apply page) */}
      {page.steps && page.steps.length > 0 && (
        <section className="py-12 lg:py-16 bg-white border-b border-zinc-200">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 text-center mb-10">
              {page.stepsTitle}
            </h2>
            <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-7 left-[12.5%] right-[12.5%] border-t-2 border-dotted border-zinc-300 z-0"
              />
              {page.steps.map((s) => (
                <div
                  key={s.step}
                  className="relative z-10 flex flex-col items-center text-center"
                >
                  <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#F37321] text-white font-display text-xl font-bold ring-[10px] ring-white">
                    {s.step}
                  </span>
                  <h3 className="mt-6 font-display text-base font-bold text-zinc-900">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-600 leading-relaxed">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Optional Important Dates Schedule */}
      {page.datesTable && page.datesTable.length > 0 && (
        <section className="py-12 lg:py-16 bg-white border-b border-zinc-200">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-zinc-900 mb-6 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#F37321]" />
              Admission & Academic Schedule
            </h2>
            <div className="overflow-x-auto border border-zinc-200 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead className="bg-zinc-50 text-xs uppercase text-zinc-600">
                  <tr>
                    <th className="py-3.5 px-5 border-b border-zinc-200">Milestone</th>
                    <th className="py-3.5 px-5 border-b border-zinc-200">Target Date</th>
                    <th className="py-3.5 px-5 border-b border-zinc-200">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-sm">
                  {page.datesTable.map((row) => (
                    <tr key={row.event} className="bg-white">
                      <td className="py-4 px-5 font-medium text-zinc-900">{row.event}</td>
                      <td className="py-4 px-5 font-mono text-zinc-700">{row.date}</td>
                      <td className="py-4 px-5">
                        <span className="px-2.5 py-1 rounded text-xs font-semibold bg-orange-50 text-[#F37321]">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Optional FAQ Accordion */}
      {page.faqs && page.faqs.length > 0 && (
        <section className="py-12 lg:py-16 bg-white border-b border-zinc-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-zinc-900 text-center mb-8">
              Detailed Admission FAQs
            </h2>
            <div className="divide-y divide-zinc-200 border-y border-zinc-200">
              {page.faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 py-4 text-left font-medium cursor-pointer"
                    >
                      <span className={isOpen ? 'text-[#F37321]' : 'text-zinc-900'}>
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-zinc-500 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-sm text-zinc-600 leading-relaxed">{faq.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Optional Regional Admission Offices */}
      {page.offices && page.offices.length > 0 && (
        <section className="py-12 lg:py-16 bg-white border-b border-zinc-200">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-zinc-900 mb-6">
              Regional Admission Counseling Offices
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {page.offices.map((office) => (
                <div
                  key={office.city}
                  className="bg-zinc-50 border border-zinc-200 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-center gap-2 font-display text-base font-bold text-zinc-900">
                    <MapPin className="w-4 h-4 text-[#F37321]" />
                    <span>{office.city}</span>
                  </div>
                  <p className="text-xs text-zinc-600 leading-relaxed">{office.address}</p>
                  <div className="flex items-center justify-between pt-2 text-xs text-zinc-700 font-mono">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#F37321]" />
                      {office.phone}
                    </span>
                    <span>{office.timing}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick Navigation Across All Admission Guides */}
      <section className="py-12 bg-zinc-50">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <h3 className="font-display text-lg font-bold text-zinc-900 mb-4">
            All Admission & Regulatory Pages
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {ADMISSION_DROPDOWN_LINKS.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => onNavigate(`/admissions/${item.slug}`)}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  page.slug === item.slug
                    ? 'bg-orange-50 border-[#F37321] text-[#F37321]'
                    : 'bg-white border-zinc-200 text-zinc-800 hover:border-[#F37321]'
                }`}
              >
                <span className="text-xs font-semibold truncate">{item.title}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
