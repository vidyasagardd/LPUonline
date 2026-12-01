import { supabase } from '../lib/supabase';
import type {
  AdminDashboardStats,
  CmsAuthor,
  CmsBlogPost,
  CmsCategory,
  CmsGlobalSettings,
  CmsMediaItem,
  SupabaseLeadRecord,
} from '../types/cms';
import type { CmsTaxonomyBundle } from '../utils/blogCodec';

async function getAccessToken(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token || '';
}

async function adminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Administrator authentication required.');
  }

  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || `Request failed (${res.status})`);
  }
  return payload as T;
}

export async function fetchPublicPublishedBlogs(): Promise<{
  posts: CmsBlogPost[];
  taxonomy: CmsTaxonomyBundle;
}> {
  const res = await fetch('/api/public/blogs');
  if (!res.ok) {
    throw new Error('Failed to load published blog posts.');
  }
  return res.json();
}

export async function verifyAdminSession(): Promise<{
  authorized: boolean;
  email: string;
  role: string;
  websiteId: string;
}> {
  return adminFetch('/api/admin/verify', { method: 'POST' });
}

export async function fetchAdminDashboard(): Promise<AdminDashboardStats> {
  return adminFetch('/api/admin/dashboard');
}

export async function fetchAdminBlogs(): Promise<{ posts: CmsBlogPost[] }> {
  return adminFetch('/api/admin/blogs');
}

export async function createAdminBlog(
  post: Partial<CmsBlogPost>
): Promise<{ post: CmsBlogPost }> {
  return adminFetch('/api/admin/blogs', {
    method: 'POST',
    body: JSON.stringify(post),
  });
}

export async function updateAdminBlog(
  id: string,
  post: Partial<CmsBlogPost>
): Promise<{ post: CmsBlogPost }> {
  return adminFetch(`/api/admin/blogs/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(post),
  });
}

export async function deleteAdminBlog(id: string): Promise<{ ok: boolean }> {
  return adminFetch(`/api/admin/blogs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminTaxonomy(): Promise<CmsTaxonomyBundle> {
  return adminFetch('/api/admin/taxonomy');
}

export async function saveAdminTaxonomy(bundle: {
  categories?: CmsCategory[];
  authors?: CmsAuthor[];
  media?: CmsMediaItem[];
  settings?: CmsGlobalSettings;
}): Promise<CmsTaxonomyBundle> {
  return adminFetch('/api/admin/taxonomy', {
    method: 'POST',
    body: JSON.stringify(bundle),
  });
}

export async function uploadAdminMediaImage(file: {
  fileName: string;
  mimeType: string;
  base64Data: string;
  title: string;
  altText: string;
}): Promise<{ item: CmsMediaItem; storageMode: 'supabase-storage' | 'inline-asset' }> {
  return adminFetch('/api/admin/media/upload', {
    method: 'POST',
    body: JSON.stringify(file),
  });
}

export async function fetchAdminLeads(): Promise<{
  leads: SupabaseLeadRecord[];
  accessMode: 'service-role' | 'user-rls' | 'restricted';
  note?: string;
}> {
  return adminFetch('/api/admin/leads');
}
