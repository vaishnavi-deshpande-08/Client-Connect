import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Eye,
  EyeOff,
  HardDrive,
  Info,
  Loader2,
  Play,
  Users,
} from 'lucide-react';
import { DEMO_CREDENTIALS, loginDemoUser, loginUser } from '../../services/api.js';
import { Button } from '../ui/Button.jsx';

export function AuthPage({ onAuthenticated }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleFillDemo = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setError(null);
  };

  const handleDemoLogin = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      const result = await loginDemoUser();
      onAuthenticated(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setDemoLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError('Please enter the demo email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter the demo password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await loginUser({ email: trimmedEmail, password });
      onAuthenticated(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid demo credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
      {/* Left Brand Showcase Panel */}
      <section className="relative hidden lg:flex flex-col justify-between p-12 xl:p-16 text-white bg-gradient-to-br from-[#1E3A8A] via-[#0284C7] to-[#06B6D4] overflow-hidden">
        {/* Subtle decorative rings */}
        <div className="absolute -right-24 -top-24 w-[380px] h-[380px] rounded-full border border-white/15 pointer-events-none" />
        <div className="absolute -right-12 -top-12 w-[260px] h-[260px] rounded-full border border-white/10 pointer-events-none" />
        <div className="absolute -left-28 -bottom-28 w-[420px] h-[420px] rounded-full bg-white/10 blur-3xl pointer-events-none" />

        {/* Brand mark */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm border border-white/25 flex items-center justify-center">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 18a4 4 0 0 1-8 0" />
              <path d="M8 6a4 4 0 0 1 8 0" />
              <path d="M4 12h16" />
              <circle cx="8" cy="12" r="2.2" fill="currentColor" stroke="none" />
              <circle cx="16" cy="12" r="2.2" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <span className="text-[22px] font-bold tracking-[-0.025em]">ClientConnect</span>
        </div>

        {/* Hero message & restrained CRM highlights */}
        <div className="relative max-w-lg my-auto py-12">
          <h1 className="text-[40px] xl:text-[44px] font-bold tracking-[-0.03em] leading-[1.12] [text-wrap:balance]">
            Keep every lead, deal, and follow-up moving forward.
          </h1>
          <p className="text-[15.5px] text-white/85 leading-relaxed mt-5">
            One calm, focused sales workspace built with React, Tailwind CSS, Chart.js, and React Router — running completely in your browser with sample CRM data.
          </p>

          <div className="mt-10 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0 mt-0.5">
                <BarChart3 className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold">Interactive Chart.js pipeline analytics</p>
                <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
                  Track deal engagement, won revenue trends, lead sources, and date-range metrics recalculated from local data.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0 mt-0.5">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold">Structured lead & contact workflows</p>
                <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
                  Qualify opportunities, link contacts, log notes, manage follow-ups, and drag deals across Kanban stages.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0 mt-0.5">
                <HardDrive className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold">Browser Local Storage persistence</p>
                <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
                  Zero backend or database setup required. All sample edits persist locally in your browser until you reset them.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet footer */}
        <div className="relative flex items-center justify-between text-xs text-white/70">
          <span>ClientConnect Sales CRM</span>
          <span>Frontend-Only Demo Edition</span>
        </div>
      </section>

      {/* Right Demo Login Panel */}
      <section className="flex flex-col justify-center items-center px-6 py-12 bg-white lg:border-l border-[#E6ECF5]">
        <div className="w-full max-w-[420px]">
          {/* Mobile brand mark */}
          <div className="flex lg:hidden items-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#06B6D4] flex items-center justify-center shadow-[0_4px_12px_rgba(14,165,233,0.28)]">
              <svg
                viewBox="0 0 24 24"
                className="w-4.5 h-4.5 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 18a4 4 0 0 1-8 0" />
                <path d="M8 6a4 4 0 0 1 8 0" />
                <path d="M4 12h16" />
                <circle cx="8" cy="12" r="2.2" fill="currentColor" stroke="none" />
                <circle cx="16" cy="12" r="2.2" fill="currentColor" stroke="none" />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-[-0.02em] text-[#0F172A]">
              Client
              <span className="bg-gradient-to-r from-[#2563EB] to-[#06B6D4] bg-clip-text text-transparent">
                Connect
              </span>
            </span>
          </div>

          <h2 className="text-[26px] font-bold tracking-[-0.025em] text-[#0F172A]">
            Sign in to demo workspace
          </h2>
          <p className="text-sm text-[#64748B] mt-1.5">
            Use the predefined demo credentials below to explore ClientConnect.
          </p>

          {/* Predefined demo credentials box */}
          <div className="mt-5 p-3.5 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD]">
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs text-[#0C4A6E] space-y-0.5 min-w-0">
                <p className="font-semibold text-[#0369A1]">Demo Credentials</p>
                <p className="font-mono text-[11.5px] truncate">
                  Email: {DEMO_CREDENTIALS.email}
                </p>
                <p className="font-mono text-[11.5px]">
                  Password: {DEMO_CREDENTIALS.password}
                </p>
              </div>
              <button
                type="button"
                onClick={handleFillDemo}
                className="px-2.5 py-1.5 text-[11.5px] font-semibold text-[#0369A1] bg-white border border-[#BAE6FD] rounded-lg hover:bg-[#E0F2FE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Auto-fill
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C] leading-relaxed"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-[#334155] mb-1.5">
                Demo Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={DEMO_CREDENTIALS.email}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5F2] bg-white text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 focus:border-[#0EA5E9] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-[#334155] mb-1.5"
              >
                Demo Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter demo password"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-xl border border-[#DCE5F2] bg-white text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 focus:border-[#0EA5E9] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" disabled={submitting || demoLoading} className="w-full mt-2 py-2.5">
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-5">
            <div className="relative flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-[#E6ECF5]" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
                or
              </span>
              <div className="flex-1 h-px bg-[#E6ECF5]" />
            </div>
            <Button
              type="button"
              variant="secondary"
              disabled={submitting || demoLoading}
              onClick={handleDemoLogin}
              className="w-full py-2.5"
            >
              {demoLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Entering demo workspace...
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#0EA5E9]" />
                  Enter Demo Workspace
                </>
              )}
            </Button>
          </div>

          <p className="mt-6 flex items-start justify-center gap-1.5 text-[11.5px] text-[#64748B] leading-relaxed text-center">
            <Info className="w-3.5 h-3.5 text-[#94A3B8] shrink-0 mt-0.5" />
            <span>
              Demonstration login only — not real production security. All CRM records stay in your
              browser&apos;s Local Storage.
            </span>
          </p>
        </div>
      </section>
    </div>
  );
}
