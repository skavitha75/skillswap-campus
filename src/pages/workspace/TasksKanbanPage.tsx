import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Clock,
  Trash2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { AvatarWithFallback, SPRING_SMOOTH } from '../../components/common/MotionPrimitives';
import { KanbanTask, TaskPriority, TaskStatus } from '../../types';

export const TasksKanbanPage: React.FC = () => {
  const { tasks, projects, currentUser, addTask, updateTaskStatus, deleteTask } = useApp();

  const [selectedProject, setSelectedProject] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('All');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskProject, setTaskProject] = useState(projects[0]?.id || '');
  const [taskAssigneeId, setTaskAssigneeId] = useState(currentUser.id);
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('Medium');
  const [taskDueDate, setTaskDueDate] = useState('Nov 10, 2026');
  const [taskTags, setTaskTags] = useState('Frontend, UI');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const selectedTaskProject =
    projects.find((p) => p.id === (taskProject || projects[0]?.id)) || projects[0];
  const projectMembers = selectedTaskProject?.members || [];

  const filteredTasks = tasks.filter((t) => {
    if (selectedProject !== 'All' && t.projectId !== selectedProject) return false;
    if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
    if (assigneeFilter === 'me' && t.assigneeId !== currentUser.id) return false;
    return true;
  });

  const todoTasks = filteredTasks.filter((t) => t.status === 'todo');
  const inProgressTasks = filteredTasks.filter((t) => t.status === 'in_progress');
  const inReviewTasks = filteredTasks.filter((t) => t.status === 'in_review');
  const doneTasks = filteredTasks.filter((t) => t.status === 'done');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    const proj = selectedTaskProject || projects[0];
    if (!proj) return;

    const assignee = proj.members.find((m) => m.studentId === taskAssigneeId) ||
      proj.members.find((m) => m.studentId === currentUser.id) || {
        studentId: currentUser.id,
        name: currentUser.name,
        avatar: currentUser.avatar,
      };

    addTask({
      projectId: proj.id,
      projectTitle: proj.title.split(':')[0],
      title: taskTitle.trim(),
      description: taskDescription.trim(),
      status: 'todo',
      priority: taskPriority,
      assigneeId: assignee.studentId,
      assigneeName: assignee.name,
      assigneeAvatar: assignee.avatar,
      dueDate: taskDueDate,
      tags: taskTags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    });

    setIsAddModalOpen(false);
    setTaskTitle('');
    setTaskDescription('');
    setActionNotice('New task created in "To Do" column.');
    setTimeout(() => setActionNotice(null), 2500);
  };

  const renderColumn = (
    title: string,
    status: TaskStatus,
    items: KanbanTask[],
    accentGlow: string
  ) => (
    <div className="flex-1 flex flex-col glass-surface rounded-2xl p-4 sm:p-5 min-w-[270px]">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <span className={`w-2 h-2 rounded-full ${accentGlow}`} />
          <h3 className="text-xs font-bold tracking-wide text-white font-display">{title}</h3>
        </div>
        <span className="text-2xs font-mono font-semibold bg-white/[0.06] text-slate-300 px-2 py-0.5 rounded-md border border-white/10 tabular-nums">
          {items.length}
        </span>
      </div>

      <div className="space-y-3 flex-1 overflow-y-auto max-h-[calc(100vh-280px)] pr-0.5">
        <AnimatePresence mode="popLayout">
          {items.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 text-center text-2xs text-slate-500 border border-dashed border-white/10 rounded-xl"
            >
              No tasks in this stage
            </motion.div>
          ) : (
            items.map((task) => (
              <motion.div
                layout
                key={task.id}
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={SPRING_SMOOTH}
                className="p-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.09] hover:border-violet-400/35 transition-colors space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <Badge
                    variant={
                      task.priority === 'Urgent'
                        ? 'rose'
                        : task.priority === 'High'
                        ? 'amber'
                        : 'slate'
                    }
                    size="sm"
                  >
                    {task.priority}
                  </Badge>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-slate-500 hover:text-rose-400 p-1 rounded-md transition-colors cursor-pointer"
                    title="Delete task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h4 className="text-xs font-bold text-white leading-snug">{task.title}</h4>

                {task.description && (
                  <p className="text-2xs text-slate-400 line-clamp-2 leading-relaxed">
                    {task.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-1.5 pt-0.5 text-2xs text-violet-300/85">
                  {task.tags.map((tag, idx) => (
                    <React.Fragment key={tag}>
                      {idx > 0 && <span className="text-slate-600">·</span>}
                      <span>{tag}</span>
                    </React.Fragment>
                  ))}
                </div>

                <div className="pt-2.5 border-t border-white/[0.07] flex items-center justify-between text-2xs text-slate-400">
                  <div className="flex items-center gap-2 min-w-0">
                    <AvatarWithFallback
                      src={task.assigneeAvatar}
                      name={task.assigneeName || 'User'}
                      className="w-5 h-5 rounded-full ring-1 ring-white/20"
                    />
                    <span className="truncate max-w-24 text-slate-300">
                      {task.assigneeName?.split(' ')[0] || 'Unassigned'}
                    </span>
                  </div>

                  <span className="font-mono flex items-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3" />
                    {task.dueDate}
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-between gap-2 border-t border-white/[0.06]">
                  {status !== 'todo' ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateTaskStatus(
                          task.id,
                          status === 'done'
                            ? 'in_review'
                            : status === 'in_review'
                              ? 'in_progress'
                              : 'todo'
                        )
                      }
                      className="inline-flex items-center gap-1 text-2xs text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/[0.06] cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      <span>
                        {status === 'done'
                          ? 'In Review'
                          : status === 'in_review'
                            ? 'In Progress'
                            : 'To Do'}
                      </span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {status !== 'done' ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateTaskStatus(
                          task.id,
                          status === 'todo'
                            ? 'in_progress'
                            : status === 'in_progress'
                              ? 'in_review'
                              : 'done'
                        )
                      }
                      className="inline-flex items-center gap-1 text-2xs font-semibold text-sky-300 hover:text-white px-2 py-1 rounded-lg hover:bg-sky-500/15 ml-auto cursor-pointer"
                    >
                      <span>
                        {status === 'todo'
                          ? 'Start'
                          : status === 'in_progress'
                            ? 'Review'
                            : 'Complete'}
                      </span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-2xs font-semibold text-emerald-300 ml-auto">
                      <Check className="w-3 h-3" />
                      <span>Done</span>
                    </span>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks & Kanban Board"
        description="Organize sprint deliverables, track milestones across teammates, and move work smoothly through completion."
        breadcrumbs={[
          { label: 'Campus', href: '/dashboard' },
          { label: 'Workspace' },
          { label: 'Tasks' },
        ]}
        action={
          <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setIsAddModalOpen(true)}>
            Create Task
          </Button>
        }
      />

      {actionNotice && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3.5 bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 rounded-xl text-xs flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{actionNotice}</span>
        </motion.div>
      )}

      {/* Filters */}
      <div className="glass-surface rounded-2xl p-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-300">Project:</label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="px-3 py-1.5 text-xs glass-input rounded-xl"
          >
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title.split(':')[0]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-300">Priority:</label>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-1.5 text-xs glass-input rounded-xl"
          >
            <option value="All">All Priorities</option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-300">Assignee:</label>
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="px-3 py-1.5 text-xs glass-input rounded-xl"
          >
            <option value="All">Everyone</option>
            <option value="me">Assigned to Me</option>
          </select>
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {renderColumn('To Do', 'todo', todoTasks, 'bg-slate-400')}
        {renderColumn('In Progress', 'in_progress', inProgressTasks, 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.7)]')}
        {renderColumn('In Review', 'in_review', inReviewTasks, 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.7)]')}
        {renderColumn('Completed', 'done', doneTasks, 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]')}
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create New Sprint Task"
        description="Add an actionable work item to your project's Kanban board."
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Task Title *</label>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g. Integrate OAuth client credentials flow"
              className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Description / Acceptance Criteria
            </label>
            <textarea
              rows={3}
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="Details of what constitutes done..."
              className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Project</label>
              <select
                value={taskProject || projects[0]?.id || ''}
                onChange={(e) => {
                  setTaskProject(e.target.value);
                  const nextProj = projects.find((p) => p.id === e.target.value);
                  setTaskAssigneeId(nextProj?.members[0]?.studentId || currentUser.id);
                }}
                className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#120d26]">
                    {p.title.split(':')[0]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Assign To</label>
              <select
                value={taskAssigneeId}
                onChange={(e) => setTaskAssigneeId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl"
              >
                {projectMembers.length > 0 ? (
                  projectMembers.map((m) => (
                    <option key={m.studentId} value={m.studentId} className="bg-[#120d26]">
                      {m.name} ({m.role})
                    </option>
                  ))
                ) : (
                  <option value={currentUser.id} className="bg-[#120d26]">
                    {currentUser.name}
                  </option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Priority</label>
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl"
              >
                <option value="Low" className="bg-[#120d26]">Low</option>
                <option value="Medium" className="bg-[#120d26]">Medium</option>
                <option value="High" className="bg-[#120d26]">High</option>
                <option value="Urgent" className="bg-[#120d26]">Urgent</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Due Date</label>
              <input
                type="text"
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
                placeholder="e.g. Nov 15, 2026"
                className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={taskTags}
                onChange={(e) => setTaskTags(e.target.value)}
                placeholder="Frontend, UX, Bug"
                className="w-full px-3.5 py-2.5 text-xs glass-input rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Add Task to Board
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
