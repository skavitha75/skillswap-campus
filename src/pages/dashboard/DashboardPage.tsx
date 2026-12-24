import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  FolderGit2,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Plus,
  ChevronRight,
  TrendingUp,
  Check,
  Users,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { SkillSwapLogo } from '../../components/common/SkillSwapLogo';
import {
  AnimatedCounter,
  AnimatedProgress,
  AvatarWithFallback,
  EASE_OUT_EXPO,
  MagneticButton,
  SectionReveal,
  SPRING_SNAPPY,
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from '../../components/common/MotionPrimitives';
import avatarMaya from '../../assets/images/avatar_maya_student_1798007942282.jpg';
import avatarMarcus from '../../assets/images/avatar_marcus_student_1798007942170.jpg';
import avatarDevin from '../../assets/images/avatar_devin_student_1798007941657.jpg';

const CHART_DATA = {
  quarter: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    values: [42, 68, 56, 84, 76, 94],
    bars: [34, 52, 46, 66, 60, 78],
    commits: 350,
    delivered: 6540,
  },
  month: {
    labels: ['W1', 'W2', 'W3', 'W4'],
    values: [48, 72, 65, 92],
    bars: [38, 58, 50, 74],
    commits: 98,
    delivered: 1840,
  },
};

export const DashboardPage: React.FC = () => {
  const { currentUser, projects, tasks, requests, students, getSmartMatches, sendRequest } = useApp();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  const [chartRange, setChartRange] = useState<'quarter' | 'month'>('quarter');
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(24);

  const [requestModalCandidate, setRequestModalCandidate] = useState<any | null>(null);
  const [requestRole, setRequestRole] = useState('Frontend Contributor');
  const [requestMsg, setRequestMsg] = useState('');
  const [requestSentNotice, setRequestSentNotice] = useState(false);

  // Statistics computed from real app state
  const myProjects = projects.filter((p) => p.members.some((m) => m.studentId === currentUser.id));
  const activeTasks = tasks.filter(
    (t) => t.status !== 'done' && (!t.assigneeId || t.assigneeId === currentUser.id)
  );
  const completedTasksCount = tasks.filter((t) => t.status === 'done').length;
  const pendingRequests = requests.filter(
    (r) => r.status === 'Pending' && r.receiverId === currentUser.id
  );
  const matches = getSmartMatches().slice(0, 3);
  const featuredProjects = (myProjects.length > 0 ? myProjects : projects).slice(0, 3);

  const [quickTasks, setQuickTasks] = useState([
    { id: 'qt-1', label: 'UI Design Review', done: true, category: 'Design' },
    { id: 'qt-2', label: 'Team Meeting at 3 PM', done: true, category: 'Sprint' },
    { id: 'qt-3', label: 'Send Project Updates', done: false, category: 'Lead' },
  ]);

  const toggleQuickTask = (id: string) => {
    setQuickTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const quickDoneCount = quickTasks.filter((t) => t.done).length;
  const quickCompletionPct = Math.round((quickDoneCount / quickTasks.length) * 100);

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestModalCandidate) return;

    const leadProject = projects.find((p) => p.leadId === currentUser.id) || projects[0];
    sendRequest({
      projectId: leadProject.id,
      receiverId: requestModalCandidate.student.id,
      roleRequested: requestRole,
      message:
        requestMsg ||
        `Hi ${requestModalCandidate.student.name}, would love to invite you to collaborate on ${leadProject.title}!`,
      type: 'invite',
    });

    setRequestSentNotice(true);
    setTimeout(() => {
      setRequestSentNotice(false);
      setRequestModalCandidate(null);
      setRequestMsg('');
    }, 1200);
  };

  // Compute SVG chart geometry from active range
  const dataset = CHART_DATA[chartRange];
  const chartWidth = 600;
  const chartHeight = 175;
  const padX = 56;
  const baseLine = 152;
  const usableW = chartWidth - padX * 2;
  const stepX = usableW / (dataset.labels.length - 1);

  const points = dataset.values.map((val, i) => ({
    x: padX + i * stepX,
    y: baseLine - (val / 100) * 116,
    label: dataset.labels[i],
    value: val,
    barHeight: (dataset.bars[i] / 100) * 112,
  }));

  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    return pts.reduce((acc, p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = pts[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
    }, '');
  };

  const linePath = buildSmoothPath(points);
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${baseLine} L ${points[0].x} ${baseLine} Z`;

  const activityItems = [
    {
      name: 'Maya Chen',
      action: 'Uploaded capstone dataset files',
      time: '10m ago',
      avatar: avatarMaya,
      accent: 'from-violet-500 to-fuchsia-500',
    },
    {
      name: 'Marcus Vance',
      action: 'Reviewed mobile wireframe specs',
      time: '25m ago',
      avatar: avatarMarcus,
      accent: 'from-blue-500 to-cyan-400',
    },
    {
      name: 'Devin Thorne',
      action: 'Completed load-cell calibration task',
      time: '1h ago',
      avatar: avatarDevin,
      accent: 'from-indigo-500 to-violet-500',
    },
  ];

  const firstName = currentUser.name.split(' ')[0] || 'Alex';
  const progressColors = [
    'from-violet-500 via-indigo-500 to-sky-400',
    'from-blue-500 via-cyan-400 to-teal-400',
    'from-fuchsia-500 via-violet-500 to-indigo-400',
  ];

  return (
    <div className="space-y-6">
      {/* 1. Cinematic Animated Welcome Hero */}
      <motion.section
        initial={prefersReduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
        className="relative overflow-hidden rounded-3xl glass-surface-strong animated-gradient-border p-6 sm:p-8"
      >
        {/* Internal atmospheric mesh glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 w-80 h-80 rounded-full blur-[90px] opacity-40"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.85), rgba(56,189,248,0.25), transparent 72%)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 w-72 h-72 rounded-full blur-[80px] opacity-30"
          style={{ background: 'radial-gradient(circle, rgba(192,38,211,0.65), transparent 72%)' }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-sky-300/90 mb-2">
              {currentUser.department} · {currentUser.academicYear}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold tracking-tight text-gradient-cosmic leading-[1.15] font-display">
              Ready to build your next breakthrough, {firstName}?
            </h2>
            <p className="mt-2.5 text-sm text-slate-300/85 leading-relaxed max-w-xl">
              Track active sprints across {myProjects.length || projects.length} project teams, review{' '}
              {pendingRequests.length} collaboration invites, and match with skilled peers across campus.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <MagneticButton>
                <Button
                  variant="primary"
                  size="md"
                  icon={<Plus className="w-4 h-4" />}
                  onClick={() => navigate('/projects/new')}
                >
                  Create Project
                </Button>
              </MagneticButton>
              <MagneticButton strength={0.18}>
                <Button
                  variant="outline"
                  size="md"
                  icon={<Sparkles className="w-4 h-4 text-sky-300" />}
                  onClick={() => navigate('/matches')}
                >
                  Explore Matches
                </Button>
              </MagneticButton>
            </div>
          </div>

          {/* Floating Transparent Infinity Brand Emblem */}
          <div className="hidden lg:flex flex-col items-center justify-center pr-4 shrink-0">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-48 h-48 rounded-full blur-3xl opacity-40"
                style={{
                  background:
                    'radial-gradient(circle, rgba(168,85,247,0.65) 0%, rgba(34,211,238,0.4) 55%, transparent 75%)',
                }}
              />
              <SkillSwapLogo variant="mark" size="xl" animated showOrbit />
            </div>
            <p className="mt-1 text-2xs font-medium tracking-[0.18em] text-slate-300/80 whitespace-nowrap">
              Learn · Collaborate · Grow
            </p>
          </div>
        </div>
      </motion.section>

      {/* 2. Top Row of 4 Interactive 3D Tilt KPI Cards */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StaggerItem>
          <TiltCard
            onClick={() => navigate('/my-projects')}
            glowColor="rgba(139, 92, 246, 0.28)"
            className="p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-400">Active Projects</p>
                <div className="mt-2 text-3xl font-bold text-white font-display">
                  <AnimatedCounter value={myProjects.length} />
                </div>
                <p className="mt-1.5 text-2xs text-violet-300/90 flex items-center gap-1.5">
                  <span>{projects.length} campus-wide</span>
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500/30 to-indigo-600/30 border border-violet-400/30 flex items-center justify-center text-violet-200 shadow-[0_0_24px_-6px_rgba(139,92,246,0.7)]">
                <FolderGit2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between text-2xs">
              <span className="text-emerald-300 flex items-center gap-1 font-medium tabular-nums">
                <TrendingUp className="w-3 h-3" /> +18.2% this term
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </div>
          </TiltCard>
        </StaggerItem>

        <StaggerItem>
          <TiltCard
            onClick={() => navigate('/tasks')}
            glowColor="rgba(59, 130, 246, 0.28)"
            className="p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-400">Tasks Completed</p>
                <div className="mt-2 text-3xl font-bold text-white font-display">
                  <AnimatedCounter value={completedTasksCount} />
                </div>
                <p className="mt-1.5 text-2xs text-sky-300/90">
                  {activeTasks.length} in active sprint
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500/30 to-cyan-500/25 border border-sky-400/30 flex items-center justify-center text-sky-200 shadow-[0_0_24px_-6px_rgba(56,189,248,0.7)]">
                <Check className="w-5 h-5 stroke-[2.5]" />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between text-2xs">
              <span className="text-slate-300 tabular-nums">
                {tasks.length} total tracked
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </div>
          </TiltCard>
        </StaggerItem>

        <StaggerItem>
          <TiltCard
            onClick={() => navigate('/matches')}
            glowColor="rgba(168, 85, 247, 0.28)"
            className="p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-400">Campus Builders</p>
                <div className="mt-2 text-3xl font-bold text-white font-display">
                  <AnimatedCounter value={students.length} />
                </div>
                <p className="mt-1.5 text-2xs text-fuchsia-300/90">
                  {matches.length} top matches ready
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-fuchsia-500/25 to-violet-600/30 border border-fuchsia-400/30 flex items-center justify-center text-fuchsia-200 shadow-[0_0_24px_-6px_rgba(217,70,239,0.65)]">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between text-2xs">
              <span className="text-violet-200">Verified student profiles</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </div>
          </TiltCard>
        </StaggerItem>

        <StaggerItem>
          <TiltCard
            onClick={() => navigate('/requests')}
            glowColor="rgba(236, 72, 153, 0.26)"
            className="p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-400">Match Success</p>
                <div className="mt-2 text-3xl font-bold text-white font-display">
                  <AnimatedCounter value={94.8} decimals={1} suffix="%" />
                </div>
                <p className="mt-1.5 text-2xs text-amber-300/90">
                  {pendingRequests.length} pending review
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-pink-500/25 to-violet-500/30 border border-pink-400/30 flex items-center justify-center text-pink-200 shadow-[0_0_24px_-6px_rgba(244,114,182,0.65)]">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between text-2xs">
              <span className="text-emerald-300 flex items-center gap-1 font-medium tabular-nums">
                <TrendingUp className="w-3 h-3" /> +5.4% acceptance
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </div>
          </TiltCard>
        </StaggerItem>
      </StaggerGrid>

      {/* 3. Middle Row: Animated Velocity Chart (Left) & Your Projects (Right) */}
      <SectionReveal className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-surface rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white font-display">
                Sprint Velocity & Collaboration
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Commit cadence and completed task milestones over time
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/[0.08]">
              {(['month', 'quarter'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setChartRange(r);
                    setHoveredPoint(null);
                  }}
                  className={`relative px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    chartRange === r ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {chartRange === r && (
                    <motion.span
                      layoutId="chartRangePill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-violet-600/80 to-indigo-600/80 border border-white/15"
                    />
                  )}
                  <span className="relative z-10 capitalize">{r}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full h-56">
            <svg
              className="w-full h-full overflow-visible"
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="midnightAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.45" />
                  <stop offset="55%" stopColor="#3b82f6" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#06040f" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="midnightLineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#a78bfa" />
                  <stop offset="50%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#e879f9" />
                </linearGradient>
                <linearGradient id="midnightBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#818cf8" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.06" />
                </linearGradient>
              </defs>

              {/* Subtle gridlines */}
              {[36, 74, 112, baseLine].map((y, idx) => (
                <line
                  key={idx}
                  x1="36"
                  y1={y}
                  x2={chartWidth - 20}
                  y2={y}
                  stroke={idx === 3 ? 'rgba(167,139,250,0.22)' : 'rgba(255,255,255,0.06)'}
                  strokeDasharray={idx === 3 ? undefined : '4 5'}
                />
              ))}

              {/* Y axis */}
              {[
                { y: 40, text: '100' },
                { y: 78, text: '75' },
                { y: 116, text: '50' },
                { y: 155, text: '0' },
              ].map((t) => (
                <text
                  key={t.text}
                  x="6"
                  y={t.y}
                  fill="rgba(148,163,184,0.7)"
                  fontSize="10"
                  fontFamily="JetBrains Mono"
                >
                  {t.text}
                </text>
              ))}

              {/* Animated bars */}
              {points.map((pt, idx) => (
                <motion.rect
                  key={`${chartRange}-bar-${idx}`}
                  x={pt.x - 10}
                  width="20"
                  rx="6"
                  fill="url(#midnightBarGrad)"
                  initial={prefersReduced ? { y: baseLine - pt.barHeight, height: pt.barHeight } : { y: baseLine, height: 0 }}
                  animate={{ y: baseLine - pt.barHeight, height: pt.barHeight }}
                  transition={{ duration: 0.65, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                  opacity={hoveredPoint === idx ? 1 : 0.7}
                />
              ))}

              {/* Filled area wave */}
              <motion.path
                key={`${chartRange}-area`}
                d={areaPath}
                fill="url(#midnightAreaGrad)"
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
              />

              {/* Animated stroke curve */}
              <motion.path
                key={`${chartRange}-line`}
                d={linePath}
                fill="none"
                stroke="url(#midnightLineGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                initial={prefersReduced ? false : { pathLength: 0, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.1, ease: EASE_OUT_EXPO }}
                style={{ filter: 'drop-shadow(0 0 10px rgba(99, 102, 241, 0.7))' }}
              />

              {/* Interactive data points */}
              {points.map((pt, idx) => (
                <g
                  key={`${chartRange}-pt-${idx}`}
                  onMouseEnter={() => setHoveredPoint(idx)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  className="cursor-pointer"
                >
                  <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                  <motion.circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredPoint === idx ? 6.5 : 4.5}
                    fill="#0c0820"
                    stroke={hoveredPoint === idx ? '#38bdf8' : '#a78bfa'}
                    strokeWidth="2.5"
                    initial={prefersReduced ? false : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.25 + idx * 0.06 }}
                  />
                  {hoveredPoint === idx && (
                    <g>
                      <rect
                        x={pt.x - 28}
                        y={pt.y - 34}
                        width="56"
                        height="22"
                        rx="6"
                        fill="#171033"
                        stroke="rgba(167,139,250,0.45)"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 19}
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="10.5"
                        fontWeight="600"
                        fontFamily="JetBrains Mono"
                      >
                        {pt.value} pts
                      </text>
                    </g>
                  )}
                  <text
                    x={pt.x}
                    y={baseLine + 19}
                    textAnchor="middle"
                    fill={hoveredPoint === idx ? '#e2e8f0' : 'rgba(148,163,184,0.8)'}
                    fontSize="11"
                    fontWeight="500"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="pt-4 mt-2 border-t border-white/[0.08] flex flex-wrap items-center gap-6 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.85)]" />
              <span className="text-slate-400">Commits logged</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                <AnimatedCounter value={dataset.commits} />
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.85)]" />
              <span className="text-slate-400">Lines delivered</span>
              <span className="font-mono font-semibold text-white tabular-nums">
                <AnimatedCounter value={dataset.delivered} />
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Your Projects Progress */}
        <div className="glass-surface rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base sm:text-lg font-bold text-white font-display">Your Projects</h2>
              <span className="text-2xs font-mono text-slate-400 tabular-nums">
                {featuredProjects.length} active
              </span>
            </div>

            <div className="space-y-4">
              {featuredProjects.map((project, idx) => {
                const doneMilestones = project.milestones?.filter((m) => m.completed).length ?? 0;
                const totalMilestones = project.milestones?.length || 1;
                const pct = Math.max(
                  20,
                  Math.round((doneMilestones / totalMilestones) * 100)
                );

                return (
                  <button
                    key={project.id}
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="w-full text-left p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] hover:border-violet-400/35 transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold text-slate-100 group-hover:text-white truncate">
                        {project.title.split(':')[0]}
                      </span>
                      <span className="text-xs font-mono font-semibold text-violet-200 tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <AnimatedProgress
                      percent={pct}
                      gradientClass={progressColors[idx % progressColors.length]}
                      delay={0.2 + idx * 0.12}
                    />
                    <div className="mt-2 flex items-center justify-between text-2xs text-slate-400">
                      <span>{project.category}</span>
                      <span className="font-mono tabular-nums">
                        {project.members.length}/{project.maxTeamSize} members
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-white/[0.08]">
            <Link
              to="/my-projects"
              className="text-xs font-semibold text-violet-300 hover:text-white flex items-center justify-between group transition-colors"
            >
              <span>Manage all projects</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </SectionReveal>

      {/* 4. Bottom Row: Tasks To Do, Calendar, Activity Timeline */}
      <SectionReveal delay={0.08} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Tasks To Do */}
        <div className="glass-surface rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-white font-display">Tasks To Do</h3>
                <p className="text-2xs text-slate-400 mt-0.5 tabular-nums">
                  {quickDoneCount} of {quickTasks.length} completed
                </p>
              </div>
              <button
                onClick={() => navigate('/tasks')}
                aria-label="Go to tasks board"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="mb-4">
              <AnimatedProgress
                percent={quickCompletionPct}
                gradientClass="from-emerald-400 via-cyan-400 to-indigo-500"
                heightClass="h-1.5"
                delay={0.1}
              />
            </div>

            <div className="space-y-2.5">
              {quickTasks.map((t) => (
                <motion.button
                  key={t.id}
                  layout
                  whileTap={prefersReduced ? undefined : { scale: 0.985 }}
                  onClick={() => toggleQuickTask(t.id)}
                  className="w-full text-left p-3 rounded-xl border border-white/[0.07] hover:border-violet-400/35 bg-white/[0.03] hover:bg-white/[0.06] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all ${
                        t.done
                          ? 'bg-gradient-to-br from-violet-500 to-blue-500 text-white shadow-[0_0_12px_rgba(139,92,246,0.6)]'
                          : 'border border-white/25 bg-white/[0.03]'
                      }`}
                    >
                      {t.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <span
                      className={`text-xs font-medium truncate transition-colors ${
                        t.done ? 'text-slate-400 line-through' : 'text-slate-100'
                      }`}
                    >
                      {t.label}
                    </span>
                  </div>
                  <span className="text-2xs text-slate-400 shrink-0">{t.category}</span>
                </motion.button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.08] mt-4">
            <Link
              to="/tasks"
              className="text-xs font-semibold text-violet-300 hover:text-white flex items-center gap-1.5 group transition-colors"
            >
              <span>Open sprint board</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Interactive Calendar */}
        <div className="glass-surface rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-sky-300" />
                <h3 className="text-sm font-bold text-white font-display">Sprint Calendar</h3>
              </div>
              <span className="text-2xs text-slate-400 font-medium">Fall 2026</span>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-2xs text-slate-500 font-medium mb-2">
              <span>M</span>
              <span>Tu</span>
              <span>W</span>
              <span>Th</span>
              <span>F</span>
              <span>Sa</span>
              <span>Su</span>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs font-mono tabular-nums">
              {[28, 29, 30].map((d) => (
                <span key={`p-${d}`} className="py-1.5 text-slate-600">
                  {d}
                </span>
              ))}
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
                const isSelected = selectedDay === d;
                return (
                  <button
                    key={d}
                    onClick={() => setSelectedDay(d)}
                    className={`relative py-1.5 rounded-lg transition-colors cursor-pointer ${
                      isSelected ? 'text-white font-bold' : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="calendarSelectedDay"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 shadow-[0_0_16px_rgba(99,102,241,0.65)]"
                      />
                    )}
                    <span className="relative z-10">{d}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs">
            <span className="text-slate-400">Selected sprint day</span>
            <span className="font-mono font-semibold text-sky-300 tabular-nums">
              Oct {selectedDay}, 2026
            </span>
          </div>
        </div>

        {/* Animated Activity Timeline */}
        <div className="glass-surface rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white font-display">Activity Timeline</h3>
              <span className="text-2xs text-slate-400">Recent updates</span>
            </div>

            <div className="relative space-y-4 pl-5 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-violet-400/60 before:via-blue-400/40 before:to-transparent">
              {activityItems.map((item, idx) => (
                <motion.div
                  key={item.name}
                  initial={prefersReduced ? false : { opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, duration: 0.35, ease: EASE_OUT_EXPO }}
                  className="relative flex items-center justify-between gap-3 group"
                >
                  <span
                    className={`absolute -left-5 w-3.5 h-3.5 rounded-full bg-gradient-to-br ${item.accent} ring-4 ring-[#0e0924] shadow-[0_0_12px_rgba(139,92,246,0.7)]`}
                  />
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AvatarWithFallback
                      src={item.avatar}
                      name={item.name}
                      className="w-8 h-8 rounded-full ring-1 ring-white/20"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{item.name}</p>
                      <p className="text-2xs text-slate-400 truncate">{item.action}</p>
                    </div>
                  </div>
                  <span className="text-2xs font-mono text-slate-400 whitespace-nowrap tabular-nums">
                    {item.time}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-white/[0.08]">
            <Link
              to="/notifications"
              className="text-xs font-semibold text-violet-300 hover:text-white flex items-center gap-1.5 group transition-colors"
            >
              <span>View full timeline</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </SectionReveal>

      {/* 5. Recommended Teammates with 3D Tilt Cards & Animated Match Rings */}
      <SectionReveal delay={0.12} className="glass-surface rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display">
              Recommended Teammates
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Matched to your active project requirements based on complementary skills
            </p>
          </div>
          <Link
            to="/matches"
            className="text-xs text-violet-300 hover:text-white font-semibold flex items-center gap-1.5 group transition-colors"
          >
            <span>View all smart matches</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {matches.map((item, idx) => {
            const radius = 19;
            const circumference = 2 * Math.PI * radius;
            const dashOffset = circumference - (item.matchScore / 100) * circumference;

            return (
              <TiltCard
                key={item.student.id}
                maxTilt={7}
                glowColor="rgba(56, 189, 248, 0.22)"
                className="p-5 flex flex-col justify-between bg-white/[0.02]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarWithFallback
                        src={item.student.avatar}
                        name={item.student.name}
                        className="w-11 h-11 rounded-full ring-2 ring-violet-400/40"
                      />
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-white truncate font-display">
                          {item.student.name}
                        </h3>
                        <p className="text-2xs text-slate-400 truncate">
                          {item.student.department.split('&')[0]}
                        </p>
                      </div>
                    </div>

                    {/* Animated circular match ring */}
                    <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 46 46">
                        <circle
                          cx="23"
                          cy="23"
                          r={radius}
                          fill="none"
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth="3.5"
                        />
                        <motion.circle
                          cx="23"
                          cy="23"
                          r={radius}
                          fill="none"
                          stroke={`url(#matchGrad-${idx})`}
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          initial={prefersReduced ? { strokeDashoffset: dashOffset } : { strokeDashoffset: circumference }}
                          whileInView={{ strokeDashoffset: dashOffset }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, delay: 0.15 + idx * 0.1, ease: EASE_OUT_EXPO }}
                        />
                        <defs>
                          <linearGradient id={`matchGrad-${idx}`} x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#a78bfa" />
                            <stop offset="100%" stopColor="#38bdf8" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <span className="absolute text-[10px] font-mono font-bold text-white tabular-nums">
                        {item.matchScore}%
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300/85 line-clamp-2 leading-relaxed">
                    {item.matchReason}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
                  <span className="text-2xs font-mono text-slate-400">
                    {item.student.availability}
                  </span>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => setRequestModalCandidate(item)}
                  >
                    Invite
                  </Button>
                </div>
              </TiltCard>
            );
          })}
        </div>
      </SectionReveal>

      {/* Invite Teammate Modal */}
      <Modal
        isOpen={Boolean(requestModalCandidate)}
        onClose={() => setRequestModalCandidate(null)}
        title={
          requestModalCandidate
            ? `Invite ${requestModalCandidate.student.name}`
            : 'Invite Teammate'
        }
        description="Send a campus collaboration invite to join your active project team."
      >
        {requestSentNotice ? (
          <div className="p-4 bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Invitation successfully dispatched. The student has been notified.</span>
          </div>
        ) : (
          <form onSubmit={handleSendInvite} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Proposed Project Role
              </label>
              <input
                type="text"
                value={requestRole}
                onChange={(e) => setRequestRole(e.target.value)}
                placeholder="e.g. Frontend Contributor, Data Analyst"
                className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Invitation Message & Scope
              </label>
              <textarea
                rows={3}
                value={requestMsg}
                onChange={(e) => setRequestMsg(e.target.value)}
                placeholder="Explain why their skill set is a great fit for your project milestones..."
                className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRequestModalCandidate(null)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary">
                Send Collaboration Invite
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
