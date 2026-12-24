# SkillSwap Campus — Spring Boot 3.x Backend

A production-grade, secure REST API backend for **SkillSwap Campus: Skill-Based Student Project Collaboration and Team Formation Platform**, built with **Java 17, Spring Boot 3.3.4, Spring Data JPA, Spring Security, JWT (JJWT 0.12.6), and PostgreSQL**.

---

## 📁 Project Architecture & Package Structure

```
backend/
├── pom.xml                                      # Maven dependencies and build configuration
├── .env.example                                 # Environment variable template
├── API_DOCUMENTATION.md                         # Detailed REST API endpoint documentation
├── README.md                                    # This setup and integration guide
└── src/
    └── main/
        ├── resources/
        │   ├── application.properties           # Spring Boot configuration with env variables
        │   ├── schema.sql                       # Complete PostgreSQL DDL schema with constraints
        │   └── data.sql                         # Realistic campus test seed data (passwords: password123)
        └── java/com/skillswap/campus/
            ├── SkillswapCampusApplication.java  # Main application entry point
            ├── config/
            │   ├── SecurityConfig.java          # Spring Security 6 stateless JWT filter chain
            │   └── CorsConfig.java              # CORS configuration for React frontend
            ├── security/
            │   ├── JwtTokenProvider.java        # Token generation, parsing & validation
            │   ├── JwtAuthenticationFilter.java # Bearer token extraction filter
            │   ├── JwtAuthenticationEntryPoint.java # 401 Unauthorized JSON response
            │   ├── CustomUserDetailsService.java # Database-backed user loader
            │   └── UserPrincipal.java           # UserDetails principal wrapper
            ├── entity/                          # JPA Entities
            │   ├── User.java
            │   ├── Skill.java
            │   ├── Project.java
            │   ├── Team.java
            │   ├── TeamMember.java
            │   ├── CollaborationRequest.java
            │   ├── Task.java
            │   ├── Review.java
            │   ├── Notification.java
            │   └── enums/                       # Domain enums
            │       ├── Role.java
            │       ├── ProficiencyLevel.java
            │       ├── ProjectStatus.java
            │       ├── RequestStatus.java
            │       ├── TaskStatus.java
            │       ├── TaskPriority.java
            │       └── NotificationType.java
            ├── repository/                      # Spring Data JPA Repositories
            │   ├── UserRepository.java
            │   ├── SkillRepository.java
            │   ├── ProjectRepository.java
            │   ├── TeamRepository.java
            │   ├── TeamMemberRepository.java
            │   ├── CollaborationRequestRepository.java
            │   ├── TaskRepository.java
            │   ├── ReviewRepository.java
            │   └── NotificationRepository.java
            ├── service/                         # Service Layer Interfaces & Implementations
            │   ├── AuthService.java
            │   ├── UserService.java
            │   ├── ProjectService.java
            │   ├── CollaborationService.java
            │   ├── TeamService.java
            │   ├── TaskService.java
            │   ├── ReviewService.java
            │   ├── NotificationService.java
            │   └── impl/
            │       ├── AuthServiceImpl.java
            │       ├── UserServiceImpl.java
            │       ├── ProjectServiceImpl.java
            │       ├── CollaborationServiceImpl.java
            │       ├── TeamServiceImpl.java
            │       ├── TaskServiceImpl.java
            │       ├── ReviewServiceImpl.java
            │       └── NotificationServiceImpl.java
            ├── controller/                      # REST API Controllers
            │   ├── AuthController.java          # /api/v1/auth
            │   ├── UserController.java          # /api/v1/users
            │   ├── ProjectController.java       # /api/v1/projects
            │   ├── CollaborationController.java # /api/v1/collaborations
            │   ├── TeamController.java          # /api/v1/teams
            │   ├── TaskController.java          # /api/v1/tasks
            │   ├── ReviewController.java        # /api/v1/reviews
            │   └── NotificationController.java  # /api/v1/notifications
            ├── dto/                             # Data Transfer Objects (No entities exposed)
            │   ├── auth/                        # LoginRequest, RegisterRequest, AuthResponse
            │   ├── user/                        # UserProfileResponse, UpdateProfileRequest, SkillDto
            │   ├── project/                     # CreateProjectRequest, UpdateProjectRequest, ProjectResponse
            │   ├── collaboration/               # CreateCollabRequest, RespondCollabRequest, CollabRequestDto
            │   ├── team/                        # TeamResponse, TeamMemberDto
            │   ├── task/                        # CreateTaskRequest, UpdateTaskRequest, TaskDto
            │   ├── review/                      # CreateReviewRequest, ReviewDto
            │   ├── notification/                # NotificationDto
            │   └── common/                      # ApiResponse, PagedResponse
            └── exception/                       # Exception Handling
                ├── BadRequestException.java
                ├── ResourceNotFoundException.java
                ├── UnauthorizedException.java
                ├── ForbiddenException.java
                ├── ErrorResponse.java
                └── GlobalExceptionHandler.java  # Standardized REST error payloads
```

