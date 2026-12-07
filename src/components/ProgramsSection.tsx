import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
} from 'lucide-react';
import {
  PROGRAMS,
  ProgramItem,
} from '../data/lpuData';
import heroWinterStudentImg from '../assets/images/hero_winter_student_1795787263439.webp';
import heroTurningPointImg from '../assets/images/hero_turning_point_students_1795787263012.webp';
import heroLinkedinLearnerImg from '../assets/images/hero_linkedin_learner_1795787263465.webp';
import heroJaiJawanImg from '../assets/images/hero_jai_jawan_scholars_1795787264967.webp';
import heroJanLaptopImg from '../assets/images/hero_jan_session_laptop_1795787265091.webp';
import heroOnlineMbaImg from '../assets/images/hero_online_mba_executives_1795787265065.webp';

interface ProgramsSectionProps {
  onSelectProgram: (program: ProgramItem) => void;
  onApplyClick: (programId: string) => void;
  shortlistIds: string[];
  onToggleShortlist: (programId: string) => void;
  onOpenCompare: () => void;
}

type ProgramTabKey = 'All' | 'Bachelors' | 'Masters';

interface ShowcaseProgramCard {
  id: string;
  programId: string;
  tab: 'Bachelors' | 'Masters' | 'Diploma';
  title: string;
  duration: string;
  feeText: string;
  approvedText: string;
  image: string;
  imagePosition?: string;
}

const SHOWCASE_PROGRAMS: ShowcaseProgramCard[] = [
  {
    id: 'mba',
    programId: 'mba',
    tab: 'Masters',
    title: 'Master of Business Administration',
    duration: '2 Years',
    feeText: 'INR 1,92,000',
    approvedText: 'UGC, NIRF, AICTE',
    image: heroOnlineMbaImg,
    imagePosition: 'object-center',
  },
  {
    id: 'mca',
    programId: 'mca',
    tab: 'Masters',
    title: 'Master of Computer Applications',
    duration: '2 Years',
    feeText: 'INR 1,52,000',
    approvedText: 'UGC, NIRF, AICTE',
    image: heroLinkedinLearnerImg,
    imagePosition: 'object-top',
  },
  {
    id: 'msc',
    programId: 'msc-ds',
    tab: 'Masters',
    title: 'Master of Science',
    duration: '2 Years',
    feeText: 'INR 92,000',
    approvedText: 'UGC, NIRF, AICTE',
    image: heroJanLaptopImg,
    imagePosition: 'object-center',
  },
  {
    id: 'mcom',
    programId: 'mcom',
    tab: 'Masters',
    title: 'Master of Commerce',
    duration: '2 Years',
    feeText: 'INR 92,000',
    approvedText: 'UGC, NIRF, AICTE',
    image: heroJaiJawanImg,
    imagePosition: 'object-top',
  },
  {
    id: 'ma',
    programId: 'ma-english',
    tab: 'Masters',
    title: 'Master of Arts',
    duration: '2 Years',
    feeText: 'INR 72,000',
    approvedText: 'UGC, NIRF, AICTE',
    image: heroTurningPointImg,
    imagePosition: 'object-center',
  },
  {
    id: 'bba',
    programId: 'bba',
    tab: 'Bachelors',
    title: 'Bachelor of Business Administration',
    duration: '3 Years',
    feeText: 'INR 1,38,000',
    approvedText: 'UGC, NIRF, AICTE',
    image: heroOnlineMbaImg,
    imagePosition: 'object-top',
  },
  {
    id: 'bca',
    programId: 'bca',
    tab: 'Bachelors',
    title: 'Bachelor of Computer Applications',
    duration: '3 Years',
    feeText: 'INR 1,38,000',
    approvedText: 'UGC, NIRF, AICTE',
    image: heroWinterStudentImg,
    imagePosition: 'object-top',
  },
  {
    id: 'ba',
    programId: 'ba',
    tab: 'Bachelors',
    title: 'Bachelor of Arts',
    duration: '3 Years',
    feeText: 'INR 1,08,000',
    approvedText: 'UGC, NIRF, AICTE',
    image: heroJanLaptopImg,
    imagePosition: 'object-center',
  },
  {
    id: 'diploma',
    programId: 'dba',
    tab: 'Diploma',
    title: 'Diploma Programs',
    duration: '1 Years',
    feeText: 'INR 46,000',
    approvedText: 'UGC, NIRF, AICTE',
    image: heroTurningPointImg,
    imagePosition: 'object-top',
  },
];

