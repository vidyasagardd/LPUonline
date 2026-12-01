export type BlogPostStatus = 'draft' | 'pending_review' | 'published' | 'scheduled';

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

export interface CmsFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface CmsBlogPost {
  id: string;
  websiteId: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  imageAlt: string;
  imageTitle: string;
  status: BlogPostStatus;
  category: string;
  categorySlug: string;
  tags: string[];
  authorId: string;
  authorName: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  primaryKeyword: string;
  canonicalUrl: string;
  robots: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  faqs: CmsFaqItem[];
  toc: TocItem[];
  ctaEnabled: boolean;
  ctaText: string;
  ctaCourse: string;
  publishedAt: string | null;
  scheduledAt: string | null;
  createdAt: string;
  updatedAt: string;
  schemaType?: 'BlogPosting' | 'Article' | 'HowTo' | 'NewsArticle';
  relatedPaths?: { label: string; path: string }[];
}

export interface CmsCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
}

export interface CmsAuthor {
  id: string;
  name: string;
  role: string;
  avatarUrl: string;
  bio: string;
  createdAt: string;
}

export interface CmsMediaItem {
  id: string;
  title: string;
  altText: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  uploadedAt: string;
}

export interface CmsGlobalSettings {
  websiteId: string;
  universityName: string;
  ctaEnabledByDefault: boolean;
  defaultCtaText: string;
  defaultCtaSubtext: string;
  defaultCtaCourse: string;
  defaultCanonicalBase: string;
}

export type LeadSourceType =
  | 'website'
  | 'blog'
  | 'landing_page'
  | 'admission_page';

export interface SupabaseLeadInput {
  studentName: string;
  phone: string;
  email: string;
  course: string;
  city?: string;
  universityName?: string;
  universitySlug?: string;
  sourceType: LeadSourceType;
  sourcePage: string;
  sourceUrl?: string;
  sourceBlogTitle?: string;
  sourceBlogSlug?: string;
  formName: string;
  notes?: string;
  honeypot?: string;
}

export interface SupabaseLeadRecord {
  id: string;
  studentName: string;
  phone: string;
  email: string;
  course: string;
  city: string;
  universityName: string;
  universitySlug: string;
  sourceType: string;
  sourcePage: string;
  sourceUrl: string;
  sourceBlogTitle: string;
  sourceBlogSlug: string;
  formName: string;
  leadStatus: string;
  rawMessage: string;
  createdAt: string;
}

export interface AdminDashboardStats {
  totalBlogs: number;
  publishedBlogs: number;
  draftBlogs: number;
  pendingBlogs: number;
  scheduledBlogs: number;
  totalCategories: number;
  totalAuthors: number;
  totalLeads: number;
  recentBlogs: CmsBlogPost[];
  recentLeads: SupabaseLeadRecord[];
  leadsAccessNote?: string;
}
