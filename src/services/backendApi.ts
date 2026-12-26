/**
 * SkillSwap Campus - Spring Boot 3.3.4 REST API Client
 * Provides typed clients for every backend module.
 * Set VITE_USE_BACKEND=true and VITE_BACKEND_URL=http://localhost:8080/api/v1 in your .env file.
 */

const BACKEND_BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_BACKEND_URL
    ? String(import.meta.env.VITE_BACKEND_URL).replace(/\/$/, '')
    : 'http://localhost:8080/api/v1';

export function isBackendModeEnabled(): boolean {
  return (
    typeof import.meta !== 'undefined' &&
    String(import.meta.env?.VITE_USE_BACKEND).toLowerCase() === 'true'
  );
}

// Keep the Bearer JWT strictly in JS memory rather than persisting it in localStorage/sessionStorage.
let inMemoryAccessToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryAccessToken;
}

export function clearAuthToken(): void {
  inMemoryAccessToken = null;
}

export interface ApiResponseWrapper<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface PagedResult<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export type BackendRole = 'ROLE_STUDENT' | 'ROLE_MENTOR' | 'ROLE_ADMIN';
export type BackendProficiency = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
export type BackendProjectStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED';
export type BackendTaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED';
export type BackendTaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type BackendRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export interface BackendSkillDto {
  id: number;
  name: string;
  category: string;
  proficiencyLevel: BackendProficiency;
}

export interface BackendUserProfile {
  id: number;
  email: string;
  fullName: string;
  department?: string;
  yearOfStudy?: string;
  bio?: string;
  avatarUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  availability?: string;
  location?: string;
  role: BackendRole;
  skills: BackendSkillDto[];
  interests?: string[];
  averageRating?: number;
  completedProjectsCount?: number;
  createdAt?: string;
}

export interface BackendAuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: BackendUserProfile;
}

