import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  MessageSquare,
  ShieldAlert,
  UserPlus,
  Mail,
  CheckCircle2,
  Trash2,
  Sparkles,
  Award
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';

export const TeamPage: React.FC = () => {
  const { projects, currentUser, students, removeTeamMember } = useApp();

  const userProjects = projects.filter(p => p.members.some(m => m.studentId === currentUser.id));
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    userProjects[0]?.id || projects[0]?.id || ''
  );

  const [memberToRemove, setMemberToRemove] = useState<any | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeProject = projects.find(p => p.id === selectedProjectId) || userProjects[0];

  const isLead = activeProject?.leadId === currentUser.id;

  const handleConfirmRemove = () => {
    if (!memberToRemove || !activeProject) return;
    removeTeamMember(activeProject.id, memberToRemove.studentId);
    setFeedback(`Removed ${memberToRemove.name} from ${activeProject.title}.`);
    setMemberToRemove(null);
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Team & Collaborator Roster"
        description="Coordinate with active teammates, review assigned roles, and manage team roster configurations."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Collaboration' },
          { label: 'My Team' }
        ]}
        action={
          <Link to="/matches">
            <Button size="sm" icon={<UserPlus className="w-4 h-4" />}>
              Find More Teammates
            </Button>
          </Link>
        }
      />

      {feedback && (
        <div className="p-3 bg-emerald-500/[0.12] border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Project Switcher Bar */}
      <div className="glass-surface rounded-2xl p-4  flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-slate-200 whitespace-nowrap">
            Selected Project:
          </label>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold border border-white/[0.15] rounded-lg bg-white/[0.04] focus:outline-none focus:border-violet-400"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        {activeProject && (
          <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
            <span>Team: {activeProject.members.length}/{activeProject.maxTeamSize}</span>
            <span>·</span>
            <span>Deadline: {activeProject.deadline}</span>
          </div>
        )}
      </div>

      {/* Team Roster Grid */}
      {activeProject && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">
              Active Members ({activeProject.members.length})
            </h2>
            <Link to="/chat">
              <Button size="sm" variant="outline" icon={<MessageSquare className="w-3.5 h-3.5" />}>
                Open Team Chat
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeProject.members.map((member) => {
              const studentDetail = students.find(s => s.id === member.studentId);
              const isCurrent = member.studentId === currentUser.id;

              return (
                <Card key={member.studentId} className="p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-12 h-12 rounded-full object-cover border-2 border-violet-400/20 "
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-xs sm:text-sm font-bold text-white">
                              {member.name}
                            </h3>
                            {member.isLead && (
                              <Badge variant="indigo" size="sm">Lead</Badge>
                            )}
                            {isCurrent && (
                              <span className="text-2xs font-semibold text-slate-400">(You)</span>
                            )}
                          </div>
                          <p className="text-2xs font-semibold text-violet-300 mt-0.5">
                            {member.role}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-2xs text-slate-400 pt-2 border-t border-white/[0.08]">
                      <p className="truncate">
                        <span className="font-semibold text-slate-200">Department:</span> {member.department}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-200">Joined:</span> {member.joinedAt}
                      </p>
                    </div>

                    {/* Skills pills */}
                    {studentDetail?.skills && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {studentDetail.skills.slice(0, 3).map((sk) => (
                          <span
                            key={sk.id}
                            className="text-2xs px-2 py-0.5 rounded bg-white/[0.06] text-slate-200"
                          >
                            {sk.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
                    <Link to="/chat" className="flex-1">
                      <Button size="sm" variant="outline" className="w-full text-2xs" icon={<MessageSquare className="w-3 h-3" />}>
                        Message
                      </Button>
                    </Link>

                    {isLead && !member.isLead && !isCurrent && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-rose-600 hover:bg-rose-500/[0.12] p-2"
                        title="Remove member"
                        onClick={() => setMemberToRemove(member)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Remove Confirmation Modal */}
      {memberToRemove && (
        <Modal
          isOpen={true}
          onClose={() => setMemberToRemove(null)}
          title={`Remove ${memberToRemove.name}?`}
          description={`Are you sure you want to remove ${memberToRemove.name} from ${activeProject?.title}? This action updates the project team roster.`}
        >
          <div className="p-4 bg-rose-500/[0.12] border border-rose-100 rounded-lg text-xs text-rose-200 mb-4 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>Removing this student will re-open their role for other applicants.</span>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMemberToRemove(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleConfirmRemove}
            >
              Confirm Removal
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
};
