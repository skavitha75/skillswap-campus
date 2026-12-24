import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  School,
  GraduationCap,
  Sparkles,
  Heart,
  Plus,
  X,
  AlertCircle,
  WifiOff,
  CheckCircle2,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ApiError } from '../../services/backendApi';
import { StudentProfile } from '../../types';
import { EASE_OUT_EXPO, SPRING_SNAPPY } from '../../components/common/MotionPrimitives';

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Artificial Intelligence & Data Science',
  'Software Engineering',
  'Electrical & Computer Engineering',
  'Human-Centered Design & HCI',
  'Cybersecurity',
  'Information Technology',
  'Mechanical & Robotics Engineering',
];

const ACADEMIC_YEARS: StudentProfile['academicYear'][] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year / Senior',
  'Postgraduate',
];

const SUGGESTED_SKILLS = ['React', 'Java', 'Spring Boot', 'Python', 'UI/UX', 'PostgreSQL', 'Machine Learning', 'Node.js'];
const SUGGESTED_INTERESTS = ['Web Development', 'AI / ML', 'Hackathons', 'Mobile Apps', 'Open Source', 'IoT'];

interface FormErrors {
  fullName?: string;
  email?: string;
  collegeName?: string;
  password?: string;
  confirmPassword?: string;
}

function getPasswordStrength(password: string): { score: number; label: string; color: string; barWidth: string } {
  if (!password) return { score: 0, label: '', color: 'bg-slate-600', barWidth: '0%' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score, label: 'Weak', color: 'bg-rose-500', barWidth: '25%' };
  if (score === 2) return { score, label: 'Fair', color: 'bg-amber-400', barWidth: '50%' };
  if (score === 3) return { score, label: 'Good', color: 'bg-sky-400', barWidth: '75%' };
  return { score, label: 'Strong', color: 'bg-emerald-400', barWidth: '100%' };
}

