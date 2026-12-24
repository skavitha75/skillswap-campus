import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Search,
  CheckCircle2,
  Clock,
  Send,
  Star,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  AvatarWithFallback,
  EASE_OUT_EXPO,
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from '../../components/common/MotionPrimitives';

export const MatchesPage: React.FC = () => {
  const { currentUser, projects, getSmartMatches, sendRequest } = useApp();

  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    projects.find((p) => p.leadId === currentUser.id)?.id || projects[0]?.id || ''
  );
  const [skillFilter, setSkillFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');

  const [inviteModalCandidate, setInviteModalCandidate] = useState<any | null>(null);
  const [proposedRole, setProposedRole] = useState('Frontend Contributor');
  const [inviteMessage, setInviteMessage] = useState('');
  const [toastFeedback, setToastFeedback] = useState<string | null>(null);

  const rawMatches = getSmartMatches(selectedProjectId);

  const filteredMatches = rawMatches.filter((item) => {
    if (departmentFilter !== 'All' && !item.student.department.includes(departmentFilter)) {
      return false;
    }
    if (availabilityFilter !== 'All' && !item.student.availability.includes(availabilityFilter)) {
      return false;
    }
    if (skillFilter.trim()) {
      const q = skillFilter.toLowerCase();
      const hasSkill = item.student.skills.some((s) => s.name.toLowerCase().includes(q));
      if (!hasSkill) return false;
    }
    return true;
  });

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteModalCandidate || !selectedProject) return;

    sendRequest({
      projectId: selectedProject.id,
      receiverId: inviteModalCandidate.student.id,
      roleRequested: proposedRole,
      message:
        inviteMessage ||
        `Hi ${inviteModalCandidate.student.name}, we would love to have you collaborate on our project ${selectedProject.title}!`,
      type: 'invite',
    });

    setToastFeedback(`Collaboration invitation dispatched to ${inviteModalCandidate.student.name}!`);
    setInviteModalCandidate(null);
    setTimeout(() => setToastFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Teammate Matching"
        description="Heuristic matching based on project skill requirements, complementary student interests, and weekly availability."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Smart Matches' },
        ]}
      />

      <div className="p-4 glass-surface rounded-2xl border-indigo-400/25 text-xs text-slate-300 flex items-start gap-3">
        <Info className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-white">Matching Algorithm:</span> Scores evaluate
          overlapping technical competencies (+15% per skill match), common research interests
          (+8%), and weekly availability (+10%).
        </div>
      </div>

      {toastFeedback && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3.5 bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastFeedback}</span>
        </motion.div>
      )}

      {/* Filter Controls */}
      <div className="glass-surface rounded-2xl p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Matching For Project
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full px-3 py-2 text-xs glass-input rounded-xl"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title.length > 36 ? p.title.substring(0, 36) + '...' : p.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Filter by Skill</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                placeholder="e.g. PyTorch, Go, React"
                className="w-full pl-8 pr-3 py-2 text-xs glass-input rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Department</label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs glass-input rounded-xl"
            >
              <option value="All">All Departments</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Artificial Intelligence">AI & Data Science</option>
              <option value="Software Engineering">Software Engineering</option>
              <option value="Human-Centered Design">Design & HCI</option>
              <option value="Cybersecurity">Cybersecurity</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Availability</label>
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs glass-input rounded-xl"
            >
              <option value="All">Any Availability</option>
              <option value="Available">Available (15+ hrs/wk)</option>
              <option value="Part-time">Part-time (5-10 hrs/wk)</option>
              <option value="Looking for Capstone">Looking for Capstone</option>
            </select>
          </div>
        </div>
      </div>

      {/* Candidate Cards */}
      {filteredMatches.length === 0 ? (
        <div className="glass-surface rounded-2xl p-10 text-center text-xs text-slate-400">
          No students found matching your selected filters. Try clearing the skill or department filter.
        </div>
      ) : (
        <StaggerGrid className="space-y-4">
          {filteredMatches.map(({ student, matchScore, matchReason, commonSkills }) => (
            <StaggerItem key={student.id}>
              <TiltCard
                maxTilt={3}
                glowColor="rgba(139, 92, 246, 0.2)"
                className="p-5 sm:p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex items-start gap-4">
                    <AvatarWithFallback
                      src={student.avatar}
                      name={student.name}
                      className="w-14 h-14 rounded-full ring-2 ring-violet-400/40 shadow-[0_0_24px_-6px_rgba(139,92,246,0.6)]"
                    />

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-white font-display">{student.name}</h3>
                        <span className="text-slate-500">·</span>
                        <span className="text-xs text-slate-300">{student.department}</span>
                        <Badge variant="indigo">{student.academicYear}</Badge>
                        <Badge variant="emerald" size="sm">
                          <Sparkles className="w-3 h-3 mr-1" />
                          {matchScore}% Match
                        </Badge>
                      </div>

                      <p className="text-xs text-slate-300/85 max-w-2xl leading-relaxed">
                        {student.bio}
                      </p>

                      <div className="p-3 rounded-xl bg-violet-500/[0.08] border border-violet-400/20 text-xs text-violet-100">
                        <span className="font-semibold text-white">Matching Breakdown:</span>{' '}
                        {matchReason}
                      </div>

                      <div className="flex items-center gap-3 text-2xs text-slate-400 pt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {student.availability}
                        </span>
                        <span>·</span>
                        <span className="flex items-center gap-1 font-mono tabular-nums">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          {student.rating} ({student.reviewsCount} reviews)
                        </span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">
                          {student.completedProjectsCount} projects completed
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="lg:w-64 shrink-0 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-4 lg:pt-0 lg:pl-5 space-y-4">
                    <div>
                      <span className="text-2xs font-medium text-slate-400 block mb-2">
                        Key Proficiencies
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {student.skills.slice(0, 4).map((s) => (
                          <span
                            key={s.id}
                            className={`text-2xs px-2 py-0.5 rounded-md font-medium border ${
                              commonSkills.includes(s.name)
                                ? 'bg-violet-500/20 text-violet-100 border-violet-400/40'
                                : 'bg-white/[0.04] text-slate-300 border-white/10'
                            }`}
                          >
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="primary"
                      className="w-full"
                      icon={<Send className="w-3.5 h-3.5" />}
                      onClick={() => {
                        setInviteModalCandidate({ student, matchScore });
                        setProposedRole(selectedProject?.openRoles[0] || 'Technical Contributor');
                        setInviteMessage(
                          `Hi ${student.name}, I came across your profile and would love to collaborate on ${selectedProject?.title}.`
                        );
                      }}
                    >
                      Invite to Project
                    </Button>
                  </div>
                </div>
              </TiltCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}

      <Modal
        isOpen={Boolean(inviteModalCandidate)}
        onClose={() => setInviteModalCandidate(null)}
        title={
          inviteModalCandidate
            ? `Invite ${inviteModalCandidate.student.name}`
            : 'Invite Teammate'
        }
        description={`Project: ${selectedProject?.title ?? ''}`}
      >
        <form onSubmit={handleSendInvite} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Target Role for Candidate
            </label>
            <input
              type="text"
              value={proposedRole}
              onChange={(e) => setProposedRole(e.target.value)}
              placeholder="e.g. Lead Frontend Developer"
              className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Personalized Invitation Note
            </label>
            <textarea
              rows={4}
              value={inviteMessage}
              onChange={(e) => setInviteMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl resize-none"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setInviteModalCandidate(null)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Send Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
