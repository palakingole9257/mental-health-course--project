import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Mail, Lock, User, GraduationCap, AlertTriangle, ShieldCheck, KeyRound } from 'lucide-react';
import type { PageId, StudentProfile } from '../types/wellness';
import { MindfulBrandMark } from '../components/Illustrations';
import { CircularBackButton, StatusBanner } from '../components/UiPrimitives';
import { evaluatePasswordStrength, validateEmail } from '../utils/wellness';
import { wellnessApi } from '../services/api';

type AuthMode = 'signin' | 'signup' | 'forgot';

export function AuthPage({
  onNavigate,
  onAuthenticated,
  onEnterDemo,
}: {
  onNavigate: (page: PageId) => void;
  onAuthenticated: (profile: StudentProfile, isNewUser: boolean) => void;
  onEnterDemo: () => void;
}) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [university, setUniversity] = useState('Northbridge University');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [resetMethod, setResetMethod] = useState<'password' | '2fa' | 'authenticator'>('2fa');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const strength = evaluatePasswordStrength(password);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (mode === 'forgot') {
      setSubmitting(true);
      setTimeout(() => {
        setSubmitting(false);
        setSuccessMsg(
          `Recovery instructions prepared via ${
            resetMethod === '2fa'
              ? 'Two-Factor SMS/Email'
              : resetMethod === 'authenticator'
                ? 'Authenticator App'
                : 'Password Reset Link'
          } (simulated in Demo Mode).`
        );
      }, 300);
      return;
    }

    if (!validateEmail(email)) {
      setError('Invalid Email Address! Please enter a valid student or personal email.');
      return;
    }
    if (password.length < 6) {
      setError('Please enter a password with at least 6 characters.');
      return;
    }
    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your full name to create your account.');
        return;
      }
      if (!agreeTerms) {
        setError('Please agree with the Privacy & Consent Terms before signing up.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const profile =
        mode === 'signin'
          ? await wellnessApi.login(email, password)
          : await wellnessApi.register(name, email, password, university);
      onAuthenticated(profile, mode === 'signup');
    } catch (err) {
      setError((err as Error).message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-[460px] overflow-hidden rounded-[34px] bg-[#121212] shadow-[0_24px_60px_-16px_rgba(0, 0, 0,0.8)] border border-[#FFFFFF]/[0.07]">
        {/* Signature Figma Curved Olive Header */}
        <div className="relative bg-gradient-to-b from-[#495A2B] to-[#3A4822] px-6 pt-6 pb-10 text-center hero-curve-bottom">
          <div className="flex items-center justify-between">
            <CircularBackButton onClick={() => onNavigate('landing')} label="Back to landing page" />
            <span className="text-xs font-semibold text-[#DCE7B9]">Mindful Student</span>
            <span className="w-11" />
          </div>
          <div className="mt-2 flex flex-col items-center">
            <MindfulBrandMark className="h-11 w-11" color="#FFFFFF" />
          </div>
        </div>

        <div className="px-6 py-7 sm:px-8">
          <h1 className="text-center text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
            {mode === 'signin'
              ? 'Sign In to Mindful Student'
              : mode === 'signup'
                ? 'Sign Up For Free'
                : 'Forgot Password'}
          </h1>
          <p className="mt-1.5 text-center text-sm text-[#B8B8B8]">
            {mode === 'forgot'
              ? 'Select the recovery method you prefer to reset your password.'
              : 'Your calm space for weekly check-ins, mood insights, and care.'}
          </p>

          {/* Segmented Mode Switch */}
          {mode !== 'forgot' && (
            <div className="mt-5 grid grid-cols-2 rounded-full bg-[#080808] p-1 border border-[#FFFFFF]/[0.07]">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className={`rounded-full py-2 text-sm font-bold transition cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-[#9BB068] text-[#0B0B0B]'
                    : 'text-[#B8B8B8] hover:text-[#FFFFFF]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`rounded-full py-2 text-sm font-bold transition cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#9BB068] text-[#0B0B0B]'
                    : 'text-[#B8B8B8] hover:text-[#FFFFFF]'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {error && (
            <div className="mt-4">
              <StatusBanner tone="error" message={error} />
            </div>
          )}
          {successMsg && (
            <div className="mt-4">
              <StatusBanner tone="success" message={successMsg} />
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {mode === 'forgot' ? (
              <div className="space-y-3">
                {[
                  { id: 'password' as const, label: 'Password Reset Email', sub: 'Send link to your student inbox', icon: Lock, color: '#9BB068' },
                  { id: '2fa' as const, label: 'Use 2FA Code', sub: 'One-time verification code', icon: ShieldCheck, color: '#C5D49B' },
                  { id: 'authenticator' as const, label: 'Authenticator App', sub: 'Time-based 6-digit token', icon: KeyRound, color: '#9BB068' },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = resetMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setResetMethod(opt.id)}
                      className={`flex w-full items-center gap-4 rounded-[26px] border p-4 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#9BB068] bg-[#1D1D1D]'
                          : 'border-[#FFFFFF]/[0.07] bg-[#161616] hover:bg-[#1D1D1D]'
                      }`}
                    >
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
                        style={{ backgroundColor: `${opt.color}28`, color: opt.color }}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-base font-bold text-[#FFFFFF]">{opt.label}</p>
                        <p className="text-xs text-[#B8B8B8]">{opt.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                {mode === 'signup' && (
                  <>
                    <div>
                      <label htmlFor="auth-name" className="block text-xs font-semibold text-[#B8B8B8] mb-1.5">
                        Full Name
                      </label>
                      <div className="relative flex items-center">
                        <User className="pointer-events-none absolute left-4 h-4 w-4 text-[#8E8E8E]" />
                        <input
                          id="auth-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Maya Patel"
                          className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] py-3 pl-11 pr-4 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="auth-uni" className="block text-xs font-semibold text-[#B8B8B8] mb-1.5">
                        University or College
                      </label>
                      <div className="relative flex items-center">
                        <GraduationCap className="pointer-events-none absolute left-4 h-4 w-4 text-[#8E8E8E]" />
                        <input
                          id="auth-uni"
                          type="text"
                          value={university}
                          onChange={(e) => setUniversity(e.target.value)}
                          placeholder="Northbridge University"
                          className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] py-3 pl-11 pr-4 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="auth-email" className="block text-xs font-semibold text-[#B8B8B8] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="pointer-events-none absolute left-4 h-4 w-4 text-[#8E8E8E]" />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className={`w-full rounded-full border bg-[#0B0B0B] py-3 pl-11 pr-4 text-sm text-[#FFFFFF] placeholder-[#686868] focus:outline-none ${
                        error?.includes('Email')
                          ? 'border-[#FE814B]'
                          : 'border-[#333333] focus:border-[#9BB068]'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="auth-password" className="block text-xs font-semibold text-[#B8B8B8] mb-1.5">
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock className="pointer-events-none absolute left-4 h-4 w-4 text-[#8E8E8E]" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password..."
                      className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] py-3 pl-11 pr-12 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 flex h-8 w-8 items-center justify-center rounded-full text-[#8E8E8E] hover:text-[#FFFFFF] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  {/* Figma Password Strength Meter */}
                  {mode === 'signup' && password.length > 0 && (
                    <div className="mt-2.5 space-y-2">
                      <div className="grid grid-cols-4 gap-1.5">
                        {[0, 1, 2, 3].map((idx) => (
                          <span
                            key={idx}
                            className={`h-1.5 rounded-full transition-colors ${
                              idx < strength.score
                                ? strength.score >= 3
                                  ? 'bg-[#9BB068]'
                                  : strength.score === 2
                                    ? 'bg-[#FFCE54]'
                                    : 'bg-[#FE814B]'
                                : 'bg-[#262626]'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-[#B8B8B8]">
                        Strength: <strong className="text-[#FFFFFF]">{strength.label}</strong>
                      </p>
                      {strength.issues.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {strength.issues.slice(0, 2).map((iss) => (
                            <span
                              key={iss}
                              className="inline-flex items-center gap-1 rounded-full bg-[#5E2108]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFA57D]"
                            >
                              <AlertTriangle className="h-3 w-3" />
                              {iss}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {mode === 'signup' && (
                  <label className="flex items-start gap-2.5 text-xs text-[#B8B8B8] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded accent-[#9BB068]"
                    />
                    <span>
                      I agree with the{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('consent')}
                        className="font-semibold text-[#C5D49B] underline cursor-pointer"
                      >
                        Privacy &amp; Consent Terms
                      </button>
                      .
                    </span>
                  </label>
                )}
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#2E2E2E] px-6 py-3 text-base font-bold text-[#FFFFFF] hover:bg-[#3F3F3F] transition disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'signin'
                  ? 'Sign In'
                  : mode === 'signup'
                    ? 'Sign Up'
                    : 'Send Recovery Instructions'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 flex flex-col items-center gap-2.5 text-xs text-[#B8B8B8]">
            {mode === 'signin' && (
              <>
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="font-semibold text-[#FE814B] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
                <p>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-semibold text-[#C5D49B] hover:underline cursor-pointer"
                  >
                    Sign Up
                  </button>
                </p>
              </>
            )}
            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="font-semibold text-[#C5D49B] hover:underline cursor-pointer"
              >
                Back to Sign In
              </button>
            )}

            <div className="w-full border-t border-[#FFFFFF]/[0.08] pt-4 mt-1">
              <button
                type="button"
                onClick={onEnterDemo}
                className="w-full rounded-full border border-[#9BB068]/45 bg-[#37431F]/40 py-2.5 text-sm font-semibold text-[#DCE7B9] hover:bg-[#37431F]/70 transition cursor-pointer"
              >
                Continue in Demo Mode (No Account Needed)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
