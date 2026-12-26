import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  StudentProfile,
  Project,
  CollaborationRequest,
  KanbanTask,
  ChatChannel,
  ChatMessage,
  SharedFile,
  PeerReview,
  AppNotification,
  UserSkill,
  TaskStatus,
  SmartMatchCandidate
} from '../types';
import {
  CURRENT_USER,
  MOCK_STUDENTS,
  MOCK_PROJECTS,
  MOCK_REQUESTS,
  MOCK_TASKS,
  MOCK_CHANNELS,
  MOCK_MESSAGES,
  MOCK_FILES,
  MOCK_REVIEWS,
  MOCK_NOTIFICATIONS
} from '../data/mockData';
import {
  authService,
  chatService,
  collaborationService,
  fileService,
  getAuthToken,
  isBackendModeEnabled,
  notificationService,
  projectService,
  reviewService,
  taskService,
  teamService,
  userService,
} from '../services/backendApi';
import {
  mapChatChannel,
  mapChatMessage,
  mapCollabRequest,
  mapNotification,
  mapProject,
  mapProjectStatusToBackend,
  mapReview,
  mapSharedFile,
  mapSkillLevelToBackend,
  mapTask,
  mapTaskStatusToBackend,
  mapUserProfile,
} from '../services/backendMappers';

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  collegeName?: string;
  department: string;
  yearOfStudy: StudentProfile['academicYear'];
  skills?: string[];
  interests?: string[];
}

export interface RegisterResult {
  user: StudentProfile;
  warnings: string[];
}

interface AppContextType {
  currentUser: StudentProfile;
  students: StudentProfile[];
  projects: Project[];
  requests: CollaborationRequest[];
  tasks: KanbanTask[];
  channels: ChatChannel[];
  messages: Record<string, ChatMessage[]>;
  files: SharedFile[];
  reviews: PeerReview[];
  notifications: AppNotification[];
  isAuthenticated: boolean;
  authLoading: boolean;
  
  // Auth & Profile
  login: (email: string, password: string) => Promise<StudentProfile>;
  register: (payload: RegisterPayload) => Promise<RegisterResult>;
  logout: () => void;
  updateProfile: (updated: Partial<StudentProfile>) => void;
  addSkill: (skill: Omit<UserSkill, 'id' | 'endorsements'>) => void;
  removeSkill: (skillId: string) => void;
  updateSkillLevel: (skillId: string, level: UserSkill['level']) => void;
  
  // Projects
  createProject: (projectData: Omit<Project, 'id' | 'createdAt' | 'members' | 'leadId' | 'leadName' | 'leadAvatar' | 'leadDepartment'>) => string;
  updateProject: (id: string, updated: Partial<Project>) => void;
  deleteProject: (id: string) => Promise<void>;
  toggleBookmark: (id: string) => void;
  
  // Collaboration & Matching
  sendRequest: (data: { projectId: string; receiverId: string; roleRequested: string; message: string; type?: 'join' | 'invite' }) => void;
  acceptRequest: (requestId: string) => void;
  rejectRequest: (requestId: string) => void;
  withdrawRequest: (requestId: string) => void;
  removeTeamMember: (projectId: string, studentId: string) => void;
  getSmartMatches: (targetProjectId?: string) => SmartMatchCandidate[];
  
  // Tasks
  addTask: (task: Omit<KanbanTask, 'id'>) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;
  
  // Chat
  sendMessage: (channelId: string, content: string) => void;
  startDirectMessage: (recipientId: string) => Promise<ChatChannel | null>;
  openProjectChat: (projectId: string) => Promise<ChatChannel | null>;
  
  // Files
  uploadFile: (file: Omit<SharedFile, 'id' | 'uploadedAt' | 'uploadedBy' | 'uploadedByName'>) => void;
  uploadRealFile: (projectId: string, file: File) => Promise<SharedFile>;
  deleteFile: (fileId: string) => Promise<void>;
  
  // Reviews
  addReview: (review: Omit<PeerReview, 'id' | 'createdAt' | 'reviewerId' | 'reviewerName' | 'reviewerAvatar'>) => void;
  
  // Notifications
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  
  // Demo Reset & Backend Sync
  resetDemoData: () => void;
  backendMode: boolean;
  syncFromBackend: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'skillswap_user_v1',
  STUDENTS: 'skillswap_students_v1',
  PROJECTS: 'skillswap_projects_v1',
  REQUESTS: 'skillswap_requests_v1',
  TASKS: 'skillswap_tasks_v1',
  CHANNELS: 'skillswap_channels_v1',
  MESSAGES: 'skillswap_messages_v1',
  FILES: 'skillswap_files_v1',
  REVIEWS: 'skillswap_reviews_v1',
  NOTIFICATIONS: 'skillswap_notifs_v1',
};

