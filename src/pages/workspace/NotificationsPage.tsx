import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Trash2,
  UserPlus,
  KanbanSquare,
  FolderGit2,
  Star,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { AppNotification } from '../../types';

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useApp();
  const navigate = useNavigate();

  const [filterType, setFilterType] = useState<'all' | 'unread' | 'request' | 'task' | 'project'>('all');

  const filteredNotifs = notifications.filter(n => {
    if (filterType === 'unread') return !n.read;
    if (filterType !== 'all') return n.type === filterType;
    return true;
  });

  const getNotifIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'request':
        return <UserPlus className="w-4 h-4 text-violet-300" />;
      case 'task':
        return <KanbanSquare className="w-4 h-4 text-amber-600" />;
      case 'project':
        return <FolderGit2 className="w-4 h-4 text-emerald-600" />;
      case 'review':
        return <Star className="w-4 h-4 text-amber-500" />;
      default:
        return <Bell className="w-4 h-4 text-slate-400" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications & Activity Alerts"
        description="Stay notified of new collaboration requests, assigned tasks, and project milestones."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Workspace' },
          { label: 'Notifications' }
        ]}
        action={
          unreadCount > 0 ? (
            <Button
              size="sm"
              variant="outline"
              icon={<CheckCheck className="w-4 h-4" />}
              onClick={() => markAllNotificationsAsRead()}
            >
              Mark all as read
            </Button>
          ) : null
        }
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-white/[0.10] pb-2 overflow-x-auto">
        <button
          onClick={() => setFilterType('all')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            filterType === 'all'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          All ({notifications.length})
        </button>

        <button
          onClick={() => setFilterType('unread')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            filterType === 'unread'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          Unread ({unreadCount})
        </button>

        <button
          onClick={() => setFilterType('request')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            filterType === 'request'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          Requests ({notifications.filter(n => n.type === 'request').length})
        </button>

        <button
          onClick={() => setFilterType('task')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
            filterType === 'task'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          Tasks ({notifications.filter(n => n.type === 'task').length})
        </button>
      </div>

      {/* Notifications List */}
      <div className="glass-surface rounded-2xl divide-y divide-white/[0.07]  overflow-hidden">
        {filteredNotifs.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-6 h-6 text-slate-400" />}
            title="No notifications here"
            description="You are completely caught up with all campus project updates."
          />
        ) : (
          filteredNotifs.map((notif) => (
            <div
              key={notif.id}
              className={`p-4 flex items-start justify-between gap-4 transition-colors ${
                !notif.read ? 'bg-violet-500/[0.10]' : 'hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-white/[0.06] shrink-0 mt-0.5">
                  {getNotifIcon(notif.type)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-xs sm:text-sm font-bold text-white">
                      {notif.title}
                    </h4>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600" />
                    )}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {notif.message}
                  </p>
                  <span className="text-2xs text-slate-400 font-mono block">
                    {notif.createdAt}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-center">
                {!notif.read && (
                  <button
                    onClick={() => markNotificationAsRead(notif.id)}
                    className="p-1.5 text-violet-300 hover:bg-violet-500/[0.10] rounded-lg text-2xs font-semibold"
                    title="Mark as read"
                  >
                    Mark read
                  </button>
                )}

                {notif.link && (
                  <Button
                    size="sm"
                    variant="outline"
                    icon={<ExternalLink className="w-3 h-3" />}
                    onClick={() => {
                      markNotificationAsRead(notif.id);
                      navigate(notif.link!);
                    }}
                  >
                    View
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
