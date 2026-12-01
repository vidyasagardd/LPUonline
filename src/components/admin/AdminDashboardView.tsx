import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  FileCheck2,
  FileEdit,
  FilePlus2,
  FileText,
  FolderTree,
  Loader2,
  RefreshCw,
  Users,
  UserSquare2,
} from 'lucide-react';
import { fetchAdminDashboard } from '../../services/cmsService';
import type { AdminDashboardStats, CmsBlogPost } from '../../types/cms';

interface AdminDashboardViewProps {
  onNavigateAdmin: (path: string) => void;
  onEditBlog: (post: CmsBlogPost) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onNavigateAdmin,
  onEditBlog,
}) => {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminDashboard();
      setStats(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load dashboard metrics.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading && !stats) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-zinc-500 gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-[#F37321]" />
        <p className="text-sm font-medium">Loading LPU Online CMS & Leads Dashboard...</p>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="p-6 rounded-xl bg-red-50 border border-red-200 text-red-900 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>Dashboard Load Failed</span>
        </div>
        <p className="text-xs">{error}</p>
        <button
          type="button"
          onClick={loadData}
          className="px-3.5 py-1.5 text-xs font-semibold bg-white border border-red-300 rounded-md cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Blogs',
      value: stats?.totalBlogs ?? 0,
      icon: FileText,
      path: '/admin/blogs',
    },
    {
      label: 'Published',
      value: stats?.publishedBlogs ?? 0,
      icon: FileCheck2,
      path: '/admin/blogs',
    },
    {
      label: 'Drafts',
      value: stats?.draftBlogs ?? 0,
      icon: FileEdit,
      path: '/admin/blogs',
    },
    {
      label: 'Pending Review',
      value: stats?.pendingBlogs ?? 0,
      icon: Clock,
      path: '/admin/blogs',
    },
    {
      label: 'Scheduled',
      value: stats?.scheduledBlogs ?? 0,
      icon: Clock,
      path: '/admin/blogs',
    },
    {
      label: 'Categories',
      value: stats?.totalCategories ?? 0,
      icon: FolderTree,
      path: '/admin/categories',
    },
    {
      label: 'Authors',
      value: stats?.totalAuthors ?? 0,
      icon: UserSquare2,
      path: '/admin/authors',
    },
    {
      label: 'Centralized Leads',
      value: stats?.totalLeads ?? 0,
      icon: Users,
      path: '/admin/leads',
    },
  ];

  const statusTone = (status: string) => {
    switch (status) {
      case 'published':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'scheduled':
        return 'text-sky-700 bg-sky-50 border-sky-200';
      case 'pending_review':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      default:
        return 'text-zinc-700 bg-zinc-100 border-zinc-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-950">
            LPU Online CMS Dashboard
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Live Supabase overview for Lovely Professional University (website_id = lpu)
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-700 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => onNavigateAdmin('/admin/blog-editor')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#F37321] hover:bg-[#dc6214] rounded-lg cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            New Blog Post
          </button>
        </div>
      </div>

      {/* Honest Supabase RLS / Service Key Notice if leads read restricted */}
      {stats?.leadsAccessNote && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <div className="space-y-1">
            <p className="font-semibold">Supabase Leads Read Access Note</p>
            <p>{stats.leadsAccessNote}</p>
            <button
              type="button"
              onClick={() => onNavigateAdmin('/admin/settings')}
              className="font-semibold underline text-amber-950 cursor-pointer"
            >
              Open Settings to view & copy SQL RLS migration
            </button>
          </div>
        </div>
      )}

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateAdmin(card.path)}
              className="text-left bg-white border border-zinc-200 rounded-xl p-4 hover:border-[#F37321] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">
                  {card.label}
                </span>
                <Icon className="w-4 h-4 text-zinc-400" />
              </div>
              <p className="font-mono text-2xl font-bold text-zinc-950 mt-2 tabular-nums">
                {card.value}
              </p>
            </button>
          );
        })}
      </div>

      {/* Recent Blogs & Recent Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Blogs */}
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-zinc-950">
              Recent Blogs (LPU)
            </h2>
            <button
              type="button"
              onClick={() => onNavigateAdmin('/admin/blogs')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F37321] hover:underline cursor-pointer"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {!stats?.recentBlogs || stats.recentBlogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500 space-y-2">
              <p>No blog articles found in Supabase for website_id = lpu yet.</p>
              <button
                type="button"
                onClick={() => onNavigateAdmin('/admin/blogs')}
                className="text-[#F37321] font-semibold underline cursor-pointer"
              >
                Create or import starter LPU articles
              </button>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {stats.recentBlogs.map((post) => (
                <div
                  key={post.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onEditBlog(post)}
                      className="text-sm font-semibold text-zinc-900 hover:text-[#F37321] truncate block text-left cursor-pointer"
                    >
                      {post.title}
                    </button>
                    <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                      /{post.slug} · {post.category}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 text-[11px] font-semibold border rounded ${statusTone(
                      post.status
                    )}`}
                  >
                    {post.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Leads */}
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-zinc-950">
              Recent Student Leads
            </h2>
            <button
              type="button"
              onClick={() => onNavigateAdmin('/admin/leads')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#F37321] hover:underline cursor-pointer"
            >
              Manage Leads <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {!stats?.recentLeads || stats.recentLeads.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No leads visible right now. Submit an enquiry form or verify RLS/Service Role access in Settings.
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {stats.recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-900 truncate">
                      {lead.studentName}
                    </p>
                    <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                      {lead.course} · {lead.phone} · {lead.sourceType}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-zinc-500">
                    {lead.createdAt ? lead.createdAt.slice(0, 10) : '—'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