export interface BackendProject {
  id: number;
  title: string;
  description: string;
  domain: string;
  status: BackendProjectStatus;
  maxTeamSize: number;
  currentTeamSize: number;
  deadline?: string;
  creator: BackendUserProfile;
  requiredSkills: string[];
  githubRepo?: string;
  demoUrl?: string;
  teamId?: number;
  teamName?: string;
  completedTasksCount?: number;
  totalTasksCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BackendCollabRequest {
  id: number;
  projectId: number;
  projectTitle: string;
  student: BackendUserProfile;
  roleAppliedFor: string;
  message: string;
  status: BackendRequestStatus;
  requestType?: 'JOIN' | 'INVITE';
  projectCreatorId?: number;
  projectCreatorName?: string;
  createdAt: string;
  respondedAt?: string;
}

export interface BackendTeamMember {
  id: number;
  user: BackendUserProfile;
  roleInTeam: string;
  joinedAt: string;
}

export interface BackendTeam {
  id: number;
  projectId: number;
  projectTitle: string;
  name: string;
  members: BackendTeamMember[];
  createdAt: string;
}

export interface BackendTask {
  id: number;
  projectId: number;
  projectTitle: string;
  title: string;
  description?: string;
  status: BackendTaskStatus;
  priority: BackendTaskPriority;
  assignee?: BackendUserProfile;
  dueDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BackendReview {
  id: number;
  projectId: number;
  projectTitle: string;
  reviewer: BackendUserProfile;
  reviewee: BackendUserProfile;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface BackendNotification {
  id: number;
  title: string;
  message: string;
  type: 'REQUEST' | 'TEAM' | 'TASK' | 'REVIEW' | 'SYSTEM';
  isRead: boolean;
  referenceId?: number;
  createdAt: string;
}

export interface BackendChatChannel {
  id: number;
  name: string;
  type: 'PROJECT' | 'DIRECT';
  projectId?: number;
  participantIds: number[];
  lastMessage?: string;
  lastMessageTime?: string;
  createdAt: string;
}

export interface BackendChatMessage {
  id: number;
  channelId: number;
  senderId: number;
  senderName: string;
  senderAvatar?: string;
  content: string;
  createdAt: string;
}

export interface BackendSharedFile {
  id: number;
  projectId: number;
  name: string;
  fileSizeBytes: number;
  sizeLabel: string;
  type: 'PDF' | 'DOCX' | 'ZIP' | 'IMAGE' | 'CODE';
  contentType: string;
  uploadedById: number;
  uploadedByName: string;
  downloadUrl: string;
  createdAt: string;
}

export interface BackendAdminStats {
  totalUsers: number;
  totalStudents: number;
  totalMentors: number;
  totalAdmins: number;
  totalProjects: number;
  openProjects: number;
  inProgressProjects: number;
  completedProjects: number;
  totalTeams: number;
  totalTasks: number;
  pendingRequests: number;
  totalReviews: number;
}

export interface BackendMentorProjectOverview {
  projectId: number;
  title: string;
  domain: string;
  status: BackendProjectStatus;
  creatorName: string;
  creatorEmail: string;
  currentTeamSize: number;
  maxTeamSize: number;
  totalTasks: number;
  completedTasks: number;
  progressPercentage: number;
  deadline?: string;
}

export interface BackendMentorProjectProgress {
  summary: BackendMentorProjectOverview;
  tasks: BackendTask[];
  reviews: BackendReview[];
}

export function getBackendBaseUrl(): string {
  return BACKEND_BASE_URL;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly details: string[];
  public readonly isNetworkError: boolean;
  public readonly isAuthError: boolean;

  constructor(
    message: string,
    status = 0,
    details: string[] = [],
    isNetworkError = false
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
    this.isNetworkError = isNetworkError;
    this.isAuthError = status === 401 || status === 403;
  }
}

interface BackendErrorPayload {
  status?: number;
  error?: string;
  message?: string;
  details?: string[];
  success?: boolean;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...((options.headers as Record<string, string>) || {}),
  };

  if (inMemoryAccessToken) {
    headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${BACKEND_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      `Unable to connect to the SkillSwap Campus server at ${BACKEND_BASE_URL}. Please ensure the Spring Boot backend is running and accessible, then try again.`,
      0,
      [],
      true
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let json: (ApiResponseWrapper<T> & BackendErrorPayload) | null = null;
  const text = await response.text();
  if (text) {
    try {
      json = JSON.parse(text) as ApiResponseWrapper<T> & BackendErrorPayload;
    } catch {
      if (!response.ok) {
        throw new ApiError(`Request failed with status ${response.status}.`, response.status);
      }
      throw new ApiError('Received an unexpected response from the server.', response.status);
    }
  }

  if (!response.ok || !json || json.success === false) {
    const details = Array.isArray(json?.details) ? json.details.filter(Boolean) : [];
    const fallbackMessage =
      response.status === 401
        ? 'Invalid email or password.'
        : response.status === 403
          ? 'You do not have permission to perform this action.'
          : response.status >= 500
            ? 'The server encountered an error. Please try again later.'
            : `Request failed with status ${response.status}.`;
    const errorMsg =
      details.length > 0
        ? details.join(' • ')
        : json?.message || fallbackMessage;
    throw new ApiError(errorMsg, response.status, details, false);
  }

  return json.data;
}

// 1. Authentication Service
export const authService = {
  login: async (email: string, password: string): Promise<BackendAuthResponse> => {
    const data = await apiRequest<BackendAuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
    if (!data?.token) {
      throw new ApiError('Authentication response did not include a valid access token.', 500);
    }
    setAuthToken(data.token);
    return data;
  },

  register: async (payload: {
    email: string;
    password: string;
    fullName: string;
    department?: string;
    yearOfStudy?: string;
  }): Promise<BackendAuthResponse> => {
    const data = await apiRequest<BackendAuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        email: payload.email.trim().toLowerCase(),
        fullName: payload.fullName.trim(),
      }),
    });
    if (!data?.token) {
      throw new ApiError('Registration response did not include a valid access token.', 500);
    }
    setAuthToken(data.token);
    return data;
  },

  getCurrentUser: () => apiRequest<BackendUserProfile>('/auth/me'),

  logout: () => {
    clearAuthToken();
  },
};

