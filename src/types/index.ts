export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface UserSkill {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'AI / ML' | 'Mobile' | 'Design' | 'DevOps' | 'Data Science' | 'Cybersecurity' | 'IoT & Hardware';
  level: SkillLevel;
  endorsements: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  department: string;
  academicYear: '1st Year' | '2nd Year' | '3rd Year' | '4th Year / Senior' | 'Postgraduate';
  gpa?: string;
  bio: string;
  location: string;
  availability: 'Available (15+ hrs/wk)' | 'Part-time (5-10 hrs/wk)' | 'Busy with exams' | 'Looking for Capstone';
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  interests: string[];
  skills: UserSkill[];
  completedProjectsCount: number;
  rating: number;
  reviewsCount: number;
  role?: 'ROLE_STUDENT' | 'ROLE_MENTOR' | 'ROLE_ADMIN';
}

export type ProjectStatus = 'Recruiting' | 'In Progress' | 'Review' | 'Completed';
export type ProjectCategory = 'Web Development' | 'Machine Learning' | 'Mobile App' | 'IoT & Hardware' | 'Blockchain' | 'Data Analytics' | 'Cybersecurity' | 'UI/UX Design';

export interface ProjectMember {
  studentId: string;
  name: string;
  avatar: string;
  role: string;
  department: string;
  joinedAt: string;
  isLead?: boolean;
}

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: ProjectCategory;
  leadId: string;
  leadName: string;
  leadAvatar: string;
  leadDepartment: string;
  status: ProjectStatus;
  maxTeamSize: number;
  members: ProjectMember[];
  requiredSkills: { name: string; level: SkillLevel }[];
  openRoles: string[];
  deadline: string;
  createdAt: string;
  githubRepo?: string;
  isBookmarked?: boolean;
  deliverables?: string[];
  milestones?: { id: string; title: string; dueDate: string; completed: boolean }[];
}

export type RequestStatus = 'Pending' | 'Accepted' | 'Rejected';
export type RequestType = 'join' | 'invite';

export interface CollaborationRequest {
  id: string;
  type: RequestType;
  projectId: string;
  projectTitle: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderDepartment: string;
  senderYear: string;
  senderSkills: string[];
  receiverId: string;
  receiverName: string;
  roleRequested: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface KanbanTask {
  id: string;
  projectId: string;
  projectTitle: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId?: string;
  assigneeName?: string;
  assigneeAvatar?: string;
  dueDate: string;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
  attachments?: string[];
}

export interface ChatChannel {
  id: string;
  name: string;
  type: 'project' | 'direct';
  projectId?: string;
  participantIds: string[];
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
}

export interface SharedFile {
  id: string;
  projectId: string;
  name: string;
  size: string;
  type: 'PDF' | 'DOCX' | 'ZIP' | 'IMAGE' | 'CODE';
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: string;
  downloadUrl?: string;
}

export interface PeerReview {
  id: string;
  projectId: string;
  projectTitle: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar: string;
  revieweeId: string;
  revieweeName: string;
  rating: number; // 1-5
  comment: string;
  strengths: string[];
  improvements: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'request' | 'project' | 'task' | 'review' | 'system';
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface SmartMatchCandidate {
  student: StudentProfile;
  matchScore: number;
  matchReason: string;
  commonSkills: string[];
  matchingInterests: string[];
}