interface AccreditationCardItem {
  id: 'the' | 'qs' | 'aicte' | 'wes' | 'ugc' | 'naac';
  title: string;
}

const ACCREDITATION_ITEMS: AccreditationCardItem[] = [
  { id: 'the', title: 'Times Higher Education' },
  { id: 'qs', title: 'QS World Ranking' },
  { id: 'aicte', title: 'All India Council for Technical Education' },
  { id: 'wes', title: 'World Education Services' },
  { id: 'ugc', title: 'University Grants Commission (UGC)' },
  { id: 'naac', title: 'NAAC Grade A++ Accredited' },
];

const AccreditationBadge: React.FC<{ id: AccreditationCardItem['id'] }> = ({ id }) => {
  if (id === 'the') {
    return (
      <div className="flex items-center gap-1 select-none">
        <span className="bg-[linear-gradient(135deg,#F43F5E_0%,#C026D3_52%,#6366F1_100%)] text-white font-display font-black text-[10px] leading-none px-1.5 py-2 rounded-[4px] tracking-tighter">
          THE
        </span>
        <span className="text-[6.5px] leading-[1.15] font-semibold text-zinc-800 text-left">
          Times
          <br />
          Higher
          <br />
          Education
        </span>
      </div>
    );
  }

  if (id === 'qs') {
    return (
      <div className="flex flex-col items-center justify-center select-none">
        <div className="flex items-center gap-1">
          <span className="bg-[#F59E0B] text-white font-display font-black text-[10px] px-1 py-0.5 rounded-[2px] leading-none">
            QS
          </span>
          <span className="text-[5.5px] leading-[1.05] font-bold text-zinc-900 text-left uppercase">
            World
            <br />
            University
            <br />
            Rankings
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-1 w-full justify-end">
          <span className="h-[2px] w-6 bg-[#F59E0B] inline-block" />
          <span className="text-[7px] font-bold text-zinc-800 leading-none">2025</span>
        </div>
      </div>
    );
  }

  if (id === 'aicte') {
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12 select-none" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="#FEF3C7" stroke="#D97706" strokeWidth="3.5" />
        <circle cx="32" cy="32" r="20" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.5" strokeDasharray="3 2" />
        <circle cx="32" cy="32" r="11" fill="#F59E0B" />
        <text
          x="32"
          y="34.5"
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="800"
          fill="#111827"
          fontFamily="sans-serif"
        >
          AICTE
        </text>
      </svg>
    );
  }

  if (id === 'wes') {
    return (
      <div className="flex items-center gap-1 select-none">
        <span className="border-[1.5px] border-[#16A34A] text-[#15803D] font-display font-extrabold text-[9.5px] px-1.5 py-0.5 rounded-full leading-none">
          WES
        </span>
        <span className="text-[5.5px] leading-[1.1] font-bold text-[#15803D] text-left uppercase">
          World
          <br />
          Education
          <br />
          Services
        </span>
      </div>
    );
  }

  if (id === 'ugc') {
    return (
      <div className="flex flex-col items-center justify-center select-none">
        <div className="w-8 h-8 rounded-full border-2 border-[#1E3A8A] bg-[#EFF6FF] flex items-center justify-center">
          <span className="font-display font-black text-[9.5px] text-[#1E3A8A]">UGC</span>
        </div>
        <span className="text-[6px] font-bold text-zinc-700 mt-0.5 tracking-wider">INDIA</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <span className="text-[7px] font-bold uppercase tracking-wider text-zinc-700 leading-none">
        NAAC
      </span>
      <span className="font-display font-black text-[18px] text-[#F37321] leading-none mt-0.5">
        A++
      </span>
      <span className="text-[6px] font-semibold text-zinc-600 leading-none mt-0.5">
        3.68 / 4.00
      </span>
    </div>
  );
};

