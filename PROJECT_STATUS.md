# Project Status: SkillSwap Campus (Full-Stack Architecture)

## 1. Project Overview
- **Project Name:** SkillSwap Campus
- **Project Title:** Skill-Based Student Project Collaboration and Team Formation Platform
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React icons.
- **Backend (`/backend`):** Java 17, Spring Boot 3.3.4, Spring Data JPA, Spring Security 6, JJWT 0.12.6, PostgreSQL 14+, Maven Wrapper (`mvnw` / `mvnw.cmd`).

---

## 2. Completed Spring Boot Backend Modules
1. **Authentication & Security (`/api/v1/auth`)** — Register, login, `/auth/me`, stateless JWT, BCrypt hashing, fail-fast secret validation (32+ bytes required), Spring-injected `ObjectMapper` for `LocalDateTime` 401 JSON responses, strict route ordering protecting private GET routes.
2. **Users, Skills & Interests (`/api/v1/users`)** — Profile management, real database `completedProjectsCount`, skills CRUD, interests CRUD, `http://`/`https://` URL validation.
3. **Projects & Smart Matching (`/api/v1/projects`)** — Paginated search with allowlisted sort columns, CRUD, creator authorization, skill + interest weighted matching.
4. **Collaboration Requests (`/api/v1/collaborations`)** — Apply, accept/reject (auto-adds team member + notifies), cancel, sent/received lists.
5. **Teams (`/api/v1/teams`)** — Team rosters, my teams, manual member add/remove with creator/self checks.
6. **Tasks / Kanban (`/api/v1/tasks`)** — Project tasks CRUD, status transitions, team-member access checks, completion notifications.
7. **Peer Reviews (`/api/v1/reviews`)** — 1–5 star teammate reviews with strict verification that both reviewer and reviewee belong to the project team.
8. **Notifications (`/api/v1/notifications`)** — Fetch alerts, mark single/all read, unread count.
9. **Team Chat (`/api/v1/chat`)** — Project channels and direct message channels with participant/team membership enforcement.
10. **Shared Files (`/api/v1/files`)** — Team-scoped multipart upload, safe UUID storage with normalized path confinement, extension allowlist, attachment download (`nosniff` + `Content-Disposition`), uploader/creator delete.
11. **Mentor Supervision (`/api/v1/mentor`)** — Role-restricted (`ROLE_MENTOR` / `ROLE_ADMIN`) overview, project progress details, and team feedback notifications.
12. **Admin Console (`/api/v1/admin`)** — Role-restricted (`ROLE_ADMIN`) platform stats, user listing, role updates (blocks self-demotion), and project moderation.

---

## 3. Tooling, Database & Tests
- **PostgreSQL Schema & Seed Data:** Updated `schema.sql` and `data.sql` covering all 15 tables (including `user_interests`, `chat_channels`, `chat_channel_participants`, `chat_messages`, and `shared_files`).
- **Maven Wrapper:** Added `backend/mvnw`, `backend/mvnw.cmd`, and `backend/.mvn/wrapper/maven-wrapper.properties` (Maven 3.9.9, `only-script` mode).
- **Automated Tests (`backend/src/test/`):** Added H2 PostgreSQL-mode test profile plus `JwtTokenProviderTest`, `SecurityConfigTest`, `UserServiceImplTest`, `ReviewServiceImplTest`, `ChatServiceImplTest`, and `FileStorageServiceImplTest`.
- **Frontend API Layer:** Completed `src/services/backendApi.ts` (all 12 modules, in-memory JWT storage), `src/services/backendMappers.ts`, optional live-backend `syncFromBackend()` in `src/context/AppContext.tsx`, and `VITE_USE_BACKEND` / `VITE_BACKEND_URL` in root `.env.example`.

---

## 4. Verification Status & Known Limitations
- **React Frontend:** Verified with `compile_applet` and `lint_applet` (`tsc --noEmit`).
- **Java Spring Boot Backend:** This container does **not** have `java` or `mvn` installed, so backend compilation (`./mvnw test-compile`) and test execution (`./mvnw test`) must be run on a local machine with JDK 17+ and PostgreSQL 14+.
- **Local Demo Preview:** Root `.env.example` keeps `VITE_USE_BACKEND="false"` so the preview continues running smoothly on mock data until a live Spring Boot backend is started locally.
