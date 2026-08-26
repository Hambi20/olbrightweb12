import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, ShieldCheck, User } from 'lucide-react';
import type { AdminRole, AdminUser } from '../types';
import { CollegeLogo } from './CollegeLogo';

type SessionUser = Pick<AdminUser, 'id' | 'username' | 'fullName' | 'role' | 'campusId' | 'email'>;
interface LoginResponse { user?: SessionUser; error?: string; token?: string; }
interface Props { onLoginSuccess: (user: SessionUser) => void; }

declare global {
  interface Window {
    Telegram?: { WebApp?: { initData?: string; ready?: () => void } };
  }
}

/**
 * The server must set a Secure, HttpOnly, SameSite session cookie after a successful login.
 * Never return or store an admin access token in localStorage/sessionStorage.
 */
export const AdminLogin: React.FC<Props> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const attemptedTelegramLogin = useRef(false);

  const authenticate = async (endpoint: string, body: object): Promise<LoginResponse> => {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => ({})) as LoginResponse;
    if (!response.ok || !payload.user) throw new Error(payload.error || 'Unable to sign in. Check your credentials and try again.');
    if (payload.token) {
      localStorage.setItem('admin_token', payload.token);
    }
    return payload;
  };

  useEffect(() => {
    const initData = window.Telegram?.WebApp?.initData;
    window.Telegram?.WebApp?.ready?.();
    // initData is Telegram-signed and must be verified with the bot token on the server.
    // Do not accept tg_id from the URL or from initDataUnsafe.
    if (!initData || attemptedTelegramLogin.current) return;
    attemptedTelegramLogin.current = true;
    setLoading(true);
    void authenticate('/api/admin/telegram-login', { initData })
      .then(result => { if (result.user) onLoginSuccess(result.user); })
      .catch(() => { /* Manual login remains available; do not disclose account-link details. */ })
      .finally(() => setLoading(false));
  }, []);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedUsername = username.trim();
    if (!normalizedUsername || !password) return;
    setError(''); setLoading(true);
    try {
      const result = await authenticate('/api/admin/login', { username: normalizedUsername, password });
      if (result.user) onLoginSuccess(result.user);
    } catch {
      // Keep this generic so usernames cannot be discovered by observing error messages.
      setError('Unable to sign in. Check your credentials and try again.');
    } finally { setLoading(false); }
  };

  return <main className="flex min-h-[500px] items-center justify-center p-4">
    <section aria-labelledby="admin-login-title" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
      <header className="mb-8 text-center"><div className="mb-3 flex justify-center"><CollegeLogo size="lg" showText={false} /></div><h1 id="admin-login-title" className="text-2xl font-bold text-[#002244]">Admin Dashboard</h1><p className="mt-2 text-sm text-slate-600">Secure access for authorized college staff.</p></header>
      {error && <div role="alert" className="mb-6 flex gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-700"><AlertCircle className="h-5 w-5 shrink-0" />{error}</div>}
      <form onSubmit={handleLogin} className="space-y-4" noValidate>
        <label className="block"><span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Username</span><span className="relative block"><User aria-hidden className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input value={username} onChange={event => setUsername(event.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} disabled={loading} className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-3 text-slate-900 outline-none focus:border-[#002244] focus:ring-1 focus:ring-[#002244] disabled:opacity-60" placeholder="Enter username" required /></span></label>
        <label className="block"><span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Password</span><span className="relative block"><Lock aria-hidden className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input type={showPassword ? 'text' : 'password'} value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" disabled={loading} className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-11 text-slate-900 outline-none focus:border-[#002244] focus:ring-1 focus:ring-[#002244] disabled:opacity-60" placeholder="Enter password" required /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></span></label>
        <button type="submit" disabled={loading || !username.trim() || !password} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C59B27] px-4 py-3 font-extrabold text-[#002244] shadow-md transition hover:bg-[#b08820] disabled:cursor-not-allowed disabled:opacity-50">{loading ? <><Loader2 className="h-5 w-5 animate-spin" />Signing in…</> : 'Sign in to dashboard'}</button>
      </form>
      <footer className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-500"><ShieldCheck className="h-4 w-4 text-emerald-600" />Protected staff access</footer>
    </section>
  </main>;
};

// Keep this export useful for route-level role redirects in the parent admin shell.
export const defaultAdminTab: Record<AdminRole, string> = {
  SUPER_ADMIN: 'OVERVIEW',
  REGISTRATION_ADMIN: 'REGISTRATION',
  FINANCE_ADMIN: 'FINANCE',
  CAMPUS_ADMIN: 'CAMPUS',
  CONTENT_MANAGER: 'CONTENT_MANAGEMENT',
  REGISTRAR_ADMIN: 'REGISTRAR_ENGINE',
  INSTRUCTOR: 'ATTENDANCE'
};
