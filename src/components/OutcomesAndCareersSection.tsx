import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface OutcomesAndCareersSectionProps {
  onApplyClick: () => void;
}

const HIRING_LOGOS = [
  { id: 'hcltech', name: 'HCLTech', src: '/assets/lpu-ref/hcltech.webp' },
  { id: 'amazon', name: 'Amazon', src: '/assets/lpu-ref/amazon.webp' },
  { id: 'blue-tea', name: 'Blue Tea', src: '/assets/lpu-ref/blue-tea.webp' },
  { id: 'axis-bank', name: 'Axis Bank', src: '/assets/lpu-ref/axis-bank.webp' },
  { id: 'myntra', name: 'Myntra', src: '/assets/lpu-ref/myntra.webp' },
  { id: 'hdfc-bank', name: 'HDFC Bank', src: '/assets/lpu-ref/hdfc-bank.webp' },
  { id: 'yatra', name: 'Yatra', src: '/assets/lpu-ref/yatra.webp' },
  { id: 'easemytrip', name: 'EaseMyTrip', src: '/assets/lpu-ref/easemytrip.webp' },
  { id: 'pregrad', name: 'Pregrad', src: '/assets/lpu-ref/pregrad.webp' },
  { id: 'cash-invoice', name: 'Cash Invoice', src: '/assets/lpu-ref/cash-invoice.webp' },
];

const ADMISSION_STEPS = [
  {
    step: 1,
    title: 'Registration',
    description: 'Sign up and pay the initial registration fee.',
  },
  {
    step: 2,
    title: 'Online Application',
    description:
      'Complete the application form with the required details, upload all necessary documents, and pay the applicable program fee.',
  },
  {
    step: 3,
    title: 'Provisional Registration & LMS Access',
    description:
      'Receive provisional student registration & access to the Learning Management System (LMS). Login credentials are shared via email.',
  },
  {
    step: 4,
    title: 'Document Verification & Admission Confirmation',
    description:
      'Submitted documents are reviewed by the admissions team. Upon successful verification, admission is formally confirmed.',
  },
];

const CAREER_SERVICES_CARDS = [
  {
    id: 'placement-support',
    title: 'Placement Support',
    image: '/assets/lpu-ref/placement-support.webp',
    features: [
      'Virtual placement drives with top recruiters',
      'Expert CV-building and career counseling',
      'Opportunities across industries & remote roles',
    ],
  },
  {
    id: 'industry-readiness',
    title: 'Industry Readiness',
    image: '/assets/lpu-ref/industry-readiness.webp',
    features: [
      'Masterclasses & workshops to sharpen skills',
      'Training in Excel, presentations & digital tools',
      'Insights from professionals & alumni experiences',
    ],
  },
  {
    id: 'interview-preparation',
    title: 'Interview Preparation',
    image: '/assets/lpu-ref/interview-preparation.webp',
    features: [
      'Mock interviews with expert feedback',
      'Soft skills training in communication & leadership',
      'Confidence to excel in real job interviews',
    ],
  },
  {
    id: 'career-growth-network',
    title: 'Career Growth Network',
    image: '/assets/lpu-ref/career-growth-network.webp',
    features: [
      'Alumni & corporate connections for career expansion',
      'Mentorship from experienced professionals',
      'Career guidance and support after graduation',
    ],
  },
];

