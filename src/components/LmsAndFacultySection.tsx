import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Play,
  X,
} from 'lucide-react';
import heroWinterStudentImg from '../assets/images/hero_winter_student_1795787263439.webp';
import heroLinkedinLearnerImg from '../assets/images/hero_linkedin_learner_1795787263465.webp';
import heroJanLaptopImg from '../assets/images/hero_jan_session_laptop_1795787265091.webp';
import onlineLectureLaptopImg from '../assets/images/online_lecture_laptop_1795803427767.webp';

interface LmsAndFacultySectionProps {
  onOpenLmsTour: () => void;
  onOpenUgcNotice: () => void;
}

interface TurningPointStory {
  id: string;
  caption: string;
  student: string;
  program: string;
  outcome: string;
  summary: string;
  type: 'photo' | 'certificate';
  image?: string;
  imageClass?: string;
}

const STUDENT_STORIES: TurningPointStory[] = [
  {
    id: 'story-1',
    caption: "Don't follow paths. Carve your own journey!",
    student: 'Aarav Verma · BCA (Software Engineering), Batch 2025',
    program: 'Bachelor of Computer Applications',
    outcome: 'Built full-stack portfolio while working remotely from Chandigarh',
    summary:
      'Weekend live interactive classes paired with mobile lecture sync allow learners to progress at their own pace without putting career momentum on hold.',
    type: 'photo',
    image: heroWinterStudentImg,
    imageClass: 'object-cover object-[76%_20%]',
  },
  {
    id: 'story-2',
    caption: 'Get used to being treated like the boss.',
    student: 'Rahul Sharma · MBA (Finance), Batch 2025',
    program: 'Master of Business Administration',
    outcome: 'Promoted to Senior Financial Analyst after completing LPU Online MBA',
    summary:
      'LPU Online awards the exact same UGC-entitled degree certificate as Lovely Professional University on-campus graduates—recognized across corporate India and globally.',
    type: 'certificate',
  },
  {
    id: 'story-3',
    caption: 'Same Degree, Now Online. Entitled by UGC.',
    student: 'Priya Nair · MCA (Cloud Computing), Batch 2025',
    program: 'Master of Computer Applications',
    outcome: 'Completed 400+ hours of coding labs without career breaks',
    summary:
      'Under UGC (ODL & Online) Regulation 22, LPU Online degrees hold full statutory equivalence to regular campus degrees for corporate hiring and higher education.',
    type: 'photo',
    image: heroJanLaptopImg,
    imageClass: 'object-cover object-[center_28%]',
  },
  {
    id: 'story-4',
    caption: 'Study anywhere with 400+ hours of HD studio content.',
    student: 'Sneha Kulkarni · M.Sc Data Science, Batch 2025',
    program: 'Master of Science (Data Science)',
    outcome: 'Transitioned into Applied Analytics role with weekend mentorship',
    summary:
      'Access live weekend faculty classes, downloadable PDF notes, LinkedIn Learning tracks, and flexible self-chosen exam datesheets from one unified LMS.',
    type: 'photo',
    image: heroLinkedinLearnerImg,
    imageClass: 'object-cover object-[24%_22%]',
  },
];

interface MasterVideoItem {
  id: string;
  name: string;
  title: string;
  topic: string;
  summary: string;
  image: string;
}

const OFFICIAL_MASTERS: MasterVideoItem[] = [
  {
    id: 'master-1',
    name: 'Dr. Lovi Raj Gupta',
    title: 'Pro Vice Chancellor, Lovely Professional University',
    topic: 'Future-Ready Digital Pedagogy & Outcome-Based Learning',
    summary:
      'Hear from Dr. Lovi Raj Gupta on how LPU Online blends interdisciplinary innovation, industry case labs, and continuous mentoring to empower learners everywhere.',
    image: '/assets/lpu-ref/master-1.webp',
  },
  {
    id: 'master-2',
    name: 'Dr. Sanjay Modi',
    title: 'Pro Vice Chancellor, Lovely Professional University',
    topic: 'Global Career Readiness & UGC-Entitled Degree Parity',
    summary:
      'Dr. Sanjay Modi discusses LPU Online curriculum governance, employer partnerships, and how flexible weekend classes prepare working professionals for leadership.',
    image: '/assets/lpu-ref/master-2.webp',
  },
  {
    id: 'master-3',
    name: 'Dr. PP Singh',
    title: 'Senior Academic Mentor & Research Faculty',
    topic: 'Applied Problem Solving & Industry-Led Curriculum',
    summary:
      'Dr. PP Singh shares practical perspectives on analytical thinking, research rigor, and structured skill workshops built into LPU Online degree programs.',
    image: '/assets/lpu-ref/master-3.webp',
  },
  {
    id: 'master-4',
    name: 'Dr. Rajesh Verma',
    title: 'Senior Dean, Mittal School of Business',
    topic: 'Vision, Creativity & Strategic Management Leadership',
    summary:
      'Dr. Rajesh Verma highlights interactive case-study sessions, financial & corporate simulations, and executive mentorship offered inside LPU Online.',
    image: '/assets/lpu-ref/master-4.webp',
  },
];

