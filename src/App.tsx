import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';

// Layouts
import { AppLayout } from './components/layout/AppLayout';
import { AuthLayout } from './components/layout/AuthLayout';

// Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { SkillsPage } from './pages/profile/SkillsPage';
import { ProjectsListPage } from './pages/projects/ProjectsListPage';
import { ProjectDetailPage } from './pages/projects/ProjectDetailPage';
import { CreateProjectPage } from './pages/projects/CreateProjectPage';
import { MyProjectsPage } from './pages/projects/MyProjectsPage';
import { MatchesPage } from './pages/matching/MatchesPage';
import { RequestsPage } from './pages/collaboration/RequestsPage';
import { TeamPage } from './pages/collaboration/TeamPage';
import { TasksKanbanPage } from './pages/workspace/TasksKanbanPage';
import { ChatPage } from './pages/workspace/ChatPage';
import { FilesPage } from './pages/workspace/FilesPage';
import { ReviewsPage } from './pages/workspace/ReviewsPage';
import { NotificationsPage } from './pages/workspace/NotificationsPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { MentorDashboardPage } from './pages/dashboards/MentorDashboardPage';
import { AdminDashboardPage } from './pages/dashboards/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, authLoading } = useApp();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#05030d] text-slate-300">
        <div className="flex items-center gap-3 text-sm">
          <span className="w-4 h-4 rounded-full border-2 border-violet-400 border-t-transparent animate-spin" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
};

// Redirect authenticated users away from login/register pages
const PublicOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, authLoading } = useApp();
  if (authLoading) {
    return null;
  }
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

// Role-based route guard (enforced in backend mode)
const RoleRoute: React.FC<{
  allowedRoles: Array<'ROLE_STUDENT' | 'ROLE_MENTOR' | 'ROLE_ADMIN'>;
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { currentUser, backendMode } = useApp();
  if (backendMode && (!currentUser.role || !allowedRoles.includes(currentUser.role))) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* Auth Layout Routes */}
            <Route
              element={
                <PublicOnlyRoute>
                  <AuthLayout />
                </PublicOnlyRoute>
              }
            >
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Authenticated Application Layout Routes */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              {/* Default root redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              {/* B. Student Dashboard */}
              <Route path="/dashboard" element={<DashboardPage />} />

              {/* C. Profile & Skills */}
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/skills" element={<SkillsPage />} />

              {/* D. Projects */}
              <Route path="/projects" element={<ProjectsListPage />} />
              <Route path="/projects/new" element={<CreateProjectPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/my-projects" element={<MyProjectsPage />} />

              {/* E. Smart Teammate Matching */}
              <Route path="/matches" element={<MatchesPage />} />

              {/* F. Collaboration Requests & Team */}
              <Route path="/requests" element={<RequestsPage />} />
              <Route path="/team" element={<TeamPage />} />

              {/* G. Tasks / Kanban */}
              <Route path="/tasks" element={<TasksKanbanPage />} />

              {/* H. Communication & Shared Resources */}
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/files" element={<FilesPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />

              {/* I. Settings & Dashboards */}
              <Route path="/settings" element={<SettingsPage />} />
              <Route
                path="/mentor"
                element={
                  <RoleRoute allowedRoles={['ROLE_MENTOR', 'ROLE_ADMIN']}>
                    <MentorDashboardPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <RoleRoute allowedRoles={['ROLE_ADMIN']}>
                    <AdminDashboardPage />
                  </RoleRoute>
                }
              />

              {/* 404 Route */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}
