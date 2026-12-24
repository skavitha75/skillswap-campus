import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { FolderGit2, Plus, KanbanSquare, MessageSquare, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import {
  AnimatedProgress,
  AvatarWithFallback,
  SPRING_SNAPPY,
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from '../../components/common/MotionPrimitives';

export const MyProjectsPage: React.FC = () => {
  const { projects, currentUser } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'all' | 'leading' | 'joined' | 'bookmarked'>('all');

  const allActive = projects.filter((p) => p.members.some((m) => m.studentId === currentUser.id));
  const myLeading = projects.filter((p) => p.leadId === currentUser.id);
  const myJoined = projects.filter(
    (p) => p.leadId !== currentUser.id && p.members.some((m) => m.studentId === currentUser.id)
  );
  const myBookmarked = projects.filter((p) => p.isBookmarked);

  const displayedProjects =
    activeTab === 'all'
      ? allActive
      : activeTab === 'leading'
      ? myLeading
      : activeTab === 'joined'
      ? myJoined
      : myBookmarked;

  const tabs = [
    { id: 'all' as const, label: `All Active (${allActive.length})` },
    { id: 'leading' as const, label: `Leading (${myLeading.length})` },
    { id: 'joined' as const, label: `Contributing (${myJoined.length})` },
    { id: 'bookmarked' as const, label: `Saved (${myBookmarked.length})` },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Campus Projects"
        description="Monitor capstone and team projects you lead or contribute to as an active team member."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'My Projects' },
        ]}
        action={
          <Link to="/projects/new">
            <Button size="sm" icon={<Plus className="w-4 h-4" />}>
              Create Project
            </Button>
          </Link>
        }
      />

      {/* Animated Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 glass-surface rounded-2xl w-fit overflow-x-auto max-w-full">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="myProjectsTab"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600/80 to-indigo-600/80 border border-white/15"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {displayedProjects.length === 0 ? (
        <EmptyState
          icon={<FolderGit2 className="w-6 h-6" />}
          title={
            activeTab === 'bookmarked'
              ? 'No saved projects'
              : activeTab === 'leading'
              ? 'You are not leading any projects yet'
              : 'No projects found in this tab'
          }
          description="Browse campus projects to discover open positions, or create your own project to recruit teammates."
          actionLabel="Find Projects to Join"
          onAction={() => navigate('/projects')}
        />
      ) : (
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {displayedProjects.map((project, idx) => {
            const isLead = project.leadId === currentUser.id;
            const completedMilestones = project.milestones?.filter((m) => m.completed).length || 0;
            const totalMilestones = project.milestones?.length || 1;
            const progressPercent = Math.round((completedMilestones / totalMilestones) * 100);

            return (
              <StaggerItem key={project.id}>
                <TiltCard
                  maxTilt={5}
                  glowColor="rgba(99, 102, 241, 0.24)"
                  className="p-6 flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <Badge variant={isLead ? 'indigo' : 'slate'}>
                        {isLead ? 'Project Lead' : 'Collaborator'}
                      </Badge>
                      <Badge variant={project.status === 'Recruiting' ? 'emerald' : 'indigo'}>
                        {project.status}
                      </Badge>
                    </div>

                    <Link to={`/projects/${project.id}`}>
                      <h3 className="text-base font-bold text-white font-display hover:text-sky-300 transition-colors">
                        {project.title}
                      </h3>
                    </Link>

                    <p className="text-xs text-slate-300/80 mt-1.5 line-clamp-2 leading-relaxed">
                      {project.tagline}
                    </p>

                    <div className="mt-4 pt-3 border-t border-white/[0.08]">
                      <div className="flex items-center justify-between text-2xs mb-1.5">
                        <span className="text-slate-400">Milestone Progress</span>
                        <span className="font-mono tabular-nums font-semibold text-sky-300">
                          {progressPercent}%
                        </span>
                      </div>
                      <AnimatedProgress percent={progressPercent} delay={0.1 + idx * 0.08} />
                    </div>

                    <div className="flex items-center justify-between mt-4 text-2xs text-slate-400">
                      <div className="flex items-center -space-x-2">
                        {project.members.map((m) => (
                          <AvatarWithFallback
                            key={m.studentId}
                            src={m.avatar}
                            name={m.name}
                            className="w-7 h-7 rounded-full ring-2 ring-[#110b29]"
                          />
                        ))}
                        <span className="pl-3.5 font-mono text-slate-300 tabular-nums">
                          {project.members.length}/{project.maxTeamSize}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 font-mono tabular-nums">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{project.deadline}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/[0.08] grid grid-cols-3 gap-2">
                    <Link to="/tasks" className="w-full">
                      <Button variant="outline" size="sm" className="w-full text-2xs" icon={<KanbanSquare className="w-3 h-3" />}>
                        Tasks
                      </Button>
                    </Link>
                    <Link to="/chat" className="w-full">
                      <Button variant="outline" size="sm" className="w-full text-2xs" icon={<MessageSquare className="w-3 h-3" />}>
                        Chat
                      </Button>
                    </Link>
                    <Link to={`/projects/${project.id}`} className="w-full">
                      <Button variant="secondary" size="sm" className="w-full text-2xs">
                        Details
                      </Button>
                    </Link>
                  </div>
                </TiltCard>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      )}
    </div>
  );
};
