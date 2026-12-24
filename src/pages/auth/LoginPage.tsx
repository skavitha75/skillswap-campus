import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  WifiOff,
  ArrowRight,
  Loader2,
  CheckCircle2,
  KeyRound,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ApiError, getBackendBaseUrl } from '../../services/backendApi';
import { Modal } from '../../components/common/Modal';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../../components/common/MotionPrimitives';

// Only the non-sensitive email address is ever remembered — never passwords or JWTs.
const REMEMBERED_EMAIL_KEY = 'skillswap_remembered_email_v1';

interface LocationState {
  from?: { pathname?: string };
}

export const LoginPage: React.FC = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ message: string; isConnection: boolean } | null>(null);
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [showForgotModal, setShowForgotModal] = useState(false);

  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY);
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    } catch {
      // Ignore storage read restrictions.
    }
  }, []);

  const validate = (): boolean => {
    const next: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = 'Please enter your college email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password) {
      next.password = 'Please enter your password.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password);

      try {
        if (rememberMe) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim().toLowerCase());
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
      } catch {
        // Ignore storage write restrictions.
      }

      setSuccess('Authenticated successfully. Entering your workspace...');
      const fromPath = (location.state as LocationState | null)?.from?.pathname;
      const target = fromPath && fromPath !== '/login' && fromPath !== '/register' ? fromPath : '/dashboard';
      setTimeout(() => {
        navigate(target, { replace: true });
      }, 300);
    } catch (err) {
      if (err instanceof ApiError) {
        setError({ message: err.message, isConnection: err.isNetworkError });
      } else if (err instanceof Error) {
        setError({ message: err.message, isConnection: false });
      } else {
        setError({ message: 'Unable to sign in. Please try again.', isConnection: false });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
        className="mb-6"
      >
        <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-cyan-300/90 mb-1.5">
          Welcome Back
        </p>
        <h2 className="text-2xl font-bold text-white tracking-tight font-display">
          Sign in to <span className="text-gradient-brand">SkillSwap</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
          Enter your campus credentials to access projects, teammate matches, and team workspaces.
        </p>
      </motion.div>

      {/* Error / Success Alerts */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key="login-error"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={SPRING_SNAPPY}
            role="alert"
            className={`mb-5 p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
              error.isConnection
                ? 'bg-amber-500/10 border-amber-400/35 text-amber-100'
                : 'bg-rose-500/12 border-rose-400/35 text-rose-100'
            }`}
          >
            {error.isConnection ? (
              <WifiOff className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            )}
            <div className="min-w-0">
              <p className="font-semibold">
                {error.isConnection ? 'Backend Server Unavailable' : 'Sign In Failed'}
              </p>
              <p className="mt-0.5 opacity-90 leading-relaxed break-words">{error.message}</p>
            </div>
          </motion.div>
        )}

        {success && (
          <motion.div
            key="login-success"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={SPRING_SNAPPY}
            role="status"
            className="mb-5 p-3.5 rounded-2xl bg-emerald-500/12 border border-emerald-400/35 text-emerald-100 text-xs flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{success}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: EASE_OUT_EXPO }}
        >
          <label
            htmlFor="login-email"
            className="block text-xs font-medium text-slate-200 mb-1.5"
          >
            Email address
          </label>
          <div className="relative group">
            <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-300 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="name@college.edu"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.email)}
              className={`w-full pl-10 pr-4 py-2.5 text-sm glass-input rounded-xl disabled:opacity-60 ${
                fieldErrors.email ? '!border-rose-400/60 focus:!shadow-[0_0_0_3px_rgba(244,63,94,0.2)]' : ''
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p className="mt-1.5 text-2xs text-rose-300">{fieldErrors.email}</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12, ease: EASE_OUT_EXPO }}
        >
          <label
            htmlFor="login-password"
            className="block text-xs font-medium text-slate-200 mb-1.5"
          >
            Password
          </label>
          <div className="relative group">
            <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-violet-300 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="Enter your password"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.password)}
              className={`w-full pl-10 pr-11 py-2.5 text-sm glass-input rounded-xl disabled:opacity-60 ${
                fieldErrors.password ? '!border-rose-400/60 focus:!shadow-[0_0_0_3px_rgba(244,63,94,0.2)]' : ''
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1.5 text-2xs text-rose-300">{fieldErrors.password}</p>
          )}
        </motion.div>

        {/* Remember Me & Forgot Password */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16, ease: EASE_OUT_EXPO }}
          className="flex items-center justify-between gap-2 pt-0.5"
        >
          <label className="inline-flex items-center gap-2 cursor-pointer select-none group">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-white/25 bg-white/[0.05] accent-violet-500 cursor-pointer"
            />
            <span className="text-xs text-slate-300 group-hover:text-white transition-colors">
              Remember email
            </span>
          </label>

          <button
            type="button"
            onClick={() => setShowForgotModal(true)}
            className="text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
          >
            Forgot password?
          </button>
        </motion.div>

        {/* Glowing Submit Button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: EASE_OUT_EXPO }}
          className="pt-2"
        >
          <motion.button
            type="submit"
            disabled={submitting}
            whileHover={submitting ? undefined : { scale: 1.015, y: -1 }}
            whileTap={submitting ? undefined : { scale: 0.985 }}
            transition={SPRING_SNAPPY}
            className="relative w-full py-3 px-5 rounded-xl text-sm font-semibold text-white overflow-hidden bg-gradient-to-r from-fuchsia-600 via-violet-600 to-cyan-500 shadow-[0_10px_32px_-8px_rgba(124,58,237,0.75)] hover:shadow-[0_14px_40px_-8px_rgba(34,211,238,0.6)] border border-white/20 disabled:opacity-65 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer transition-shadow"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Login to SkillSwap</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </motion.div>
      </form>

      {/* Backend Connection Hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.28 }}
        className="mt-5 flex items-center gap-2 text-2xs text-slate-400/90 px-3 py-2 rounded-xl bg-white/[0.025] border border-white/[0.06]"
      >
        <Info className="w-3.5 h-3.5 shrink-0 text-violet-400" />
        <span className="truncate">
          Connects securely to <code className="text-slate-300 font-mono">{getBackendBaseUrl()}</code>
        </span>
      </motion.div>

      {/* Footer Link */}
      <div className="mt-6 pt-5 border-t border-white/[0.08] text-center">
        <p className="text-xs text-slate-400">
          New to SkillSwap Campus?{' '}
          <Link
            to="/register"
            className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-cyan-300 hover:from-white hover:to-cyan-200 transition-colors"
          >
            Create Account
          </Link>
        </p>
      </div>

      {/* Forgot Password Modal (honest guidance — no fake reset flow) */}
      <Modal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        title="Password Reset Assistance"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-violet-500/10 border border-violet-400/25">
            <KeyRound className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-200 leading-relaxed">
              Automated email password reset is not yet enabled on the Spring Boot backend. To regain access to your account, please contact your campus SkillSwap administrator.
            </p>
          </div>
          <p className="text-2xs text-slate-400 leading-relaxed">
            For security, passwords are encrypted with BCrypt on the server and can never be viewed or recovered in plain text.
          </p>
          <button
            type="button"
            onClick={() => setShowForgotModal(false)}
            className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-cyan-500 hover:brightness-110 transition-all cursor-pointer"
          >
            Got it
          </button>
        </div>
      </Modal>
    </div>
  );
};