export const LmsAndFacultySection: React.FC<LmsAndFacultySectionProps> = ({
  onOpenLmsTour,
  onOpenUgcNotice,
}) => {
  const [storyIdx, setStoryIdx] = useState(0);
  const [storiesPerView, setStoriesPerView] = useState<number>(() => {
    if (typeof window === 'undefined') return 2;
    return window.innerWidth < 640 ? 1 : 2;
  });
  const [isStoryPaused, setIsStoryPaused] = useState(false);
  const [previewStory, setPreviewStory] = useState<TurningPointStory | null>(null);
  const [activeMaster, setActiveMaster] = useState<MasterVideoItem | null>(null);

  const maxStoryIdx = Math.max(0, STUDENT_STORIES.length - storiesPerView);

  useEffect(() => {
    const updatePerView = () => {
      setStoriesPerView(window.innerWidth < 640 ? 1 : 2);
    };
    updatePerView();
    window.addEventListener('resize', updatePerView);
    return () => window.removeEventListener('resize', updatePerView);
  }, []);

  useEffect(() => {
    if (storyIdx > maxStoryIdx) {
      setStoryIdx(maxStoryIdx);
    }
  }, [storyIdx, maxStoryIdx]);

  useEffect(() => {
    if (isStoryPaused || previewStory || maxStoryIdx <= 0) return;
    const timer = window.setInterval(() => {
      setStoryIdx((prev) => (prev >= maxStoryIdx ? 0 : prev + 1));
    }, 4800);
    return () => window.clearInterval(timer);
  }, [isStoryPaused, previewStory, maxStoryIdx]);

  const handlePrevStory = () => {
    setStoryIdx((prev) => (prev <= 0 ? maxStoryIdx : prev - 1));
  };

  const handleNextStory = () => {
    setStoryIdx((prev) => (prev >= maxStoryIdx ? 0 : prev + 1));
  };

  return (
    <>
      {/* Career Ka Turning Point Horizontal RL/LR Video Story Carousel */}
      <section
        className="py-14 lg:py-20 bg-white border-b border-zinc-200"
        onMouseEnter={() => setIsStoryPaused(true)}
        onMouseLeave={() => setIsStoryPaused(false)}
      >
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          {/* Top-Right RL/LR Square Arrow Buttons matching lpuonline.com */}
          <div className="flex justify-end mb-5">
            <div className="inline-flex items-center shadow-xs">
              <button
                type="button"
                onClick={handlePrevStory}
                aria-label="Slide stories left"
                className="w-11 h-11 inline-flex items-center justify-center bg-[#FAF6EF] hover:bg-[#f2ebdf] text-zinc-900 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[2]" />
              </button>
              <button
                type="button"
                onClick={handleNextStory}
                aria-label="Slide stories right"
                className="w-11 h-11 inline-flex items-center justify-center bg-[#F37321] hover:bg-[#dc6214] text-zinc-950 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 stroke-[2]" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Editorial Underlined Headline Stack */}
            <div className="lg:col-span-4 text-left">
              <div className="inline-block border-b-[3px] border-[#F37321] pb-2">
                <p className="font-display text-2xl sm:text-[27px] font-normal text-zinc-700 leading-snug">
                  One simple decision.
                </p>
              </div>
              <div className="mt-3.5 inline-block border-b-[3px] border-[#F37321] pb-2">
                <p className="font-display text-2xl sm:text-[27px] font-normal text-zinc-700 leading-snug">
                  A lifetime of possibilities.
                </p>
              </div>
              <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-zinc-800 mt-4 leading-tight">
                Career Ka <span className="text-[#F37321]">Turning Point!</span>
              </h2>
            </div>

            {/* Right Horizontal Sliding 2-Up Video Cards with Orange Offset L-Frame */}
            <div className="lg:col-span-8 overflow-hidden pb-3 pr-2">
              <div className="-mx-3">
                <div
                  className="flex transition-transform duration-500 ease-out will-change-transform"
                  style={{
                    transform: `translateX(-${(storyIdx * 100) / storiesPerView}%)`,
                  }}
                >
                  {STUDENT_STORIES.map((story) => (
                    <div
                      key={story.id}
                      className="shrink-0 px-3"
                      style={{ width: `${100 / storiesPerView}%` }}
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewStory(story)}
                        className="group w-full text-left cursor-pointer focus:outline-none"
                      >
                        <div className="relative aspect-[16/9] w-full bg-zinc-900 overflow-hidden shadow-[8px_8px_0_0_#F37321]">
                          {story.type === 'photo' && story.image ? (
                            <img
                              src={story.image}
                              alt={story.caption}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className={`w-full h-full ${story.imageClass ?? 'object-cover'} transition-transform duration-300 group-hover:scale-[1.03]`}
                            />
                          ) : (
                            /* Official Framed LPU Degree Certificate Thumbnail Visual */
                            <div className="w-full h-full bg-[linear-gradient(135deg,#3E2A1E_0%,#6A4933_48%,#2B1D14_100%)] flex items-center justify-center p-3">
                              <div className="w-[54%] h-[92%] bg-[#FDFBF5] border-[5px] border-[#B48A4E] shadow-lg flex flex-col items-center justify-between px-3 py-2 text-center">
                                <div className="w-5 h-5 rounded-full bg-[#F37321]/15 border border-[#F37321] flex items-center justify-center">
                                  <span className="text-[7px] font-black text-[#F37321]">LPU</span>
                                </div>
                                <div>
                                  <p className="font-serif text-[8px] sm:text-[9px] font-bold text-zinc-900 leading-tight">
                                    Lovely Professional University
                                  </p>
                                  <p className="text-[6px] text-zinc-500 mt-0.5">
                                    Upon recommendation of the Academic Council
                                  </p>
                                  <p className="text-[8px] font-bold text-zinc-900 mt-1">
                                    Rahul Sharma
                                  </p>
                                  <p className="text-[6.5px] font-semibold text-zinc-700 mt-0.5">
                                    Master of Business Administration
                                  </p>
                                </div>
                                <div className="w-full flex items-center justify-between text-[5px] text-zinc-500 border-t border-zinc-200 pt-1">
                                  <span>Registrar</span>
                                  <span>UGC-DEB Entitled</span>
                                  <span>Vice-Chancellor</span>
                                </div>
                              </div>
                            </div>
                          )}

                        </div>

                        <p className="mt-4 font-display text-[15px] sm:text-[15.5px] font-bold text-zinc-900 leading-snug group-hover:text-[#F37321] transition-colors">
                          {story.caption}
                        </p>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Story Preview Modal when Play is clicked */}
        {previewStory && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={previewStory.caption}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setPreviewStory(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-zinc-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-zinc-50">
                <span className="text-xs font-bold uppercase tracking-wider text-[#F37321]">
                  Career Ka Turning Point Story
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewStory(null)}
                  aria-label="Close story preview"
                  className="p-1.5 rounded-lg text-zinc-600 hover:bg-zinc-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6">
                <h3 className="font-display text-xl font-bold text-zinc-950">
                  {previewStory.caption}
                </h3>
                <p className="text-xs font-semibold text-zinc-700 mt-1.5">
                  {previewStory.student}
                </p>
                <p className="text-sm text-zinc-600 mt-4 leading-relaxed">
                  {previewStory.summary}
                </p>
                <div className="mt-4 p-3.5 rounded-lg bg-[#FAF6EF] border border-orange-200/80 text-xs text-zinc-800">
                  <strong className="font-semibold text-zinc-950">Outcome:</strong>{' '}
                  {previewStory.outcome}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewStory(null);
                      onOpenUgcNotice();
                    }}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#F37321] hover:bg-[#dc6214] rounded-lg transition-colors cursor-pointer"
                  >
                    Verify Degree Equivalency
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewStory(null);
                      onOpenLmsTour();
                    }}
                    className="px-4 py-2 text-xs font-semibold text-zinc-800 border border-zinc-300 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
                  >
                    Explore LMS Walkthrough
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* India's Best Teachers & Meet the Masters */}
      <section className="py-16 lg:py-20 bg-white border-b border-zinc-200">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pb-14 border-b border-zinc-200">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl sm:text-[36px] font-normal tracking-tight text-zinc-700 leading-tight inline-block pb-2 border-b-[3px] border-[#F37321]">
                India&apos;s Best Teachers
              </h2>
              <p className="mt-3 font-display text-2xl sm:text-[28px] font-extrabold text-zinc-800 leading-tight">
                Teaching the Latest Curriculum
              </p>
              <ul className="mt-6 space-y-3.5">
                {[
                  'Industry oriented Curriculum designed by experts',
                  'Skilling classes led by a team of dedicated inhouse professors',
                  'Master Classes and Guest Lectures led by Industry experts to provide the latest Industry Insights',
                ].map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-[15px] text-zinc-700 leading-relaxed"
                  >
                    <Check className="w-4 h-4 text-[#F37321] stroke-[2.5] shrink-0 mt-1" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="w-full max-w-[500px] aspect-[16/10] bg-zinc-200 shadow-[10px_10px_0_0_#F37321] overflow-hidden">
                <img
                  src={onlineLectureLaptopImg}
                  alt="Online student learning on a laptop with handwritten notes during an LPU Online professor lecture"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center contrast-105 brightness-105"
                />
              </div>
            </div>
          </div>

          {/* Meet The Masters Grid matching lpuonline.com */}
          <div className="pt-14 pb-4">
            <div className="mb-8">
              <h3 className="font-display text-2xl sm:text-[34px] text-zinc-700 leading-tight">
                <span className="border-b-[3px] border-[#f58225] tracking-tight mr-2 pb-1 inline-block font-normal">
                  Meet The
                </span>
                <span className="font-bold tracking-tight">Masters</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {OFFICIAL_MASTERS.map((master) => (
                <button
                  key={master.id}
                  type="button"
                  onClick={() => setActiveMaster(master)}
                  className="bg-white shadow-[0_8px_24px_rgba(15,23,42,0.08)] overflow-hidden text-left group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#f58225]"
                >
                  <div className="relative w-full aspect-[16/9] overflow-hidden bg-zinc-900">
                    <img
                      src={master.image}
                      alt={master.name}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="relative top-[28px] w-11 h-11 rounded-full bg-white flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                        <Play className="w-4 h-4 text-zinc-900 stroke-[2] ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-white text-left">
                    <div className="text-xs text-zinc-700 mt-1">Engage with our</div>
                    <div className="text-xs font-medium text-[#f58225] mt-0.5">
                      Master
                    </div>
                    <div className="text-[17px] font-bold text-[#4e5d64] mt-1">
                      {master.name}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Master Video Preview Modal */}
        {activeMaster && (
          <div
            className="fixed inset-0 z-50 bg-zinc-950/75 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="master-modal-title"
          >
            <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-zinc-200">
              <div className="relative aspect-video bg-zinc-900 overflow-hidden">
                <img
                  src={activeMaster.image}
                  alt={activeMaster.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActiveMaster(null)}
                  aria-label="Close master session preview"
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-zinc-900 flex items-center justify-center shadow cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold text-[#f58225] uppercase tracking-wide">
                  Engage with our Master
                </p>
                <h4
                  id="master-modal-title"
                  className="font-display text-xl font-bold text-zinc-900 mt-1"
                >
                  {activeMaster.name}
                </h4>
                <p className="text-xs text-zinc-500 mt-0.5">{activeMaster.title}</p>
                <p className="text-sm font-semibold text-zinc-800 mt-4">
                  {activeMaster.topic}
                </p>
                <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                  {activeMaster.summary}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
};
