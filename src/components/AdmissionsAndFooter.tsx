import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface AdmissionsAndFooterProps {
  onApplyClick: () => void;
  compactFooterOnly?: boolean;
  onNavigate?: (path: string) => void;
}

const REFERENCE_FAQS = [
  {
    question: 'Is LPU online approved by UGC?',
    answer:
      'Yes, the LPU has been approved by UGC-DEB to offer degree courses in online mode.',
  },
  {
    question: 'Does LPU online have its own LMS?',
    answer:
      'Yes, the university has its own LMS which can also be accessed as a mobile app. It has the latest and customized features for a seamless, flexible, and efficient learning environment.',
  },
  {
    question: 'Are examinations conducted in the online mode at LPU?',
    answer:
      'Yes, the examinations are conducted in a completely online mode through the Learning Management System (LMS) and are remotely proctored using the latest AI technology.',
  },
  {
    question: 'Which courses are offered at LPU online?',
    answer:
      'The university offers online UG and PG courses in the domains of Management, Computer Applications, Commerce, Arts, and Science.',
  },
];

export const AdmissionsAndFooter: React.FC<AdmissionsAndFooterProps> = ({
  onApplyClick,
  compactFooterOnly = false,
  onNavigate,
}) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showMobileBar, setShowMobileBar] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowMobileBar(window.scrollY > 100);
    };
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {!compactFooterOnly && (
        /* Frequently Asked Questions (from lpu.universityadmission.co.in) */
        <section id="faq" className="py-10 pt-6 lg:py-16 bg-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 lg:col-span-10 lg:col-start-2 xl:col-span-8 xl:col-start-3">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 mb-6 lg:mb-10 text-center">
                Frequently Asked Questions
                <span className="block border-b-2 border-[#f48222] w-[65px] lg:w-[85px] mx-auto pb-2" />
              </h2>

              <div className="w-full divide-y divide-zinc-200 border-b border-zinc-200">
                {REFERENCE_FAQS.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full flex items-start justify-between gap-4 py-4 text-left text-base lg:text-lg font-medium transition-colors cursor-pointer focus:outline-none"
                      >
                        <span className={isOpen ? 'text-[#f48222]' : 'text-zinc-900'}>
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-zinc-500 shrink-0 mt-1.5 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="pt-0 pb-4 text-sm lg:text-base text-zinc-600 leading-relaxed">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Connect For Your Queries (from lpu.universityadmission.co.in) */}
      <section id="contactus" className="bg-[#f48222] text-white py-10 lg:py-12 text-center">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col items-center justify-center gap-6 lg:gap-8 xl:gap-10">
            <div className="flex flex-col gap-2">
              <h2 className="font-display text-xl lg:text-2xl xl:text-3xl font-bold">
                Connect For Your Queries
              </h2>
              <p className="text-sm lg:text-base text-white/95">
                We are here to help you with your queries. Please feel free to contact us.
              </p>
            </div>
            <button
              type="button"
              onClick={onApplyClick}
              className="bg-white text-[#f48222] hover:bg-orange-50 px-6 sm:px-8 py-2.5 rounded-md font-semibold cursor-pointer transition-colors"
            >
              Enquire Now
            </button>
          </div>
        </div>
      </section>

      {/* Footer matching lpu.universityadmission.co.in */}
      <footer className="bg-gray-900 text-white pt-6 pb-18 sm:pb-6">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 text-center space-y-2">
          <p className="text-xs sm:text-sm text-zinc-200">
            I authorize a representative to contact me via phone and/or email. This will override registry on DND/NDNC.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-400">
            <span>© {new Date().getFullYear()} All rights reserved.</span>
            {onNavigate && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('/blogs')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Official Blog
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/admin/login')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Admin Portal
                </button>
              </>
            )}
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Apply Now Bar matching lpu.universityadmission.co.in */}
      <div
        className={`${
          showMobileBar ? 'flex' : 'hidden'
        } sm:hidden fixed bottom-0 right-0 w-full bg-white z-40 border-t border-gray-100 p-1.5`}
      >
        <button
          type="button"
          onClick={onApplyClick}
          className="w-full py-2.5 bg-[#f48222] hover:bg-[#dc6f16] text-white font-semibold text-sm uppercase rounded-sm cursor-pointer transition-colors"
        >
          Apply Now
        </button>
      </div>
    </>
  );
};