// 2. Users, Skills & Interests Service
export const userService = {
  getMyProfile: () => apiRequest<BackendUserProfile>('/users/profile'),

  updateMyProfile: (payload: {
    fullName?: string;
    department?: string;
    yearOfStudy?: string;
    bio?: string;
    avatarUrl?: string;
    githubUrl?: string;
    linkedinUrl?: string;
    portfolioUrl?: string;
    availability?: string;
    location?: string;
    interests?: string[];
  }) =>
    apiRequest<BackendUserProfile>('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getStudents: (skill?: string, department?: string) => {
    const params = new URLSearchParams();
    if (skill) params.set('skill', skill);
    if (department) params.set('department', department);
    const qs = params.toString();
    return apiRequest<BackendUserProfile[]>(`/users/students${qs ? `?${qs}` : ''}`);
  },

  getById: (id: number | string) => apiRequest<BackendUserProfile>(`/users/${id}`),

  addSkill: (payload: { name: string; category: string; proficiencyLevel: BackendProficiency }) =>
    apiRequest<BackendSkillDto>('/users/skills', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateSkillLevel: (skillId: number | string, proficiencyLevel: BackendProficiency) =>
    apiRequest<BackendSkillDto>(`/users/skills/${skillId}`, {
      method: 'PUT',
      body: JSON.stringify({ proficiencyLevel }),
    }),

  removeSkill: (skillId: number | string) =>
    apiRequest<void>(`/users/skills/${skillId}`, {
      method: 'DELETE',
    }),

  getInterests: () => apiRequest<string[]>('/users/interests'),

  addInterest: (name: string) =>
    apiRequest<string[]>('/users/interests', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),

  removeInterest: (name: string) =>
    apiRequest<string[]>(`/users/interests?name=${encodeURIComponent(name)}`, {
      method: 'DELETE',
    }),
};

// 3. Projects Service
export const projectService = {
  getAll: (page = 0, size = 10, search = '', domain = '', status?: BackendProjectStatus) => {
    const params = new URLSearchParams();
    params.set('page', page.toString());
    params.set('size', size.toString());
    if (search) params.set('search', search);
    if (domain) params.set('domain', domain);
    if (status) params.set('status', status);
    return apiRequest<PagedResult<BackendProject>>(`/projects?${params.toString()}`);
  },

  getById: (id: number | string) => apiRequest<BackendProject>(`/projects/${id}`),

  create: (projectData: {
    title: string;
    description: string;
    domain: string;
    maxTeamSize: number;
    deadline?: string;
    requiredSkills?: string[];
    githubRepo?: string;
    demoUrl?: string;
  }) =>
    apiRequest<BackendProject>('/projects', {
      method: 'POST',
      body: JSON.stringify(projectData),
    }),

  update: (id: number | string, projectData: Partial<{
    title: string;
    description: string;
    domain: string;
    status: BackendProjectStatus;
    maxTeamSize: number;
    deadline: string;
    requiredSkills: string[];
    githubRepo: string;
    demoUrl: string;
  }>) =>
    apiRequest<BackendProject>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(projectData),
    }),

  delete: (id: number | string) =>
    apiRequest<void>(`/projects/${id}`, {
      method: 'DELETE',
    }),

  getMyProjects: () => apiRequest<BackendProject[]>('/projects/my-projects'),

  getMatches: () => apiRequest<BackendProject[]>('/projects/matches'),
};

// 4. Collaboration Requests Service
export const collaborationService = {
  apply: (projectId: number, roleAppliedFor: string, message: string) =>
    apiRequest<BackendCollabRequest>('/collaborations/apply', {
      method: 'POST',
      body: JSON.stringify({ projectId, roleAppliedFor, message }),
    }),

  invite: (projectId: number, studentId: number, roleAppliedFor: string, message: string) =>
    apiRequest<BackendCollabRequest>('/collaborations/invite', {
      method: 'POST',
      body: JSON.stringify({ projectId, studentId, roleAppliedFor, message }),
    }),

  respond: (requestId: number, accept: boolean) =>
    apiRequest<BackendCollabRequest>(`/collaborations/${requestId}/respond`, {
      method: 'PUT',
      body: JSON.stringify({ accept }),
    }),

  cancel: (requestId: number) =>
    apiRequest<void>(`/collaborations/${requestId}/cancel`, {
      method: 'POST',
    }),

  getSentRequests: () => apiRequest<BackendCollabRequest[]>('/collaborations/sent'),
  getReceivedRequests: () => apiRequest<BackendCollabRequest[]>('/collaborations/received'),
  getProjectRequests: (projectId: number) =>
    apiRequest<BackendCollabRequest[]>(`/collaborations/project/${projectId}`),
};

// 5. Teams Service
export const teamService = {
  getMyTeams: () => apiRequest<BackendTeam[]>('/teams/my-teams'),
  getByProject: (projectId: number | string) => apiRequest<BackendTeam>(`/teams/project/${projectId}`),
  getById: (teamId: number | string) => apiRequest<BackendTeam>(`/teams/${teamId}`),
  addMember: (teamId: number, userId: number, roleInTeam = 'MEMBER') =>
    apiRequest<BackendTeam>(
      `/teams/${teamId}/members?userId=${encodeURIComponent(String(userId))}&roleInTeam=${encodeURIComponent(roleInTeam)}`,
      { method: 'POST' }
    ),
  removeMember: (teamId: number, userId: number) =>
    apiRequest<BackendTeam>(`/teams/${teamId}/members/${userId}`, {
      method: 'DELETE',
    }),
};

