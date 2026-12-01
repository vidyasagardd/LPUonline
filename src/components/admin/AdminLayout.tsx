import React, { useState } from 'react';
import {
  ExternalLink,
  Eye,
  FilePlus2,
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  Users,
  UserSquare2,
  X,
} from 'lucide-react';
import { UNIVERSITY_IDENTITY } from '../../lib/supabase';

export type AdminRouteKey =
  | 'dashboard'
  | 'blogs'
  | 'blog-editor'
  | 'categories'
  | 'authors'
  | 'media'
  | 'leads'
  | 'settings';

interface AdminLayoutProps {
  activeKey: AdminRouteKey;
  pageTitle?: string;
  adminEmail: string;
  onNavigateAdmin: (path: string) => void;
  onViewWebsite: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  key: AdminRouteKey;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'dashboard', label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { key: 'blogs', label: 'All Blogs', path: '/admin/blogs', icon: FileText },
  { key: 'blog-editor', label: 'New Blog', path: '/admin/blog-editor', icon: FilePlus2 },
  { key: 'categories', label: 'Categories', path: '/admin/categories', icon: FolderTree },
  { key: 'authors', label: 'Authors', path: '/admin/authors', icon: UserSquare2 },
  { key: 'media', label: 'Media Library', path: '/admin/media', icon: ImageIcon },
  { key: 'leads', label: 'Leads', path: '/admin/leads', icon: Users },
  { key: 'settings', label: 'Settings', path: '/admin/settings', icon: Settings },
];

const DEFAULT_TITLES: Record<AdminRouteKey, string> = {
  dashboard: 'Dashboard',
  blogs: 'All Blogs',
  'blog-editor': 'New Blog',
  categories: 'Categories',
  authors: 'Authors',
  media: 'Media Library',
  leads: 'Leads',
  settings: 'Settings',
};

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeKey,
  pageTitle,
  adminEmail,
  onNavigateAdmin,
  onViewWebsite,
  onLogout,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (path: string) => {
    setMobileOpen(false);
    onNavigateAdmin(path);
  };

  const resolvedTitle = pageTitle || DEFAULT_TITLES[activeKey] || 'CMS Portal';

  const SidebarBody = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
        <div>
          <img
            src={UNIVERSITY_IDENTITY.logoUrl}
            alt="LPU Online"
            className="h-9 w-auto object-contain"
          />
          <p className="text-[11px] font-semibold text-slate-500 mt-1">
            CMS & Lead Management
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Admin Sidebar" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNavClick(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-red-50 text-[#DC2626] font-semibold'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="pt-3 mt-3 border-t border-slate-200 space-y-1">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onViewWebsite();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950 cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>View Website</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-700 hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <div className="px-4 py-3.5 border-t border-slate-200 bg-slate-50">
        <p className="text-[11px] font-medium text-slate-500">Signed in as</p>
        <p className="text-xs font-semibold text-slate-900 truncate mt-0.5">
          {adminEmail}
        </p>
        <p className="font-mono text-[10px] text-slate-500 mt-0.5">
          Scope: website_id = {UNIVERSITY_IDENTITY.websiteId}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarBody />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <SidebarBody />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#F8FAFC]">
        {/* Persistent Top CMS Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin sidebar"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
              {resolvedTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onViewWebsite}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4 text-slate-700" />
              <span>View Site</span>
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('/admin/blog-editor')}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#DC2626] hover:bg-red-700 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Blog</span>
            </button>
          </div>
        </header>

        <main
          className={`flex-1 w-full ${
            activeKey === 'blog-editor'
              ? ''
              : 'p-4 sm:p-6 lg:px-8 lg:py-6 max-w-[1440px] mx-auto'
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
};
