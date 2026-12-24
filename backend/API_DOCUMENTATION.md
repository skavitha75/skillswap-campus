# SkillSwap Campus — REST API Documentation

**Base URL:** `http://localhost:8080/api/v1`

All protected endpoints require the HTTP Authorization header:
```http
Authorization: Bearer <your_jwt_token>
```

---

## 1. Authentication & Account (`/api/v1/auth`)

### 1.1 Register Student
- **Endpoint:** `POST /api/v1/auth/register`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "student@campus.edu",
  "password": "password123",
  "fullName": "Jordan Rivera",
  "department": "Computer Science & Engineering",
  "yearOfStudy": "3rd Year"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIi...",
    "tokenType": "Bearer",
    "expiresIn": 86400000,
    "user": {
      "id": 7,
      "email": "student@campus.edu",
      "fullName": "Jordan Rivera",
      "department": "Computer Science & Engineering",
      "yearOfStudy": "3rd Year",
      "bio": null,
      "avatarUrl": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
      "githubUrl": null,
      "linkedinUrl": null,
      "portfolioUrl": null,
      "role": "ROLE_STUDENT",
      "skills": [],
      "averageRating": 5.0,
      "completedProjectsCount": 3,
      "createdAt": "2026-10-28T05:00:00"
    }
  },
  "timestamp": "2026-10-28T05:00:00"
}
```

### 1.2 Student Login
- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:**
```json
{
  "email": "alex.chen@campus.edu",
  "password": "password123"
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "expiresIn": 86400000,
    "user": {
      "id": 1,
      "email": "alex.chen@campus.edu",
      "fullName": "Alex Chen",
      "department": "Computer Science",
      "yearOfStudy": "3rd Year",
      "role": "ROLE_STUDENT"
    }
  }
}
```

### 1.3 Get Current Authenticated Profile
- **Endpoint:** `GET /api/v1/auth/me`
- **Access:** Authenticated

---

## 2. Student Profile & Skills (`/api/v1/users`)

### 2.1 Get My Profile
- **Endpoint:** `GET /api/v1/users/profile`
- **Access:** Authenticated

### 2.2 Update Profile
- **Endpoint:** `PUT /api/v1/users/profile`
- **Access:** Authenticated
- **Request Body:**
```json
{
  "fullName": "Alex Chen",
  "department": "Computer Science & AI",
  "yearOfStudy": "Final Year",
  "bio": "Building edge computer vision models and full-stack systems.",
  "githubUrl": "https://github.com/alexchen",
  "linkedinUrl": "https://linkedin.com/in/alexchen",
  "portfolioUrl": "https://alexchen.dev"
}
```

### 2.3 Add Skill to Profile
- **Endpoint:** `POST /api/v1/users/skills`
- **Access:** Authenticated
- **Request Body:**
```json
{
  "name": "Spring Boot",
  "category": "Backend Development",
  "proficiencyLevel": "ADVANCED"
}
```
*(Proficiency levels: `BEGINNER`, `INTERMEDIATE`, `ADVANCED`, `EXPERT`)*

### 2.4 Remove Skill
- **Endpoint:** `DELETE /api/v1/users/skills/{skillId}`
- **Access:** Authenticated

### 2.5 Discover Students / Teammates
- **Endpoint:** `GET /api/v1/users/students?skill=Python&department=Computer Science`
- **Access:** Public

---

## 3. Project Management (`/api/v1/projects`)

### 3.1 Browse & Search Projects (Paginated)
- **Endpoint:** `GET /api/v1/projects?search=drone&domain=Robotics&page=0&size=10&sortBy=createdAt&sortDir=desc`
- **Access:** Public
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": 1,
        "title": "Autonomous Drone Navigation System",
        "description": "Real-time obstacle avoidance and path planning algorithm for quadcopters.",
        "domain": "Artificial Intelligence & Robotics",
        "status": "IN_PROGRESS",
        "maxTeamSize": 4,
        "currentTeamSize": 3,
        "deadline": "2026-12-15",
        "creator": {
          "id": 1,
          "fullName": "Alex Chen",
          "email": "alex.chen@campus.edu"
        },
        "requiredSkills": ["Python", "PyTorch", "Computer Vision", "ROS"],
        "githubRepo": "https://github.com/alexchen/drone-nav",
        "demoUrl": "https://drone-nav.demo.app",
        "completedTasksCount": 1,
        "totalTasksCount": 3
      }
    ],
    "page": 0,
    "size": 10,
    "totalElements": 1,
    "totalPages": 1,
    "last": true
  }
}
```