---

## 🛠️ 1. Prerequisites

Before running the backend, make sure you have the following installed on your machine:

1. **Java Development Kit (JDK 17 or higher)**
   - Download: [Oracle JDK 17](https://www.oracle.com/java/technologies/javase/jdk17-archive-downloads.html) or [Eclipse Temurin 17](https://adoptium.net/temurin/releases/?version=17)
   - Verify installation in terminal:
     ```bash
     java -version
     ```
2. **PostgreSQL Database (v14 or higher)**
   - Download: [PostgreSQL Official Installer](https://www.postgresql.org/download/)
   - Includes **pgAdmin 4** (graphical UI) and `psql` (command-line client).
3. **Maven (Optional if using IDE)**
   - Verify installation:
     ```bash
     mvn -version
     ```
4. **Visual Studio Code**
   - Install the **Extension Pack for Java** (by Microsoft) and **Spring Boot Extension Pack** (by VMware).

---

## 🗄️ 2. PostgreSQL Database Setup

### Step 2.1: Create the Database

Open your terminal or `psql` shell, log in as your `postgres` superuser, and create the database:

```sql
CREATE DATABASE skillswap_campus;
```

*(Alternatively, in **pgAdmin 4**, right-click `Databases` > `Create` > `Database...` and name it `skillswap_campus`)*.

### Step 2.2: Schema and Seed Data

The application includes `schema.sql` and `data.sql` inside `src/main/resources/`.
When you run the application, Spring Boot will automatically initialize the tables and seed test data.

If you prefer to run the scripts manually in `psql` or `pgAdmin Query Tool`:
```bash
psql -U postgres -d skillswap_campus -f src/main/resources/schema.sql
psql -U postgres -d skillswap_campus -f src/main/resources/data.sql
```

> **Default Seed Accounts:**
> All seed users have the password: **`password123`**
> - `alex.chen@campus.edu` (Student Leader)
> - `priya.sharma@campus.edu` (Data Science Student)
> - `marcus.vance@campus.edu` (Backend Lead Student)
> - `sophia.rodriguez@campus.edu` (UI/UX Designer Student)
> - `dr.arun.kumar@campus.edu` (Faculty Mentor)
> - `admin@skillswap.campus.edu` (Campus Administrator)

---

## ⚙️ 3. Environment Configuration

Export the required environment variables in your shell or IDE Run Configuration (Spring Boot does not auto-load `.env` files):

```bash
# On Linux / macOS (generate a fresh secret with: openssl rand -hex 32):
export DB_URL="jdbc:postgresql://localhost:5432/skillswap_campus"
export DB_USERNAME="postgres"
export DB_PASSWORD="your_postgres_password"
export JWT_SECRET="replace_with_a_secure_random_256_bit_secret_key"
export PORT="8080"
export UPLOAD_DIR="uploads"
```

```powershell
# On Windows (PowerShell):
$env:DB_URL="jdbc:postgresql://localhost:5432/skillswap_campus"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="your_postgres_password"
$env:JWT_SECRET="replace_with_a_secure_random_256_bit_secret_key"
$env:PORT="8080"
$env:UPLOAD_DIR="uploads"
```

Both `DB_PASSWORD` and `JWT_SECRET` are strictly required—the application will fail fast at startup if either is missing or if `JWT_SECRET` is shorter than 32 bytes.

---

## 🚀 4. How to Run the Spring Boot Application

### Option A: Running in VS Code
1. Open the `backend/` folder in Visual Studio Code (`File > Open Folder...`).
2. Wait for the Java Language Server to finish indexing the project.
3. Open `src/main/java/com/skillswap/campus/SkillswapCampusApplication.java`.
4. Click the **Run** button above `public static void main(String[] args)` or press `F5`.
5. Check the **Debug Console** or **Terminal** tab for the startup banner:
   ```
   =================================================
    SkillSwap Campus Backend started successfully!
    REST API accessible at: http://localhost:8080/api/v1
   =================================================
   ```

### Option B: Running from Terminal using the Maven Wrapper (No global Maven required)
Navigate to the `backend/` directory:
```bash
cd backend
# macOS / Linux
./mvnw clean spring-boot:run
# Windows
.\mvnw.cmd clean spring-boot:run
```

Run the automated JUnit / MockMvc test suite (uses an isolated in-memory H2 test database in PostgreSQL compatibility mode):
```bash
./mvnw test
```

To package a standalone `.jar` file:
```bash
./mvnw clean package
java -jar target/campus-backend-1.0.0.jar
```

---

## 🧪 5. Testing the REST APIs

You can test the endpoints using **Postman**, **Insomnia**, or **cURL**:

### 1. Test Login (Get JWT Token)
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "alex.chen@campus.edu", "password": "password123"}'
```

### 2. Browse Open Projects (Public)
```bash
curl -X GET "http://localhost:8080/api/v1/projects?page=0&size=5"
```

### 3. Get Authenticated Profile
```bash
curl -X GET http://localhost:8080/api/v1/users/profile \
  -H "Authorization: Bearer <PASTE_YOUR_JWT_TOKEN_HERE>"
```

### 4. Create a New Project
```bash
curl -X POST http://localhost:8080/api/v1/projects \
  -H "Authorization: Bearer <PASTE_YOUR_JWT_TOKEN_HERE>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Smart Solar Energy Tracker",
    "description": "IoT embedded solar panel dual-axis tracking system with cloud analytics.",
    "domain": "Renewable Energy & IoT",
    "maxTeamSize": 4,
    "deadline": "2026-12-30",
    "requiredSkills": ["Embedded C", "React", "Python"]
  }'
