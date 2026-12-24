import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  Search,
  Menu,
  X,
  User,
  Settings,
  LogOut,
  Sparkles,
  MessageSquare,
  ExternalLink,
  CheckCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AvatarWithFallback, EASE_OUT_EXPO } from '../common/MotionPrimitives';
import { SkillSwapLogo } from '../common/SkillSwapLogo';

interface NavbarProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, isSidebarOpen }) => {
  const { currentUser, notifications, markNotificationAsRead, markAllNotificationsAsRead, logout } =
    useApp();
  const navigate = useNavigate();

  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadNotifs = notifications.filter((n) => !n.read);
  const firstName = currentUser.name.split(' ')[0] || 'Alex';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifMenu(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/projects?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-4 z-40 flex items-center justify-between h-16 sm:h-[72px] px-4 sm:px-6 glass-surface rounded-2xl">
      {/* Left: Mobile trigger + Compact Brand Mark + Greeting */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-slate-300 hover:text-white rounded-xl lg:hidden hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-cyan-400 transition-colors cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <Link to="/dashboard" className="lg:hidden shrink-0" aria-label="SkillSwap Campus home">
          <SkillSwapLogo variant="mark" size="xs" animated />
        </Link>

        <div className="flex items-center gap-3 min-w-0">
          <AvatarWithFallback
            src={currentUser.avatar}
            name={currentUser.name}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full ring-2 ring-violet-400/40 shadow-[0_0_20px_-6px_rgba(139,92,246,0.65)]"
          />
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-medium text-slate-300 tracking-tight leading-tight truncate font-display">
              Welcome back, <span className="font-bold text-white">{firstName}</span>
            </h1>
            <p className="text-2xs sm:text-xs text-slate-400 hidden sm:flex items-center gap-1.5 truncate">
              <span>{currentUser.department.split('&')[0]}</span>
              <span aria-hidden="true">·</span>
              <span>{currentUser.academicYear}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Global Search */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative w-52 lg:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects, skills..."
            className="w-full pl-9 pr-3 py-2 text-xs glass-input rounded-xl"
          />
        </form>

        {/* Smart Matches Shortcut */}
        <Link
          to="/matches"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-violet-100 bg-violet-500/15 border border-violet-400/30 rounded-xl hover:bg-violet-500/25 hover:border-violet-400/50 transition-all whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-sky-300" />
          <span>Matches</span>
        </Link>

        {/* Chat Shortcut */}
        <Link
          to="/chat"
          className="p-2.5 text-slate-300 hover:text-white hover:bg-white/[0.08] rounded-xl transition-colors"
          title="Team Chat"
          aria-label="Open Team Chat"
        >
          <MessageSquare className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
        </Link>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotifMenu(!showNotifMenu);
              setShowProfileMenu(false);
            }}
            className="relative p-2.5 text-slate-300 hover:text-white hover:bg-white/[0.08] rounded-xl transition-colors cursor-pointer"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#0c0820] tabular-nums">
                {unreadNotifs.length}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="absolute right-0 mt-3 w-80 sm:w-96 glass-surface-strong rounded-2xl z-50 overflow-hidden"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold text-white">Notifications</h3>
                    {unreadNotifs.length > 0 && (
                      <span className="text-2xs text-violet-300 font-mono tabular-nums">
                        {unreadNotifs.length} unread
                      </span>
                    )}
                  </div>
                  {unreadNotifs.length > 0 && (
                    <button
                      onClick={() => markAllNotificationsAsRead()}
                      className="text-2xs text-sky-300 hover:text-sky-200 flex items-center gap-1 font-medium cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="divide-y divide-white/[0.06] max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="p-5 text-xs text-center text-slate-400">No notifications yet</p>
                  ) : (
                    notifications.slice(0, 5).map((notif) => (
                      <button
                        key={notif.id}
                        onClick={() => {
                          markNotificationAsRead(notif.id);
                          if (notif.link) {
                            navigate(notif.link);
                            setShowNotifMenu(false);
                          }
                        }}
                        className={`w-full text-left p-3.5 text-xs hover:bg-white/[0.06] transition-colors cursor-pointer ${
                          !notif.read ? 'bg-violet-500/[0.08]' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-white text-xs">{notif.title}</p>
                          <span className="text-2xs text-slate-400 whitespace-nowrap font-mono">
                            {notif.createdAt}
                          </span>
                        </div>
                        <p className="text-slate-300/80 text-xs mt-1 leading-relaxed">{notif.message}</p>
                      </button>
                    ))
                  )}
                </div>

                <Link
                  to="/notifications"
                  onClick={() => setShowNotifMenu(false)}
                  className="block p-3 text-center text-xs font-semibold text-violet-300 hover:text-white hover:bg-white/[0.05] border-t border-white/[0.08] transition-colors"
                >
                  View all notifications
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifMenu(false);
            }}
            className="flex items-center p-1 rounded-xl hover:bg-white/[0.08] transition-colors cursor-pointer"
            aria-label="User profile menu"
          >
            <AvatarWithFallback
              src={currentUser.avatar}
              name={currentUser.name}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full ring-1 ring-violet-400/50"
            />
          </button>

          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="absolute right-0 mt-3 w-56 glass-surface-strong rounded-2xl z-50 py-2 overflow-hidden"
              >
                <div className="px-4 py-2.5 border-b border-white/[0.08]">
                  <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                  <p className="text-2xs text-slate-400 truncate">{currentUser.email}</p>
                </div>

                <div className="py-1">
                  <Link
                    to="/profile"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-200 hover:bg-white/[0.07] hover:text-white transition-colors"
                  >
                    <User className="w-4 h-4 text-violet-400" />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-200 hover:bg-white/[0.07] hover:text-white transition-colors"
                  >
                    <Settings className="w-4 h-4 text-violet-400" />
                    <span>Settings</span>
                  </Link>
                  <Link
                    to="/mentor"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-200 hover:bg-white/[0.07] hover:text-white transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 text-sky-400" />
                    <span>Mentor View</span>
                  </Link>
                </div>

                <div className="border-t border-white/[0.08] pt-1">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                      navigate('/login');
                    }}
                    className="flex items-center gap-2.5 w-full px-4 py-2 text-xs text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition-colors text-left font-medium cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-rose-400" />
                    <span>Sign out</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