### 3.2 Create Project
- **Endpoint:** `POST /api/v1/projects`
- **Access:** Authenticated
- **Request Body:**
```json
{
  "title": "Decentralized Campus Voting System",
  "description": "Zero-knowledge proof secured campus election polling platform.",
  "domain": "Blockchain & Cybersecurity",
  "maxTeamSize": 4,
  "deadline": "2026-12-20",
  "requiredSkills": ["Solidity", "React", "Node.js", "Cryptography"],
  "githubRepo": "https://github.com/student/campus-vote"
}
```

### 3.3 Update Project
- **Endpoint:** `PUT /api/v1/projects/{id}`
- **Access:** Project Creator only

### 3.4 Delete Project
- **Endpoint:** `DELETE /api/v1/projects/{id}`
- **Access:** Project Creator only

### 3.5 My Projects
- **Endpoint:** `GET /api/v1/projects/my-projects`
- **Access:** Authenticated

### 3.6 Smart Matches for Current Student
- **Endpoint:** `GET /api/v1/projects/matches`
- **Access:** Authenticated
- **Description:** Ranks open projects by compatibility with the student's listed skills.

---

## 4. Collaboration Requests (`/api/v1/collaborations`)

### 4.1 Apply to Join a Project
- **Endpoint:** `POST /api/v1/collaborations/apply`
- **Access:** Authenticated
- **Request Body:**
```json
{
  "projectId": 2,
  "roleAppliedFor": "Frontend Engineer",
  "message": "Hi! I have extensive React and Tailwind experience and would love to build the telemetry dashboard."
}
```

### 4.2 Respond to Collaboration Request (Accept / Reject)
- **Endpoint:** `PUT /api/v1/collaborations/{id}/respond`
- **Access:** Project Creator only
- **Request Body:**
```json
{
  "accept": true
}
```
*Accepting automatically creates a team member record, increments `currentTeamSize`, and sends a notification to the applicant!*

### 4.3 View Sent Requests
- **Endpoint:** `GET /api/v1/collaborations/sent`
- **Access:** Authenticated

### 4.4 View Received Requests for My Projects
- **Endpoint:** `GET /api/v1/collaborations/received`
- **Access:** Authenticated

### 4.5 Cancel Sent Request
- **Endpoint:** `POST /api/v1/collaborations/{id}/cancel`
- **Access:** Applicant only

---

## 5. Team Management (`/api/v1/teams`)

### 5.1 Get Team for Project
- **Endpoint:** `GET /api/v1/teams/project/{projectId}`
- **Access:** Authenticated

### 5.2 Get My Teams
- **Endpoint:** `GET /api/v1/teams/my-teams`
- **Access:** Authenticated

### 5.3 Add Team Member Manually
- **Endpoint:** `POST /api/v1/teams/{id}/members?userId=2&roleInTeam=Data%20Scientist`
- **Access:** Project Creator only

### 5.4 Remove Member or Leave Team
- **Endpoint:** `DELETE /api/v1/teams/{id}/members/{userId}`
- **Access:** Project Creator (to remove) or Member (to leave)

---

## 6. Kanban Sprint Task Management (`/api/v1/tasks`)

### 6.1 Get Project Tasks
- **Endpoint:** `GET /api/v1/tasks/project/{projectId}`
- **Access:** Authenticated

### 6.2 Create Task
- **Endpoint:** `POST /api/v1/tasks/project/{projectId}`
- **Access:** Team members only
- **Request Body:**
```json
{
  "title": "Design REST API Endpoints in Spring Boot",
  "description": "Implement DTOs, controllers, and Spring Security filters.",
  "status": "TODO",
  "priority": "HIGH",
  "assigneeId": 3,
  "dueDate": "2026-11-15"
}
```

### 6.3 Update Task
- **Endpoint:** `PUT /api/v1/tasks/{id}`
- **Access:** Team members only

### 6.4 Update Task Status (Kanban Drag & Drop)
- **Endpoint:** `PATCH /api/v1/tasks/{id}/status`
- **Access:** Team members only
- **Request Body:**
```json
{
  "status": "IN_PROGRESS"
}
```
*(Status values: `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED`)*

