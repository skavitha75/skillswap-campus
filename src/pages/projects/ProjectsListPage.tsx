import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Search,
  Bookmark,
  BookmarkCheck,
  Users,
  LayoutGrid,
  List,
  CheckCircle2,
  FolderGit2,
  Plus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import {
  AvatarWithFallback,
  SPRING_SNAPPY,
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from '../../components/common/MotionPrimitives';

export const ProjectsListPage: React.FC = () => {
  const { projects, toggleBookmark, sendRequest, currentUser } = useApp();
  const [searchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') || '';
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Recruiting' | 'In Progress'>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [joinModalProject, setJoinModalProject] = useState<any | null>(null);
  const [joinRole, setJoinRole] = useState('');
  const [joinMessage, setJoinMessage] = useState('');
  const [joinNotice, setJoinNotice] = useState(false);

  const categories = [
    'All',
    'Web Development',
    'Machine Learning',
    'Mobile App',
    'Cybersecurity',
    'Blockchain',
  ];

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      if (selectedCategory !== 'All' && project.category !== selectedCategory) return false;
      if (statusFilter !== 'All' && project.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = project.title.toLowerCase().includes(q);
        const matchesTagline = project.tagline.toLowerCase().includes(q);
        const matchesLead = project.leadName.toLowerCase().includes(q);
        const matchesSkill = project.requiredSkills.some((s) => s.name.toLowerCase().includes(q));
        if (!matchesTitle && !matchesTagline && !matchesLead && !matchesSkill) return false;
      }
      return true;
    });
  }, [projects, selectedCategory, statusFilter, searchQuery]);

  const handleOpenJoinModal = (project: any) => {
    setJoinModalProject(project);
    setJoinRole(project.openRoles[0] || 'Frontend Developer');
    setJoinMessage(
      `Hi ${project.leadName}, I would love to collaborate on ${project.title}. My primary skills match your requirements!`
    );
  };

  const handleSendJoinRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinModalProject) return;

    sendRequest({
      projectId: joinModalProject.id,
      receiverId: joinModalProject.leadId,
      roleRequested: joinRole,
      message: joinMessage,
      type: 'join',
    });

    setJoinNotice(true);
    setTimeout(() => {
      setJoinNotice(false);
      setJoinModalProject(null);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Explore Academic Projects"
        description="Discover student-led capstones, research ventures, and hackathon teams looking for technical teammates."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Projects' },
        ]}
        action={
          <Link to="/projects/new">
            <Button size="sm" icon={<Plus className="w-4 h-4" />}>
              Create Project
            </Button>
          </Link>
        }
      />

      {/* Filter Bar */}
      <div className="glass-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, technology (e.g. React, PyTorch), or team lead..."
              className="w-full pl-10 pr-3.5 py-2 text-xs glass-input rounded-xl"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 text-xs glass-input rounded-xl"
            >
              <option value="All">All Statuses</option>
              <option value="Recruiting">Recruiting Only</option>
              <option value="In Progress">In Progress</option>
            </select>

            <div className="flex items-center border border-white/10 rounded-xl p-1 bg-white/[0.04]">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
                aria-label="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
                aria-label="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills with layoutId */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-3 border-t border-white/[0.08]">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="projectCategoryTab"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600/80 via-indigo-600/80 to-blue-600/80 border border-white/15 shadow-[0_6px_18px_-6px_rgba(124,58,237,0.65)]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={<FolderGit2 className="w-6 h-6" />}
          title="No projects match your filter"
          description="Try broadening your search term or exploring different engineering categories."
          actionLabel="Clear all filters"
          onAction={() => {
            setSearchQuery('');
            setSelectedCategory('All');
            setStatusFilter('All');
          }}
        />
      ) : viewMode === 'grid' ? (
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => {
            const isMember = project.members.some((m) => m.studentId === currentUser.id);
            const openSpots = Math.max(0, project.maxTeamSize - project.members.length);

            return (
              <StaggerItem key={project.id} className="h-full">
                <TiltCard
                  maxTilt={6}
                  glowColor="rgba(139, 92, 246, 0.24)"
                  className="p-5 flex flex-col justify-between h-full group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AvatarWithFallback
                          src={project.leadAvatar}
                          name={project.leadName}
                          className="w-8 h-8 rounded-full ring-1 ring-white/20"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate leading-tight">
                            {project.leadName}
                          </p>
                          <p className="text-2xs text-slate-400 truncate">
                            {project.leadDepartment.split('&')[0]}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(project.id);
                        }}
                        className="text-slate-400 hover:text-violet-300 p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer"
                        title={project.isBookmarked ? 'Remove bookmark' : 'Bookmark project'}
                      >
                        {project.isBookmarked ? (
                          <BookmarkCheck className="w-4 h-4 text-sky-300 fill-sky-300/30" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <Link to={`/projects/${project.id}`}>
                      <h3 className="text-sm font-bold text-white font-display group-hover:text-sky-300 transition-colors line-clamp-2">
                        {project.title}
                      </h3>
                    </Link>

                    <p className="text-xs text-slate-300/80 mt-1.5 line-clamp-2 leading-relaxed">
                      {project.tagline}
                    </p>

                    <div className="flex items-center gap-2 text-2xs text-slate-400 mt-4 pt-3 border-t border-white/[0.07] flex-wrap">
                      <span className="text-slate-200 font-medium">{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1 font-mono tabular-nums">
                        <Users className="w-3 h-3" />
                        {project.members.length}/{project.maxTeamSize}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{project.deadline}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {project.requiredSkills.slice(0, 3).map((sk) => (
                        <span
                          key={sk.name}
                          className="text-2xs px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-200 border border-white/10"
                        >
                          {sk.name}
                        </span>
                      ))}
                      {project.requiredSkills.length > 3 && (
                        <span className="text-2xs text-slate-400 self-center">
                          +{project.requiredSkills.length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
                    <Badge
                      variant={
                        project.status === 'Recruiting'
                          ? 'emerald'
                          : project.status === 'In Progress'
                          ? 'indigo'
                          : 'slate'
                      }
                    >
                      {project.status} · {openSpots} open
                    </Badge>

                    {isMember ? (
                      <Link to={`/projects/${project.id}`}>
                        <Button size="sm" variant="outline">
                          Workspace
                        </Button>
                      </Link>
                    ) : openSpots > 0 ? (
                      <Button size="sm" variant="primary" onClick={() => handleOpenJoinModal(project)}>
                        Request Join
                      </Button>
                    ) : (
                      <Link to={`/projects/${project.id}`}>
                        <Button size="sm" variant="ghost">
                          Details
                        </Button>
                      </Link>
                    )}
                  </div>
                </TiltCard>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      ) : (
        <div className="glass-surface rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
          {filteredProjects.map((project) => {
            const isMember = project.members.some((m) => m.studentId === currentUser.id);
            const openSpots = Math.max(0, project.maxTeamSize - project.members.length);

            return (
              <div
                key={project.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.04] transition-colors"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={project.status === 'Recruiting' ? 'emerald' : 'indigo'}>
                      {project.status}
                    </Badge>
                    <span className="text-slate-500">·</span>
                    <span className="text-2xs text-slate-300">{project.category}</span>
                  </div>

                  <Link to={`/projects/${project.id}`}>
                    <h3 className="text-sm font-bold text-white hover:text-sky-300 transition-colors">
                      {project.title}
                    </h3>
                  </Link>
                  <p className="text-xs text-slate-400 line-clamp-1">{project.tagline}</p>

                  <div className="flex items-center gap-3 text-2xs text-slate-400 pt-1 flex-wrap">
                    <span>Lead: {project.leadName}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">Due: {project.deadline}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">
                      Team: {project.members.length}/{project.maxTeamSize}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleBookmark(project.id)}
                    className="p-2 text-slate-400 hover:text-violet-300 rounded-xl border border-white/10 hover:bg-white/[0.06] cursor-pointer"
                    title="Bookmark"
                  >
                    {project.isBookmarked ? (
                      <BookmarkCheck className="w-4 h-4 text-sky-300 fill-sky-300/30" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>

                  <Link to={`/projects/${project.id}`}>
                    <Button size="sm" variant="outline">
                      Details
                    </Button>
                  </Link>

                  {!isMember && openSpots > 0 && (
                    <Button size="sm" variant="primary" onClick={() => handleOpenJoinModal(project)}>
                      Join
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(joinModalProject)}
        onClose={() => setJoinModalProject(null)}
        title={joinModalProject ? `Join "${joinModalProject.title}"` : 'Join Project'}
        description="Submit your application to the student project lead."
      >
        {joinNotice ? (
          <div className="p-4 bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Application sent! The project lead has been notified.</span>
          </div>
        ) : joinModalProject ? (
          <form onSubmit={handleSendJoinRequest} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Desired Team Role
              </label>
              <select
                value={joinRole}
                onChange={(e) => setJoinRole(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl"
              >
                {joinModalProject.openRoles.length > 0 ? (
                  joinModalProject.openRoles.map((role: string) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))
                ) : (
                  <option value="Contributor">General Contributor</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Why are you interested in this project?
              </label>
              <textarea
                rows={4}
                value={joinMessage}
                onChange={(e) => setJoinMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl resize-none"
                required
              />
            </div>

            <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-2xs text-slate-400">
              Your profile skills ({currentUser.skills.map((s) => s.name).slice(0, 4).join(', ')})
              will be attached to this application.
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setJoinModalProject(null)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Send Application
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
};