export const ProgramsSection: React.FC<ProgramsSectionProps> = ({
  onSelectProgram,
  onApplyClick,
}) => {
  const [rankingStartIdx, setRankingStartIdx] = useState(0);
  const [isRankingPaused, setIsRankingPaused] = useState(false);
  const [rankingCardsPerView, setRankingCardsPerView] = useState<number>(() => {
    if (typeof window === 'undefined') return 4;
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1024) return 2;
    return 4;
  });
  const [activeTab, setActiveTab] = useState<ProgramTabKey>('All');
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [cardsPerView, setCardsPerView] = useState<number>(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  });
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);

  const extendedAccreditations = useMemo(() => {
    return [...ACCREDITATION_ITEMS, ...ACCREDITATION_ITEMS.slice(0, 4)];
  }, []);

  useEffect(() => {
    const updateRankingPerView = () => {
      if (window.innerWidth < 640) {
        setRankingCardsPerView(1);
      } else if (window.innerWidth < 1024) {
        setRankingCardsPerView(2);
      } else {
        setRankingCardsPerView(4);
      }
    };
    updateRankingPerView();
    window.addEventListener('resize', updateRankingPerView);
    return () => window.removeEventListener('resize', updateRankingPerView);
  }, []);

  useEffect(() => {
    if (isRankingPaused) return;
    const timer = window.setInterval(() => {
      setRankingStartIdx((prev) => (prev + 1) % ACCREDITATION_ITEMS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [isRankingPaused]);

  const tabPrograms = useMemo(() => {
    if (activeTab === 'Bachelors') {
      return SHOWCASE_PROGRAMS.filter((p) => p.tab === 'Bachelors');
    }
    if (activeTab === 'Masters') {
      return SHOWCASE_PROGRAMS.filter((p) => p.tab === 'Masters');
    }
    return SHOWCASE_PROGRAMS;
  }, [activeTab]);

  const maxCarouselIdx = Math.max(0, tabPrograms.length - cardsPerView);

  useEffect(() => {
    const updateCardsPerView = () => {
      if (window.innerWidth < 640) {
        setCardsPerView(1);
      } else if (window.innerWidth < 1024) {
        setCardsPerView(2);
      } else {
        setCardsPerView(3);
      }
    };
    updateCardsPerView();
    window.addEventListener('resize', updateCardsPerView);
    return () => window.removeEventListener('resize', updateCardsPerView);
  }, []);

  useEffect(() => {
    setCarouselIdx(0);
  }, [activeTab]);

  useEffect(() => {
    if (carouselIdx > maxCarouselIdx) {
      setCarouselIdx(maxCarouselIdx);
    }
  }, [carouselIdx, maxCarouselIdx]);

  useEffect(() => {
    if (isCarouselPaused || maxCarouselIdx <= 0) return;
    const timer = window.setInterval(() => {
      setCarouselIdx((prev) => (prev >= maxCarouselIdx ? 0 : prev + 1));
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isCarouselPaused, maxCarouselIdx]);

  const handlePrevCarousel = () => {
    setCarouselIdx((prev) => (prev <= 0 ? maxCarouselIdx : prev - 1));
  };

  const handleNextCarousel = () => {
    setCarouselIdx((prev) => (prev >= maxCarouselIdx ? 0 : prev + 1));
  };

  const handleInspectProgram = (programId: string) => {
    const matched = PROGRAMS.find((item) => item.id === programId);
    if (matched) {
      onSelectProgram(matched);
    }
  };

  return (
    <>
      {/* Ranking & Accreditation Section (Official lpu.universityadmission.co.in Structure) */}
      <section id="rankings" className="py-12 lg:py-16 bg-white border-b border-zinc-200">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="text-center mb-9">
            <h2 className="font-display text-[28px] sm:text-[34px] font-extrabold tracking-tight text-zinc-950 leading-tight">
              Ranking &amp; Accreditation
            </h2>
            <p className="text-[15px] sm:text-[17px] text-zinc-800 mt-2">
              How about getting a degree from the top ranked university?
            </p>
          </div>

          {/* Horizontal 4-Card Carousel with Overhanging Circular Emblem Badges */}
          <div
            onMouseEnter={() => setIsRankingPaused(true)}
            onMouseLeave={() => setIsRankingPaused(false)}
          >
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-out will-change-transform"
                style={{
                  transform: `translateX(-${(rankingStartIdx * 100) / rankingCardsPerView}%)`,
                }}
              >
                {extendedAccreditations.map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="shrink-0 pl-11 pr-3 py-3"
                    style={{ width: `${100 / rankingCardsPerView}%` }}
                  >
                    <article className="relative h-[126px] bg-[#F7F7F8] border border-zinc-200/75 rounded-xl flex items-center pl-12 pr-4 transition-shadow hover:shadow-sm">
                      <div className="absolute -left-9 top-1/2 -translate-y-1/2 w-[74px] h-[74px] rounded-full bg-white border border-zinc-100 shadow-[0_4px_14px_rgba(15,23,42,0.08)] flex items-center justify-center p-1.5">
                        <AccreditationBadge id={item.id} />
                      </div>
                      <h3 className="text-[14.5px] font-medium text-zinc-900 leading-snug">
                        {item.title}
                      </h3>
                    </article>
                  </div>
                ))}
              </div>
            </div>

            {/* 6 Centered Pagination Dots */}
            <div
              role="tablist"
              aria-label="Ranking and accreditation slides"
              className="mt-5 flex items-center justify-center gap-2.5"
            >
              {ACCREDITATION_ITEMS.map((item, idx) => {
                const isActive = rankingStartIdx === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show ${item.title}`}
                    onClick={() => setRankingStartIdx(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
                      isActive ? 'bg-[#1D72F3]' : 'bg-[#BDBDBD] hover:bg-zinc-500'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Top Online UG & PG Programs Section */}
      <section id="programs" className="py-12 lg:py-16 bg-white border-b border-zinc-200">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          {/* Segmented Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Program Level Filter"
            className="inline-flex items-center bg-[#F6F7F8] p-1 rounded-xl border border-zinc-200/70"
          >
            {(
              [
                { key: 'All', label: 'All Programs' },
                { key: 'Bachelors', label: 'Bachelors' },
                { key: 'Masters', label: 'Masters' },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 sm:px-5 py-2 text-[14px] rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-white text-zinc-950 font-semibold shadow-[0_1px_4px_rgba(0,0,0,0.08)] border border-zinc-200/80'
                      : 'bg-transparent text-zinc-700 font-medium hover:text-zinc-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Section Heading */}
          <h2 className="font-display text-[26px] sm:text-[32px] font-extrabold tracking-tight text-zinc-950 mt-4 mb-7 leading-tight">
            Top Online UG &amp; PG Programs
          </h2>

          {/* Horizontal Sliding Program Cards Carousel */}
          <div
            className="relative"
            onMouseEnter={() => setIsCarouselPaused(true)}
            onMouseLeave={() => setIsCarouselPaused(false)}
          >
            {maxCarouselIdx > 0 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevCarousel}
                  aria-label="Previous programs"
                  className="absolute left-2 sm:left-3 top-[178px] sm:top-[194px] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/85 hover:bg-white backdrop-blur-sm border border-zinc-200/80 shadow-md flex items-center justify-center text-sky-600 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextCarousel}
                  aria-label="Next programs"
                  className="absolute right-2 sm:right-3 top-[178px] sm:top-[194px] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/85 hover:bg-white backdrop-blur-sm border border-zinc-200/80 shadow-md flex items-center justify-center text-sky-600 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="overflow-hidden py-1">
              <div className="-mx-3">
                <div
                  className="flex transition-transform duration-500 ease-out will-change-transform"
                  style={{
                    transform: `translateX(-${(carouselIdx * 100) / cardsPerView}%)`,
                  }}
                >
                  {tabPrograms.map((item) => (
                    <div
                      key={item.id}
                      className="shrink-0 px-3"
                      style={{ width: `${100 / cardsPerView}%` }}
                    >
                      <article className="h-full bg-white rounded-2xl border border-zinc-200/90 shadow-[0_6px_22px_rgba(15,23,42,0.06)] overflow-hidden flex flex-col">
                        <button
                          type="button"
                          onClick={() => handleInspectProgram(item.programId)}
                          className="block w-full h-[205px] sm:h-[222px] overflow-hidden bg-zinc-100 cursor-pointer focus:outline-none"
                          aria-label={`View ${item.title} details`}
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            width={1376}
                            height={768}
                            className={`w-full h-full object-cover ${item.imagePosition ?? 'object-center'} transition-transform duration-300 hover:scale-[1.03]`}
                            loading="lazy"
                            decoding="async"
                          />
                        </button>

                        <div className="p-5 sm:p-6 flex flex-col flex-1">
                          <h3 className="font-display text-[19px] font-bold text-zinc-950 truncate">
                            <button
                              type="button"
                              onClick={() => handleInspectProgram(item.programId)}
                              title={item.title}
                              className="w-full text-left truncate hover:text-[#F58220] transition-colors cursor-pointer"
                            >
                              {item.title}
                            </button>
                          </h3>

                          <div className="mt-4 space-y-2.5 text-[14px]">
                            <div className="flex items-center gap-2.5 text-zinc-700">
                              <Calendar className="w-4 h-4 text-zinc-700 shrink-0" />
                              <span className="truncate">
                                <span className="font-semibold text-zinc-900">Duration:</span>{' '}
                                <span className="text-zinc-600">{item.duration}</span>
                              </span>
                            </div>

                            <div className="flex items-center gap-2.5 text-zinc-700">
                              <span
                                aria-hidden="true"
                                className="w-4 text-center font-semibold text-zinc-900 shrink-0"
                              >
                                ₹
                              </span>
                              <span className="truncate">
                                <span className="font-semibold text-zinc-900">Fee:</span>{' '}
                                <span className="text-zinc-600 font-medium tabular-nums">
                                  {item.feeText}
                                </span>
                              </span>
                            </div>

                            <div className="flex items-center gap-2.5 text-zinc-700">
                              <CheckCircle2 className="w-4 h-4 text-zinc-700 shrink-0" />
                              <span className="truncate">
                                <span className="font-semibold text-zinc-900">Approved:</span>{' '}
                                <span className="text-zinc-600">{item.approvedText}</span>
                              </span>
                            </div>
                          </div>

                          <div className="mt-5 pt-1 flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => onApplyClick(item.programId)}
                              className="flex-1 py-2.5 px-3 bg-[#F58220] hover:bg-[#e07012] text-white font-semibold text-[14px] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Apply Now
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInspectProgram(item.programId)}
                              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 bg-white hover:bg-orange-50/60 text-zinc-800 hover:text-[#F58220] border border-zinc-300 hover:border-[#F58220] font-semibold text-[14px] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              aria-label={`View details for ${item.title}`}
                            >
                              <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>View Details</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Online LPU? Section (Official lpu.universityadmission.co.in Structure) */}
      <section id="why-lpu" className="py-12 lg:py-16 bg-white border-b border-zinc-200">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="pb-6 border-b border-zinc-200/80 mb-10">
            <h2 className="font-display text-[28px] sm:text-[32px] font-extrabold tracking-tight text-zinc-950 leading-tight">
              Why Choose Online LPU?
            </h2>
            <p className="text-[15px] sm:text-[16px] text-zinc-600 mt-1.5">
              Be ahead with Industry-first Advantages.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-12">
            {/* 1. Flexible Online Examination */}
            <div>
              <svg viewBox="0 0 48 48" className="w-12 h-12" fill="none" aria-hidden="true">
                <circle cx="24" cy="14" r="6" fill="#FACC15" stroke="#1E293B" strokeWidth="1.6" />
                <path d="M24 4v2M14.5 8l1.4 1.4M33.5 8l-1.4 1.4M11 14h2M35 14h2" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M21.5 19.5h5v2.5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-2.5Z" fill="#E2E8F0" stroke="#1E293B" strokeWidth="1.4" />
                <path d="M8 25c5 0 11 1.5 16 4 5-2.5 11-4 16-4v15c-5 0-11 1.5-16 4-5-2.5-11-4-16-4V25Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M24 29v15M12 30h7M12 34h7M29 30h7M29 34h7" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <h3 className="font-display text-[19px] font-bold text-zinc-950 mt-4 leading-snug">
                Flexible Online Examination
              </h3>
              <p className="text-[14.5px] text-zinc-600 mt-2.5 leading-relaxed max-w-[300px]">
                Online proctored examination with provision to draw your own date-sheet
              </p>
            </div>

            {/* 2. Credible Degree */}
            <div>
              <svg viewBox="0 0 48 48" className="w-12 h-12" fill="none" aria-hidden="true">
                <rect x="8" y="13" width="24" height="18" rx="2.5" stroke="#1E293B" strokeWidth="1.6" />
                <path d="M16 13v-2.5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2V13M8 20h24" stroke="#1E293B" strokeWidth="1.6" />
                <path d="M29 24l11 4.5-11 4.5-11-4.5L29 24Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M22.5 30.5v5.5c0 2 3 3.5 6.5 3.5s6.5-1.5 6.5-3.5v-5.5M40 28.5v6.5" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <h3 className="font-display text-[19px] font-bold text-zinc-950 mt-4 leading-snug">
                Credible Degree
              </h3>
              <p className="text-[14.5px] text-zinc-600 mt-2.5 leading-relaxed max-w-[300px]">
                UGC Entitled Degree Programs with AICTE Approved Online MBA and Online MCA program
              </p>
            </div>

            {/* 3. Masterclasses by Industry Experts */}
            <div>
              <svg viewBox="0 0 48 48" className="w-12 h-12" fill="none" aria-hidden="true">
                <rect x="19" y="8" width="21" height="13" rx="1.5" stroke="#1E293B" strokeWidth="1.6" />
                <path d="M23 17l3.5-3.5 3 2.5L35 11" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="13" cy="14" r="3" fill="#1E293B" />
                <path d="M9.5 28v-8a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v8M16.5 20l4.5-3" stroke="#1E293B" strokeWidth="1.7" strokeLinecap="round" />
                <circle cx="22" cy="33" r="2.5" fill="#1E293B" />
                <circle cx="30" cy="33" r="2.5" fill="#1E293B" />
                <circle cx="38" cy="33" r="2.5" fill="#1E293B" />
                <path d="M18.5 40c0-2 1.5-3.5 3.5-3.5s3.5 1.5 3.5 3.5M26.5 40c0-2 1.5-3.5 3.5-3.5s3.5 1.5 3.5 3.5M34.5 40c0-2 1.5-3.5 3.5-3.5s3.5 1.5 3.5 3.5" fill="#1E293B" />
              </svg>
              <h3 className="font-display text-[19px] font-bold text-zinc-950 mt-4 leading-snug">
                Masterclasses by Industry Experts
              </h3>
              <p className="text-[14.5px] text-zinc-600 mt-2.5 leading-relaxed max-w-[300px]">
                Guest Lectures and Master classes by Industry Experts
              </p>
            </div>

            {/* 4. Top Notch Faculty */}
            <div>
              <svg viewBox="0 0 48 48" className="w-12 h-12" fill="none" aria-hidden="true">
                <path d="M14 21l10-7 10 7v11l-10 7-10-7V21Z" stroke="#1E293B" strokeWidth="1.5" />
                <path d="M24 14v12l-10 6M24 26l10 6" stroke="#1E293B" strokeWidth="1.4" />
                <circle cx="24" cy="12" r="5" fill="#FACC15" stroke="#1E293B" strokeWidth="1.5" />
                <circle cx="24" cy="10.8" r="1.4" stroke="#1E293B" strokeWidth="1.2" />
                <circle cx="13" cy="20" r="4.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
                <circle cx="35" cy="20" r="4.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
                <circle cx="13" cy="32" r="4.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
                <circle cx="35" cy="32" r="4.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
                <circle cx="24" cy="38" r="4.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
              </svg>
              <h3 className="font-display text-[19px] font-bold text-zinc-950 mt-4 leading-snug">
                Top Notch Faculty
              </h3>
              <p className="text-[14.5px] text-zinc-600 mt-2.5 leading-relaxed max-w-[300px]">
                LIVE interactive sessions by Expert University Faculty
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
