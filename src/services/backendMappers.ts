/**
 * Maps Spring Boot backend DTOs to SkillSwap Campus frontend domain models.
 */
import {
  AppNotification,
  ChatChannel,
  ChatMessage,
  CollaborationRequest,
  KanbanTask,
  PeerReview,
  Project,
  ProjectCategory,
  ProjectStatus,
  SharedFile,
  SkillLevel,
  StudentProfile,
  TaskPriority,
  TaskStatus,
  UserSkill,
} from '../types';
import {
  BackendChatChannel,
  BackendChatMessage,
  BackendCollabRequest,
  BackendNotification,
  BackendProficiency,
  BackendProject,
  BackendProjectStatus,
  BackendReview,
  BackendSharedFile,
  BackendTask,
  BackendTaskPriority,
  BackendTaskStatus,
  BackendUserProfile,
} from './backendApi';

import defaultAvatarImg from '../assets/images/avatar_alex_student_1798007942150.jpg';

const DEFAULT_AVATAR = defaultAvatarImg;

export function mapProficiencyToFrontend(level: BackendProficiency): SkillLevel {
  switch (level) {
    case 'BEGINNER':
      return 'Beginner';
    case 'ADVANCED':
      return 'Advanced';
    case 'EXPERT':
      return 'Expert';
    default:
      return 'Intermediate';
  }
}

export function mapSkillLevelToBackend(level: SkillLevel): BackendProficiency {
  switch (level) {
    case 'Beginner':
      return 'BEGINNER';
    case 'Advanced':
      return 'ADVANCED';
    case 'Expert':
      return 'EXPERT';
    default:
      return 'INTERMEDIATE';
  }
}

function normalizeSkillCategory(category: string): UserSkill['category'] {
  const lower = category.toLowerCase();
  if (lower.includes('front')) return 'Frontend';
  if (lower.includes('back')) return 'Backend';
  if (lower.includes('ai') || lower.includes('ml') || lower.includes('machine')) return 'AI / ML';
  if (lower.includes('mobile')) return 'Mobile';
  if (lower.includes('design') || lower.includes('ui')) return 'Design';
  if (lower.includes('devops') || lower.includes('cloud')) return 'DevOps';
  if (lower.includes('data')) return 'Data Science';
  if (lower.includes('cyber') || lower.includes('sec')) return 'Cybersecurity';
  if (lower.includes('iot') || lower.includes('hardware')) return 'IoT & Hardware';
  return 'Backend';
}

function normalizeAcademicYear(year?: string): StudentProfile['academicYear'] {
  if (!year) return '3rd Year';
  if (year.includes('1')) return '1st Year';
  if (year.includes('2')) return '2nd Year';
  if (year.includes('4') || year.toLowerCase().includes('senior')) return '4th Year / Senior';
  if (year.toLowerCase().includes('post') || year.toLowerCase().includes('grad')) return 'Postgraduate';
  return '3rd Year';
}

function normalizeProjectCategory(domain: string): ProjectCategory {
  const lower = domain.toLowerCase();
  if (lower.includes('machine') || lower.includes('ai') || lower.includes('robot')) return 'Machine Learning';
  if (lower.includes('mobile') || lower.includes('health')) return 'Mobile App';
  if (lower.includes('iot') || lower.includes('energy') || lower.includes('hardware')) return 'IoT & Hardware';
  if (lower.includes('block') || lower.includes('web3')) return 'Blockchain';
  if (lower.includes('data')) return 'Data Analytics';
  if (lower.includes('cyber') || lower.includes('sec')) return 'Cybersecurity';
  if (lower.includes('ui') || lower.includes('ux') || lower.includes('design')) return 'UI/UX Design';
  return 'Web Development';
}

export function mapProjectStatusToFrontend(status: BackendProjectStatus): ProjectStatus {
  switch (status) {
    case 'IN_PROGRESS':
      return 'In Progress';
    case 'COMPLETED':
      return 'Completed';
    case 'ARCHIVED':
      return 'Review';
    default:
      return 'Recruiting';
  }
}

export function mapProjectStatusToBackend(status: ProjectStatus): BackendProjectStatus {
  switch (status) {
    case 'In Progress':
      return 'IN_PROGRESS';
    case 'Completed':
      return 'COMPLETED';
    case 'Review':
      return 'ARCHIVED';
    default:
      return 'OPEN';
  }
}

export function mapTaskStatusToFrontend(status: BackendTaskStatus): TaskStatus {
  switch (status) {
    case 'IN_PROGRESS':
      return 'in_progress';
    case 'IN_REVIEW':
      return 'in_review';
    case 'COMPLETED':
      return 'done';
    default:
      return 'todo';
  }
}

export function mapTaskStatusToBackend(status: TaskStatus): BackendTaskStatus {
  switch (status) {
    case 'in_progress':
      return 'IN_PROGRESS';
    case 'in_review':
      return 'IN_REVIEW';
    case 'done':
      return 'COMPLETED';
    default:
      return 'TODO';
  }
}

function mapTaskPriorityToFrontend(priority: BackendTaskPriority): TaskPriority {
  switch (priority) {
    case 'LOW':
      return 'Low';
    case 'HIGH':
      return 'High';
    case 'URGENT':
      return 'Urgent';
    default:
      return 'Medium';
  }
}

