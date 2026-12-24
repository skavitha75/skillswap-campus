import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Loader2, MessageSquare, Send, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BackendMentorProjectOverview, mentorService } from '../../services/backendApi';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  AnimatedCounter,
  AnimatedProgress,
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from '../../components/common/MotionPrimitives';

export const MentorDashboardPage: React.FC = () => {
  const { projects, students, currentUser, backendMode } = useApp();

  const [overview, setOverview] = useState<BackendMentorProjectOverview[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [adviceModalProject, setAdviceModalProject] = useState<BackendMentorProjectOverview | null>(null);
  const [adviceText, setAdviceText] = useState('');
  const [sending, setSending] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const canAccessMentor =
    !backendMode ||
    currentUser.role === 'ROLE_MENTOR' ||
    currentUser.role === 'ROLE_ADMIN';

  const loadOverview = useCallback(async () => {
    if (!backendMode || !canAccessMentor) return;
    setLoading(true);
    setError(null);
    try {
      const data = await mentorService.getOverview();
      setOverview(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load mentor supervision data.');
    } finally {
      setLoading(false);
    }
  }, [backendMode, canAccessMentor]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSendAdvice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adviceText.trim() || !adviceModalProject) return;

    setSending(true);
    setError(null);
    try {
      if (backendMode) {
        await mentorService.sendFeedback(adviceModalProject.projectId, adviceText.trim());
      }
      setFeedbackNotice(
        `Faculty feedback sent to team members of "${adviceModalProject.title}".`
      );
      setAdviceModalProject(null);
      setAdviceText('');
      setTimeout(() => setFeedbackNotice(null), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send mentor feedback.');
    } finally {
      setSending(false);
    }
  };

  if (backendMode && !canAccessMentor) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Faculty & Mentor Supervision Portal"
          description="Restricted to faculty mentors and platform administrators."
          breadcrumbs={[
            { label: 'Campus', href: '/dashboard' },
            { label: 'Mentor Portal' },
          ]}
        />
        <div className="glass-surface rounded-2xl p-8 text-center space-y-3">
          <ShieldAlert className="w-8 h-8 text-amber-400 mx-auto" />
          <h3 className="text-sm font-bold text-white">Mentor Access Required</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Your current account role ({currentUser.role || 'ROLE_STUDENT'}) does not have access to
            the Mentor Supervision Portal. Sign in with a faculty mentor or admin account.
          </p>
        </div>
      </div>
    );
  }

  const displayedItems: BackendMentorProjectOverview[] = backendMode
    ? overview
    : projects.map((p) => ({
        projectId: Number(p.id) || 0,
        title: p.title,
        domain: p.category,
        status:
          p.status === 'In Progress'
            ? 'IN_PROGRESS'
            : p.status === 'Completed'
              ? 'COMPLETED'
              : 'OPEN',
        creatorName: p.leadName,
        creatorEmail: '',
        currentTeamSize: p.members.length,
        maxTeamSize: p.maxTeamSize,
        totalTasks: p.milestones?.length || 0,
        completedTasks: p.milestones?.filter((m) => m.completed).length || 0,
        progressPercentage: p.milestones?.length
          ? Math.round(
              (p.milestones.filter((m) => m.completed).length / p.milestones.length) * 100
            )
          : 0,
        deadline: p.deadline,
      }));

  const needingAttention = displayedItems.filter(
    (item) => item.status !== 'COMPLETED' && item.progressPercentage < 100
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty & Mentor Supervision Portal"
        description="Oversee live departmental project milestones, review task completion progress, and send guidance to student teams."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Mentor Portal' },
        ]}
      />

      {feedbackNotice && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3.5 bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedbackNotice}</span>
        </motion.div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Overview */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StaggerItem>
          <TiltCard className="p-5" glowColor="rgba(139, 92, 246, 0.25)">
            <span className="text-xs font-medium text-slate-400">Supervised Projects</span>
            <p className="text-3xl font-bold font-display text-white mt-1.5">
              <AnimatedCounter value={displayedItems.length} />
            </p>
            <span className="text-2xs text-emerald-300 mt-1 block">Live from database</span>
          </TiltCard>
        </StaggerItem>

        <StaggerItem>
          <TiltCard className="p-5" glowColor="rgba(56, 189, 248, 0.25)">
            <span className="text-xs font-medium text-slate-400">Active Student Cohort</span>
            <p className="text-3xl font-bold font-display text-white mt-1.5">
              <AnimatedCounter value={students.length} />
            </p>
            <span className="text-2xs text-slate-400 mt-1 block">Registered campus accounts</span>
          </TiltCard>
        </StaggerItem>

        <StaggerItem>
          <TiltCard className="p-5" glowColor="rgba(245, 158, 11, 0.22)">
            <span className="text-xs font-medium text-slate-400">Active Review Queue</span>
            <p className="text-3xl font-bold font-display text-amber-300 mt-1.5">
              <AnimatedCounter value={needingAttention.length} />
            </p>
            <span className="text-2xs text-amber-200/80 mt-1 block">In-progress or open teams</span>
          </TiltCard>
        </StaggerItem>
      </StaggerGrid>

      {loading ? (
        <div className="glass-surface rounded-2xl p-10 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
          <span>Loading supervised projects from server...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Progress Tracking */}
          <div className="lg:col-span-2 glass-surface rounded-2xl p-6">
            <h3 className="text-base font-bold text-white font-display mb-4 pb-3 border-b border-white/[0.08]">
              Department Project Progress Overview
            </h3>

            {displayedItems.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No projects found in the database yet.</p>
            ) : (
              <div className="space-y-4">
                {displayedItems.map((project, idx) => (
                  <div
                    key={project.projectId}
                    className="p-4 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] hover:border-violet-400/30 transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-white">{project.title}</h4>
                          <Badge variant="indigo" size="sm">{project.domain}</Badge>
                        </div>
                        <p className="text-2xs text-slate-400 mt-1">
                          Team Lead: {project.creatorName}
                          {project.creatorEmail ? ` (${project.creatorEmail})` : ''}
                        </p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-sky-300 tabular-nums shrink-0">
                        {project.progressPercentage}%
                      </span>
                    </div>

                    <AnimatedProgress percent={project.progressPercentage} delay={0.1 + idx * 0.06} />

                    <div className="flex items-center justify-between text-2xs text-slate-400 pt-0.5 flex-wrap gap-2">
                      <span>
                        Roster: {project.currentTeamSize}/{project.maxTeamSize} · Tasks:{' '}
                        {project.completedTasks}/{project.totalTasks} done
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono tabular-nums">
                          Due: {project.deadline || 'TBD'}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          icon={<MessageSquare className="w-3.5 h-3.5" />}
                          onClick={() => setAdviceModalProject(project)}
                        >
                          Send Feedback
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Supervision Queue */}
          <div className="glass-surface rounded-2xl p-6 space-y-4 h-fit">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-sm font-bold text-white font-display">Teams Needing Review</h3>
              <Badge variant="amber" size="sm">{needingAttention.length}</Badge>
            </div>

            {needingAttention.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">
                All supervised projects are completed!
              </p>
            ) : (
              <div className="space-y-3">
                {needingAttention.map((item) => (
                  <div
                    key={item.projectId}
                    className="p-4 rounded-xl border border-white/[0.08] bg-white/[0.03] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white truncate">
                        {item.creatorName}
                      </span>
                      <Badge
                        variant={item.progressPercentage < 40 ? 'rose' : 'amber'}
                        size="sm"
                      >
                        {item.progressPercentage}%
                      </Badge>
                    </div>

                    <p className="text-xs font-semibold text-violet-200 line-clamp-1">
                      {item.title}
                    </p>
                    <p className="text-2xs text-slate-400">
                      {item.completedTasks}/{item.totalTasks} tasks completed
                    </p>

                    <Button
                      size="sm"
                      variant="primary"
                      className="w-full"
                      icon={<MessageSquare className="w-3.5 h-3.5" />}
                      onClick={() => setAdviceModalProject(item)}
                    >
                      Provide Faculty Advice
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(adviceModalProject)}
        onClose={() => setAdviceModalProject(null)}
        title={
          adviceModalProject
            ? `Faculty Feedback — ${adviceModalProject.title}`
            : 'Faculty Feedback'
        }
        description={
          adviceModalProject
            ? `Dispatches a live notification to all team members led by ${adviceModalProject.creatorName}.`
            : undefined
        }
      >
        <form onSubmit={handleSendAdvice} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Faculty Recommendations & Next Action Steps
            </label>
            <textarea
              rows={4}
              value={adviceText}
              onChange={(e) => setAdviceText(e.target.value)}
              placeholder="Suggest architecture improvements, milestone adjustments, or schedule a review session..."
              className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl resize-none"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAdviceModalProject(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={sending}
              icon={
                sending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )
              }
            >
              {sending ? 'Sending...' : 'Send Feedback to Team'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
