import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  FolderGit2,
  Loader2,
  Search,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  adminService,
  BackendAdminStats,
  BackendProject,
  BackendRole,
  BackendUserProfile,
} from '../../services/backendApi';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import {
  AnimatedCounter,
  AvatarWithFallback,
  SPRING_SNAPPY,
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from '../../components/common/MotionPrimitives';

export const AdminDashboardPage: React.FC = () => {
  const { students, projects, tasks, requests, currentUser, backendMode, syncFromBackend } =
    useApp();

  const [stats, setStats] = useState<BackendAdminStats | null>(null);
  const [adminUsers, setAdminUsers] = useState<BackendUserProfile[]>([]);
  const [adminProjects, setAdminProjects] = useState<BackendProject[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [userSearch, setUserSearch] = useState('');
  const [projectSearch, setProjectSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'projects'>('users');

  const isAdmin = !backendMode || currentUser.role === 'ROLE_ADMIN';

  const loadAdminData = useCallback(async () => {
    if (!backendMode || !isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [statsRes, usersRes, projectsRes] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers(),
        adminService.getProjects(0, 50),
      ]);
      setStats(statsRes);
      setAdminUsers(usersRes);
      setAdminProjects(projectsRes.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin console data.');
    } finally {
      setLoading(false);
    }
  }, [backendMode, isAdmin]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleRoleChange = async (userId: number, role: BackendRole) => {
    setBusyId(`user-${userId}`);
    setError(null);
    try {
      const updated = await adminService.updateUserRole(userId, role);
      setAdminUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      setNotice(`Updated ${updated.fullName}'s role to ${role}.`);
      setTimeout(() => setNotice(null), 3000);
      loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user role.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProject = async (projectId: number, title: string) => {
    if (!window.confirm(`Delete project "${title}"? This cannot be undone.`)) return;
    setBusyId(`proj-${projectId}`);
    setError(null);
    try {
      await adminService.deleteProject(projectId);
      setAdminProjects((prev) => prev.filter((p) => p.id !== projectId));
      setNotice(`Deleted project "${title}".`);
      setTimeout(() => setNotice(null), 3000);
      syncFromBackend().catch(() => {});
      loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete project.');
    } finally {
      setBusyId(null);
    }
  };

  if (backendMode && !isAdmin) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Campus Platform Administration"
          description="Restricted to platform administrators."
          breadcrumbs={[
            { label: 'Campus', href: '/dashboard' },
            { label: 'Admin Console' },
          ]}
        />
        <div className="glass-surface rounded-2xl p-8 text-center space-y-3">
          <ShieldAlert className="w-8 h-8 text-rose-400 mx-auto" />
          <h3 className="text-sm font-bold text-white">Administrator Access Required</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Your current account role ({currentUser.role || 'ROLE_STUDENT'}) cannot access the Admin
            Console. Sign in with an administrator account.
          </p>
        </div>
      </div>
    );
  }

  const displayedUsers = backendMode
    ? adminUsers
    : students.map((s) => ({
        id: Number(s.id) || 0,
        fullName: s.name,
        email: s.email,
        avatarUrl: s.avatar,
        department: s.department,
        yearOfStudy: s.academicYear,
        role: (s.role || 'ROLE_STUDENT') as BackendRole,
        skills: s.skills.map((sk) => ({
          id: Number(sk.id) || 0,
          name: sk.name,
          category: sk.category,
          proficiencyLevel: 'INTERMEDIATE' as const,
        })),
        interests: s.interests,
        completedProjectsCount: s.completedProjectsCount,
        averageRating: s.rating,
      }));

  const filteredUsers = displayedUsers.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      u.fullName.toLowerCase().includes(q) ||
      (u.department || '').toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  const displayedProjects = backendMode
    ? adminProjects
    : projects.map((p) => ({
        id: Number(p.id) || 0,
        title: p.title,
        domain: p.category,
        creator: { fullName: p.leadName } as BackendUserProfile,
        status: p.status.toUpperCase() as BackendProject['status'],
        currentTeamSize: p.members.length,
        maxTeamSize: p.maxTeamSize,
        deadline: p.deadline,
        description: p.description,
        requiredSkills: [],
        createdAt: p.createdAt,
      }));

  const filteredProjects = displayedProjects.filter((p) => {
    if (!projectSearch.trim()) return true;
    const q = projectSearch.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      (p.creator?.fullName || '').toLowerCase().includes(q) ||
      (p.domain || '').toLowerCase().includes(q)
    );
  });

  const kpiUsers = stats?.totalUsers ?? displayedUsers.length;
  const kpiProjects = stats?.totalProjects ?? displayedProjects.length;
  const kpiPendingRequests = stats?.pendingRequests ?? requests.filter((r) => r.status === 'Pending').length;
  const kpiTasks = stats?.totalTasks ?? tasks.length;

  const tabs = [
    { id: 'users' as const, label: `User Registry (${displayedUsers.length})`, icon: Users },
    {
      id: 'projects' as const,
      label: `Project Moderation (${displayedProjects.length})`,
      icon: FolderGit2,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus Platform Administration"
        description="Manage live user roles, monitor platform KPIs, and moderate academic projects."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Admin Console' },
        ]}
      />

      {notice && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <StaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StaggerItem>
          <TiltCard className="p-5" glowColor="rgba(139, 92, 246, 0.25)">
            <span className="text-xs font-medium text-slate-400">Total Users</span>
            <p className="text-3xl font-bold font-display text-white mt-1.5">
              <AnimatedCounter value={kpiUsers} />
            </p>
            <span className="text-2xs text-emerald-300 mt-1 block">
              {stats ? `${stats.totalStudents} students · ${stats.totalMentors} mentors` : 'Live registry'}
            </span>
          </TiltCard>
        </StaggerItem>

        <StaggerItem>
          <TiltCard className="p-5" glowColor="rgba(56, 189, 248, 0.25)">
            <span className="text-xs font-medium text-slate-400">Total Projects</span>
            <p className="text-3xl font-bold font-display text-sky-300 mt-1.5">
              <AnimatedCounter value={kpiProjects} />
            </p>
            <span className="text-2xs text-slate-400 mt-1 block">
              {stats ? `${stats.openProjects} open · ${stats.completedProjects} completed` : 'All projects'}
            </span>
          </TiltCard>
        </StaggerItem>

        <StaggerItem>
          <TiltCard className="p-5" glowColor="rgba(16, 185, 129, 0.22)">
            <span className="text-xs font-medium text-slate-400">Pending Requests</span>
            <p className="text-3xl font-bold font-display text-emerald-300 mt-1.5">
              <AnimatedCounter value={kpiPendingRequests} />
            </p>
            <span className="text-2xs text-slate-400 mt-1 block">
              {stats ? `${stats.totalTeams} active teams` : 'Collaboration queue'}
            </span>
          </TiltCard>
        </StaggerItem>

        <StaggerItem>
          <TiltCard className="p-5" glowColor="rgba(245, 158, 11, 0.22)">
            <span className="text-xs font-medium text-slate-400">Tracked Tasks</span>
            <p className="text-3xl font-bold font-display text-amber-300 mt-1.5">
              <AnimatedCounter value={kpiTasks} />
            </p>
            <span className="text-2xs text-slate-400 mt-1 block">
              {stats ? `${stats.totalReviews} peer reviews` : 'Kanban workflow items'}
            </span>
          </TiltCard>
        </StaggerItem>
      </StaggerGrid>

      {/* Animated Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 glass-surface rounded-2xl w-fit">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="adminActiveTab"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600/80 to-indigo-600/80 border border-white/15 shadow-[0_6px_18px_-6px_rgba(124,58,237,0.7)]"
                />
              )}
              <Icon className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="glass-surface rounded-2xl p-10 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
          <span>Loading live platform data...</span>
        </div>
      ) : activeTab === 'users' ? (
        <div className="glass-surface rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name, email, department, role..."
                className="w-full pl-8 pr-3 py-2 text-xs glass-input rounded-xl"
              />
            </div>
            <span className="text-2xs text-slate-400 font-mono tabular-nums">
              Showing {filteredUsers.length} users
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.03] text-slate-400 text-2xs tracking-wider border-b border-white/[0.08]">
                <tr>
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Department</th>
                  <th className="py-3 px-4 font-semibold">Year</th>
                  <th className="py-3 px-4 font-semibold">Skills</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold text-right">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.04] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <AvatarWithFallback
                          src={u.avatarUrl || ''}
                          name={u.fullName}
                          className="w-8 h-8 rounded-full ring-1 ring-white/15"
                        />
                        <div>
                          <p className="font-semibold text-white">{u.fullName}</p>
                          <p className="text-2xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{u.department || '—'}</td>
                    <td className="py-3 px-4">
                      <Badge variant="indigo" size="sm">{u.yearOfStudy || '—'}</Badge>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300 tabular-nums">
                      {u.skills?.length ?? 0} skills
                    </td>
                    <td className="py-3 px-4">
                      {backendMode ? (
                        <select
                          value={u.role}
                          disabled={
                            busyId === `user-${u.id}` || String(u.id) === currentUser.id
                          }
                          onChange={(e) =>
                            handleRoleChange(u.id, e.target.value as BackendRole)
                          }
                          className="px-2 py-1 text-2xs rounded-lg bg-white/[0.06] border border-white/[0.15] text-slate-100 focus:outline-none focus:border-violet-400 disabled:opacity-60"
                        >
                          <option value="ROLE_STUDENT" className="bg-[#120d26]">ROLE_STUDENT</option>
                          <option value="ROLE_MENTOR" className="bg-[#120d26]">ROLE_MENTOR</option>
                          <option value="ROLE_ADMIN" className="bg-[#120d26]">ROLE_ADMIN</option>
                        </select>
                      ) : (
                        <Badge variant="slate" size="sm">{u.role}</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-amber-300 tabular-nums">
                      ★ {u.averageRating ?? 5.0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass-surface rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                placeholder="Search projects by title, domain, lead..."
                className="w-full pl-8 pr-3 py-2 text-xs glass-input rounded-xl"
              />
            </div>
            <span className="text-2xs text-slate-400 font-mono tabular-nums">
              Showing {filteredProjects.length} projects
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.03] text-slate-400 text-2xs tracking-wider border-b border-white/[0.08]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Project Title</th>
                  <th className="py-3 px-4 font-semibold">Domain</th>
                  <th className="py-3 px-4 font-semibold">Lead</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Capacity</th>
                  <th className="py-3 px-4 font-semibold">Deadline</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredProjects.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.04] transition-colors">
                    <td className="py-3 px-4 font-semibold text-white max-w-xs truncate">
                      {p.title}
                    </td>
                    <td className="py-3 px-4 text-slate-300">{p.domain}</td>
                    <td className="py-3 px-4 text-slate-300">{p.creator?.fullName || '—'}</td>
                    <td className="py-3 px-4">
                      <Badge variant={p.status === 'OPEN' ? 'emerald' : 'indigo'} size="sm">
                        {p.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300 tabular-nums">
                      {p.currentTeamSize}/{p.maxTeamSize}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">
                      {p.deadline || '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {backendMode && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === `proj-${p.id}`}
                          onClick={() => handleDeleteProject(p.id, p.title)}
                          icon={<Trash2 className="w-3.5 h-3.5 text-rose-400" />}
                        >
                          Delete
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
