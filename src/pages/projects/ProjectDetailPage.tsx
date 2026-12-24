import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Calendar,
  Github,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  KanbanSquare,
  MessageSquare,
  FileText,
  AlertCircle,
  Plus,
  Send,
  ExternalLink,
  ChevronRight,
  Edit2,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { ProjectStatus } from '../../types';

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { projects, currentUser, toggleBookmark, sendRequest, updateProject, deleteProject } = useApp();
  const navigate = useNavigate();

  const project = projects.find(p => p.id === id);

  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState('');
  const [applicationMsg, setApplicationMsg] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<ProjectStatus>('Recruiting');
  const [editDeadline, setEditDeadline] = useState('');
  const [editGithubRepo, setEditGithubRepo] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!project) {
    return (
      <div className="py-16 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-100">Project Not Found</h2>
        <p className="text-xs text-slate-400">The project you are looking for may have been removed or does not exist.</p>
        <Link to="/projects">
          <Button variant="outline" size="sm">Back to Projects</Button>
        </Link>
      </div>
    );
  }

  const isMember = project.members.some(m => m.studentId === currentUser.id);
  const isLead = project.leadId === currentUser.id;
  const openPositionsCount = Math.max(0, project.maxTeamSize - project.members.length);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    sendRequest({
      projectId: project.id,
      receiverId: project.leadId,
      roleRequested: selectedRole || project.openRoles[0] || 'Team Collaborator',
      message: applicationMsg || `Hi ${project.leadName}, I would love to contribute my technical background to ${project.title}.`,
      type: 'join'
    });

    setFeedback('Collaboration request submitted to project lead!');
    setJoinModalOpen(false);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleToggleMilestone = (milestoneId: string) => {
    if (!project.milestones) return;
    const updated = project.milestones.map(m =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    updateProject(project.id, { milestones: updated });
  };

  const openEditModal = () => {
    setEditTitle(project.title);
    setEditDescription(project.description);
    setEditStatus(project.status);
    setEditDeadline(project.deadline || '');
    setEditGithubRepo(project.githubRepo || '');
    setEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim() || !editDescription.trim()) return;
    updateProject(project.id, {
      title: editTitle.trim(),
      description: editDescription.trim(),
      status: editStatus,
      deadline: editDeadline,
      githubRepo: editGithubRepo.trim() || undefined,
    });
    setEditModalOpen(false);
    setFeedback('Project updated successfully!');
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleMarkCompleted = () => {
    updateProject(project.id, { status: 'Completed' });
    setFeedback('Project marked as Completed!');
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleDeleteProject = async () => {
    if (!window.confirm(`Delete project "${project.title}"? This action cannot be undone.`)) return;
    setDeleting(true);
    try {
      await deleteProject(project.id);
      navigate('/my-projects', { replace: true });
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to delete project.');
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.title}
        description={project.tagline}
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Projects', href: '/projects' },
          { label: project.category }
        ]}
        action={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => toggleBookmark(project.id)}
              className="p-2 text-slate-400 hover:text-violet-300 rounded-lg border border-white/[0.10] bg-white/[0.04]  transition-colors"
              title="Bookmark"
            >
              {project.isBookmarked ? (
                <BookmarkCheck className="w-4 h-4 text-violet-300 fill-indigo-600" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>

            {isLead && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  icon={<Edit2 className="w-3.5 h-3.5" />}
                  onClick={openEditModal}
                >
                  Edit
                </Button>
                {project.status !== 'Completed' && (
                  <Button
                    size="sm"
                    variant="outline"
                    icon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    onClick={handleMarkCompleted}
                  >
                    Mark Completed
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  disabled={deleting}
                  icon={<Trash2 className="w-3.5 h-3.5 text-rose-400" />}
                  onClick={handleDeleteProject}
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </Button>
              </>
            )}

            {isMember ? (
              <div className="flex items-center gap-2">
                <Link to="/tasks">
                  <Button size="sm" variant="outline" icon={<KanbanSquare className="w-4 h-4" />}>
                    Tasks
                  </Button>
                </Link>
                <Link to="/chat">
                  <Button size="sm" variant="primary" icon={<MessageSquare className="w-4 h-4" />}>
                    Team Chat
                  </Button>
                </Link>
              </div>
            ) : openPositionsCount > 0 ? (
              <Button
                size="sm"
                variant="primary"
                icon={<Send className="w-3.5 h-3.5" />}
                onClick={() => {
                  setSelectedRole(project.openRoles[0] || 'Technical Contributor');
                  setJoinModalOpen(true);
                }}
              >
                Request to Join
              </Button>
            ) : (
              <Badge variant="slate">Team Full</Badge>
            )}
          </div>
        }
      />

      {feedback && (
        <div className="p-3 bg-emerald-500/[0.12] border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Description, Deliverables & Roadmap */}
        <div className="lg:col-span-2 space-y-6">
          {/* Project Overview */}
          <div className="glass-surface rounded-2xl p-6  space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Badge variant={project.status === 'Recruiting' ? 'emerald' : 'indigo'}>
                  {project.status}
                </Badge>
                <span className="text-2xs text-slate-400">·</span>
                <span className="text-xs font-semibold text-slate-300">{project.category}</span>
              </div>

              {project.githubRepo && (
                <a
                  href={project.githubRepo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white font-medium"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub Repository</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Project Scope & Background
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            </div>

            {/* Deliverables */}
            {project.deliverables && project.deliverables.length > 0 && (
              <div className="pt-3 border-t border-white/[0.08]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Academic Deliverables
                </h3>
                <ul className="space-y-2">
                  {project.deliverables.map((deliv, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{deliv}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Milestones & Roadmap */}
          <div className="glass-surface rounded-2xl p-6 ">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/[0.08]">
              <h3 className="text-sm font-bold text-white">Project Milestone Roadmap</h3>
              <span className="text-2xs text-slate-400 font-mono">
                Deadline: {project.deadline}
              </span>
            </div>

            <div className="space-y-3">
              {project.milestones && project.milestones.length > 0 ? (
                project.milestones.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => isMember && handleToggleMilestone(m.id)}
                    className={`p-3 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                      isMember ? 'cursor-pointer hover:bg-white/[0.03]' : ''
                    } ${m.completed ? 'bg-emerald-500/[0.12] border-emerald-400/30' : 'bg-white/[0.03] border-white/[0.10]'}`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={m.completed}
                        onChange={() => {}}
                        disabled={!isMember}
                        className="w-4 h-4 text-violet-300 rounded border-white/[0.15] pointer-events-none"
                      />
                      <span className={`text-xs font-medium ${m.completed ? 'text-slate-400 line-through' : 'text-white'}`}>
                        {m.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-2xs text-slate-400">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>{m.dueDate}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 py-4 text-center">No milestones set yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Team Roster, Open Roles & Required Skills */}
        <div className="space-y-6">
          {/* Team Roster */}
          <div className="glass-surface rounded-2xl p-5  space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Team Roster ({project.members.length}/{project.maxTeamSize})
              </h3>
              <Link to="/team" className="text-2xs font-semibold text-violet-300 hover:text-violet-200">
                Manage Team
              </Link>
            </div>

            <div className="space-y-3">
              {project.members.map((member) => (
                <div
                  key={member.studentId}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/[0.03] transition-colors"
                >
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-9 h-9 rounded-full object-cover border border-white/[0.10] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-slate-100 truncate">{member.name}</p>
                      {member.isLead && (
                        <Badge variant="indigo" size="sm">Lead</Badge>
                      )}
                    </div>
                    <p className="text-2xs text-slate-400 truncate">{member.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Open Roles to Fill */}
          <div className="glass-surface rounded-2xl p-5 ">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Open Positions ({openPositionsCount} available)
            </h3>

            {project.openRoles && project.openRoles.length > 0 ? (
              <div className="space-y-2">
                {project.openRoles.map((role) => (
                  <div
                    key={role}
                    className="p-2.5 rounded-lg border border-violet-400/20 bg-violet-500/[0.10] flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-semibold text-violet-100">{role}</p>
                      <span className="text-2xs text-violet-300 font-medium">Recruiting now</span>
                    </div>

                    {!isMember && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setSelectedRole(role);
                          setJoinModalOpen(true);
                        }}
                      >
                        Apply
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">All planned positions are filled.</p>
            )}
          </div>

          {/* Required Skills Matrix */}
          <div className="glass-surface rounded-2xl p-5 ">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Target Skills Required
            </h3>

            <div className="space-y-2">
              {project.requiredSkills.map((sk) => (
                <div
                  key={sk.name}
                  className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03] border border-white/[0.08] text-xs"
                >
                  <span className="font-semibold text-slate-100">{sk.name}</span>
                  <Badge variant="slate" size="sm">
                    {sk.level}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Application Modal */}
      {joinModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setJoinModalOpen(false)}
          title={`Apply to join ${project.title}`}
          description="Send an official collaboration request to the team lead."
        >
          <form onSubmit={handleApply} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Applying for Role
              </label>
              <input
                type="text"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Statement of Interest
              </label>
              <textarea
                rows={4}
                value={applicationMsg}
                onChange={(e) => setApplicationMsg(e.target.value)}
                placeholder="Mention your relevant coursework, repo experience, or availability..."
                className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg focus:outline-none focus:border-violet-400"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setJoinModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Submit Application
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {/* Edit Project Modal */}
      {editModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setEditModalOpen(false)}
          title="Edit Project Details"
          description="Update project scope, status, deadline, or repository URL."
        >
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Project Title *
              </label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs glass-input rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Description *
              </label>
              <textarea
                rows={4}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs glass-input rounded-lg resize-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as ProjectStatus)}
                  className="w-full px-3 py-2 text-xs border border-white/[0.15] rounded-lg bg-white/[0.04] text-slate-100 focus:outline-none focus:border-violet-400"
                >
                  <option value="Recruiting" className="bg-[#120d26]">Recruiting</option>
                  <option value="In Progress" className="bg-[#120d26]">In Progress</option>
                  <option value="Review" className="bg-[#120d26]">Review</option>
                  <option value="Completed" className="bg-[#120d26]">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Deadline
                </label>
                <input
                  type="date"
                  value={editDeadline}
                  onChange={(e) => setEditDeadline(e.target.value)}
                  className="w-full px-3 py-2 text-xs glass-input rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                GitHub Repository URL
              </label>
              <input
                type="url"
                value={editGithubRepo}
                onChange={(e) => setEditGithubRepo(e.target.value)}
                placeholder="https://github.com/username/repo"
                className="w-full px-3 py-2 text-xs glass-input rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