export const RegisterPage: React.FC = () => {
  const { register } = useApp();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [yearOfStudy, setYearOfStudy] = useState<StudentProfile['academicYear']>('3rd Year');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [interestInput, setInterestInput] = useState('');

  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [error, setError] = useState<{ message: string; details?: string[]; isConnection: boolean } | null>(null);
  const [success, setSuccess] = useState('');
  const [warnings, setWarnings] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const passwordStrength = useMemo(() => getPasswordStrength(password), [password]);

  const addChip = (
    raw: string,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    setInput: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const parts = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setList((prev) => {
      const lower = new Set(prev.map((x) => x.toLowerCase()));
      const additions: string[] = [];
      for (const p of parts) {
        if (!lower.has(p.toLowerCase()) && prev.length + additions.length < 12) {
          lower.add(p.toLowerCase());
          additions.push(p);
        }
      }
      return [...prev, ...additions];
    });
    setInput('');
  };

  const removeChip = (value: string, setList: React.Dispatch<React.SetStateAction<string[]>>) => {
    setList((prev) => prev.filter((item) => item !== value));
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      next.fullName = 'Full name is required.';
    } else if (trimmedName.length < 2 || trimmedName.length > 100) {
      next.fullName = 'Full name must be between 2 and 100 characters.';
    }

    if (!trimmedEmail) {
      next.email = 'College email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = 'Please enter a valid college email address.';
    }

    if (!collegeName.trim()) {
      next.collegeName = 'Please enter your college or university name.';
    }

    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    } else if (password.length > 50) {
      next.password = 'Password must be 50 characters or fewer.';
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess('');
    setWarnings([]);

    if (!validate()) return;

    // Include any pending text typed into skill/interest inputs before pressing Create Account.
    const finalSkills = skillInput.trim()
      ? Array.from(new Set([...skills, ...skillInput.split(',').map((s) => s.trim()).filter(Boolean)]))
      : skills;
    const finalInterests = interestInput.trim()
      ? Array.from(new Set([...interests, ...interestInput.split(',').map((s) => s.trim()).filter(Boolean)]))
      : interests;

    setSubmitting(true);
    try {
      const result = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        collegeName: collegeName.trim(),
        department,
        yearOfStudy,
        skills: finalSkills,
        interests: finalInterests,
      });

      setWarnings(result.warnings);
      setSuccess('Account created successfully. Launching your campus workspace...');
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, result.warnings.length > 0 ? 1200 : 350);
    } catch (err) {
      if (err instanceof ApiError) {
        setError({
          message: err.message,
          details: err.details.length > 0 ? err.details : undefined,
          isConnection: err.isNetworkError,
        });
      } else if (err instanceof Error) {
        setError({ message: err.message, isConnection: false });
      } else {
        setError({ message: 'Unable to create your account. Please try again.', isConnection: false });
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
        className="mb-5"
      >
        <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-cyan-300/90 mb-1.5">
          Join the Network
        </p>
        <h2 className="text-2xl font-bold text-white tracking-tight font-display">
          Create your <span className="text-gradient-brand">student account</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Build your profile, list your strengths, and start collaborating on campus projects.
        </p>
      </motion.div>

      {/* Alerts */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key="reg-error"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={SPRING_SNAPPY}
            role="alert"
            className={`mb-4 p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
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
                {error.isConnection ? 'Backend Server Unavailable' : 'Registration Failed'}
              </p>
              <p className="mt-0.5 opacity-90 leading-relaxed break-words">{error.message}</p>
            </div>
          </motion.div>
        )}

        {success && (
          <motion.div
            key="reg-success"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={SPRING_SNAPPY}
            role="status"
            className="mb-4 p-3.5 rounded-2xl bg-emerald-500/12 border border-emerald-400/35 text-emerald-100 text-xs space-y-1"
          >
            <div className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{success}</span>
            </div>
            {warnings.map((w) => (
              <p key={w} className="text-2xs text-amber-200 pl-6">
                {w}
              </p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        {/* Identity Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-medium text-slate-200 mb-1">
              Full name <span className="text-fuchsia-400">*</span>
            </label>
            <div className="relative group">
              <User className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-300 transition-colors absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }));
                }}
                placeholder="Jordan Lee"
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.fullName)}
                className={`w-full pl-9 pr-3 py-2 text-xs glass-input rounded-xl disabled:opacity-60 ${
                  fieldErrors.fullName ? '!border-rose-400/60' : ''
                }`}
              />
            </div>
            {fieldErrors.fullName && (
              <p className="mt-1 text-2xs text-rose-300">{fieldErrors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium text-slate-200 mb-1">
              College email <span className="text-fuchsia-400">*</span>
            </label>
            <div className="relative group">
              <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-300 transition-colors absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="jordan.lee@college.edu"
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.email)}
                className={`w-full pl-9 pr-3 py-2 text-xs glass-input rounded-xl disabled:opacity-60 ${
                  fieldErrors.email ? '!border-rose-400/60' : ''
                }`}
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1 text-2xs text-rose-300">{fieldErrors.email}</p>
            )}
          </div>
        </div>

        {/* College Name */}
        <div>
          <label htmlFor="reg-college" className="block text-xs font-medium text-slate-200 mb-1">
            College name <span className="text-fuchsia-400">*</span>
          </label>
          <div className="relative group">
            <School className="w-4 h-4 text-slate-400 group-focus-within:text-violet-300 transition-colors absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reg-college"
              type="text"
              autoComplete="organization"
              value={collegeName}
              onChange={(e) => {
                setCollegeName(e.target.value);
                if (fieldErrors.collegeName) setFieldErrors((p) => ({ ...p, collegeName: undefined }));
              }}
              placeholder="e.g. National Institute of Technology"
              disabled={submitting}
              aria-invalid={Boolean(fieldErrors.collegeName)}
              className={`w-full pl-9 pr-3 py-2 text-xs glass-input rounded-xl disabled:opacity-60 ${
                fieldErrors.collegeName ? '!border-rose-400/60' : ''
              }`}
            />
          </div>
          {fieldErrors.collegeName && (
            <p className="mt-1 text-2xs text-rose-300">{fieldErrors.collegeName}</p>
          )}
        </div>

        {/* Department & Year Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="reg-dept" className="block text-xs font-medium text-slate-200 mb-1">
              Department
            </label>
            <div className="relative group">
              <Building2 className="w-4 h-4 text-slate-400 group-focus-within:text-violet-300 transition-colors absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="reg-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                disabled={submitting}
                className="w-full pl-9 pr-3 py-2 text-xs glass-input rounded-xl disabled:opacity-60 cursor-pointer"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept} className="bg-[#0d0822] text-slate-100">
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="reg-year" className="block text-xs font-medium text-slate-200 mb-1">
              Year of study
            </label>
            <div className="relative group">
              <GraduationCap className="w-4 h-4 text-slate-400 group-focus-within:text-violet-300 transition-colors absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="reg-year"
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(e.target.value as StudentProfile['academicYear'])}
                disabled={submitting}
                className="w-full pl-9 pr-3 py-2 text-xs glass-input rounded-xl disabled:opacity-60 cursor-pointer"
              >
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr} className="bg-[#0d0822] text-slate-100">
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Password & Confirm Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-slate-200 mb-1">
              Password <span className="text-fuchsia-400">*</span>
            </label>
            <div className="relative group">
              <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-violet-300 transition-colors absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                placeholder="Min 6 characters"
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.password)}
                className={`w-full pl-9 pr-9 py-2 text-xs glass-input rounded-xl disabled:opacity-60 ${
                  fieldErrors.password ? '!border-rose-400/60' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-2xs text-rose-300">{fieldErrors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-medium text-slate-200 mb-1">
              Confirm password <span className="text-fuchsia-400">*</span>
            </label>
            <div className="relative group">
              <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-violet-300 transition-colors absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-confirm"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword) {
                    setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                  }
                }}
                placeholder="Re-enter password"
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                className={`w-full pl-9 pr-9 py-2 text-xs glass-input rounded-xl disabled:opacity-60 ${
                  fieldErrors.confirmPassword ? '!border-rose-400/60' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-2xs text-rose-300">{fieldErrors.confirmPassword}</p>
            )}
          </div>
        </div>

        {/* Password Strength Indicator */}
        {password && (
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: passwordStrength.barWidth }}
                transition={{ duration: 0.25 }}
                className={`h-full rounded-full ${passwordStrength.color}`}
              />
            </div>
            <div className="flex items-center justify-between text-2xs text-slate-400">
              <span>Use 6–50 chars; mix case, digits &amp; symbols for stronger security</span>
              <span className="font-semibold text-slate-200">{passwordStrength.label}</span>
            </div>
          </div>
        )}

        {/* Skills Chip Input */}
        <div className="pt-1">
          <label htmlFor="reg-skills" className="flex items-center gap-1.5 text-xs font-medium text-slate-200 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>Skills</span>
            <span className="text-2xs font-normal text-slate-500">(optional)</span>
          </label>
          <div className="flex gap-2">
            <input
              id="reg-skills"
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  addChip(skillInput, skills, setSkills, setSkillInput);
                }
              }}
              placeholder="Type a skill (e.g. React, Java) & press Enter"
              disabled={submitting}
              className="flex-1 px-3 py-2 text-xs glass-input rounded-xl disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => addChip(skillInput, skills, setSkills, setSkillInput)}
              disabled={submitting || !skillInput.trim()}
              aria-label="Add skill"
              className="px-3 rounded-xl border border-violet-400/35 bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-medium bg-violet-500/20 border border-violet-400/35 text-violet-100"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeChip(skill, setSkills)}
                    aria-label={`Remove ${skill}`}
                    className="hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {SUGGESTED_SKILLS.filter((s) => !skills.some((x) => x.toLowerCase() === s.toLowerCase()))
              .slice(0, 5)
              .map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addChip(s, skills, setSkills, setSkillInput)}
                  className="px-2 py-0.5 rounded-full text-2xs text-slate-400 border border-white/[0.09] bg-white/[0.02] hover:border-violet-400/40 hover:text-violet-200 transition-colors cursor-pointer"
                >
                  + {s}
                </button>
              ))}
          </div>
        </div>

        {/* Interests Chip Input */}
        <div>
          <label htmlFor="reg-interests" className="flex items-center gap-1.5 text-xs font-medium text-slate-200 mb-1">
            <Heart className="w-3.5 h-3.5 text-cyan-400" />
            <span>Interests</span>
            <span className="text-2xs font-normal text-slate-500">(optional)</span>
          </label>
          <div className="flex gap-2">
            <input
              id="reg-interests"
              type="text"
              value={interestInput}
              onChange={(e) => setInterestInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  addChip(interestInput, interests, setInterests, setInterestInput);
                }
              }}
              placeholder="e.g. AI / ML, Hackathons, Web Apps"
              disabled={submitting}
              className="flex-1 px-3 py-2 text-xs glass-input rounded-xl disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => addChip(interestInput, interests, setInterests, setInterestInput)}
              disabled={submitting || !interestInput.trim()}
              aria-label="Add interest"
              className="px-3 rounded-xl border border-cyan-400/35 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          {interests.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {interests.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-medium bg-cyan-500/15 border border-cyan-400/35 text-cyan-100"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => removeChip(item, setInterests)}
                    aria-label={`Remove ${item}`}
                    className="hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {SUGGESTED_INTERESTS.filter((i) => !interests.some((x) => x.toLowerCase() === i.toLowerCase()))
              .slice(0, 5)
              .map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => addChip(i, interests, setInterests, setInterestInput)}
                  className="px-2 py-0.5 rounded-full text-2xs text-slate-400 border border-white/[0.09] bg-white/[0.02] hover:border-cyan-400/40 hover:text-cyan-200 transition-colors cursor-pointer"
                >
                  + {i}
                </button>
              ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <motion.button
            type="submit"
            disabled={submitting}
            whileHover={submitting ? undefined : { scale: 1.015, y: -1 }}
            whileTap={submitting ? undefined : { scale: 0.985 }}
            transition={SPRING_SNAPPY}
            className="w-full py-3 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-fuchsia-600 via-violet-600 to-cyan-500 shadow-[0_10px_32px_-8px_rgba(124,58,237,0.75)] hover:shadow-[0_14px_40px_-8px_rgba(34,211,238,0.6)] border border-white/20 disabled:opacity-65 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer transition-shadow"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </div>
      </form>

      {/* Footer Link */}
      <div className="mt-5 pt-4 border-t border-white/[0.08] text-center">
        <p className="text-xs text-slate-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-cyan-300 hover:from-white hover:to-cyan-200 transition-colors"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};
