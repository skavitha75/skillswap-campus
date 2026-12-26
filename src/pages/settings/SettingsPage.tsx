import React, { useState } from 'react';
import {
  Settings,
  Bell,
  Eye,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  Save,
  Info
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

export const SettingsPage: React.FC = () => {
  const { resetDemoData, backendMode } = useApp();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [matchNotifications, setMatchNotifications] = useState(true);
  const [profilePublic, setProfilePublic] = useState(true);
  const [autoMatchEnabled, setAutoMatchEnabled] = useState(true);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveFeedback('Preferences successfully updated.');
    setTimeout(() => setSaveFeedback(null), 2500);
  };

  const handleReset = () => {
    resetDemoData();
    setSaveFeedback('All demo student profiles, projects, and tasks have been reset to factory defaults.');
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Account & Platform Settings"
        description="Manage collaboration notifications, campus discoverability preferences, and test environment reset."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Settings' }
        ]}
      />

      {saveFeedback && (
        <div className="p-3 bg-emerald-500/[0.12] border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveFeedback}</span>
        </div>
      )}

      <form onSubmit={handleSavePreferences} className="space-y-6">
        {/* Notification Preferences */}
        <div className="glass-surface rounded-2xl p-5  space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-white/[0.08]">
            <Bell className="w-4 h-4 text-violet-300" />
            <h2 className="text-sm font-bold text-white">Notification Preferences</h2>
          </div>

          <div className="space-y-3">
            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-slate-100">Email Digest for Collab Requests</p>
                <p className="text-2xs text-slate-400">
                  Receive email alerts when another student applies to join your capstone.
                </p>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 text-violet-300 rounded border-white/[0.15] mt-1"
              />
            </label>

            <label className="flex items-start justify-between gap-4 cursor-pointer pt-2 border-t border-white/[0.08]">
              <div>
                <p className="text-xs font-semibold text-slate-100">Smart Match Suggestions</p>
                <p className="text-2xs text-slate-400">
                  Notify when a high-compatibility teammate (&gt;85% match) registers.
                </p>
              </div>
              <input
                type="checkbox"
                checked={matchNotifications}
                onChange={(e) => setMatchNotifications(e.target.checked)}
                className="w-4 h-4 text-violet-300 rounded border-white/[0.15] mt-1"
              />
            </label>
          </div>
        </div>

        {/* Discoverability Preferences */}
        <div className="glass-surface rounded-2xl p-5  space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-white/[0.08]">
            <Eye className="w-4 h-4 text-violet-300" />
            <h2 className="text-sm font-bold text-white">Campus Visibility</h2>
          </div>

          <div className="space-y-3">
            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-slate-100">Public Campus Profile</p>
                <p className="text-2xs text-slate-400">
                  Allow other enrolled students and faculty mentors to browse your skills.
                </p>
              </div>
              <input
                type="checkbox"
                checked={profilePublic}
                onChange={(e) => setProfilePublic(e.target.checked)}
                className="w-4 h-4 text-violet-300 rounded border-white/[0.15] mt-1"
              />
            </label>

            <label className="flex items-start justify-between gap-4 cursor-pointer pt-2 border-t border-white/[0.08]">
              <div>
                <p className="text-xs font-semibold text-slate-100">Smart Match Engine Participation</p>
                <p className="text-2xs text-slate-400">
                  Permit the campus algorithm to include your profile in candidate searches.
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoMatchEnabled}
                onChange={(e) => setAutoMatchEnabled(e.target.checked)}
                className="w-4 h-4 text-violet-300 rounded border-white/[0.15] mt-1"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="sm" icon={<Save className="w-4 h-4" />}>
            Save Preferences
          </Button>
        </div>
      </form>

      {/* Demo Reset Section (hidden when connected to live backend) */}
      {!backendMode && (
        <div className="glass-surface border-rose-400/30 rounded-2xl p-5  space-y-3 mt-8">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-rose-600" />
            <h2 className="text-sm font-bold text-rose-900">Demo State Reset</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Reset all mock datasets (tasks, chat messages, newly added projects, collaboration requests, and edited skills) back to the original demo values.
          </p>

          <div className="pt-2">
            <Button
              variant="danger"
              size="sm"
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={handleReset}
            >
              Reset All Demo Data
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
