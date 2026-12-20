import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, User, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useLearner } from '../context/LearnerContext';

function AuthShell({ title, subtitle, backTo = '/', children }) {
  return (
    <div className="min-h-dvh bg-[#FDF9EC] text-[#141916] relative overflow-x-hidden flex flex-col justify-between">
      {/* Subtle Top Compass Watermark */}
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0">
        <svg viewBox="0 0 220 220" className="absolute -top-10 -left-10 w-56 h-56 text-[#B59247] opacity-[0.14]" fill="none">
          <circle cx="110" cy="110" r="102" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="110" cy="110" r="88" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
          <circle cx="110" cy="110" r="68" stroke="currentColor" strokeWidth="0.9" />
          <line x1="110" y1="8" x2="110" y2="212" stroke="currentColor" strokeWidth="1" />
          <line x1="8" y1="110" x2="212" y2="110" stroke="currentColor" strokeWidth="1" />
        </svg>

        {/* Bottom-left & Bottom-right botanical leaves */}
        <svg viewBox="0 0 110 110" className="absolute -left-2 bottom-0 w-24 h-24 opacity-45 text-[#8AA058]">
          <path d="M6,104 C16,74 34,54 60,44 C48,72 30,94 6,104 Z" fill="currentColor" />
          <path d="M4,106 C10,68 18,36 38,18 C36,48 26,82 4,106 Z" fill="#A3B66E" />
          <path d="M12,106 C38,94 62,92 84,84 C62,104 38,108 12,106 Z" fill="#7C944C" />
        </svg>
        <svg viewBox="0 0 110 110" className="absolute -right-2 bottom-0 w-24 h-24 opacity-45 text-[#8AA058]">
          <path d="M104,104 C94,74 76,54 50,44 C62,72 80,94 104,104 Z" fill="currentColor" />
          <path d="M106,106 C100,68 92,36 72,18 C74,48 84,82 106,106 Z" fill="#A3B66E" />
          <path d="M98,106 C72,94 48,92 26,84 C48,104 72,108 98,106 Z" fill="#7C944C" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-md mx-auto px-5 pt-[calc(1rem+env(safe-area-inset-top))] pb-10 flex-1 flex flex-col">
        {/* Top Row: Back arrow, Centered Brand Logo, Right Temple Gopuram */}
        <div className="relative flex items-start justify-between mb-4">
          <Link
            to={backTo}
            aria-label="Go back"
            className="p-2 -ml-2 rounded-full text-[#141916] hover:bg-black/5 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          </Link>

          <Link to="/" className="flex flex-col items-center leading-none select-none pt-1">
            <img
              src="/assets/clean/logo_emblem.png"
              alt="RealVaastu"
              className="h-14 w-auto object-contain mix-blend-multiply -mb-0.5"
            />
            <span className="serif-heading text-[22px] font-bold tracking-tight leading-none">
              <span className="text-[#0F3F8C]">Real</span>
              <span className="text-[#116930]">Vaastu</span>
            </span>
          </Link>

          <img
            src="/assets/home-temple-gopuram.png"
            alt=""
            aria-hidden="true"
            className="w-20 h-20 object-contain object-right pointer-events-none select-none -mr-3 -mt-1 opacity-95"
          />
        </div>

        {/* Heading */}
        <div className="space-y-1.5 mb-5">
          <h1 className="text-[26px] font-extrabold text-[#141916] tracking-tight leading-tight">
            {title}
          </h1>
          <p className="text-sm text-[#4B5563] leading-snug">{subtitle}</p>
        </div>

        {children}
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
    </svg>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const { setAuthSession } = useLearner();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleClientId, setGoogleClientId] = useState(
    import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  );

  useEffect(() => {
    if (googleClientId) return;
    apiFetch('/api/config/public')
      .then((res) => {
        if (res.googleClientId) setGoogleClientId(res.googleClientId);
      })
      .catch(() => {});
  }, [googleClientId]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/learner/login', {
        method: 'POST',
        body: { email, password },
      });
      setAuthSession(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleContinueWithGoogle = () => {
    setError('');
    if (!googleClientId) {
      setError('Google Sign-In is not configured yet.');
      return;
    }
    const g = window.google;
    if (!g?.accounts?.oauth2) {
      setError('Google Sign-In SDK is still loading. Please try again in a moment.');
      return;
    }

    setLoading(true);
    const client = g.accounts.oauth2.initTokenClient({
      client_id: googleClientId,
      scope: 'openid email profile',
      callback: async (tokenResponse) => {
        if (tokenResponse.error || !tokenResponse.access_token) {
          setLoading(false);
          setError(tokenResponse.error_description || 'Google sign-in was cancelled.');
          return;
        }
        try {
          const res = await apiFetch('/api/auth/learner/google', {
            method: 'POST',
            body: { accessToken: tokenResponse.access_token },
          });
          setAuthSession(res.token, res.user);
          navigate('/');
        } catch (err) {
          setError(err.message || 'Google sign-in failed.');
        } finally {
          setLoading(false);
        }
      },
    });
    client.requestAccessToken();
  };

  return (
    <AuthShell
      title="Login to RealVaastu"
      subtitle="Access your classes, books and personal learning."
      backTo="/"
    >
      {error && (
        <div role="alert" className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-3.5">
        <div className="relative">
          <Mail className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full pl-10 pr-4 py-3.5 bg-white border border-[#E5DEC9] rounded-xl text-sm text-[#141916] placeholder-[#6B7280] focus:outline-none focus:border-[#0A5828]"
          />
        </div>

        <div className="relative">
          <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type={showPw ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full pl-10 pr-10 py-3.5 bg-white border border-[#E5DEC9] rounded-xl text-sm text-[#141916] placeholder-[#6B7280] focus:outline-none focus:border-[#0A5828]"
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            aria-label={showPw ? 'Hide password' : 'Show password'}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#141916] cursor-pointer"
          >
            {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <div className="text-right">
          <Link to="/forgot-password" className="text-xs font-bold text-[#0F5D2E] hover:underline">
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-full bg-[#0A5828] hover:bg-[#084620] text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>Login</span>
        </button>
      </form>

      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-[#E5DEC9]" />
        <span className="text-xs font-bold text-[#6B7280]">OR</span>
        <div className="flex-1 h-px bg-[#E5DEC9]" />
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleContinueWithGoogle}
        className="w-full py-3.5 rounded-full bg-white hover:bg-[#FAF6EA] border border-[#E5DEC9] text-[#141916] font-bold text-sm shadow-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-60"
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>

      <p className="text-center text-xs text-[#4B5563] mt-6">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-bold text-[#0F5D2E] hover:underline">
          Create Account
        </Link>
      </p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { setAuthSession } = useLearner();

  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreed) {
      setError('Please agree to the Terms & Conditions and Privacy Policy.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/learner/register', {
        method: 'POST',
        body: { name, email, password },
      });
      setInfo(res.message || `OTP sent to ${email}`);
      setStep('otp');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/learner/verify-otp', {
        method: 'POST',
        body: { email, otp },
      });
      setAuthSession(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setInfo('');
    try {
      const res = await apiFetch('/api/auth/learner/resend-otp', {
        method: 'POST',
        body: { email },
      });
      setInfo(res.message || 'OTP resent!');
    } catch (err) {
      setError(err.message || 'Failed to resend OTP.');
    }
  };

  return (
    <AuthShell
      title={step === 'otp' ? 'Verify Your Email' : 'Create Your Account'}
      subtitle={
        step === 'otp'
          ? `Enter the 6-digit OTP sent to ${email}.`
          : 'Join RealVaastu and start your learning journey today.'
      }
      backTo="/login"
    >
      {error && (
        <div role="alert" className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {info && (
        <div role="status" className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#0F5D2E] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{info}</span>
        </div>
      )}

      {step === 'form' ? (
        <form onSubmit={handleRegister} className="space-y-3.5">
          <div className="relative">
            <User className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full pl-10 pr-4 py-3.5 bg-white border border-[#E5DEC9] rounded-xl text-sm text-[#141916] placeholder-[#6B7280] focus:outline-none focus:border-[#0A5828]"
            />
          </div>

          <div className="relative">
            <Mail className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full pl-10 pr-4 py-3.5 bg-white border border-[#E5DEC9] rounded-xl text-sm text-[#141916] placeholder-[#6B7280] focus:outline-none focus:border-[#0A5828]"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showPw ? 'text' : 'password'}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full pl-10 pr-10 py-3.5 bg-white border border-[#E5DEC9] rounded-xl text-sm text-[#141916] placeholder-[#6B7280] focus:outline-none focus:border-[#0A5828]"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] cursor-pointer"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showPw ? 'text' : 'password'}
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className="w-full pl-10 pr-10 py-3.5 bg-white border border-[#E5DEC9] rounded-xl text-sm text-[#141916] placeholder-[#6B7280] focus:outline-none focus:border-[#0A5828]"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#374151] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded border-[#D1C7AE] text-[#0A5828] focus:ring-[#0A5828]"
            />
            <span>
              I agree to the <strong className="text-[#0F5D2E]">Terms &amp; Conditions</strong> and{' '}
              <strong className="text-[#0F5D2E]">Privacy Policy</strong>
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#0A5828] hover:bg-[#084620] text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Create Account</span>
          </button>

          <p className="text-center text-xs text-[#4B5563] pt-2">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#0F5D2E] hover:underline">
              Login
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="relative">
            <KeyRound className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 6-digit OTP"
              className="w-full pl-10 pr-4 py-3.5 bg-white border border-[#E5DEC9] rounded-xl text-base font-bold tracking-[0.35em] text-[#141916] placeholder:tracking-normal placeholder:font-normal placeholder:text-sm focus:outline-none focus:border-[#0A5828]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#0A5828] hover:bg-[#084620] text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Verify OTP &amp; Continue</span>
          </button>

          <div className="text-center">
            <button type="button" onClick={handleResendOtp} className="text-xs font-bold text-[#0F5D2E] hover:underline cursor-pointer">
              Didn&apos;t receive the code? Resend OTP
            </button>
          </div>
        </form>
      )}
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sentMsg, setSentMsg] = useState('');

  const handleSend = async (e) => {
    e.preventDefault();
    setError('');
    setSentMsg('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/learner/forgot-password', {
        method: 'POST',
        body: { email },
      });
      setSentMsg(res.message || `Reset link sent to ${email}!`);
    } catch (err) {
      setError(err.message || 'Failed to send reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Forgot Password?"
      subtitle="Enter your email address and we'll send you a link to reset your password."
      backTo="/login"
    >
      {error && (
        <div role="alert" className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {sentMsg && (
        <div role="status" className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#0F5D2E] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{sentMsg}</span>
        </div>
      )}

      <form onSubmit={handleSend} className="space-y-4">
        <div className="relative">
          <Mail className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full pl-10 pr-4 py-3.5 bg-white border border-[#E5DEC9] rounded-xl text-sm text-[#141916] placeholder-[#6B7280] focus:outline-none focus:border-[#0A5828]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-full bg-[#0A5828] hover:bg-[#084620] text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>Send Reset Link</span>
        </button>

        <div className="text-center pt-2">
          <Link to="/login" className="text-xs font-bold text-[#0F5D2E] hover:underline">
            Back to Login
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/learner/reset-password', {
        method: 'POST',
        body: { token, newPassword },
      });
      setSuccess(res.message || 'Password updated! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Set New Password"
      subtitle="Create a new password for your account."
      backTo="/login"
    >
      {error && (
        <div role="alert" className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div role="status" className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#0F5D2E] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleReset} className="space-y-3.5">
        <div className="relative">
          <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type={showPw ? 'text' : 'password'}
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New Password"
            className="w-full pl-10 pr-10 py-3.5 bg-white border border-[#E5DEC9] rounded-xl text-sm text-[#141916] placeholder-[#6B7280] focus:outline-none focus:border-[#0A5828]"
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B7280] cursor-pointer"
          >
            {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <div className="relative">
          <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type={showPw ? 'text' : 'password'}
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm New Password"
            className="w-full pl-10 pr-10 py-3.5 bg-white border border-[#E5DEC9] rounded-xl text-sm text-[#141916] placeholder-[#6B7280] focus:outline-none focus:border-[#0A5828]"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !token}
          className="w-full py-3.5 rounded-full bg-[#0A5828] hover:bg-[#084620] text-white font-bold text-sm shadow-md transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>Reset Password</span>
        </button>
      </form>
    </AuthShell>
  );
}


export function GoogleMobileBridgePage() {
  const [searchParams] = useSearchParams();
  const redirectUri = searchParams.get('redirect') || '';
  const [clientId, setClientId] = useState(import.meta.env.VITE_GOOGLE_CLIENT_ID || '');
  const [status, setStatus] = useState('Click below to sign in with your Google account.');
  const [error, setError] = useState('');

  useEffect(() => {
    if (clientId) return;
    apiFetch('/api/config/public')
      .then((res) => {
        if (res.googleClientId) setClientId(res.googleClientId);
      })
      .catch(() => {});
  }, [clientId]);

  const startGoogleAuth = () => {
    setError('');
    const g = window.google;
    if (!clientId || !g?.accounts?.oauth2) {
      setError('Google Sign-In is still loading. Please tap again in a second.');
      return;
    }
    setStatus('Opening Google account chooser...');
    const client = g.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: (resp) => {
        if (resp.error || !resp.access_token) {
          setError(resp.error_description || 'Google sign-in was cancelled.');
          return;
        }
        if (redirectUri) {
          const sep = redirectUri.includes('?') ? '&' : '?';
          window.location.href = `${redirectUri}${sep}access_token=${encodeURIComponent(resp.access_token)}`;
        }
      },
    });
    client.requestAccessToken();
  };

  return (
    <AuthShell
      title="Continue with Google"
      subtitle="Sign in securely to return to the RealVaastu app."
      backTo="/login"
    >
      {error && (
        <div role="alert" className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      <p className="text-xs text-[#4B5563] mb-4">{status}</p>
      <button
        type="button"
        onClick={startGoogleAuth}
        className="w-full py-3.5 rounded-full bg-white hover:bg-[#FAF6EA] border border-[#E5DEC9] text-[#141916] font-bold text-sm shadow-xs flex items-center justify-center gap-2.5 cursor-pointer"
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>
    </AuthShell>
  );
}
