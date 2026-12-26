import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Send, Hash, User, Plus, MessageSquarePlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { AvatarWithFallback, EASE_OUT_EXPO } from '../../components/common/MotionPrimitives';

export const ChatPage: React.FC = () => {
  const {
    channels,
    messages,
    currentUser,
    sendMessage,
    students,
    projects,
    startDirectMessage,
    openProjectChat,
  } = useApp();

  const [activeChannelId, setActiveChannelId] = useState<string>(channels[0]?.id || '');
  const [inputText, setInputText] = useState('');
  const [isNewDmOpen, setIsNewDmOpen] = useState(false);
  const [isOpeningChat, setIsOpeningChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeChannelId && channels.length > 0) {
      setActiveChannelId(channels[0].id);
    }
  }, [channels, activeChannelId]);

  const activeChannel = channels.find((c) => c.id === activeChannelId) || channels[0];
  const channelMessages = activeChannel ? messages[activeChannel.id] || [] : [];

  const myProjectsWithoutChannel = projects.filter(
    (p) =>
      p.members.some((m) => m.studentId === currentUser.id) &&
      !channels.some((c) => c.type === 'project' && c.projectId === p.id)
  );

  const dmCandidates = students.filter((s) => s.id !== currentUser.id);

  const handleStartDm = async (recipientId: string) => {
    setIsOpeningChat(true);
    try {
      const ch = await startDirectMessage(recipientId);
      if (ch) setActiveChannelId(ch.id);
      setIsNewDmOpen(false);
    } finally {
      setIsOpeningChat(false);
    }
  };

  const handleOpenProjectChannel = async (projectId: string) => {
    setIsOpeningChat(true);
    try {
      const ch = await openProjectChat(projectId);
      if (ch) setActiveChannelId(ch.id);
    } finally {
      setIsOpeningChat(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChannel) return;

    sendMessage(activeChannel.id, inputText.trim());
    setInputText('');
  };

  const getDirectChatPartner = (participantIds: string[]) => {
    const partnerId = participantIds.find((id) => id !== currentUser.id) || participantIds[0];
    return students.find((s) => s.id === partnerId);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Team Chat & Communications"
        description="Collaborate in project rooms or direct-message peers for sprint coordination."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Workspace' },
          { label: 'Chat' },
        ]}
        action={
          <Button
            size="sm"
            icon={<MessageSquarePlus className="w-4 h-4" />}
            onClick={() => setIsNewDmOpen(true)}
          >
            New Direct Message
          </Button>
        }
      />

      <div className="glass-surface-strong rounded-3xl overflow-hidden flex flex-col md:flex-row h-[calc(100vh-250px)] min-h-[500px]">
        {/* Channels Sidebar */}
        <div className="w-full md:w-72 border-b md:border-b-0 md:border-r border-white/[0.08] flex flex-col bg-white/[0.02]">
          <div className="p-4 border-b border-white/[0.08] flex items-center justify-between">
            <h3 className="text-xs font-bold text-white font-display">Conversations</h3>
            <button
              type="button"
              onClick={() => setIsNewDmOpen(true)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              title="Start Direct Message"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-5">
            <div>
              <p className="px-2 text-2xs font-medium text-slate-500 mb-2">Project Channels</p>
              <div className="space-y-1">
                {channels
                  .filter((c) => c.type === 'project')
                  .map((channel) => {
                    const active = activeChannelId === channel.id;
                    return (
                      <button
                        key={channel.id}
                        onClick={() => setActiveChannelId(channel.id)}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all text-left cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-violet-600/45 to-indigo-600/35 text-white border border-violet-400/35'
                            : 'text-slate-300 hover:bg-white/[0.06] hover:text-white border border-transparent'
                        }`}
                      >
                        <Hash className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-sky-300' : 'text-slate-500'}`} />
                        <span className="truncate">{channel.name}</span>
                      </button>
                    );
                  })}
                {myProjectsWithoutChannel.map((p) => (
                  <button
                    key={`open-${p.id}`}
                    type="button"
                    disabled={isOpeningChat}
                    onClick={() => handleOpenProjectChannel(p.id)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-sky-300/90 hover:bg-sky-500/10 border border-dashed border-sky-400/25 transition-all text-left cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Open {p.title.split(':')[0]} chat</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="px-2 text-2xs font-medium text-slate-500 mb-2">Direct Messages</p>
              <div className="space-y-1">
                {channels
                  .filter((c) => c.type === 'direct')
                  .map((channel) => {
                    const partner = getDirectChatPartner(channel.participantIds);
                    const active = activeChannelId === channel.id;

                    return (
                      <button
                        key={channel.id}
                        onClick={() => setActiveChannelId(channel.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all text-left cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-violet-600/45 to-indigo-600/35 text-white border border-violet-400/35'
                            : 'text-slate-300 hover:bg-white/[0.06] hover:text-white border border-transparent'
                        }`}
                      >
                        {partner?.avatar ? (
                          <AvatarWithFallback
                            src={partner.avatar}
                            name={partner.name}
                            className="w-5 h-5 rounded-full ring-1 ring-white/20"
                          />
                        ) : (
                          <User className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                        )}
                        <span className="truncate">{partner?.name || channel.name}</span>
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>

        {/* Active Conversation */}
        <div className="flex-1 flex flex-col">
          <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between bg-white/[0.015]">
            <div className="flex items-center gap-2">
              {activeChannel?.type === 'project' ? (
                <Hash className="w-4 h-4 text-sky-300" />
              ) : (
                <User className="w-4 h-4 text-violet-300" />
              )}
              <h2 className="text-sm font-bold text-white font-display">{activeChannel?.name}</h2>
            </div>
            <span className="text-2xs text-slate-400 font-mono tabular-nums">
              {channelMessages.length} messages
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {channelMessages.map((msg) => {
              const isMine = msg.senderId === currentUser.id;
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                  className={`flex items-start gap-3 ${isMine ? 'flex-row-reverse' : ''}`}
                >
                  <AvatarWithFallback
                    src={msg.senderAvatar}
                    name={msg.senderName}
                    className="w-8 h-8 rounded-full ring-1 ring-white/20 mt-0.5"
                  />

                  <div className={`max-w-[75%] space-y-1 ${isMine ? 'text-right' : 'text-left'}`}>
                    <div
                      className={`flex items-center gap-2 text-2xs text-slate-400 ${
                        isMine ? 'justify-end' : ''
                      }`}
                    >
                      <span className="font-semibold text-slate-200">{msg.senderName}</span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">{msg.timestamp}</span>
                    </div>

                    <div
                      className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed inline-block text-left ${
                        isMine
                          ? 'bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 text-white rounded-tr-sm shadow-[0_8px_24px_-8px_rgba(99,102,241,0.65)]'
                          : 'bg-white/[0.06] text-slate-100 rounded-tl-sm border border-white/10'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="p-3.5 border-t border-white/[0.08] flex items-center gap-2.5 bg-white/[0.02]"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Message ${activeChannel?.name || 'team'}...`}
              className="flex-1 px-4 py-2.5 text-xs glass-input rounded-xl"
            />
            <Button
              type="submit"
              size="sm"
              icon={<Send className="w-3.5 h-3.5" />}
              disabled={!inputText.trim()}
            >
              Send
            </Button>
          </form>
        </div>
      </div>

      {/* New Direct Message Modal */}
      {isNewDmOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsNewDmOpen(false)}
          title="Start Direct Message"
          description="Pick a student or mentor from campus to open a private conversation."
        >
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {dmCandidates.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No other users found.</p>
            ) : (
              dmCandidates.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={isOpeningChat}
                  onClick={() => handleStartDm(s.id)}
                  className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] hover:border-violet-400/35 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarWithFallback
                      src={s.avatar}
                      name={s.name}
                      className="w-8 h-8 rounded-full ring-1 ring-white/20 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{s.name}</p>
                      <p className="text-2xs text-slate-400 truncate">
                        {s.department} · {s.academicYear}
                      </p>
                    </div>
                  </div>
                  <span className="text-2xs font-semibold text-sky-300 shrink-0">Message</span>
                </button>
              ))
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