export const OutcomesAndCareersSection: React.FC<OutcomesAndCareersSectionProps> = ({
  onApplyClick,
}) => {
  const [careerOffset, setCareerOffset] = useState(0);

  const visibleCareerCards = [0, 1, 2, 3].map(
    (idx) => CAREER_SERVICES_CARDS[(careerOffset + idx) % CAREER_SERVICES_CARDS.length]
  );

  return (
    <>
      {/* Online LPU Sample Certificate (from lpu.universityadmission.co.in) */}
      <section id="samplecertificate" className="py-10 lg:py-16 bg-[#f48222]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-12 gap-6 lg:gap-10 items-center text-white">
            <div className="relative col-span-12 lg:col-span-5 flex justify-center">
              <img
                src="/assets/lpu-ref/sample-certificate.webp"
                alt="Online LPU Sample Certificate"
                referrerPolicy="no-referrer"
                className="w-full max-w-[360px] lg:max-w-[400px] h-auto object-contain rounded shadow-md bg-white"
              />
            </div>

            <div className="col-span-12 lg:col-span-7 space-y-6 lg:space-y-8">
              <div className="space-y-3">
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold">
                  Online LPU Sample Certificate
                </h2>
                <p className="text-sm lg:text-base text-white/95">
                  Get a prestigious degree
                </p>
              </div>

              <button
                type="button"
                onClick={onApplyClick}
                className="bg-white text-[#f48222] hover:bg-orange-50 w-full sm:w-auto sm:px-10 py-3 rounded-md text-sm font-semibold transition-colors cursor-pointer"
              >
                Apply Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Career Services That Turn Your Dreams Into Reality (from lpuonline.com) */}
      <section id="careers" className="py-12 lg:py-16 bg-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="flex items-start justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-[34px] text-zinc-700 leading-tight">
                <span className="border-b-[3px] border-[#f58225] pb-1 inline-block font-normal tracking-tight mr-2">
                  Career Services
                </span>
                <span className="font-bold tracking-tight">
                  That Turn Your Dreams Into Reality
                </span>
              </h2>
              <p className="text-sm sm:text-base text-zinc-700 mt-4">
                Bridging the gap between learning and earning with career-focused support.
              </p>
            </div>

            <div className="hidden sm:inline-flex items-center shrink-0">
              <button
                type="button"
                onClick={() =>
                  setCareerOffset(
                    (prev) =>
                      (prev - 1 + CAREER_SERVICES_CARDS.length) %
                      CAREER_SERVICES_CARDS.length
                  )
                }
                aria-label="Previous career services"
                className="w-[46px] h-[46px] inline-flex items-center justify-center bg-[#fdfff7] hover:bg-[#f2ebdf] text-zinc-900 border border-[#f2f2f2] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.75]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCareerOffset((prev) => (prev + 1) % CAREER_SERVICES_CARDS.length)
                }
                aria-label="Next career services"
                className="w-[46px] h-[46px] inline-flex items-center justify-center bg-[#f58220] hover:bg-[#dc6214] text-zinc-950 border border-[#f2f2f2] transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleCareerCards.map((card) => (
              <article
                key={card.id}
                className="bg-white rounded-t-xl rounded-b-lg shadow-[0_8px_28px_rgba(15,23,42,0.08)] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-t-xl bg-zinc-100">
                  <img
                    src={card.image}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5 sm:p-6 flex-1 bg-white">
                  <h3 className="font-display text-lg font-bold text-[#f58225]">
                    {card.title}
                  </h3>
                  <ul className="mt-3.5 space-y-2.5 text-sm text-zinc-700 leading-relaxed">
                    {card.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-zinc-600 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Our Learners Work At — Top Hiring Partners Marquee */}
      <section id="ourlearner" className="pt-10 pb-8 lg:pt-16 lg:pb-12 bg-gray-100">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col gap-1 mb-6 lg:mb-10 text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
              Our learners work at
            </h2>
            <p className="text-sm text-zinc-600">
              Top hiring partners of Online LPU University
            </p>
          </div>

          <div className="relative overflow-hidden whitespace-nowrap">
            <div className="lpu-logo-marquee-track flex gap-3 md:gap-4 cursor-pointer py-3">
              {[...HIRING_LOGOS, ...HIRING_LOGOS].map((company, idx) => (
                <div
                  key={`${company.id}-${idx}`}
                  className="shrink-0 flex items-center justify-center bg-white p-3 shadow-md overflow-hidden rounded h-[80px] w-[160px] md:w-[200px]"
                >
                  <img
                    src={company.src}
                    alt={`${company.name} logo`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Admission Process */}
      <section id="admissionprocess" className="py-8 pt-4 lg:py-16 bg-gray-100 text-center">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col items-center justify-center mb-6 lg:mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
              Admission Process
            </h2>
            <p className="text-sm md:text-base text-gray-900 mt-1.5">
              We are committed to providing a seamless and efficient admission process for our students.
            </p>
          </div>

          <div className="bg-white py-10 px-4 sm:px-8 rounded-xl">
            <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-7 left-[12.5%] right-[12.5%] border-t-2 border-dotted border-zinc-300 z-0"
              />
              {ADMISSION_STEPS.map((item) => (
                <div key={item.step} className="relative z-10 flex flex-col items-center text-center px-1">
                  <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#F37321] text-white font-display text-xl font-bold ring-[10px] ring-white">
                    {item.step}
                  </span>
                  <h3 className="mt-7 font-display text-[17px] font-bold text-zinc-800 leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm text-zinc-600 leading-relaxed max-w-[260px]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={onApplyClick}
                className="bg-[#F37321] hover:bg-[#dc6214] text-white font-semibold text-sm uppercase tracking-wide px-8 py-3.5 rounded-lg transition-colors cursor-pointer"
              >
                ENROLL NOW
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
