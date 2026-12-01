import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Download,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { fetchAdminLeads } from '../../services/cmsService';
import type { SupabaseLeadRecord } from '../../types/cms';

const PAGE_SIZE = 15;

export const AdminLeadsView: React.FC = () => {
  const [leads, setLeads] = useState<SupabaseLeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessNote, setAccessNote] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);

  const [selectedLead, setSelectedLead] = useState<SupabaseLeadRecord | null>(null);

  const loadLeads = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminLeads();
      setLeads(res.leads || []);
      setAccessNote(res.note);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch leads.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const uniqueCourses = useMemo(
    () => Array.from(new Set(leads.map((l) => l.course).filter(Boolean))).sort(),
    [leads]
  );

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (courseFilter !== 'all' && l.course !== courseFilter) return false;
      if (sourceFilter !== 'all' && l.sourceType !== sourceFilter) return false;
      if (dateFilter && !(l.createdAt || '').startsWith(dateFilter)) return false;
      if (!q) return true;
      return (
        l.studentName.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.course.toLowerCase().includes(q) ||
        l.sourcePage.toLowerCase().includes(q) ||
        l.sourceBlogTitle.toLowerCase().includes(q)
      );
    });
  }, [leads, search, courseFilter, sourceFilter, dateFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, courseFilter, sourceFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / PAGE_SIZE));
  const pagedLeads = filteredLeads.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Student Name',
      'Mobile',
      'Email',
      'Course',
      'City/State',
      'University',
      'Source Type',
      'Source Page',
      'Source Blog Title',
      'Form Name',
      'Status',
      'Created At',
    ];
    const escapeCell = (val: string) =>
      `"${String(val || '').replace(/"/g, '""')}"`;

    const rows = filteredLeads.map((l) =>
      [
        l.id,
        l.studentName,
        l.phone,
        l.email,
        l.course,
        l.city,
        l.universityName,
        l.sourceType,
        l.sourcePage,
        l.sourceBlogTitle,
        l.formName,
        l.leadStatus,
        l.createdAt,
      ]
        .map(escapeCell)
        .join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `lpu-online-leads-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-950">
            Centralized Student Leads
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Connected to Supabase <span className="font-mono">public.leads</span> · Tracks website, program, admission & blog enquiries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadLeads}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-700 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            disabled={filteredLeads.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#F37321] hover:bg-[#dc6214] disabled:opacity-50 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV ({filteredLeads.length})
          </button>
        </div>
      </div>

      {accessNote && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>{accessNote}</span>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, mobile, email, blog..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F37321]"
          />
        </div>

        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white border border-zinc-300 rounded-lg"
        >
          <option value="all">All Courses</option>
          {uniqueCourses.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white border border-zinc-300 rounded-lg"
        >
          <option value="all">All Source Types</option>
          <option value="website">Website</option>
          <option value="blog">Blog Post</option>
          <option value="landing_page">Program Landing Page</option>
          <option value="admission_page">Admission Page</option>
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white border border-zinc-300 rounded-lg"
        />
      </div>

      {/* Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-xs text-zinc-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#F37321]" />
            Loading centralized leads...
          </div>
        ) : pagedLeads.length === 0 ? (
          <div className="py-16 text-center text-xs text-zinc-500 px-4">
            No student leads match your filters yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-200 text-[11px] font-bold text-zinc-600 uppercase tracking-wide">
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Mobile / Email</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Source Tracking</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-xs">
                {pagedLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-zinc-50/70">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-zinc-900">
                        {lead.studentName}
                      </p>
                      <p className="text-[11px] text-zinc-500">{lead.city || 'India'}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-mono text-zinc-900">{lead.phone}</p>
                      <p className="text-[11px] text-zinc-500 truncate max-w-[180px]">
                        {lead.email}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-zinc-800 max-w-[180px] truncate">
                      {lead.course}
                    </td>
                    <td className="py-3.5 px-4 max-w-[220px]">
                      <span className="inline-block px-2 py-0.5 text-[10px] font-semibold bg-zinc-100 text-zinc-700 border border-zinc-200 rounded mb-0.5">
                        {lead.sourceType}
                      </span>
                      <p className="text-[11px] text-zinc-500 truncate">
                        {lead.sourceBlogTitle || lead.sourcePage}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-zinc-500 whitespace-nowrap">
                      {lead.createdAt ? lead.createdAt.slice(0, 10) : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLead(lead)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 border border-zinc-300 rounded hover:bg-zinc-100 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-600">
            <span>
              Page {page} of {totalPages} ({filteredLeads.length} leads)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 border border-zinc-300 rounded disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 border border-zinc-300 rounded disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedLead && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-zinc-950/60 flex items-center justify-center p-4"
          onClick={() => setSelectedLead(null)}
        >
          <div
            className="bg-white border border-zinc-200 rounded-xl max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-zinc-950">
                Lead Details
              </h2>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="p-1 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-zinc-500">Student Name</span>
                  <p className="font-semibold text-zinc-900 mt-0.5">
                    {selectedLead.studentName}
                  </p>
                </div>
                <div>
                  <span className="text-zinc-500">Mobile</span>
                  <p className="font-mono font-semibold text-zinc-900 mt-0.5">
                    {selectedLead.phone}
                  </p>
                </div>
                <div>
                  <span className="text-zinc-500">Email</span>
                  <p className="font-semibold text-zinc-900 mt-0.5 break-all">
                    {selectedLead.email}
                  </p>
                </div>
                <div>
                  <span className="text-zinc-500">City / State</span>
                  <p className="font-semibold text-zinc-900 mt-0.5">
                    {selectedLead.city || '—'}
                  </p>
                </div>
                <div>
                  <span className="text-zinc-500">Course</span>
                  <p className="font-semibold text-zinc-900 mt-0.5">
                    {selectedLead.course}
                  </p>
                </div>
                <div>
                  <span className="text-zinc-500">University</span>
                  <p className="font-semibold text-zinc-900 mt-0.5">
                    {selectedLead.universityName}
                  </p>
                </div>
                <div>
                  <span className="text-zinc-500">Source Type</span>
                  <p className="font-semibold text-zinc-900 mt-0.5">
                    {selectedLead.sourceType}
                  </p>
                </div>
                <div>
                  <span className="text-zinc-500">Form Name</span>
                  <p className="font-semibold text-zinc-900 mt-0.5">
                    {selectedLead.formName}
                  </p>
                </div>
              </div>
              <div className="pt-2 border-t border-zinc-200">
                <span className="text-zinc-500">Source Page / Blog Attribution</span>
                <p className="font-mono text-[11px] text-zinc-800 mt-0.5 break-all">
                  {selectedLead.sourceUrl || selectedLead.sourcePage}
                </p>
                {selectedLead.sourceBlogTitle && (
                  <p className="text-zinc-700 mt-1">
                    Blog: <strong>{selectedLead.sourceBlogTitle}</strong>
                  </p>
                )}
              </div>
              {selectedLead.rawMessage && (
                <div className="pt-2 border-t border-zinc-200">
                  <span className="text-zinc-500">Stored Tracking Log</span>
                  <p className="mt-1 p-2.5 bg-zinc-50 border border-zinc-200 rounded font-mono text-[11px] text-zinc-700 break-words">
                    {selectedLead.rawMessage}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
