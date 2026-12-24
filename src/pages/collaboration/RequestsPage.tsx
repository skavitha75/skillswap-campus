import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserPlus,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  Inbox,
  AlertCircle,
  Trash2,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';

export const RequestsPage: React.FC = () => {
  const { requests, currentUser, acceptRequest, rejectRequest, withdrawRequest } = useApp();

  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const receivedRequests = requests.filter(r => r.receiverId === currentUser.id);
  const sentRequests = requests.filter(r => r.senderId === currentUser.id);

  const currentList = activeTab === 'received' ? receivedRequests : sentRequests;

  const handleAccept = (reqId: string, name: string, projectTitle: string) => {
    acceptRequest(reqId);
    setToastMessage(`Accepted request from ${name} for "${projectTitle}"! Member added to team.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleReject = (reqId: string) => {
    rejectRequest(reqId);
    setToastMessage('Request has been declined.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleWithdraw = (reqId: string) => {
    withdrawRequest(reqId);
    setToastMessage('Request withdrawn.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Collaboration Requests"
        description="Review incoming applications from peers wanting to join your projects and track status of invitations you sent."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Collaboration' },
          { label: 'Requests' }
        ]}
      />

      {toastMessage && (
        <div className="p-3 bg-emerald-500/[0.12] border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/[0.10] pb-2">
        <button
          onClick={() => setActiveTab('received')}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'received'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>Received ({receivedRequests.length})</span>
          {receivedRequests.filter(r => r.status === 'Pending').length > 0 && (
            <span className="text-2xs bg-rose-500 text-white px-1.5 py-0.2 rounded-full font-bold font-mono">
              {receivedRequests.filter(r => r.status === 'Pending').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('sent')}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'sent'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Sent Out ({sentRequests.length})</span>
        </button>
      </div>

      {/* List */}
      {currentList.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="w-6 h-6 text-slate-400" />}
          title={activeTab === 'received' ? 'No incoming requests' : 'No outgoing requests'}
          description={
            activeTab === 'received'
              ? 'When students discover your capstone projects and apply, their requests will appear here.'
              : 'Explore projects or smart matches to invite teammates to your projects.'
          }
          actionLabel="Explore Campus Projects"
          onAction={() => {}}
        />
      ) : (
        <div className="space-y-4">
          {currentList.map((req) => {
            const isPending = req.status === 'Pending';
            const isReceived = activeTab === 'received';

            return (
              <Card key={req.id} className="p-5">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Left info */}
                  <div className="flex items-start gap-3.5">
                    <img
                      src={req.senderAvatar}
                      alt={req.senderName}
                      className="w-11 h-11 rounded-full object-cover border border-white/[0.10] shrink-0 mt-0.5"
                    />

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-white">
                          {isReceived ? req.senderName : `To: ${req.receiverName}`}
                        </h3>
                        <span className="text-2xs text-slate-400">·</span>
                        <span className="text-xs text-slate-300 font-medium">
                          Role: <span className="text-violet-300 font-bold">{req.roleRequested}</span>
                        </span>
                        <Badge
                          variant={
                            req.status === 'Accepted'
                              ? 'emerald'
                              : req.status === 'Rejected'
                              ? 'rose'
                              : 'amber'
                          }
                        >
                          {req.status}
                        </Badge>
                      </div>

                      <p className="text-xs font-semibold text-slate-200">
                        Project:{' '}
                        <Link to={`/projects/${req.projectId}`} className="text-violet-300 hover:underline">
                          {req.projectTitle}
                        </Link>
                      </p>

                      <div className="p-3 bg-white/[0.03] border border-white/[0.08] rounded-lg text-xs text-slate-300 mt-2 max-w-2xl leading-relaxed">
                        "{req.message}"
                      </div>

                      {/* Sender metadata */}
                      <div className="flex items-center gap-2 text-2xs text-slate-400 pt-1 flex-wrap">
                        <span>{req.senderDepartment}</span>
                        <span>·</span>
                        <span>{req.senderYear}</span>
                        <span>·</span>
                        <span className="font-mono">{req.createdAt}</span>
                      </div>

                      {/* Sender skills */}
                      {req.senderSkills && req.senderSkills.length > 0 && (
                        <div className="flex items-center gap-1.5 pt-1.5 flex-wrap">
                          <span className="text-2xs font-semibold text-slate-400">Skills:</span>
                          {req.senderSkills.map((sk) => (
                            <span key={sk} className="text-2xs px-2 py-0.5 rounded bg-white/[0.06] text-slate-200">
                              {sk}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions column */}
                  <div className="shrink-0 flex items-center md:flex-col gap-2 md:items-end justify-end pt-2 md:pt-0">
                    {isReceived && isPending && (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-rose-600 hover:bg-rose-500/[0.12] border-rose-400/30"
                          onClick={() => handleReject(req.id)}
                        >
                          Decline
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleAccept(req.id, req.senderName, req.projectTitle)}
                        >
                          Accept & Add to Team
                        </Button>
                      </div>
                    )}

                    {!isReceived && isPending && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-rose-600 hover:bg-rose-500/[0.12]"
                        icon={<Trash2 className="w-3.5 h-3.5" />}
                        onClick={() => handleWithdraw(req.id)}
                      >
                        Withdraw Request
                      </Button>
                    )}

                    {req.status === 'Accepted' && (
                      <Link to="/team">
                        <Button size="sm" variant="secondary" icon={<ArrowRight className="w-3.5 h-3.5" />}>
                          View Team Roster
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
