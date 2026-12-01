import { UNIVERSITY_IDENTITY } from '../lib/supabase';
import type { SupabaseLeadInput } from '../types/cms';

export interface LeadSubmissionResult {
  ok: boolean;
  referenceId: string;
  leadId?: string;
  persistedMode: 'supabase-server' | 'supabase-direct' | 'error';
  message: string;
}

export async function submitLeadToSupabase(
  input: SupabaseLeadInput
): Promise<LeadSubmissionResult> {
  const cleanName = input.studentName.trim();
  const cleanEmail = input.email.trim();
  const cleanPhone = input.phone.replace(/\D/g, '');

  if (cleanName.length < 2) {
    return {
      ok: false,
      referenceId: '',
      persistedMode: 'error',
      message: 'Please enter a valid student name.',
    };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return {
      ok: false,
      referenceId: '',
      persistedMode: 'error',
      message: 'Please enter a valid email address.',
    };
  }
  if (cleanPhone.length < 10 || cleanPhone.length > 15) {
    return {
      ok: false,
      referenceId: '',
      persistedMode: 'error',
      message: 'Please enter a valid 10-digit mobile number.',
    };
  }

  const currentHref =
    typeof window !== 'undefined' ? window.location.href : input.sourceUrl || '/';

  const payload: SupabaseLeadInput = {
    ...input,
    studentName: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    universityName: input.universityName || UNIVERSITY_IDENTITY.universityName,
    universitySlug: input.universitySlug || UNIVERSITY_IDENTITY.websiteId,
    sourceUrl: input.sourceUrl || currentHref,
  };

  try {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        referenceId: '',
        persistedMode: 'error',
        message:
          data?.error || 'Unable to submit enquiry right now. Please try again.',
      };
    }

    return {
      ok: true,
      referenceId: data.referenceId,
      leadId: data.leadId,
      persistedMode: 'supabase-server',
      message: data.message || 'Lead saved successfully to Supabase.',
    };
  } catch {
    return {
      ok: false,
      referenceId: '',
      persistedMode: 'error',
      message: 'Network error while saving your application. Please try again.',
    };
  }
}
