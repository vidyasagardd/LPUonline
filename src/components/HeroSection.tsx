import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Laptop, Smartphone, X } from 'lucide-react';
import { TOP_NOTICES } from '../data/lpuData';

interface HeroSectionProps {
  onApplyClick: (
    programId?: string,
    scholarshipMode?: 'standard' | 'jai-jawan' | 'student-grant'
  ) => void;
  onOpenNotice: (tab?: 'equivalency' | 'aicte') => void;
}

const TOTAL_SLIDES = 6;
const AUTO_ADVANCE_MS = 5200;

export const HeroSection: React.FC<HeroSectionProps> = ({
  onApplyClick,
  onOpenNotice,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [noticeVisible, setNoticeVisible] = useState(true);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % TOTAL_SLIDES);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setSlideIdx((prev) => (prev - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
  };

  const handleNext = () => {
    setSlideIdx((prev) => (prev + 1) % TOTAL_SLIDES);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') handlePrev();
    if (e.key === 'ArrowRight') handleNext();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      if (delta > 0) handlePrev();
      else handleNext();
    }
    touchStartX.current = null;
  };

  return (
    <section id="top" className="bg-white border-b border-zinc-200">
      {/* Official Peach Horizontal Scrolling Announcement Marquee Bar */}
      {noticeVisible && (
        <div className="relative bg-[#F9DEC9] border-b border-[#EFC9AD] text-[#111827] h-[36px] flex items-center overflow-hidden">
          <div className="lpu-ticker-wrapper flex-1 overflow-hidden pr-10">
            <div className="lpu-ticker-track items-center gap-16 text-[13.5px] whitespace-nowrap">
              {[...TOP_NOTICES, ...TOP_NOTICES].map((notice, idx) => (
                <button
                  key={`${notice.id}-${idx}`}
                  type="button"
                  onClick={() =>
                    notice.id === 'deadline-nov'
                      ? onApplyClick()
                      : onOpenNotice(notice.tab)
                  }
                  className="inline-flex items-center gap-2 px-4 py-0.5 text-[#111827] hover:text-[#C2410C] transition-colors cursor-pointer"
                >
                  {notice.id === 'ugc-equivalency' && (
                    <span>
                      <strong className="font-bold">Click here</strong> to view UGC equivalency Notice
                    </span>
                  )}
                  {notice.id === 'aicte-notice' && (
                    <span>
                      UGC Notice on Non-Requirement of <strong className="font-bold">AICTE Approval</strong>
                    </span>
                  )}
                  {notice.id === 'deadline-nov' && (
                    <span className="font-semibold">
                      Application Deadline: 30<sup>th</sup> Nov &apos;26
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setNoticeVisible(false)}
            aria-label="Close announcement bar"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center text-zinc-900 hover:text-black rounded cursor-pointer bg-[#F9DEC9]"
          >
            <X className="w-4 h-4 stroke-[2.25]" />
          </button>
        </div>
      )}

      {/* Full-Width Horizontal Sliding Hero Banner Carousel (sized to fit 100% cleanly above the fold) */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="LPU Online Admissions Highlights"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full overflow-hidden focus:outline-none h-[460px] sm:h-[510px] lg:h-[calc(100svh-142px)] lg:min-h-[470px] lg:max-h-[560px]"
      >
        {/* Horizontal Sliding Track (translateX algorithm) */}
        <div
          className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.25,0.8,0.25,1)] will-change-transform"
          style={{ transform: `translateX(-${slideIdx * 100}%)` }}
        >
          {/* SLIDE 1 (Primary First Homepage Banner): Let's Turn Your Laptop Into Your Campus */}
          <div className="w-full h-full shrink-0 relative overflow-hidden bg-[#FAFAFA]">
            {/* Subtle dot-matrix texture on the left matching lpu.universityadmission.co.in */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1/2 opacity-55 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#D4D4D8 1.25px, transparent 1.25px)',
                backgroundSize: '14px 14px',
              }}
            />

            {/* Real LPU Aerial Campus Photograph anchored right with clean seamless left fade */}
            <img
              src="/assets/lpu-ref/hero-campus.webp"
              alt="Lovely Professional University campus aerial view"
              width={1902}
              height={597}
              fetchPriority="high"
              decoding="async"
              className="absolute right-0 top-0 h-full w-full lg:w-[70%] object-cover object-right pointer-events-none select-none"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FAFAFA] from-38% via-[#FAFAFA]/95 via-50% to-transparent sm:from-35% sm:via-46%" />

            <div className="relative z-10 max-w-[1200px] mx-auto h-full px-12 sm:px-16 lg:px-20 flex items-center pb-6">
              <div className="max-w-[540px] text-left">
                <h1 className="font-serif font-bold text-[#09090B] text-3xl sm:text-4xl lg:text-[46px] leading-[1.15] tracking-tight">
                  Let&apos;s Turn Your Laptop
                  <br />
                  Into Your Campus,
                </h1>
                <p className="font-serif font-normal text-[#18181B] text-xl sm:text-2xl lg:text-[32px] leading-[1.24] mt-2.5">
                  Learn From Anywhere with
                  <br />
                  LPU Online Degrees!
                </p>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById('programs')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center justify-center bg-[#F57E20] hover:bg-[#e06d14] text-white font-display font-bold text-sm sm:text-base lg:text-[18px] tracking-wide px-5 py-2 rounded-[5px] shadow-xs transition-colors cursor-pointer"
                  >
                    UG | PG | Diploma
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* SLIDE 2: Before the Winter Sets In / Deadline 30th Nov */}
          <div className="w-full h-full shrink-0 relative overflow-hidden bg-[#1A0636]">
            {/* Right-aligned student portrait wrapper cropping out excess dark left space so girl sits tightly beside the text */}
            <div className="absolute inset-y-0 right-0 w-full md:w-[60%] lg:w-[56%] overflow-hidden pointer-events-none">
              <img
                src="/src/assets/images/hero_winter_student_1795787263439.webp"
                alt="Smiling LPU Online student with laptop preparing for January 2027 session"
                width={1376}
                height={768}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[85%_20%] md:object-right md:scale-[1.32] md:origin-[95%_26%] select-none"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#1A0636] from-36% via-[#1A0636]/90 via-48% to-transparent md:from-42% md:via-52%"
            />

            <div className="relative z-10 max-w-[1160px] mx-auto h-full px-10 sm:px-14 lg:px-16 flex items-center pb-8">
              <div className="w-full max-w-[540px] lg:max-w-[580px] text-left">
                <p className="font-display italic font-medium text-white/95 text-base sm:text-xl lg:text-[23px] tracking-[0.02em] leading-relaxed">
                  BEFORE THE WINTER SETS IN,
                </p>
                <h2 className="font-display font-extrabold uppercase text-white text-3xl sm:text-4xl lg:text-[46px] leading-[1.1] tracking-[0.01em] mt-2">
                  SET YOUR LEARNING
                  <br />
                  PLANS IN MOTION.
                </h2>

                <div className="mt-5">
                  <span className="inline-block bg-[#F7EE24] text-[#111827] font-display font-extrabold uppercase text-xs sm:text-sm lg:text-[15px] tracking-[0.06em] px-4 py-1.5 rounded-md shadow-xs">
                    APPLICATION DEADLINE
                  </span>
                </div>

                <div className="font-display font-black text-white text-3xl sm:text-4xl lg:text-[48px] leading-[1.08] tracking-wide mt-3">
                  30<sup className="text-xl sm:text-2xl font-extrabold ml-0.5">TH</sup> NOV
                </div>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => onApplyClick()}
                    className="inline-flex items-center justify-center px-8 py-2.5 text-sm sm:text-[15px] font-bold text-[#111827] bg-[linear-gradient(180deg,#E5ED28_0%,#B7C411_100%)] hover:brightness-105 rounded-full shadow-lg border border-yellow-200/70 transition-all cursor-pointer"
                  >
                    Apply Now
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* SLIDE 3: All LPU Online Programs Now with LinkedIn Learning */}
          <div className="w-full h-full shrink-0 relative overflow-hidden bg-[#F5F6F8]">
            <img
              src="/src/assets/images/hero_linkedin_learner_1795787263465.webp"
              alt="LPU Online learner sitting with laptop and textbooks with LinkedIn Learning access"
              width={1376}
              height={768}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-left"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-white/95 via-white/65 to-transparent lg:from-white/90 lg:via-white/35" />

            <div className="relative z-10 max-w-[1200px] mx-auto h-full px-12 sm:px-16 lg:px-20 flex items-center justify-end pb-6">
              <div className="w-full lg:w-[48%] text-left">
                <h2 className="font-display font-black uppercase text-zinc-950 text-2xl sm:text-3xl lg:text-[36px] leading-[1.16] tracking-[0.01em]">
                  ALL LPU ONLINE
                  <br />
                  PROGRAMS NOW
                </h2>
                <p className="text-base sm:text-xl font-medium text-zinc-800 mt-3 leading-normal">
                  with access to
                </p>

                <div className="mt-3.5 inline-flex items-center gap-2 bg-[#0099DC] text-white rounded-xl px-5 py-2.5 shadow-sm">
                  <span className="font-display text-xl sm:text-[26px] font-bold tracking-tight">
                    Linked
                  </span>
                  <span className="bg-white text-[#0099DC] font-display font-black text-lg sm:text-xl px-1.5 py-0.5 rounded leading-none">
                    in
                  </span>
                  <span className="font-display text-xl sm:text-[26px] font-normal tracking-tight">
                    Learning*
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onApplyClick()}
                    className="px-8 py-2.5 text-sm sm:text-[15px] font-semibold text-white bg-[linear-gradient(180deg,#3B82F6_0%,#1D4ED8_100%)] hover:brightness-105 rounded-full shadow-md transition-all cursor-pointer"
                  >
                    Apply Now
                  </button>
                  <div className="inline-flex items-center gap-3.5 px-4 py-2 rounded-full bg-[linear-gradient(90deg,#8B8FE8_0%,#14A3E8_100%)] text-white shadow-xs">
                    <Smartphone className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="w-px h-4 bg-white/40" aria-hidden="true" />
                    <Laptop className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SLIDE 4: Jai Jawan Scholarship (100% Defence & Paramilitary) */}
          <div className="w-full h-full shrink-0 relative overflow-hidden bg-[#D5E6FA]">
            <img
              src="/src/assets/images/hero_jai_jawan_scholars_1795787264967.webp"
              alt="Indian Army, Navy, and Air Force personnel wearing graduation caps for Jai Jawan Scholarship"
              width={1376}
              height={768}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#EBF4FD]/95 via-[#EBF4FD]/65 to-transparent" />

            <div className="relative z-10 max-w-[1200px] mx-auto h-full px-12 sm:px-16 lg:px-20 flex items-center pb-6">
              <div className="max-w-[440px] text-left">
                <div className="inline-block bg-[linear-gradient(180deg,#FF9933_0%,#FFFFFF_50%,#138808_100%)] px-5 py-3.5 rounded-lg shadow-sm space-y-1">
                  <div className="font-display font-black uppercase text-zinc-950 text-2xl sm:text-4xl lg:text-[38px] leading-[1.08] tracking-tight">
                    JAI JAWAN
                  </div>
                  <div className="font-display font-black uppercase text-zinc-950 text-xl sm:text-3xl lg:text-[30px] leading-[1.08] tracking-tight">
                    SCHOLARSHIP
                  </div>
                </div>

                <h2 className="font-display font-extrabold text-zinc-950 text-xl sm:text-2xl lg:text-[26px] leading-snug mt-4">
                  100% Scholarship
                </h2>
                <p className="text-xs sm:text-sm lg:text-[15px] font-semibold text-zinc-800 mt-2 leading-relaxed">
                  for Defence (Army, Navy, Air Force) and Paramilitary (CRPF, ITBP, BSF, SSB) Forces Active Personnel on LPU Online UG &amp; PG Programmes
                </p>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => onApplyClick(undefined, 'jai-jawan')}
                    className="px-8 py-2.5 text-sm sm:text-[15px] font-bold text-[#FEF08A] bg-[#3E4335] hover:bg-[#2a2e24] rounded-full shadow-md transition-colors cursor-pointer"
                  >
                    Enquire Now
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* SLIDE 6: Big Goals Deserve a Head Start — Admissions Open Jan 2027 */}
          <div className="w-full h-full shrink-0 relative overflow-hidden bg-[#19050F]">
            <img
              src="/src/assets/images/hero_jan_session_laptop_1795787265091.webp"
              alt="Smiling graduate student studying online at her laptop for January 2027 intake"
              width={1376}
              height={768}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-[center_32%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(28,6,18,0.12)_0%,rgba(22,4,13,0.68)_65%,rgba(16,3,9,0.92)_100%)]"
            />

            <div className="relative z-10 max-w-[1160px] mx-auto h-full px-10 sm:px-14 lg:px-16 flex flex-col items-center justify-end pt-10 pb-12 sm:pb-14 text-center">
              {/* Split Left/Right Editorial Block framing the student in the center */}
              <div className="w-full flex flex-col md:flex-row items-center justify-center gap-2 md:gap-0">
                <div className="md:flex-1 flex flex-col items-center md:items-end text-center md:text-right">
                  <p className="font-serif italic text-white text-lg sm:text-2xl lg:text-[30px] leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                    Big goals deserve
                  </p>
                  <span className="font-display font-black uppercase text-[#F5F018] text-3xl sm:text-5xl lg:text-[54px] leading-[1.02] tracking-tight drop-shadow-[0_4px_14px_rgba(0,0,0,0.75)] mt-1">
                    ADMISSIONS
                  </span>
                </div>

                <div className="hidden md:block md:w-[200px] lg:w-[260px] shrink-0" aria-hidden="true" />

                <div className="md:flex-1 flex flex-col items-center md:items-start text-center md:text-left">
                  <p className="font-serif italic text-white text-lg sm:text-2xl lg:text-[30px] leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                    a head start.
                  </p>
                  <span className="font-display font-black uppercase text-[#F5F018] text-3xl sm:text-5xl lg:text-[54px] leading-[1.02] tracking-tight drop-shadow-[0_4px_14px_rgba(0,0,0,0.75)] mt-1">
                    OPEN FOR
                  </span>
                </div>
              </div>

              <h2 className="font-display font-black uppercase text-[#F5F018] text-2xl sm:text-4xl lg:text-[52px] leading-[1.04] tracking-[-0.01em] drop-shadow-[0_4px_16px_rgba(0,0,0,0.82)] mt-1 sm:mt-1.5">
                JANUARY 2027 SESSION
              </h2>

              <div className="mt-5 sm:mt-6">
                <button
                  type="button"
                  onClick={() => onApplyClick()}
                  className="px-9 py-2.5 text-sm sm:text-[16px] font-semibold text-[#111827] bg-[linear-gradient(180deg,#E8EE1D_0%,#BCC70D_100%)] hover:brightness-105 rounded-full shadow-[0_4px_18px_rgba(0,0,0,0.55)] border border-yellow-200/70 transition-all cursor-pointer"
                >
                  Apply Now
                </button>
              </div>
            </div>
          </div>

          {/* SLIDE 7: Online MBA Starting at ₹6,733/Month + No-Cost EMI (Official lpuonline.com Style) */}
          <div className="w-full h-full shrink-0 relative overflow-hidden bg-[#F7F6FA]">
            {/* Sweeping soft-lavender ribbon curves matching lpuonline.com */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 520"
              fill="none"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none select-none"
            >
              <path
                d="M-60 220 C 20 430, 320 535, 620 420 C 890 315, 1000 100, 960 -50"
                stroke="#DFCFFA"
                strokeWidth="42"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M990 -40 C 1020 140, 1210 245, 1490 215"
                stroke="#DFCFFA"
                strokeWidth="40"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M1190 540 C 1270 435, 1370 390, 1490 400"
                stroke="#DFCFFA"
                strokeWidth="38"
                strokeLinecap="round"
                opacity="0.72"
              />
            </svg>

            <div className="relative z-10 max-w-[1160px] mx-auto h-full px-10 sm:px-14 lg:px-16 pt-4 sm:pt-5 pb-11 sm:pb-12 flex flex-col justify-between">
              <div className="flex-1 min-h-0 grid grid-cols-2 md:grid-cols-12 gap-3 md:gap-4 items-center">
                {/* Left: Online MBA + LinkedIn Learning */}
                <div className="col-span-1 md:col-span-4 text-left flex flex-col justify-center">
                  <p className="font-display font-extrabold text-[#111827] text-2xl sm:text-4xl lg:text-[48px] leading-[0.98] tracking-tight">
                    Online
                  </p>
                  <h2 className="font-display font-black text-[#111827] text-4xl sm:text-5xl lg:text-[68px] leading-[0.94] tracking-tight mt-0.5">
                    MBA
                  </h2>
                  <p className="text-xs sm:text-base lg:text-[17px] font-medium text-zinc-900 mt-2.5 leading-snug">
                    Now with the Benefits of
                  </p>
                  <div className="mt-2.5 inline-flex self-start items-center gap-1.5 bg-[#B162F7] text-white px-4 py-1.5 sm:px-5 sm:py-2 rounded-xl shadow-xs">
                    <span className="font-display font-bold text-sm sm:text-lg">Linked</span>
                    <span className="bg-white text-[#B162F7] font-black text-xs sm:text-base px-1.5 py-0.5 rounded-[3px] leading-none">
                      in
                    </span>
                    <span className="font-display font-normal text-sm sm:text-lg">Learning*</span>
                  </div>
                </div>

                {/* Center: Waist-Up Executives Framed inside Rounded Purple Card */}
                <div className="hidden md:flex md:col-span-4 items-center justify-center">
                  <div className="relative w-[235px] lg:w-[305px] h-[230px] lg:h-[295px] rounded-[26px] overflow-hidden bg-[#B59DF0] shadow-[0_10px_28px_rgba(147,51,234,0.16)]">
                    <img
                      src="/src/assets/images/hero_online_mba_executives_1795787265065.webp"
                      alt="Confident Online MBA executives framed against pastel lavender backdrop"
                      width={1376}
                      height={768}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-[50%_20%] scale-[1.72] origin-[50%_20%] select-none"
                    />
                  </div>
                </div>

                {/* Right: Fee Starting at ₹6,733/Month + Tilted NO-COST EMI* AVAILABLE */}
                <div className="col-span-1 md:col-span-4 text-right md:text-left md:pl-3 flex flex-col justify-center">
                  <p className="font-display font-bold text-[#111827] text-sm sm:text-2xl lg:text-[27px] leading-tight">
                    Fee Starting at
                  </p>
                  <div className="mt-1 flex items-baseline justify-end md:justify-start font-display font-extrabold text-[#B162F7] tabular-nums leading-none">
                    <span className="text-2xl sm:text-5xl lg:text-[56px] tracking-tight">
                      ₹6,733/
                    </span>
                    <span className="text-xs sm:text-base lg:text-[18px] font-bold text-zinc-950 ml-0.5">
                      Month
                    </span>
                  </div>

                  <div className="mt-3 flex flex-col items-end md:items-start">
                    <span className="bg-[#B162F7] text-white font-display font-black uppercase text-[11px] sm:text-lg lg:text-[20px] px-3.5 py-1 tracking-wide -rotate-3 inline-block shadow-xs">
                      NO-COST EMI*
                    </span>
                    <span
                      className="bg-[#111111] text-white font-display font-bold uppercase text-[10px] sm:text-sm lg:text-[16px] pl-4 pr-6 py-1 tracking-wider -rotate-3 inline-block -mt-0.5 md:ml-8 shadow-xs"
                      style={{
                        clipPath: 'polygon(0 0, 92% 0, 100% 50%, 92% 100%, 0 100%)',
                      }}
                    >
                      AVAILABLE
                    </span>
                  </div>
                </div>
              </div>

              {/* Mobile-only compact waist-up preview */}
              <div className="flex md:hidden justify-center my-1">
                <div className="w-[150px] h-[145px] rounded-2xl overflow-hidden bg-[#B59DF0] shadow-sm">
                  <img
                    src="/src/assets/images/hero_online_mba_executives_1795787265065.webp"
                    alt="Confident Online MBA executives"
                    width={1376}
                    height={768}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[50%_20%] scale-[1.72] origin-[50%_20%] select-none"
                  />
                </div>
              </div>

              <div className="shrink-0 relative text-center pt-1">
                <button
                  type="button"
                  onClick={() => onApplyClick('mba')}
                  className="px-9 py-2 text-sm sm:text-[16px] font-medium text-white bg-[linear-gradient(180deg,#F79E1B_0%,#EA6D09_100%)] hover:brightness-105 rounded-full shadow-[0_3px_14px_rgba(234,109,9,0.4)] border border-amber-300/60 transition-all cursor-pointer"
                >
                  Apply Now
                </button>
                <span className="hidden sm:inline-block absolute right-0 bottom-0 text-[9px] font-semibold text-zinc-700">
                  *T&amp;C Apply
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Left & Right Translucent Dark Carousel Arrows */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous hero slide"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-9 h-14 sm:w-10 sm:h-16 bg-black/45 hover:bg-black/70 text-white flex items-center justify-center rounded-r-md transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next hero slide"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-9 h-14 sm:w-10 sm:h-16 bg-black/45 hover:bg-black/70 text-white flex items-center justify-center rounded-l-md transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Centered Slide Pagination Indicators */}
        <div
          role="tablist"
          aria-label="Select hero slide"
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-black/35 backdrop-blur-xs px-3 py-1.5 rounded-full"
        >
          {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={slideIdx === idx}
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlideIdx(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                slideIdx === idx
                  ? 'w-6 bg-[#F37321]'
                  : 'w-2 bg-white/75 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </div>

    </section>
  );
};
