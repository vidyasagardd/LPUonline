import React, { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { supabase, UNIVERSITY_IDENTITY } from '../../lib/supabase';
import { verifyAdminSession } from '../../services/cmsService';

interface AdminLoginViewProps {
  onSuccess: (email: string) => void;
  onBackToSite: () => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  onSuccess,
  onBackToSite,
}) => {
  const [email, setEmail] = useState<string>(UNIVERSITY_IDENTITY.masterAdminEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setNotice('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Enter your administrator email address and password.');
      return;
    }

    setLoading(true);
    try {
      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (signInErr || !data.session) {
        setError(
          signInErr?.message || 'Unable to verify credentials. Please check your password.'
        );
        setLoading(false);
        return;
      }

      // Server-side authorization check against public.blog_admins + master email
      const verify = await verifyAdminSession();
      if (!verify.authorized) {
        await supabase.auth.signOut();
        setError(
          'Your account is not authorized as an LPU Online Master Administrator.'
        );
        setLoading(false);
        return;
      }

      onSuccess(verify.email);
    } catch (err) {
      await supabase.auth.signOut().catch(() => {});
      setError(
        err instanceof Error
          ? err.message
          : 'Authorization check failed for LPU Admin Panel.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setNotice('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Enter your administrator email address to receive a reset link.');
      return;
    }

    setLoading(true);
    try {
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/admin/login`,
      });
      if (resetErr) {
        setError(resetErr.message);
      } else {
        setNotice(
          `Password reset link sent to ${cleanEmail} (if registered in Supabase Auth). Check your inbox.`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not trigger password reset email.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-[#F37321] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to LPU Online Website
        </button>

        <div className="bg-white border border-zinc-200 rounded-xl shadow-xs p-7 sm:p-8">
          <div className="flex items-center justify-between gap-3 pb-5 border-b border-zinc-200">
            <img
              src={UNIVERSITY_IDENTITY.logoUrl}
              alt="LPU Online Logo"
              className="h-11 w-auto object-contain"
            />
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-600">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F37321]" />
              CMS & Leads Portal
            </span>
          </div>

          <div className="mt-5 mb-6">
            <h1 className="font-display text-xl font-bold text-zinc-950">
              {mode === 'login' ? 'Master Admin Sign In' : 'Reset Admin Password'}
            </h1>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              {mode === 'login'
                ? 'Restricted to authorized Lovely Professional University (LPU) CMS administrators only.'
                : 'Enter your authorized Supabase Auth email to receive a password recovery email.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
            >
              {error}
            </div>
          )}

          {notice && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
              {notice}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Admin Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@lpuonline.com"
                    required
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F37321]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your Supabase password"
                    required
                    className="w-full pl-9 pr-10 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F37321]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#F37321] hover:bg-[#dc6214] disabled:opacity-60 text-white font-semibold text-sm rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? 'Verifying Access...' : 'Sign In to Admin Panel'}</span>
              </button>

              <div className="pt-2 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setNotice('');
                    setMode('reset');
                  }}
                  className="text-zinc-600 hover:text-[#F37321] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Forgot password?
                </button>
                <span className="font-mono text-[11px] text-zinc-400">
                  website_id: {UNIVERSITY_IDENTITY.websiteId}
                </span>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Registered Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F37321]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 text-white font-semibold text-sm rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Send Password Reset Email</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setNotice('');
                  setMode('login');
                }}
                className="w-full text-center text-xs font-semibold text-[#F37321] hover:underline cursor-pointer"
              >
                Return to Sign In
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
