import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isSupabaseConfigured, supabaseAuth } from '../lib/supabase';

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalMode, closeAuthModal, loginUser, showToast } = useApp();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(authModalMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    setMode(authModalMode);
    setError('');
    setResetSent(false);
  }, [authModalMode, authModalOpen]);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setLoading(true);
      const res = await supabaseAuth.resetPassword(email.trim());
      setLoading(false);
      if (!res.ok) {
        setError(res.error || 'Could not send reset link.');
        return;
      }
      setResetSent(true);
      showToast('Password reset link sent to your inbox.', 'success');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    setLoading(true);
    const result =
      mode === 'signup'
        ? await supabaseAuth.signUp(email.trim(), password, name.trim())
        : await supabaseAuth.signIn(email.trim(), password);
    setLoading(false);

    if (result.error || !result.user) {
      setError(result.error || 'Authentication failed.');
      return;
    }

    loginUser({
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
    });
  };

  const handleGoogleLogin = () => {
    const oauthUrl = supabaseAuth.getGoogleOAuthUrl();
    if (oauthUrl) {
      window.location.href = oauthUrl;
      return;
    }
    loginUser({
      id: 'google-demo-user',
      name: 'Rohan Malhotra',
      email: 'rohan.malhotra@gmail.com',
      avatarUrl:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
      <div className="relative w-full max-w-4xl rounded-3xl overflow-hidden bg-[var(--bg-surface-elevated)] border border-[var(--border-color)] shadow-2xl grid grid-cols-1 md:grid-cols-2">
        <button
          onClick={closeAuthModal}
          aria-label="Close authentication modal"
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Travel Split-Screen Panel */}
        <div className="relative hidden md:flex flex-col justify-between p-8 text-white overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80"
            alt="Ocean horizon travel backdrop"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-blue-950/80 to-blue-600/75" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-xs font-bold border border-white/20">
              <Compass className="w-4 h-4 text-sky-300" />
              <span>TripWise</span>
            </div>
            <h2 className="mt-6 text-3xl font-extrabold leading-tight">
              Dream It. Plan It.
              <span className="block text-sky-300">TripWise It.</span>
            </h2>
            <p className="mt-3 text-sm text-blue-100/90 leading-relaxed">
              Sync your AI itineraries, live countdowns, packing checklists, and wishlists seamlessly across every trip.
            </p>
          </div>

          <div className="relative z-10 space-y-2.5 text-xs text-blue-50">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
              <span>Personalized day-wise AI itineraries</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
              <span>Direct booking links with zero fake fares</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
              <span>
                {isSupabaseConfigured
                  ? 'Supabase Cloud Sync Active'
                  : 'Instant Local & Supabase-ready Workspace'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-8 flex flex-col justify-center">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
              <Sparkles className="w-3.5 h-3.5" />
              {mode === 'login'
                ? 'Welcome Back'
                : mode === 'signup'
                ? 'Create Account'
                : 'Reset Access'}
            </span>
            <h3 className="text-2xl font-extrabold text-[var(--text-primary)] mt-1">
              {mode === 'login'
                ? 'Sign in to TripWise'
                : mode === 'signup'
                ? 'Start your smart journey'
                : 'Forgot your password?'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {mode === 'forgot'
                ? 'Enter your email and we will send recovery instructions.'
                : 'Access saved itineraries, wishlists, and trip timelines.'}
            </p>
          </div>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {resetSent && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Recovery link dispatched to <strong>{email}</strong>. Check your inbox!
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl btn-primary text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span>
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : mode === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Link'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {mode !== 'forgot' && (
            <>
              <div className="my-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-[var(--border-color)]" />
                <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                  or continue with
                </span>
                <div className="h-px flex-1 bg-[var(--border-color)]" />
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full py-2.5 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] hover:bg-[var(--bg-accent-soft)] text-xs font-bold text-[var(--text-primary)] flex items-center justify-center gap-2.5 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            </>
          )}

          <div className="mt-5 text-center text-xs text-[var(--text-muted)]">
            {mode === 'login' ? (
              <>
                New to TripWise?{' '}
                <button
                  onClick={() => setMode('signup')}
                  className="font-bold text-blue-600 dark:text-sky-400 hover:underline"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  onClick={() => setMode('login')}
                  className="font-bold text-blue-600 dark:text-sky-400 hover:underline"
                >
                  Back to Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
