import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Search,
  FolderGit2,
  PlusCircle,
  Sparkles,
  UserPlus,
  Users,
  KanbanSquare,
  MessageSquare,
  FileText,
  Star,
  User,
  Sliders,
  Settings,
  ShieldCheck,
  GraduationCap,
  Bell,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SkillSwapLogo } from '../common/SkillSwapLogo';
import { SPRING_SMOOTH } from '../common/MotionPrimitives';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { requests, notifications } = useApp();
  const location = useLocation();

  const pendingRequestsCount = requests.filter((r) => r.status === 'Pending').length;
  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  const navSections = [
    {
      title: 'Collaboration',
      items: [
        { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
        { label: 'Find Projects', to: '/projects', icon: Search },
        { label: 'My Projects', to: '/my-projects', icon: FolderGit2 },
        { label: 'Create Project', to: '/projects/new', icon: PlusCircle },
        { label: 'Smart Matches', to: '/matches', icon: Sparkles, accent: true },
        {
          label: 'Requests',
          to: '/requests',
          icon: UserPlus,
          badge: pendingRequestsCount > 0 ? pendingRequestsCount : undefined,
        },
        { label: 'My Team', to: '/team', icon: Users },
      ],
    },
    {
      title: 'Project Workspace',
      items: [
        { label: 'Tasks & Kanban', to: '/tasks', icon: KanbanSquare },
        { label: 'Team Chat', to: '/chat', icon: MessageSquare },
        { label: 'Shared Files', to: '/files', icon: FileText },
        { label: 'Peer Reviews', to: '/reviews', icon: Star },
      ],
    },
    {
      title: 'Profile & Admin',
      items: [
        { label: 'My Profile', to: '/profile', icon: User },
        { label: 'Skills Matrix', to: '/skills', icon: Sliders },
        {
          label: 'Notifications',
          to: '/notifications',
          icon: Bell,
          badge: unreadNotifsCount > 0 ? unreadNotifsCount : undefined,
        },
        { label: 'Settings', to: '/settings', icon: Settings },
        { label: 'Mentor Portal', to: '/mentor', icon: GraduationCap },
        { label: 'Admin Console', to: '/admin', icon: ShieldCheck },
      ],
    },
  ];

  const isRouteActive = (to: string) =>
    location.pathname === to || (to !== '/dashboard' && location.pathname.startsWith(to + '/'));

  return (
    <>
      {/* Mobile Animated Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[#04020a]/75 backdrop-blur-md lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Midnight Obsidian Glass Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-68 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:translate-x-0 border-r border-violet-300/[0.12] bg-[#0a061b]/82 backdrop-blur-2xl shadow-[12px_0_60px_-20px_rgba(0,0,0,0.9)] ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Specular vertical edge highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-violet-400/35 to-transparent"
        />

        {/* Brand header */}
        <div className="flex items-center justify-between px-5 h-20 border-b border-white/[0.08] shrink-0">
          <NavLink to="/dashboard" onClick={onClose} className="outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl">
            <SkillSwapLogo variant="horizontal" size="sm" animated />
          </NavLink>
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Navigation with smooth sliding layoutId active indicator */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Primary Navigation">
          {navSections.map((section, idx) => (
            <div key={idx}>
              <h2 className="px-3 mb-2 text-2xs font-semibold tracking-wider text-slate-500">
                {section.title}
              </h2>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.to);

                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onClose}
                      className="relative flex items-center justify-between px-3 py-2 text-[13px] font-medium rounded-xl transition-colors group outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                    >
                      {active && (
                        <motion.span
                          layoutId="activeNavIndicator"
                          transition={SPRING_SMOOTH}
                          className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-600/35 via-violet-600/28 to-cyan-500/22 border border-violet-400/35 shadow-[0_6px_20px_-6px_rgba(124,58,237,0.6),inset_0_1px_0_rgba(255,255,255,0.14)]"
                        />
                      )}
                      <div
                        className={`relative z-10 flex items-center gap-3 truncate transition-transform duration-200 ${
                          active
                            ? 'text-white font-semibold'
                            : 'text-slate-300/85 group-hover:text-white group-hover:translate-x-0.5'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            active
                              ? 'text-sky-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]'
                              : item.accent
                              ? 'text-violet-400 group-hover:text-violet-300'
                              : 'text-slate-400 group-hover:text-violet-300'
                          }`}
                        />
                        <span className="truncate whitespace-nowrap">{item.label}</span>
                      </div>

                      {item.badge !== undefined && (
                        <span className="relative z-10 ml-auto text-2xs font-mono font-semibold px-1.5 py-0.5 rounded-md bg-violet-500/25 text-violet-200 border border-violet-400/30 tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Quiet Footer */}
        <div className="p-4 border-t border-white/[0.08] shrink-0">
          <div className="flex items-center justify-between px-2 text-2xs text-slate-400">
            <span>Fall 2026</span>
            <span className="text-violet-300/90 font-medium">Campus Edition</span>
          </div>
        </div>
      </aside>
    </>
  );
};
