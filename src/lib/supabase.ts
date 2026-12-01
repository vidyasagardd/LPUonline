import { createClient } from '@supabase/supabase-js';

export const UNIVERSITY_IDENTITY = {
  websiteId: 'lpu',
  websiteName: 'LPU Online',
  universityName: 'Lovely Professional University (LPU)',
  universityShortName: 'LPU',
  logoUrl: '/assets/aistudio/image_d7806500.png',
  brandColor: '#F37321',
  darkAccent: '#232433',
  helpline: '01824-520001',
  admissionsEmail: 'admissions@lpuonline.com',
  masterAdminEmail: 'vidyasagarchaurasiya38@gmail.com',
} as const;

function normalizeSupabaseOrigin(raw: string): string {
  const trimmed = raw.trim();
  try {
    return new URL(trimmed).origin;
  } catch {
    return trimmed.replace(/\/(rest|auth|storage)\/v1.*$/i, '').replace(/\/+$/, '');
  }
}

export const SUPABASE_URL = normalizeSupabaseOrigin(
  String(
    import.meta.env.VITE_SUPABASE_URL || 'https://alczjjbvtiepelkttarr.supabase.co'
  )
);

export const SUPABASE_PUBLISHABLE_KEY = String(
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    'sb_publishable_CMtwh5gv9WGvOSKlpUylcg_jlr52Rn9'
).trim();

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