```

---

## 🔗 6. Connecting Your Existing React Frontend to the Backend

Your React frontend already includes a typed client for all 12 backend modules at `src/services/backendApi.ts` and DTO mappers at `src/services/backendMappers.ts`.

### Step 6.1: Enable Live Backend Mode in React `.env`
Add the following to the root `.env` or `.env.local` file (leave `VITE_USE_BACKEND="false"` to keep local demo mode active when the backend is stopped):
```env
VITE_USE_BACKEND="true"
VITE_BACKEND_URL="http://localhost:8080/api/v1"
```

### Step 6.2: Authentication Token Storage
`src/services/backendApi.ts` stores the Bearer JWT **in memory** during the active session rather than persisting it in `localStorage`. Call `authService.login(email, password)` (and then `syncFromBackend()` from `AppContext`) to load live PostgreSQL data into the UI.

---

## 🔒 7. Security Safeguards Implemented

1. **Stateless JWT Security & Fail-Fast Config:** Required `JWT_SECRET` (minimum 32 bytes) and `DB_PASSWORD` environment variables with no hardcoded fallbacks.
2. **Password Hashing:** `BCryptPasswordEncoder` hashes all user passwords before storage.
3. **Strict Route & Role Authorization:** Protected GET routes (`/auth/me`, `/users/profile`, `/projects/my-projects`, `/projects/matches`), team membership checks on tasks/reviews/chat/files, `ROLE_MENTOR`/`ROLE_ADMIN` gates on `/mentor/**`, and `ROLE_ADMIN` gates on `/admin/**`.
4. **Safe File Handling:** UUID storage filenames, normalized base-directory path checks, extension allowlisting, `nosniff`, and attachment download headers.
5. **Validated Inputs & Safe Errors:** Allowlisted sort columns, `http://`/`https://` URL checks, and structured JSON errors via `GlobalExceptionHandler` and Spring's `ObjectMapper`.
