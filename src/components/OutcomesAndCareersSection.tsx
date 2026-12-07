import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Check,
  File,
  Headset,
  Laptop,
  SquarePen,
} from 'lucide-react';

interface OutcomesAndCareersSectionProps {
  onApplyClick: () => void;
}

const HIRING_LOGOS = [
  // Page 1 (exact 18 logos shown in official Our Top Recruiters 6x3 grid)
  { id: 'zeilhoch', name: 'Zeilhoch', src: '/assets/lpu-ref/recruiters/01-zeilhoch.png' },
  { id: 'bluetea', name: 'Blue Tea', src: '/assets/lpu-ref/recruiters/02-bluetea.png' },
  { id: 'heleum', name: 'Heleum', src: '/assets/lpu-ref/recruiters/03-heleum.png' },
  { id: 'internselite', name: 'InternsElite', src: '/assets/lpu-ref/recruiters/04-internselite.png' },
  { id: 'cvent', name: 'Cvent', src: '/assets/lpu-ref/recruiters/05-cvent.png' },
  { id: 'leverage-edu', name: 'Leverage Edu', src: '/assets/lpu-ref/recruiters/06-leverage-edu.png' },
  { id: 'agile-capital', name: 'Agile Capital Services', src: '/assets/lpu-ref/recruiters/07-agile-capital-services.png' },
  { id: 'deltax', name: 'DeltaX', src: '/assets/lpu-ref/recruiters/08-deltax.png' },
  { id: 'vfn-group', name: 'VFN Group', src: '/assets/lpu-ref/recruiters/09-vfn-group.png' },
  { id: 'axis-bank', name: 'Axis Bank', src: '/assets/lpu-ref/recruiters/10-axis-bank.png' },
  { id: 'vidhyashala', name: 'Vidhyashala', src: '/assets/lpu-ref/recruiters/11-vidhyashala.png' },
  { id: 'cashinvoice', name: 'Cashinvoice', src: '/assets/lpu-ref/recruiters/12-cashinvoice.png' },
  { id: 'codeyoung', name: 'Codeyoung', src: '/assets/lpu-ref/recruiters/13-codeyoung.png' },
  { id: 'bajaj-finserv', name: 'Bajaj Finserv', src: '/assets/lpu-ref/recruiters/14-bajaj-finserv.png' },
  { id: 'internzvalley', name: 'Internzvalley', src: '/assets/lpu-ref/recruiters/15-internzvalley.png' },
  { id: 'easemytrip', name: 'EaseMyTrip', src: '/assets/lpu-ref/recruiters/16-easemytrip.png' },
  { id: 'amazon', name: 'Amazon', src: '/assets/lpu-ref/recruiters/17-amazon.png' },
  { id: 'eduminds', name: 'Eduminds Learning', src: '/assets/lpu-ref/recruiters/18-eduminds.png' },
  // Page 2 (next 18 official recruiters for left/right arrow pagination)
  { id: 'gladify', name: 'Gladify', src: '/assets/lpu-ref/recruiters/19-gladify.png' },
  { id: 'hirrrey', name: 'Hirrrey', src: '/assets/lpu-ref/recruiters/20-hirrrey.png' },
  { id: 'intellipaat', name: 'Intellipaat', src: '/assets/lpu-ref/recruiters/21-intellipaat.png' },
  { id: 'kable-one', name: 'Kable One', src: '/assets/lpu-ref/recruiters/22-kable-one.png' },
  { id: 'moxi-outsourcing', name: 'Moxi Outsourcing', src: '/assets/lpu-ref/recruiters/23-moxi-outsourcing.png' },
  { id: 'kalvium', name: 'Kalvium', src: '/assets/lpu-ref/recruiters/24-kalvium.png' },
  { id: 'magicpin', name: 'Magicpin', src: '/assets/lpu-ref/recruiters/25-magicpin.png' },
  { id: 'jaro-education', name: 'Jaro Education', src: '/assets/lpu-ref/recruiters/26-jaro-education.png' },
  { id: 'mindenious', name: 'Mindenious', src: '/assets/lpu-ref/recruiters/27-mindenious.png' },
  { id: 'merit-shott', name: 'Merit shott', src: '/assets/lpu-ref/recruiters/28-merit-shott.png' },
  { id: 'hdfc-bank', name: 'HDFC Bank', src: '/assets/lpu-ref/recruiters/29-hdfc-bank.png' },
  { id: 'oben-electric', name: 'Oben Electric', src: '/assets/lpu-ref/recruiters/30-oben-electric.png' },
  { id: 'great-learning', name: 'Great Learning', src: '/assets/lpu-ref/recruiters/31-great-learning.png' },
  { id: 'g4s', name: 'G4S', src: '/assets/lpu-ref/recruiters/32-g4s.png' },
  { id: 'pregrad', name: 'Pregrad', src: '/assets/lpu-ref/recruiters/33-pregrad.png' },
  { id: 'flights-mojo', name: 'Flights Mojo', src: '/assets/lpu-ref/recruiters/34-flights-mojo.png' },
  { id: 'planet-spark', name: 'Planet Spark', src: '/assets/lpu-ref/recruiters/35-planet-spark.png' },
  { id: 'myntra', name: 'Myntra', src: '/assets/lpu-ref/recruiters/36-myntra.png' },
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

const MORE_THAN_DEGREE_ITEMS = [
  {
    id: 'exclusive-resources',
    title: 'Access to Exclusive Resources',
    Icon: File,
    points: [
      'Get access to a vast repository of online scholarly articles, case studies and journals',
      'Fulfill your academic requirement through various e-resources',
    ],
  },
  {
    id: 'seminars-workshops',
    title: 'Seminars & Workshops',
    Icon: Award,
    points: [
      'Professional Enhancement Workshops and Seminars',
      'Opportunity to learn from the experts and get latest Industry insights',
    ],
  },
  {
    id: 'eminent-webinars',
    title: 'Webinars by Eminent Speakers',
    Icon: Headset,
    points: [
      'Get educational inputs based on real-world life experiences',
      'Broaden scope for knowledge and skills',
    ],
  },
  {
    id: 'mock-interviews',
    title: 'Mock Interviews',
    Icon: Laptop,
    points: [
      'Practice sessions to boost your confidence and perform well in the actual Interview',
      'Constructive feedback and guidance for continuous improvement',
    ],
  },
  {
    id: 'research-opportunities',
    title: 'Research Opportunities',
    Icon: SquarePen,
    points: [
      'World class research facilities and infrastructure to undertake research endeavors',
      'Central Instrumentation Facility, Industry Sponsored Labs',
    ],
  },
  {
    id: 'incubation-centers',
    title: 'Incubation Centers',
    Icon: Briefcase,
    points: [
      'Provision for office space & equipment',
      'Technology support and seed capital',
    ],
  },
];

export const OutcomesAndCareersSection: React.FC<OutcomesAndCareersSectionProps> = ({
  onApplyClick,
}) => {
  const [careerOffset, setCareerOffset] = useState(0);
  const [recruiterPage, setRecruiterPage] = useState(0);

  const visibleCareerCards = [0, 1, 2, 3].map(
    (idx) => CAREER_SERVICES_CARDS[(careerOffset + idx) % CAREER_SERVICES_CARDS.length]
  );

  const totalRecruiterPages = Math.ceil(HIRING_LOGOS.length / 18);
  const visibleRecruiters = HIRING_LOGOS.slice(
    recruiterPage * 18,
    recruiterPage * 18 + 18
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
                loading="lazy"
                decoding="async"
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

      {/* Get More than Just a Degree */}
      <section id="morethandegree" className="py-12 lg:py-16 bg-white border-b border-zinc-100">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div>
            <h2 className="font-display text-2xl sm:text-[34px] text-zinc-700 leading-tight">
              <span className="border-b-[3px] border-[#f58225] pb-1 inline-block font-normal tracking-tight mr-2">
                Get More than
              </span>
              <span className="font-bold tracking-tight">Just a Degree</span>
            </h2>
            <p className="text-sm sm:text-base text-zinc-700 mt-4">
              Get access to exclusive resources, seminars by experts, and hands-on workshops. All-inclusive!
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {MORE_THAN_DEGREE_ITEMS.map(({ id, title, Icon, points }) => (
              <div key={id} className="flex flex-col items-start">
                <Icon className="w-9 h-9 text-zinc-600 stroke-[1.5]" aria-hidden="true" />
                <h3 className="mt-3 font-display text-lg sm:text-[19px] font-bold text-[#f58225]">
                  {title}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-[13.5px] sm:text-sm text-zinc-700 leading-relaxed"
                    >
                      <Check
                        className="w-4 h-4 text-[#f58225] shrink-0 mt-1 stroke-[2.2]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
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
                    loading="lazy"
                    decoding="async"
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

      {/* Our Top Recruiters (Official lpuonline.com 6x3 Grid) */}
      <section id="ourlearner" className="py-12 lg:py-16 bg-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="flex items-start justify-between gap-4 mb-8">
            <h2 className="font-display text-2xl sm:text-[34px] text-zinc-700 leading-tight">
              <span className="border-b-[3px] border-[#f58225] pb-1 inline-block font-normal tracking-tight mr-2">
                Our Top
              </span>
              <span className="font-bold tracking-tight">Recruiters</span>
            </h2>

            <div className="inline-flex items-center shrink-0">
              <button
                type="button"
                onClick={() =>
                  setRecruiterPage(
                    (prev) => (prev - 1 + totalRecruiterPages) % totalRecruiterPages
                  )
                }
                aria-label="Previous recruiters"
                className="w-[46px] h-[46px] inline-flex items-center justify-center bg-[#fdfff7] hover:bg-[#f2ebdf] text-zinc-900 border border-[#f2f2f2] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.75]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setRecruiterPage((prev) => (prev + 1) % totalRecruiterPages)
                }
                aria-label="Next recruiters"
                className="w-[46px] h-[46px] inline-flex items-center justify-center bg-[#f58220] hover:bg-[#dc6214] text-zinc-950 border border-[#f2f2f2] transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
            {visibleRecruiters.map((company) => (
              <div
                key={company.id}
                className="bg-white border border-zinc-100 shadow-[0_4px_16px_rgba(15,23,42,0.06)] rounded-[2px] h-[82px] sm:h-[90px] px-4 py-2.5 flex items-center justify-center overflow-hidden"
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