const EMPTY_USER: StudentProfile = {
  id: '',
  name: '',
  email: '',
  avatar: '',
  department: '',
  academicYear: '3rd Year',
  bio: '',
  location: 'Campus',
  availability: 'Available (15+ hrs/wk)',
  interests: [],
  skills: [],
  completedProjectsCount: 0,
  rating: 0,
  reviewsCount: 0,
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const backendMode = isBackendModeEnabled();

  const [currentUser, setCurrentUser] = useState<StudentProfile>(() => {
    if (backendMode) return EMPTY_USER;
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    return saved ? JSON.parse(saved) : CURRENT_USER;
  });

  const [students, setStudents] = useState<StudentProfile[]>(() => {
    if (backendMode) return [];
    const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    return saved ? JSON.parse(saved) : MOCK_STUDENTS;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    if (backendMode) return [];
    const saved = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    return saved ? JSON.parse(saved) : MOCK_PROJECTS;
  });

  const [requests, setRequests] = useState<CollaborationRequest[]>(() => {
    if (backendMode) return [];
    const saved = localStorage.getItem(STORAGE_KEYS.REQUESTS);
    return saved ? JSON.parse(saved) : MOCK_REQUESTS;
  });

  const [tasks, setTasks] = useState<KanbanTask[]>(() => {
    if (backendMode) return [];
    const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
    return saved ? JSON.parse(saved) : MOCK_TASKS;
  });

  const [channels, setChannels] = useState<ChatChannel[]>(() => {
    if (backendMode) return [];
    const saved = localStorage.getItem(STORAGE_KEYS.CHANNELS);
    return saved ? JSON.parse(saved) : MOCK_CHANNELS;
  });

  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(() => {
    if (backendMode) return {};
    const saved = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    return saved ? JSON.parse(saved) : MOCK_MESSAGES;
  });

  const [files, setFiles] = useState<SharedFile[]>(() => {
    if (backendMode) return [];
    const saved = localStorage.getItem(STORAGE_KEYS.FILES);
    return saved ? JSON.parse(saved) : MOCK_FILES;
  });

  const [reviews, setReviews] = useState<PeerReview[]>(() => {
    if (backendMode) return [];
    const saved = localStorage.getItem(STORAGE_KEYS.REVIEWS);
    return saved ? JSON.parse(saved) : MOCK_REVIEWS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    if (backendMode) return [];
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return saved ? JSON.parse(saved) : MOCK_NOTIFICATIONS;
  });

  // Authentication reflects a verified in-memory JWT session only (never persisted as fake true in localStorage).
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(() => Boolean(getAuthToken()));

  // Clear stale mock localStorage entries when running against the live backend.
  useEffect(() => {
    if (backendMode) {
      Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    }
  }, [backendMode]);

  // Save states to local storage ONLY in demo mode (backendMode === false)
  useEffect(() => {
    if (!backendMode) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
  }, [currentUser, backendMode]);

  useEffect(() => {
    if (!backendMode) localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  }, [students, backendMode]);

  useEffect(() => {
    if (!backendMode) localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
  }, [projects, backendMode]);

  useEffect(() => {
    if (!backendMode) localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
  }, [requests, backendMode]);

  useEffect(() => {
    if (!backendMode) localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }, [tasks, backendMode]);

  useEffect(() => {
    if (!backendMode) localStorage.setItem(STORAGE_KEYS.CHANNELS, JSON.stringify(channels));
  }, [channels, backendMode]);

  useEffect(() => {
    if (!backendMode) localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  }, [messages, backendMode]);

  useEffect(() => {
    if (!backendMode) localStorage.setItem(STORAGE_KEYS.FILES, JSON.stringify(files));
  }, [files, backendMode]);

  useEffect(() => {
    if (!backendMode) localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
  }, [reviews, backendMode]);

  useEffect(() => {
    if (!backendMode) localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications, backendMode]);

  // Verify an existing in-memory JWT token on mount, if present.
  useEffect(() => {
    if (!getAuthToken()) {
      setAuthLoading(false);
      return;
    }
    let cancelled = false;
    authService
      .getCurrentUser()
      .then((profile) => {
        if (cancelled) return;
        const mapped = mapUserProfile(profile);
        setCurrentUser(mapped);
        setStudents((prev) =>
          prev.some((s) => s.id === mapped.id || s.email.toLowerCase() === mapped.email.toLowerCase())
            ? prev.map((s) =>
                s.id === mapped.id || s.email.toLowerCase() === mapped.email.toLowerCase()
                  ? mapped
                  : s
              )
            : [mapped, ...prev]
        );
        setIsAuthenticated(true);
      })
      .catch(() => {
        if (cancelled) return;
        authService.logout();
        setIsAuthenticated(false);
      })
      .finally(() => {
        if (!cancelled) setAuthLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const syncFromBackend = async () => {
    if (!backendMode || !getAuthToken()) return;
    const [meRes, studentsRes, projectsRes, receivedRes, sentRes, notifsRes, channelsRes] = await Promise.allSettled([
      userService.getMyProfile(),
      userService.getStudents(),
      projectService.getAll(0, 100),
      collaborationService.getReceivedRequests(),
      collaborationService.getSentRequests(),
      notificationService.getAll(),
      chatService.getChannels(),
    ]);

    if (meRes.status === 'fulfilled') setCurrentUser(mapUserProfile(meRes.value));
    if (studentsRes.status === 'fulfilled') setStudents(studentsRes.value.map(mapUserProfile));

    const mappedProjects: Project[] =
      projectsRes.status === 'fulfilled' ? projectsRes.value.content.map(mapProject) : [];

    // Hydrate real team rosters, tasks, files, and reviews per project
    if (mappedProjects.length > 0) {
      const [teamResults, taskResults, fileResults, reviewResults] = await Promise.all([
        Promise.allSettled(mappedProjects.map((p) => teamService.getByProject(p.id))),
        Promise.allSettled(mappedProjects.map((p) => taskService.getByProject(p.id))),
        Promise.allSettled(mappedProjects.map((p) => fileService.getByProject(p.id))),
        Promise.allSettled(mappedProjects.map((p) => reviewService.getByProject(p.id))),
      ]);

      const hydratedProjects = mappedProjects.map((proj, idx) => {
        const tr = teamResults[idx];
        if (tr.status === 'fulfilled' && tr.value?.members?.length) {
          return {
            ...proj,
            members: tr.value.members.map((m) => ({
              studentId: String(m.user.id),
              name: m.user.fullName,
              avatar: m.user.avatarUrl || proj.leadAvatar,
              role: m.roleInTeam,
              department: m.user.department || 'Campus',
              joinedAt: m.joinedAt || 'Recently',
              isLead: m.roleInTeam.toUpperCase() === 'LEADER' || String(m.user.id) === proj.leadId,
            })),
          };
        }
        return proj;
      });
      setProjects(hydratedProjects);

      const allTasks: KanbanTask[] = [];
      const seenTaskIds = new Set<string>();
      taskResults.forEach((r) => {
        if (r.status === 'fulfilled') {
          r.value.map(mapTask).forEach((t) => {
            if (!seenTaskIds.has(t.id)) {
              seenTaskIds.add(t.id);
              allTasks.push(t);
            }
          });
        }
      });
      setTasks(allTasks);

      const allFiles: SharedFile[] = [];
      const seenFileIds = new Set<string>();
      fileResults.forEach((r) => {
        if (r.status === 'fulfilled') {
          r.value.map(mapSharedFile).forEach((f) => {
            if (!seenFileIds.has(f.id)) {
              seenFileIds.add(f.id);
              allFiles.push(f);
            }
          });
        }
      });
      setFiles(allFiles);

      const allReviews: PeerReview[] = [];
      const seenRevIds = new Set<string>();
      reviewResults.forEach((r) => {
        if (r.status === 'fulfilled') {
          r.value.map(mapReview).forEach((rev) => {
            if (!seenRevIds.has(rev.id)) {
              seenRevIds.add(rev.id);
              allReviews.push(rev);
            }
          });
        }
      });
      setReviews(allReviews);
    } else if (projectsRes.status === 'fulfilled') {
      setProjects([]);
      setTasks([]);
      setFiles([]);
      setReviews([]);
    }

    const mergedRequests: CollaborationRequest[] = [];
    const seenReqIds = new Set<string>();
    const currentId = meRes.status === 'fulfilled' ? String(meRes.value.id) : '';
    if (receivedRes.status === 'fulfilled') {
      receivedRes.value.map(mapCollabRequest).forEach((req) => {
        if (!seenReqIds.has(req.id)) {
          seenReqIds.add(req.id);
          mergedRequests.push({
            ...req,
            receiverId: req.receiverId || currentId,
          });
        }
      });
    }
    if (sentRes.status === 'fulfilled') {
      sentRes.value.map(mapCollabRequest).forEach((req) => {
        if (!seenReqIds.has(req.id)) {
          seenReqIds.add(req.id);
          mergedRequests.push({
            ...req,
            senderId: req.senderId || currentId,
          });
        }
      });
    }
    if (receivedRes.status === 'fulfilled' || sentRes.status === 'fulfilled') {
      setRequests(mergedRequests);
    }

    if (notifsRes.status === 'fulfilled') {
      setNotifications(notifsRes.value.map(mapNotification));
    }

    if (channelsRes.status === 'fulfilled') {
      const mappedChannels = channelsRes.value.map(mapChatChannel);
      setChannels(mappedChannels);
      const msgResults = await Promise.allSettled(
        mappedChannels.map((c) => chatService.getMessages(c.id))
      );
      const nextMessages: Record<string, ChatMessage[]> = {};
      mappedChannels.forEach((c, idx) => {
        const mr = msgResults[idx];
        nextMessages[c.id] = mr.status === 'fulfilled' ? mr.value.map(mapChatMessage) : [];
      });
      setMessages(nextMessages);
    }
  };

  // Auth & Profile actions — strictly backed by Spring Boot JWT APIs (no fake fallback)
  const login = async (email: string, password: string): Promise<StudentProfile> => {
    const response = await authService.login(email, password);
    const mapped = mapUserProfile(response.user);
    setCurrentUser(mapped);
    setStudents((prev) =>
      prev.some((s) => s.id === mapped.id || s.email.toLowerCase() === mapped.email.toLowerCase())
        ? prev.map((s) =>
            s.id === mapped.id || s.email.toLowerCase() === mapped.email.toLowerCase()
              ? mapped
              : s
          )
        : [mapped, ...prev]
    );
    setIsAuthenticated(true);
    if (backendMode) {
      syncFromBackend().catch(() => {
        // Primary auth succeeded; secondary dashboard sync can retry on demand.
      });
    }
    return mapped;
  };

  const register = async (payload: RegisterPayload): Promise<RegisterResult> => {
    const response = await authService.register({
      fullName: payload.fullName,
      email: payload.email,
      password: payload.password,
      department: payload.department,
      yearOfStudy: payload.yearOfStudy,
    });

    const warnings: string[] = [];
    const trimmedCollege = payload.collegeName?.trim();
    const cleanedSkills = Array.from(
      new Set((payload.skills || []).map((s) => s.trim()).filter(Boolean))
    );
    const cleanedInterests = Array.from(
      new Set((payload.interests || []).map((i) => i.trim()).filter(Boolean))
    );

    if (trimmedCollege) {
      try {
        await userService.updateMyProfile({
          bio: `${trimmedCollege} · ${payload.department} (${payload.yearOfStudy})`,
        });
      } catch {
        warnings.push('College name could not be saved to your profile bio yet.');
      }
    }

    if (cleanedSkills.length > 0) {
      const skillResults = await Promise.allSettled(
        cleanedSkills.map((name) =>
          userService.addSkill({
            name,
            category: 'General',
            proficiencyLevel: 'INTERMEDIATE',
          })
        )
      );
      const failedSkills = skillResults.filter((r) => r.status === 'rejected').length;
      if (failedSkills > 0) {
        warnings.push('Some skills could not be saved yet. You can add them in Skills.');
      }
    }

    if (cleanedInterests.length > 0) {
      const interestResults = await Promise.allSettled(
        cleanedInterests.map((name) => userService.addInterest(name))
      );
      const failedInterests = interestResults.filter((r) => r.status === 'rejected').length;
      if (failedInterests > 0) {
        warnings.push('Some interests could not be saved yet. You can add them in your Profile.');
      }
    }

    let finalProfile = response.user;
    try {
      finalProfile = await userService.getMyProfile();
    } catch {
      // Keep the profile returned from registration if the follow-up fetch fails.
    }

    const mapped = mapUserProfile(finalProfile);
    const enriched: StudentProfile = {
      ...mapped,
      location: trimmedCollege || mapped.location,
      skills:
        mapped.skills.length > 0
          ? mapped.skills
          : cleanedSkills.map((name, idx) => ({
              id: `sk-init-${idx}`,
              name,
              category: 'Backend',
              level: 'Intermediate',
              endorsements: 0,
            })),
      interests: mapped.interests.length > 0 ? mapped.interests : cleanedInterests,
    };

    setCurrentUser(enriched);
    setStudents((prev) => [enriched, ...prev.filter((s) => s.id !== enriched.id)]);
    setIsAuthenticated(true);

    if (backendMode) {
      syncFromBackend().catch(() => {
        // Primary registration succeeded; secondary sync can retry later.
      });
    }

    return { user: enriched, warnings };
  };

  const logout = () => {
    authService.logout();
    setIsAuthenticated(false);
    localStorage.removeItem(STORAGE_KEYS.USER);
    if (backendMode) {
      setCurrentUser(EMPTY_USER);
      setStudents([]);
      setProjects([]);
      setRequests([]);
      setTasks([]);
      setChannels([]);
      setMessages({});
      setFiles([]);
      setReviews([]);
      setNotifications([]);
    } else {
      setCurrentUser(CURRENT_USER);
    }
  };

  const updateProfile = (updated: Partial<StudentProfile>) => {
    setCurrentUser(prev => {
      const next = { ...prev, ...updated };
      setStudents(list => list.map(s => s.id === prev.id ? next : s));
      return next;
    });
    if (backendMode && getAuthToken()) {
      userService
        .updateMyProfile({
          fullName: updated.name,
          department: updated.department,
          yearOfStudy: updated.academicYear,
          bio: updated.bio,
          avatarUrl: updated.avatar,
          githubUrl: updated.githubUrl,
          linkedinUrl: updated.linkedinUrl,
          portfolioUrl: updated.portfolioUrl,
          availability: updated.availability,
          location: updated.location,
          interests: updated.interests,
        })
        .then((saved) => setCurrentUser(mapUserProfile(saved)))
        .catch(() => {});
    }
  };

  const addSkill = (newSkill: Omit<UserSkill, 'id' | 'endorsements'>) => {
    const tempId = `sk-${Date.now()}`;
    const skill: UserSkill = {
      ...newSkill,
      id: tempId,
      endorsements: 1
    };
    setCurrentUser(prev => {
      const next = { ...prev, skills: [...prev.skills, skill] };
      setStudents(list => list.map(s => s.id === prev.id ? next : s));
      return next;
    });
    if (backendMode && getAuthToken()) {
      userService
        .addSkill({
          name: newSkill.name,
          category: newSkill.category,
          proficiencyLevel: mapSkillLevelToBackend(newSkill.level),
        })
        .then((saved) => {
          setCurrentUser((prev) => ({
            ...prev,
            skills: prev.skills.map((s) => (s.id === tempId ? { ...s, id: String(saved.id) } : s)),
          }));
        })
        .catch(() => {});
    }
  };

  const removeSkill = (skillId: string) => {
    setCurrentUser(prev => {
      const next = { ...prev, skills: prev.skills.filter(s => s.id !== skillId) };
      setStudents(list => list.map(s => s.id === prev.id ? next : s));
      return next;
    });
    if (backendMode && getAuthToken() && /^\d+$/.test(skillId)) {
      userService.removeSkill(skillId).catch(() => {});
    }
  };

  const updateSkillLevel = (skillId: string, level: UserSkill['level']) => {
    setCurrentUser(prev => {
      const next = {
        ...prev,
        skills: prev.skills.map(s => s.id === skillId ? { ...s, level } : s)
      };
      setStudents(list => list.map(s => s.id === prev.id ? next : s));
      return next;
    });
    if (backendMode && getAuthToken() && /^\d+$/.test(skillId)) {
      userService.updateSkillLevel(skillId, mapSkillLevelToBackend(level)).catch(() => {});
    }
  };

  // Projects actions
  const createProject = (projectData: Omit<Project, 'id' | 'createdAt' | 'members' | 'leadId' | 'leadName' | 'leadAvatar' | 'leadDepartment'>): string => {
    const newId = `proj-${Date.now()}`;
    const newProject: Project = {
      ...projectData,
      id: newId,
      createdAt: 'Just now',
      leadId: currentUser.id,
      leadName: currentUser.name,
      leadAvatar: currentUser.avatar,
      leadDepartment: currentUser.department,
      members: [
        {
          studentId: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar,
          role: 'Project Creator & Lead',
          department: currentUser.department,
          joinedAt: 'Today',
          isLead: true,
        }
      ]
    };

    setProjects(prev => [newProject, ...prev]);

    // Also create a default project chat channel
    const newChannel: ChatChannel = {
      id: `chan-${newId}`,
      name: `#${projectData.title.split(':')[0].toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      type: 'project',
      projectId: newId,
      participantIds: [currentUser.id],
      lastMessage: 'Project channel initialized.',
      lastMessageTime: 'Just now',
      unreadCount: 0,
    };
    setChannels(prev => [...prev, newChannel]);
    setMessages(prev => ({
      ...prev,
      [newChannel.id]: [
        {
          id: `msg-${Date.now()}`,
          channelId: newChannel.id,
          senderId: currentUser.id,
          senderName: currentUser.name,
          senderAvatar: currentUser.avatar,
          content: `Welcome to the official collaboration channel for ${projectData.title}!`,
          timestamp: 'Just now'
        }
      ]
    }));

    // Notification
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Project Created Successfully',
      message: `Your project "${projectData.title}" is now open for campus collaboration.`,
      type: 'project',
      link: `/projects/${newId}`,
      read: false,
      createdAt: 'Just now'
    };
    setNotifications(prev => [notif, ...prev]);

    if (backendMode && getAuthToken()) {
      projectService
        .create({
          title: projectData.title,
          description: projectData.description,
          domain: projectData.tagline || projectData.category,
          maxTeamSize: projectData.maxTeamSize,
          deadline: projectData.deadline || undefined,
          requiredSkills: projectData.requiredSkills.map((s) => s.name),
          githubRepo: projectData.githubRepo || undefined,
        })
        .then(() => {
          syncFromBackend().catch(() => {});
        })
        .catch(() => {});
    }

    return newId;
  };

  const updateProject = (id: string, updated: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updated } : p));
    if (backendMode && getAuthToken() && /^\d+$/.test(id)) {
      const payload: Parameters<typeof projectService.update>[1] = {};
      if (updated.title !== undefined) payload.title = updated.title;
      if (updated.description !== undefined) payload.description = updated.description;
      if (updated.tagline !== undefined) payload.domain = updated.tagline;
      else if (updated.category !== undefined) payload.domain = updated.category;
      if (updated.status !== undefined) payload.status = mapProjectStatusToBackend(updated.status);
      if (updated.maxTeamSize !== undefined) payload.maxTeamSize = updated.maxTeamSize;
      if (updated.deadline !== undefined) payload.deadline = updated.deadline;
      if (updated.requiredSkills !== undefined) {
        payload.requiredSkills = updated.requiredSkills.map((s) => s.name);
      }
      if (updated.githubRepo !== undefined) payload.githubRepo = updated.githubRepo;
      if (Object.keys(payload).length > 0) {
        projectService
          .update(id, payload)
          .then(() => syncFromBackend().catch(() => {}))
          .catch(() => {});
      }
    }
  };

  const deleteProject = async (id: string) => {
    if (backendMode && getAuthToken() && /^\d+$/.test(id)) {
      await projectService.delete(id);
    }
    setProjects(prev => prev.filter(p => p.id !== id));
    setTasks(prev => prev.filter(t => t.projectId !== id));
    setFiles(prev => prev.filter(f => f.projectId !== id));
    setReviews(prev => prev.filter(r => r.projectId !== id));
    setChannels(prev => prev.filter(c => c.projectId !== id));
  };

  const toggleBookmark = (id: string) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, isBookmarked: !p.isBookmarked } : p));
  };

  // Collaboration requests
  const sendRequest = (data: { projectId: string; receiverId: string; roleRequested: string; message: string; type?: 'join' | 'invite' }) => {
    const targetProject = projects.find(p => p.id === data.projectId);
    const receiver = students.find(s => s.id === data.receiverId);

    const newRequest: CollaborationRequest = {
      id: `req-${Date.now()}`,
      type: data.type || 'join',
      projectId: data.projectId,
      projectTitle: targetProject ? targetProject.title : 'Campus Project',
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      senderDepartment: currentUser.department,
      senderYear: currentUser.academicYear,
      senderSkills: currentUser.skills.map(s => s.name),
      receiverId: data.receiverId,
      receiverName: receiver ? receiver.name : 'Project Lead',
      roleRequested: data.roleRequested,
      message: data.message,
      status: 'Pending',
      createdAt: 'Just now'
    };

    setRequests(prev => [newRequest, ...prev]);

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Collaboration Request Dispatched',
      message: `Your request to join "${newRequest.projectTitle}" as ${data.roleRequested} has been sent.`,
      type: 'request',
      link: '/requests',
      read: false,
      createdAt: 'Just now'
    };
    setNotifications(prev => [notif, ...prev]);

    if (backendMode && getAuthToken() && /^\d+$/.test(data.projectId)) {
      const apiCall =
        (data.type || 'join') === 'invite' && /^\d+$/.test(data.receiverId)
          ? collaborationService.invite(
              Number(data.projectId),
              Number(data.receiverId),
              data.roleRequested,
              data.message
            )
          : collaborationService.apply(
              Number(data.projectId),
              data.roleRequested,
              data.message
            );
      apiCall
        .then(() => {
          syncFromBackend().catch(() => {});
        })
        .catch(() => {});
    }
  };

  const acceptRequest = (requestId: string) => {
    const req = requests.find(r => r.id === requestId);
    if (!req) return;

    if (backendMode && getAuthToken() && /^\d+$/.test(requestId)) {
      collaborationService
        .respond(Number(requestId), true)
        .then(() => syncFromBackend().catch(() => {}))
        .catch(() => {});
    }

    // Update request status
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'Accepted' as const } : r));

    // Determine who joins the project team (INVITE -> receiver accepts, JOIN -> sender joins)
    const joiningStudentId = req.type === 'invite' ? req.receiverId : req.senderId;
    const joiningStudent = students.find(s => s.id === joiningStudentId) || {
      id: joiningStudentId,
      name: req.type === 'invite' ? req.receiverName : req.senderName,
      avatar: req.type === 'invite' ? currentUser.avatar : req.senderAvatar,
      department: req.type === 'invite' ? currentUser.department : req.senderDepartment,
    };

    setProjects(prev => prev.map(p => {
      if (p.id === req.projectId) {
        const alreadyMember = p.members.some(m => m.studentId === joiningStudentId);
        if (alreadyMember) return p;
        return {
          ...p,
          members: [
            ...p.members,
            {
              studentId: joiningStudent.id,
              name: joiningStudent.name,
              avatar: joiningStudent.avatar,
              role: req.roleRequested,
              department: joiningStudent.department || req.senderDepartment,
              joinedAt: 'Today',
            }
          ],
          openRoles: p.openRoles.filter(r => r.toLowerCase() !== req.roleRequested.toLowerCase())
        };
      }
      return p;
    }));

    // Notification
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Request Accepted',
      message: `${req.senderName} has been officially added to ${req.projectTitle}!`,
      type: 'request',
      link: '/team',
      read: false,
      createdAt: 'Just now'
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const rejectRequest = (requestId: string) => {
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'Rejected' as const } : r));
    if (backendMode && getAuthToken() && /^\d+$/.test(requestId)) {
      collaborationService.respond(Number(requestId), false).catch(() => {});
    }
  };

  const withdrawRequest = (requestId: string) => {
    setRequests(prev => prev.filter(r => r.id !== requestId));
    if (backendMode && getAuthToken() && /^\d+$/.test(requestId)) {
      collaborationService.cancel(Number(requestId)).catch(() => {});
    }
  };

  const removeTeamMember = (projectId: string, studentId: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          members: p.members.filter(m => m.studentId !== studentId)
        };
      }
      return p;
    }));
    if (backendMode && getAuthToken() && /^\d+$/.test(projectId) && /^\d+$/.test(studentId)) {
      teamService
        .getByProject(projectId)
        .then((team) => teamService.removeMember(team.id, Number(studentId)))
        .then(() => syncFromBackend().catch(() => {}))
        .catch(() => {});
    }
  };

  // Smart Matching demo algorithm
  const getSmartMatches = (targetProjectId?: string): SmartMatchCandidate[] => {
    const referenceProject = targetProjectId 
      ? projects.find(p => p.id === targetProjectId)
      : projects.find(p => p.leadId === currentUser.id) || projects[0];

    const currentMemberIds = referenceProject?.members.map(m => m.studentId) || [currentUser.id];
    const candidateStudents = students.filter(s => !currentMemberIds.includes(s.id));

    const projectRequiredSkillNames = referenceProject?.requiredSkills.map(s => s.name.toLowerCase()) || [];

    return candidateStudents.map(student => {
      const studentSkillNames = student.skills.map(s => s.name.toLowerCase());
      const commonSkills = student.skills.filter(s => projectRequiredSkillNames.includes(s.name.toLowerCase())).map(s => s.name);
      
      const commonInterests = student.interests.filter(interest => 
        currentUser.interests.some(curr => curr.toLowerCase().includes(interest.toLowerCase()) || interest.toLowerCase().includes(curr.toLowerCase()))
      );

      // Simple, transparent demo score formula
      let score = 50;
      score += commonSkills.length * 15;
      score += commonInterests.length * 8;
      if (student.availability.includes('Available')) score += 10;
      if (student.academicYear.includes('Senior') || student.academicYear.includes('3rd')) score += 5;
      score = Math.min(score, 98);

      let reason = '';
      if (commonSkills.length > 0) {
        reason = `Matches required skills: ${commonSkills.join(', ')}. Strong portfolio in ${student.skills[0]?.name || 'computing'}.`;
      } else if (commonInterests.length > 0) {
        reason = `Shared academic focus in ${commonInterests[0]} with high peer review rating (${student.rating}/5.0).`;
      } else {
        reason = `High weekly availability (${student.availability}) with solid foundation in ${student.department}.`;
      }

      return {
        student,
        matchScore: score,
        matchReason: reason,
        commonSkills,
        matchingInterests: commonInterests
      };
    }).sort((a, b) => b.matchScore - a.matchScore);
  };

  // Tasks actions
  const addTask = (taskData: Omit<KanbanTask, 'id'>) => {
    const newTask: KanbanTask = {
      ...taskData,
      id: `tsk-${Date.now()}`
    };
    setTasks(prev => [newTask, ...prev]);

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'New Task Created',
      message: `Task "${newTask.title}" added to ${newTask.projectTitle}.`,
      type: 'task',
      link: '/tasks',
      read: false,
      createdAt: 'Just now'
    };
    setNotifications(prev => [notif, ...prev]);

    if (backendMode && getAuthToken() && /^\d+$/.test(taskData.projectId)) {
      const priorityMap = { Low: 'LOW', Medium: 'MEDIUM', High: 'HIGH', Urgent: 'URGENT' } as const;
      taskService
        .create(taskData.projectId, {
          title: taskData.title,
          description: taskData.description,
          status: mapTaskStatusToBackend(taskData.status),
          priority: priorityMap[taskData.priority] || 'MEDIUM',
          assigneeId: taskData.assigneeId && /^\d+$/.test(taskData.assigneeId) ? Number(taskData.assigneeId) : undefined,
          dueDate: taskData.dueDate || undefined,
        })
        .then(() => syncFromBackend().catch(() => {}))
        .catch(() => {});
    }
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
    if (backendMode && getAuthToken() && /^\d+$/.test(taskId)) {
      taskService.updateStatus(taskId, mapTaskStatusToBackend(status)).catch(() => {});
    }
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    if (backendMode && getAuthToken() && /^\d+$/.test(taskId)) {
      taskService.delete(taskId).catch(() => {});
    }
  };

  // Chat actions
  const sendMessage = (channelId: string, content: string) => {
    if (!content.trim()) return;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      channelId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      content,
      timestamp: 'Just now'
    };

    setMessages(prev => ({
      ...prev,
      [channelId]: [...(prev[channelId] || []), newMsg]
    }));

    // Update channel snippet
    setChannels(prev => prev.map(c => c.id === channelId ? {
      ...c,
      lastMessage: `${currentUser.name.split(' ')[0]}: ${content}`,
      lastMessageTime: 'Just now'
    } : c));

    if (backendMode && getAuthToken() && /^\d+$/.test(channelId)) {
      chatService.sendMessage(channelId, content).catch(() => {});
    }
  };

  const startDirectMessage = async (recipientId: string): Promise<ChatChannel | null> => {
    if (!recipientId || recipientId === currentUser.id) return null;
    if (backendMode && getAuthToken() && /^\d+$/.test(recipientId)) {
      const ch = await chatService.getOrCreateDirectChannel(recipientId);
      const mapped = mapChatChannel(ch);
      setChannels((prev) =>
        prev.some((c) => c.id === mapped.id) ? prev : [...prev, mapped]
      );
      const msgList = await chatService.getMessages(mapped.id);
      setMessages((prev) => ({
        ...prev,
        [mapped.id]: msgList.map(mapChatMessage),
      }));
      return mapped;
    }
    const existing = channels.find(
      (c) =>
        c.type === 'direct' &&
        c.participantIds.includes(currentUser.id) &&
        c.participantIds.includes(recipientId)
    );
    if (existing) return existing;
    const partner = students.find((s) => s.id === recipientId);
    const created: ChatChannel = {
      id: `dm-${currentUser.id}-${recipientId}-${Date.now()}`,
      name: partner ? partner.name : 'Direct Message',
      type: 'direct',
      participantIds: [currentUser.id, recipientId],
      lastMessage: '',
      lastMessageTime: 'Just now',
      unreadCount: 0,
    };
    setChannels((prev) => [...prev, created]);
    return created;
  };

  const openProjectChat = async (projectId: string): Promise<ChatChannel | null> => {
    if (!projectId) return null;
    if (backendMode && getAuthToken() && /^\d+$/.test(projectId)) {
      const ch = await chatService.getOrCreateProjectChannel(projectId);
      const mapped = mapChatChannel(ch);
      setChannels((prev) =>
        prev.some((c) => c.id === mapped.id) ? prev : [...prev, mapped]
      );
      const msgList = await chatService.getMessages(mapped.id);
      setMessages((prev) => ({
        ...prev,
        [mapped.id]: msgList.map(mapChatMessage),
      }));
      return mapped;
    }
    return channels.find((c) => c.type === 'project' && c.projectId === projectId) || null;
  };

  // Files actions
  const uploadFile = (fileData: Omit<SharedFile, 'id' | 'uploadedAt' | 'uploadedBy' | 'uploadedByName'>) => {
    const newFile: SharedFile = {
      ...fileData,
      id: `file-${Date.now()}`,
      uploadedBy: currentUser.id,
      uploadedByName: currentUser.name,
      uploadedAt: 'Today',
      downloadUrl: '#'
    };
    setFiles(prev => [newFile, ...prev]);

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'File Uploaded',
      message: `"${newFile.name}" was shared with the project workspace.`,
      type: 'project',
      link: '/files',
      read: false,
      createdAt: 'Just now'
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const uploadRealFile = async (projectId: string, file: File): Promise<SharedFile> => {
    if (backendMode && getAuthToken() && /^\d+$/.test(projectId)) {
      const uploaded = await fileService.upload(projectId, file);
      const mapped = mapSharedFile(uploaded);
      setFiles(prev => [mapped, ...prev]);
      return mapped;
    }
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const inferredType: SharedFile['type'] =
      ext === 'pdf'
        ? 'PDF'
        : ext === 'zip' || ext === 'rar' || ext === 'tar' || ext === 'gz'
          ? 'ZIP'
          : ext === 'docx' || ext === 'doc'
            ? 'DOCX'
            : ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)
              ? 'IMAGE'
              : 'CODE';
    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    const localFile: SharedFile = {
      id: `file-${Date.now()}`,
      projectId,
      name: file.name,
      size: sizeLabel,
      type: inferredType,
      uploadedBy: currentUser.id,
      uploadedByName: currentUser.name,
      uploadedAt: 'Today',
      downloadUrl: '#',
    };
    setFiles(prev => [localFile, ...prev]);
    return localFile;
  };

  const deleteFile = async (fileId: string) => {
    if (backendMode && getAuthToken() && /^\d+$/.test(fileId)) {
      await fileService.delete(fileId);
    }
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  // Reviews actions
  const addReview = (reviewData: Omit<PeerReview, 'id' | 'createdAt' | 'reviewerId' | 'reviewerName' | 'reviewerAvatar'>) => {
    const newRev: PeerReview = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      reviewerId: currentUser.id,
      reviewerName: currentUser.name,
      reviewerAvatar: currentUser.avatar,
      createdAt: 'Just now'
    };
    setReviews(prev => [newRev, ...prev]);

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Peer Review Submitted',
      message: `Your evaluation for ${reviewData.revieweeName} was posted.`,
      type: 'review',
      link: '/reviews',
      read: false,
      createdAt: 'Just now'
    };
    setNotifications(prev => [notif, ...prev]);

    if (
      backendMode &&
      getAuthToken() &&
      /^\d+$/.test(reviewData.projectId) &&
      /^\d+$/.test(reviewData.revieweeId)
    ) {
      reviewService
        .create({
          projectId: Number(reviewData.projectId),
          revieweeId: Number(reviewData.revieweeId),
          rating: reviewData.rating,
          comment: reviewData.comment,
        })
        .then(() => syncFromBackend().catch(() => {}))
        .catch(() => {});
    }
  };

  // Notifications actions
  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    if (backendMode && getAuthToken() && /^\d+$/.test(id)) {
      notificationService.markAsRead(id).catch(() => {});
    }
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    if (backendMode && getAuthToken()) {
      notificationService.markAllAsRead().catch(() => {});
    }
  };

  // Reset demo
  const resetDemoData = () => {
    setCurrentUser(CURRENT_USER);
    setStudents(MOCK_STUDENTS);
    setProjects(MOCK_PROJECTS);
    setRequests(MOCK_REQUESTS);
    setTasks(MOCK_TASKS);
    setChannels(MOCK_CHANNELS);
    setMessages(MOCK_MESSAGES);
    setFiles(MOCK_FILES);
    setReviews(MOCK_REVIEWS);
    setNotifications(MOCK_NOTIFICATIONS);
    authService.logout();
    setIsAuthenticated(false);
    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        students,
        projects,
        requests,
        tasks,
        channels,
        messages,
        files,
        reviews,
        notifications,
        isAuthenticated,
        authLoading,
        login,
        register,
        logout,
        updateProfile,
        addSkill,
        removeSkill,
        updateSkillLevel,
        createProject,
        updateProject,
        deleteProject,
        toggleBookmark,
        sendRequest,
        acceptRequest,
        rejectRequest,
        withdrawRequest,
        removeTeamMember,
        getSmartMatches,
        addTask,
        updateTaskStatus,
        deleteTask,
        sendMessage,
        startDirectMessage,
        openProjectChat,
        uploadFile,
        uploadRealFile,
        deleteFile,
        addReview,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        resetDemoData,
        backendMode,
        syncFromBackend,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