// 6. Tasks Service
export const taskService = {
  getByProject: (projectId: number | string) => apiRequest<BackendTask[]>(`/tasks/project/${projectId}`),

  create: (projectId: number | string, taskData: {
    title: string;
    description?: string;
    status?: BackendTaskStatus;
    priority: BackendTaskPriority;
    assigneeId?: number;
    dueDate?: string;
  }) =>
    apiRequest<BackendTask>(`/tasks/project/${projectId}`, {
      method: 'POST',
      body: JSON.stringify(taskData),
    }),

  update: (taskId: number | string, taskData: Partial<{
    title: string;
    description: string;
    status: BackendTaskStatus;
    priority: BackendTaskPriority;
    assigneeId: number;
    dueDate: string;
  }>) =>
    apiRequest<BackendTask>(`/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(taskData),
    }),

  updateStatus: (taskId: number | string, status: BackendTaskStatus) =>
    apiRequest<BackendTask>(`/tasks/${taskId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  delete: (taskId: number | string) => apiRequest<void>(`/tasks/${taskId}`, { method: 'DELETE' }),

  getMyAssigned: () => apiRequest<BackendTask[]>('/tasks/my-assigned'),
};

// 7. Reviews Service
export const reviewService = {
  create: (payload: { projectId: number; revieweeId: number; rating: number; comment: string }) =>
    apiRequest<BackendReview>('/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getByProject: (projectId: number | string) => apiRequest<BackendReview[]>(`/reviews/project/${projectId}`),

  getByUser: (userId: number | string) => apiRequest<BackendReview[]>(`/reviews/user/${userId}`),

  getAverageRating: (userId: number | string) => apiRequest<number>(`/reviews/user/${userId}/average`),
};

// 8. Notifications Service
export const notificationService = {
  getAll: () => apiRequest<BackendNotification[]>('/notifications'),
  markAsRead: (id: number | string) => apiRequest<void>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllAsRead: () => apiRequest<void>('/notifications/read-all', { method: 'PATCH' }),
  getUnreadCount: () => apiRequest<number>('/notifications/unread-count'),
};

// 9. Team Chat Service
export const chatService = {
  getChannels: () => apiRequest<BackendChatChannel[]>('/chat/channels'),
  getOrCreateProjectChannel: (projectId: number | string) =>
    apiRequest<BackendChatChannel>(`/chat/channels/project/${projectId}`, { method: 'POST' }),
  getOrCreateDirectChannel: (recipientId: number | string) =>
    apiRequest<BackendChatChannel>(`/chat/channels/direct/${recipientId}`, { method: 'POST' }),
  getMessages: (channelId: number | string) =>
    apiRequest<BackendChatMessage[]>(`/chat/channels/${channelId}/messages`),
  sendMessage: (channelId: number | string, content: string) =>
    apiRequest<BackendChatMessage>(`/chat/channels/${channelId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
};

// 10. Shared Files Service
export const fileService = {
  getByProject: (projectId: number | string) =>
    apiRequest<BackendSharedFile[]>(`/files/project/${projectId}`),

  upload: (projectId: number | string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiRequest<BackendSharedFile>(`/files/project/${projectId}`, {
      method: 'POST',
      body: formData,
    });
  },

  downloadBlob: async (fileId: number | string): Promise<{ blob: Blob; filename: string }> => {
    const headers: Record<string, string> = {};
    if (inMemoryAccessToken) {
      headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
    }
    const response = await fetch(`${BACKEND_BASE_URL}/files/${fileId}/download`, { headers });
    if (!response.ok) {
      throw new Error(`File download failed with status ${response.status}`);
    }
    const disposition = response.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
    const filename = match ? decodeURIComponent(match[1]) : `file-${fileId}`;
    return { blob: await response.blob(), filename };
  },

  delete: (fileId: number | string) =>
    apiRequest<void>(`/files/${fileId}`, { method: 'DELETE' }),
};

// 11. Mentor Service
export const mentorService = {
  getOverview: () => apiRequest<BackendMentorProjectOverview[]>('/mentor/overview'),
  getProjectProgress: (projectId: number | string) =>
    apiRequest<BackendMentorProjectProgress>(`/mentor/projects/${projectId}/progress`),
  sendFeedback: (projectId: number | string, message: string) =>
    apiRequest<void>(`/mentor/projects/${projectId}/feedback`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),
};

// 12. Admin Service
export const adminService = {
  getStats: () => apiRequest<BackendAdminStats>('/admin/stats'),
  getUsers: () => apiRequest<BackendUserProfile[]>('/admin/users'),
  updateUserRole: (userId: number | string, role: BackendRole) =>
    apiRequest<BackendUserProfile>(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
  getProjects: (page = 0, size = 20) =>
    apiRequest<PagedResult<BackendProject>>(`/admin/projects?page=${page}&size=${size}`),
  deleteProject: (projectId: number | string) =>
    apiRequest<void>(`/admin/projects/${projectId}`, { method: 'DELETE' }),
};