### 6.5 Delete Task
- **Endpoint:** `DELETE /api/v1/tasks/{id}`
- **Access:** Team members only

### 6.6 Tasks Assigned to Current User
- **Endpoint:** `GET /api/v1/tasks/my-assigned`
- **Access:** Authenticated

---

## 7. Peer Reviews & Ratings (`/api/v1/reviews`)

### 7.1 Submit Peer Review
- **Endpoint:** `POST /api/v1/reviews`
- **Access:** Authenticated
- **Request Body:**
```json
{
  "projectId": 1,
  "revieweeId": 2,
  "rating": 5,
  "comment": "Priya was prompt, wrote clean documentation, and delivered the ML models ahead of schedule!"
}
```

### 7.2 Get Project Reviews
- **Endpoint:** `GET /api/v1/reviews/project/{projectId}`
- **Access:** Public

### 7.3 Get Student's Peer Reviews
- **Endpoint:** `GET /api/v1/reviews/user/{userId}`
- **Access:** Public

---

## 8. Notifications (`/api/v1/notifications`)

### 8.1 Get Notifications
- **Endpoint:** `GET /api/v1/notifications`
- **Access:** Authenticated

### 8.2 Mark Single Notification as Read
- **Endpoint:** `PATCH /api/v1/notifications/{id}/read`
- **Access:** Authenticated

### 8.3 Mark All as Read
- **Endpoint:** `PATCH /api/v1/notifications/read-all`
- **Access:** Authenticated

### 8.4 Unread Notification Count
- **Endpoint:** `GET /api/v1/notifications/unread-count`
- **Access:** Authenticated

---

## 9. Student Interests (`/api/v1/users/interests`)

- `GET /api/v1/users/interests` — Get current student's interests (Authenticated)
- `POST /api/v1/users/interests` — Add interest `{ "name": "Edge AI" }` (Authenticated)
- `DELETE /api/v1/users/interests?name=Edge%20AI` — Remove interest (Authenticated)

---

## 10. Team Chat (`/api/v1/chat`)

- `GET /api/v1/chat/channels` — List current user's channels (Authenticated)
- `POST /api/v1/chat/channels/project/{projectId}` — Get or create project team channel (Team members only)
- `POST /api/v1/chat/channels/direct/{recipientId}` — Get or create direct message channel (Authenticated)
- `GET /api/v1/chat/channels/{channelId}/messages` — List channel messages (Participants only)
- `POST /api/v1/chat/channels/{channelId}/messages` — Send message `{ "content": "Hello team!" }` (Participants only)

---

## 11. Shared Files (`/api/v1/files`)

- `GET /api/v1/files/project/{projectId}` — List uploaded project files (Team members only)
- `POST /api/v1/files/project/{projectId}` — Upload file (`multipart/form-data`, field `file`, max 10MB, allowlisted extensions) (Team members only)
- `GET /api/v1/files/{fileId}/download` — Download file as attachment (Team members only)
- `DELETE /api/v1/files/{fileId}` — Delete file (Uploader or project creator only)

---

## 12. Mentor Supervision (`/api/v1/mentor`)

- `GET /api/v1/mentor/overview` — Project progress overview (`ROLE_MENTOR` or `ROLE_ADMIN`)
- `GET /api/v1/mentor/projects/{projectId}/progress` — Detailed tasks & reviews (`ROLE_MENTOR` or `ROLE_ADMIN`)
- `POST /api/v1/mentor/projects/{projectId}/feedback` — Send guidance notification `{ "message": "..." }` (`ROLE_MENTOR` or `ROLE_ADMIN`)

---

## 13. Administration (`/api/v1/admin`)

- `GET /api/v1/admin/stats` — Platform statistics (`ROLE_ADMIN` only)
- `GET /api/v1/admin/users` — List all users (`ROLE_ADMIN` only)
- `PATCH /api/v1/admin/users/{userId}/role` — Update role `{ "role": "ROLE_MENTOR" }` (`ROLE_ADMIN` only; cannot self-demote)
- `GET /api/v1/admin/projects?page=0&size=20` — Paginated project moderation list (`ROLE_ADMIN` only)
- `DELETE /api/v1/admin/projects/{projectId}` — Delete project (`ROLE_ADMIN` only)
