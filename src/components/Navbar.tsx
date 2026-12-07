import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { PROGRAMS } from '../data/lpuData';
import { ADMISSION_DROPDOWN_LINKS } from '../data/pagesData';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onApplyClick: (
    programId?: string,
    scholarshipMode?: 'standard' | 'jai-jawan' | 'student-grant'
  ) => void;
  onLoginClick: () => void;
  shortlistCount: number;
  onOpenCompare: () => void;
}

type DropdownKey = 'admission' | 'programs' | null;

const UTILITY_LINKS = [
  { label: 'Distance Education', path: '/admissions/post-graduate-admissions' },
  { label: 'Regular Education', path: '/admissions/why-lpu-online' },
  { label: 'Recognitions', path: '/admissions/approval-and-recognitions' },
  { label: 'DEB-ID', path: '/admissions/deb-id-generation' },
  { label: 'Alumni Advantage', path: '/admissions/alumni', highlight: true },
  { label: 'International Applicant', path: '/admissions/international-applicants' },
  { label: 'Placement Support', path: '/admissions/placement-support' },
  { label: 'Jobs @ LPU Online', path: '/admissions/jobs-at-lpuonline' },
  { label: 'Contact us', path: '/admissions/contact-us' },
  { label: '12th Convocation', path: '/admissions/convocation' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  onApplyClick,
  onLoginClick,
  shortlistCount,
  onOpenCompare,
}) => {
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const toggleDropdown = (key: DropdownKey) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  const handleLinkClick = (path: string) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    onNavigate(path);
  };

  const isBlogActive = currentPath.startsWith('/blog');
  const isAdmissionActive = currentPath.startsWith('/admissions');
  const isProgramsActive = currentPath.startsWith('/programs');

  return (
    <header ref={headerRef} className="sticky top-0 z-40 bg-white shadow-xs">
      {/* Top Utility Strip (Desktop, matching lpuonline.com) */}
      <div className="hidden lg:block border-b border-zinc-200/80 bg-white">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 flex items-center justify-center divide-x divide-zinc-200 py-1.5 text-[12px] text-zinc-600">
          {UTILITY_LINKS.map((item) => {
            const active = currentPath === item.path;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLinkClick(item.path)}
                className={`px-3 py-0.5 whitespace-nowrap transition-colors cursor-pointer ${
                  item.highlight || active
                    ? 'font-semibold text-[#EF7D24] hover:text-[#d86914]'
                    : 'hover:text-zinc-950'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Header Bar (Exact LPU Online Layout) */}
      <div className="border-b border-zinc-200 bg-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-[68px] sm:h-[74px] flex items-center justify-between gap-4 lg:gap-6">
          {/* Left: Official LPU Online + NAAC Grade A++ Logo Lockup */}
          <div className="flex items-center shrink-0">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/');
              }}
              className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF7D24] rounded"
            >
              <img
                src="/assets/aistudio/image_d7806500.png"
                alt="LPU Online — Same Degree, Now Online. Entitled by UGC | NAAC Grade A++"
                width={687}
                height={122}
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-[46px] sm:h-[58px] lg:h-[62px] w-auto object-contain select-none"
              />
            </a>
          </div>

          {/* Right Navigation Cluster */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-4 lg:gap-5 text-[14.5px] font-semibold text-[#333333] shrink-0"
          >
            {/* Admission Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'admission'}
                onClick={() => toggleDropdown('admission')}
                className={`inline-flex items-center gap-1 py-2 transition-colors whitespace-nowrap cursor-pointer ${
                  isAdmissionActive ? 'text-[#F37321]' : 'hover:text-[#F37321]'
                }`}
              >
                <span>Admission</span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
              </button>

              {openDropdown === 'admission' && (
                <div className="absolute left-0 top-full mt-1 w-72 bg-white border border-zinc-200 rounded-lg shadow-xl py-2 z-50 max-h-[80vh] overflow-y-auto">
                  {ADMISSION_DROPDOWN_LINKS.map((item) => (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => handleLinkClick(`/admissions/${item.slug}`)}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-orange-50 hover:text-[#F37321] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span>{item.title}</span>
                      {item.badge && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-[#F37321] text-white">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Programs Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'programs'}
                onClick={() => toggleDropdown('programs')}
                className={`inline-flex items-center gap-1 py-2 transition-colors whitespace-nowrap cursor-pointer ${
                  isProgramsActive ? 'text-[#F37321]' : 'hover:text-[#F37321]'
                }`}
              >
                <span>Programs</span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
              </button>

              {openDropdown === 'programs' && (
                <div className="absolute left-0 top-full mt-1 w-80 bg-white border border-zinc-200 rounded-lg shadow-xl py-2 z-50 max-h-[80vh] overflow-y-auto">
                  <div className="px-4 py-1.5 flex items-center gap-1.5 border-b border-zinc-100 mb-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleLinkClick('/admissions/post-graduate-admissions')
                      }
                      className="px-2 py-1 text-[11px] font-bold bg-orange-50 text-[#F37321] rounded cursor-pointer"
                    >
                      PG Degrees
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleLinkClick('/admissions/under-graduate-admissions')
                      }
                      className="px-2 py-1 text-[11px] font-bold bg-zinc-100 text-zinc-700 hover:text-[#F37321] rounded cursor-pointer"
                    >
                      UG Degrees
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLinkClick('/admissions/diploma-admissions')}
                      className="px-2 py-1 text-[11px] font-bold bg-zinc-100 text-zinc-700 hover:text-[#F37321] rounded cursor-pointer"
                    >
                      Diplomas
                    </button>
                  </div>
                  <div className="px-4 py-1 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                    All Dedicated Program Pages
                  </div>
                  {PROGRAMS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleLinkClick(`/programs/${p.id}`)}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-orange-50 hover:text-[#F37321] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="truncate">{p.title}</span>
                      <span className="font-mono text-[11px] text-zinc-400 shrink-0">
                        {p.shortCode === 'M.Sc Data Science' ? 'M.Sc DS' : p.shortCode}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Blogs Link (Dedicated SEO Blog Landing Page) */}
            <a
              href="/blogs"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/blogs');
              }}
              className={`py-2 transition-colors whitespace-nowrap ${
                isBlogActive ? 'text-[#F37321]' : 'hover:text-[#F37321]'
              }`}
            >
              Blogs
            </a>

            {/* Apply Now (Styled Orange Button Box) */}
            <button
              type="button"
              onClick={() => onApplyClick()}
              className="px-5 py-2.5 text-[14px] font-semibold text-white bg-[#F37321] hover:bg-[#dc6214] rounded-md shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F37321]"
            >
              Apply Now
            </button>
          </nav>

          {/* Mobile Hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => onApplyClick()}
              className="px-3.5 py-2 text-xs font-bold text-white bg-[#F37321] rounded-md whitespace-nowrap cursor-pointer"
            >
              Apply Now
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-zinc-200 text-zinc-800 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-b border-zinc-200 bg-white px-4 py-4 space-y-1.5 max-h-[80vh] overflow-y-auto">
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className="w-full text-left block px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 rounded-md cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/admissions/post-graduate-admissions')}
            className="w-full text-left block px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 rounded-md cursor-pointer"
          >
            PG Programs (MBA, MCA, M.Sc, M.Com, MA)
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/admissions/under-graduate-admissions')}
            className="w-full text-left block px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 rounded-md cursor-pointer"
          >
            UG Programs (BBA, BCA, BA)
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/admissions/jai-jawan-scholarship')}
            className="w-full text-left block px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 rounded-md cursor-pointer"
          >
            Jai Jawan 100% Scholarship
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/admissions/how-to-apply')}
            className="w-full text-left block px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 rounded-md cursor-pointer"
          >
            How to Apply & Admission Dates
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('/blogs')}
            className="w-full text-left block px-3 py-2 text-sm font-semibold text-[#F37321] hover:bg-orange-50 rounded-md cursor-pointer"
          >
            Blogs & SEO Career Guides
          </button>
          <div className="pt-2 border-t border-zinc-100 flex flex-col gap-2">
            {shortlistCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenCompare();
                }}
                className="w-full py-2 px-4 text-sm font-semibold text-zinc-800 border border-zinc-300 rounded-md cursor-pointer"
              >
                Compare Programs ({shortlistCount})
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onLoginClick();
              }}
              className="w-full py-2 px-4 text-sm font-semibold text-zinc-800 border border-zinc-300 rounded-md cursor-pointer"
            >
              Student LMS Login
            </button>
            <a
              href="tel:01824520001"
              className="w-full py-2 px-4 text-center text-sm font-semibold text-white bg-[#F37321] rounded-md"
            >
              Helpline: 01824-520001
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
