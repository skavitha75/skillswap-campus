import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Users, Sparkles, Rocket, ShieldCheck, Code2, Lightbulb } from 'lucide-react';
import { CosmicWaveBackground } from './CosmicWaveBackground';
import { SkillSwapLogo } from '../common/SkillSwapLogo';
import { EASE_OUT_EXPO, SPRING_SMOOTH } from '../common/MotionPrimitives';

const SHOWCASE_PILLARS = [
  {
    icon: Sparkles,
    title: 'Skill-Based Matching',
    description: 'Pair with peers whose strengths complement your project stack.',
    accent: 'from-fuchsia-500/25 to-violet-500/15 border-fuchsia-400/25 text-fuchsia-300',
    glow: 'group-hover:shadow-[0_0_28px_-6px_rgba(232,121,249,0.45)]',
  },
  {
    icon: Users,
    title: 'Team Workspaces',
    description: 'Collaborate with Kanban sprints, shared files, and live channels.',
    accent: 'from-violet-500/25 to-indigo-500/15 border-violet-400/25 text-violet-300',
    glow: 'group-hover:shadow-[0_0_28px_-6px_rgba(139,92,246,0.45)]',
  },
  {
    icon: Rocket,
    title: 'Mentor & Peer Reviews',
    description: 'Build verified project portfolios backed by faculty guidance.',
    accent: 'from-sky-500/25 to-cyan-500/15 border-cyan-400/25 text-cyan-300',
    glow: 'group-hover:shadow-[0_0_28px_-6px_rgba(34,211,238,0.45)]',
  },
];

export const AuthLayout: React.FC = () => {
  const location = useLocation();
  const isRegister = location.pathname.includes('register');

  return (
    <div className="min-h-screen relative bg-[#05030d] text-slate-100 overflow-x-hidden">
      <CosmicWaveBackground />

      {/* Subtle ambient radial vignette matching deep navy & midnight purple brand colors */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(circle at 18% 30%, rgba(168, 85, 247, 0.14) 0%, transparent 45%), radial-gradient(circle at 82% 72%, rgba(34, 211, 238, 0.11) 0%, transparent 45%), radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.08) 0%, transparent 40%)',
        }}
      />

      <div className="relative z-10 min-h-screen w-full max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* LEFT SPLIT: Futuristic Branding Showcase */}
        <aside className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between p-10 xl:p-14 relative">
          {/* Top Brand Tag */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="flex items-center justify-between"
          >
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-2xl focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <SkillSwapLogo variant="horizontal" size="sm" animated showOrbit={false} />
            </Link>
            <span className="inline-flex items-center gap-1.5 text-2xs font-medium tracking-wide text-slate-300/90 px-3 py-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              JWT-Protected Campus Portal
            </span>
          </motion.div>

          {/* Center Hero Composition */}
          <div className="my-auto py-8 max-w-xl relative">
            {/* Floating Decorative 3D Glass Icon Tiles */}
            <motion.div
              aria-hidden="true"
              animate={{ y: [0, -10, 0], rotate: [-8, -5, -8] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden xl:flex absolute -right-14 top-4 w-14 h-14 rounded-2xl border border-fuchsia-400/30 bg-gradient-to-br from-fuchsia-500/20 to-violet-600/10 backdrop-blur-xl items-center justify-center shadow-[0_12px_36px_-10px_rgba(168,85,247,0.55)]"
            >
              <Lightbulb className="w-6 h-6 text-fuchsia-300" />
            </motion.div>

            <motion.div
              aria-hidden="true"
              animate={{ y: [0, 12, 0], rotate: [10, 6, 10] }}
              transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              className="hidden xl:flex absolute -right-24 bottom-24 w-12 h-12 rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/20 to-blue-600/10 backdrop-blur-xl items-center justify-center shadow-[0_12px_36px_-10px_rgba(34,211,238,0.5)]"
            >
              <Code2 className="w-5 h-5 text-cyan-300" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
              className="mb-8 inline-block"
            >
              <SkillSwapLogo
                variant="stacked"
                size="xl"
                animated
                showOrbit
                showTagline
                className="!items-start !text-left"
              />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: EASE_OUT_EXPO }}
              className="text-3xl xl:text-4xl font-bold tracking-tight font-display leading-[1.15] text-white"
            >
              Where ambitious students{' '}
              <span className="text-gradient-brand">turn ideas into shipped projects.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: EASE_OUT_EXPO }}
              className="mt-4 text-sm text-slate-300/90 leading-relaxed max-w-lg"
            >
              Connect across departments, form balanced project teams, coordinate sprints, and grow your campus engineering portfolio in one luminous workspace.
            </motion.p>

            {/* Floating Glass Pillar Cards */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.28, ease: EASE_OUT_EXPO }}
              className="mt-8 grid grid-cols-1 gap-3 max-w-lg"
            >
              {SHOWCASE_PILLARS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    whileHover={{ x: 6, scale: 1.01 }}
                    transition={SPRING_SMOOTH}
                    style={{ transitionDelay: `${idx * 30}ms` }}
                    className={`group flex items-start gap-3.5 p-3.5 rounded-2xl border border-white/[0.09] bg-white/[0.035] hover:bg-white/[0.06] hover:border-violet-400/35 backdrop-blur-xl transition-all duration-300 ${item.glow}`}
                  >
                    <div
                      className={`w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br border flex items-center justify-center ${item.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-white font-display">
                        {item.title}
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* Bottom Ethos Line */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="flex items-center gap-3 text-xs text-slate-400"
          >
            <span className="h-px w-8 bg-gradient-to-r from-violet-400 to-cyan-400" />
            <span>Share Skills · Build Projects · Grow Together</span>
          </motion.div>
        </aside>

        {/* RIGHT SPLIT: Glassmorphic Authentication Form */}
        <main className="col-span-1 lg:col-span-6 xl:col-span-5 flex flex-col justify-center items-center px-4 py-8 sm:px-8 lg:px-8 xl:px-10">
          {/* Mobile / Tablet Brand Lockup */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
            className="lg:hidden mb-6 flex flex-col items-center text-center"
          >
            <Link
              to="/login"
              className="inline-flex rounded-2xl focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <SkillSwapLogo
                variant="stacked"
                size="lg"
                animated
                showOrbit
                showTagline
              />
            </Link>
          </motion.div>

          <motion.div
            layout
            transition={SPRING_SMOOTH}
            className={`w-full transition-all duration-300 ${
              isRegister ? 'max-w-xl' : 'max-w-md'
            }`}
          >
            <div className="glass-surface-strong animated-gradient-border rounded-3xl p-6 sm:p-8 shadow-[0_32px_90px_-20px_rgba(3,1,18,0.95)] relative overflow-hidden">
              {/* Top Soft Specular Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-48 h-48 rounded-full bg-violet-500/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-24 w-48 h-48 rounded-full bg-cyan-500/15 blur-3xl"
              />

              <div className="relative z-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={location.pathname}
                    initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                    transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                  >
                    <Outlet />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <p className="mt-5 text-center text-2xs text-slate-500 lg:hidden">
              SkillSwap Campus · Share Skills · Build Projects · Grow Together
            </p>
          </motion.div>
        </main>
      </div>
    </div>
  );
};