export function mapUserProfile(user: BackendUserProfile): StudentProfile {
  return {
    id: String(user.id),
    name: user.fullName,
    email: user.email,
    avatar: user.avatarUrl || DEFAULT_AVATAR,
    department: user.department || 'Computer Science',
    academicYear: normalizeAcademicYear(user.yearOfStudy),
    bio: user.bio || '',
    location: user.location || 'Campus',
    availability: (user.availability as StudentProfile['availability']) || 'Available (15+ hrs/wk)',
    githubUrl: user.githubUrl,
    linkedinUrl: user.linkedinUrl,
    portfolioUrl: user.portfolioUrl,
    interests: user.interests || [],
    skills: (user.skills || []).map((s) => ({
      id: String(s.id),
      name: s.name,
      category: normalizeSkillCategory(s.category),
      level: mapProficiencyToFrontend(s.proficiencyLevel),
      endorsements: 1,
    })),
    completedProjectsCount: user.completedProjectsCount ?? 0,
    rating: user.averageRating ?? 5.0,
    reviewsCount: 0,
    role: user.role,
  };
}

export function mapProject(project: BackendProject): Project {
  const creator = mapUserProfile(project.creator);
  return {
    id: String(project.id),
    title: project.title,
    tagline: project.domain,
    description: project.description,
    category: normalizeProjectCategory(project.domain),
    leadId: creator.id,
    leadName: creator.name,
    leadAvatar: creator.avatar,
    leadDepartment: creator.department,
    status: mapProjectStatusToFrontend(project.status),
    maxTeamSize: project.maxTeamSize,
    members: [
      {
        studentId: creator.id,
        name: creator.name,
        avatar: creator.avatar,
        role: 'Project Lead',
        department: creator.department,
        joinedAt: project.createdAt || 'Recently',
        isLead: true,
      },
    ],
    requiredSkills: (project.requiredSkills || []).map((name) => ({
      name,
      level: 'Intermediate',
    })),
    openRoles: [],
    deadline: project.deadline || '',
    createdAt: project.createdAt || '',
    githubRepo: project.githubRepo,
  };
}

export function mapCollabRequest(req: BackendCollabRequest): CollaborationRequest {
  const student = mapUserProfile(req.student);
  const isInvite = req.requestType === 'INVITE';
  const creatorId = req.projectCreatorId != null ? String(req.projectCreatorId) : '';
  const creatorName = req.projectCreatorName || 'Project Lead';

  return {
    id: String(req.id),
    type: isInvite ? 'invite' : 'join',
    projectId: String(req.projectId),
    projectTitle: req.projectTitle,
    senderId: isInvite ? creatorId : student.id,
    senderName: isInvite ? creatorName : student.name,
    senderAvatar: student.avatar,
    senderDepartment: student.department,
    senderYear: student.academicYear,
    senderSkills: student.skills.map((s) => s.name),
    receiverId: isInvite ? student.id : creatorId,
    receiverName: isInvite ? student.name : creatorName,
    roleRequested: req.roleAppliedFor,
    message: req.message,
    status:
      req.status === 'ACCEPTED'
        ? 'Accepted'
        : req.status === 'REJECTED'
          ? 'Rejected'
          : 'Pending',
    createdAt: req.createdAt,
  };
}

export function mapTask(task: BackendTask): KanbanTask {
  return {
    id: String(task.id),
    projectId: String(task.projectId),
    projectTitle: task.projectTitle,
    title: task.title,
    description: task.description || '',
    status: mapTaskStatusToFrontend(task.status),
    priority: mapTaskPriorityToFrontend(task.priority),
    assigneeId: task.assignee ? String(task.assignee.id) : undefined,
    assigneeName: task.assignee?.fullName,
    assigneeAvatar: task.assignee?.avatarUrl || undefined,
    dueDate: task.dueDate || '',
    tags: [],
  };
}

export function mapChatChannel(channel: BackendChatChannel): ChatChannel {
  return {
    id: String(channel.id),
    name: channel.name,
    type: channel.type === 'DIRECT' ? 'direct' : 'project',
    projectId: channel.projectId != null ? String(channel.projectId) : undefined,
    participantIds: (channel.participantIds || []).map(String),
    lastMessage: channel.lastMessage,
    lastMessageTime: channel.lastMessageTime,
    unreadCount: 0,
  };
}

export function mapChatMessage(msg: BackendChatMessage): ChatMessage {
  return {
    id: String(msg.id),
    channelId: String(msg.channelId),
    senderId: String(msg.senderId),
    senderName: msg.senderName,
    senderAvatar: msg.senderAvatar || DEFAULT_AVATAR,
    content: msg.content,
    timestamp: msg.createdAt,
  };
}

export function mapSharedFile(file: BackendSharedFile): SharedFile {
  return {
    id: String(file.id),
    projectId: String(file.projectId),
    name: file.name,
    size: file.sizeLabel,
    type: file.type,
    uploadedBy: String(file.uploadedById),
    uploadedByName: file.uploadedByName,
    uploadedAt: file.createdAt,
    downloadUrl: file.downloadUrl,
  };
}

export function mapReview(review: BackendReview): PeerReview {
  return {
    id: String(review.id),
    projectId: String(review.projectId),
    projectTitle: review.projectTitle,
    reviewerId: String(review.reviewer.id),
    reviewerName: review.reviewer.fullName,
    reviewerAvatar: review.reviewer.avatarUrl || DEFAULT_AVATAR,
    revieweeId: String(review.reviewee.id),
    revieweeName: review.reviewee.fullName,
    rating: review.rating,
    comment: review.comment,
    strengths: [],
    improvements: '',
    createdAt: review.createdAt,
  };
}

export function mapNotification(notif: BackendNotification): AppNotification {
  const typeMap: Record<BackendNotification['type'], AppNotification['type']> = {
    REQUEST: 'request',
    TEAM: 'project',
    TASK: 'task',
    REVIEW: 'review',
    SYSTEM: 'system',
  };
  return {
    id: String(notif.id),
    title: notif.title,
    message: notif.message,
    type: typeMap[notif.type] || 'system',
    read: notif.isRead,
    createdAt: notif.createdAt,
  };
}
