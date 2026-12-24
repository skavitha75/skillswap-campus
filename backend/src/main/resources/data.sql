-- ==============================================================================
-- SkillSwap Campus - Seed Data for Local Development & Testing
-- Password for all seed users is: password123
-- BCrypt Hash: $2a$10$lDXBB.ek8PlWPUP7itvoTug4/R3lj8mlJpVAJgXrHhGroo5GE28DO
-- ==============================================================================

-- 1. Seed Users
INSERT INTO users (id, email, password, full_name, department, year_of_study, bio, avatar_url, github_url, linkedin_url, portfolio_url, role, created_at, updated_at)
VALUES 
(1, 'alex.chen@campus.edu', '$2a$10$lDXBB.ek8PlWPUP7itvoTug4/R3lj8mlJpVAJgXrHhGroo5GE28DO', 'Alex Chen', 'Computer Science', '3rd Year', 'Passionate full-stack developer and AI researcher eager to build impactful college capstone projects.', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'https://github.com/alexchen', 'https://linkedin.com/in/alexchen', 'https://alexchen.dev', 'ROLE_STUDENT', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 'priya.sharma@campus.edu', '$2a$10$lDXBB.ek8PlWPUP7itvoTug4/R3lj8mlJpVAJgXrHhGroo5GE28DO', 'Priya Sharma', 'Data Science & AI', '4th Year', 'NLP enthusiast and Python specialist. Looking for cross-functional teams building healthcare ML models.', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', 'https://github.com/priyasharma', 'https://linkedin.com/in/priyasharma', 'https://priyasharma.ai', 'ROLE_STUDENT', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 'marcus.vance@campus.edu', '$2a$10$lDXBB.ek8PlWPUP7itvoTug4/R3lj8mlJpVAJgXrHhGroo5GE28DO', 'Marcus Vance', 'Information Technology', '3rd Year', 'Cloud architect and backend ninja focused on Spring Boot microservices, Docker, and Kubernetes.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'https://github.com/marcusvance', 'https://linkedin.com/in/marcusvance', 'https://marcuscloud.io', 'ROLE_STUDENT', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 'sophia.rodriguez@campus.edu', '$2a$10$lDXBB.ek8PlWPUP7itvoTug4/R3lj8mlJpVAJgXrHhGroo5GE28DO', 'Sophia Rodriguez', 'Design & Media Arts', '2nd Year', 'UI/UX Designer who loves crafting design systems, Figma wireframes, and accessible user experiences.', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', 'https://github.com/sophiadesign', 'https://linkedin.com/in/sophiarodriguez', 'https://sophia.design', 'ROLE_STUDENT', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, 'dr.arun.kumar@campus.edu', '$2a$10$lDXBB.ek8PlWPUP7itvoTug4/R3lj8mlJpVAJgXrHhGroo5GE28DO', 'Dr. Arun Kumar', 'Computer Science & Engineering', 'Faculty Mentor', 'Associate Professor in Distributed Systems. Guiding final-year student innovation projects.', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', 'https://github.com/arunkumar', 'https://linkedin.com/in/arunkumar', 'https://faculty.campus.edu/arun', 'ROLE_MENTOR', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(6, 'admin@skillswap.campus.edu', '$2a$10$lDXBB.ek8PlWPUP7itvoTug4/R3lj8mlJpVAJgXrHhGroo5GE28DO', 'Campus System Admin', 'Academic Affairs & IT', 'Staff', 'Platform Administrator supervising student team formation and campus compliance.', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', 'https://github.com/skillswap-admin', 'https://linkedin.com/in/skillswap', 'https://admin.campus.edu', 'ROLE_ADMIN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- Reset users sequence to allow new registrations
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

-- 2. Seed Skills
INSERT INTO skills (id, user_id, name, category, proficiency_level, created_at)
VALUES
(1, 1, 'React', 'Frontend Development', 'EXPERT', CURRENT_TIMESTAMP),
(2, 1, 'TypeScript', 'Frontend Development', 'ADVANCED', CURRENT_TIMESTAMP),
(3, 1, 'Node.js', 'Backend Development', 'INTERMEDIATE', CURRENT_TIMESTAMP),
(4, 1, 'Tailwind CSS', 'UI/UX Design', 'EXPERT', CURRENT_TIMESTAMP),
(5, 2, 'Python', 'Machine Learning & AI', 'EXPERT', CURRENT_TIMESTAMP),
(6, 2, 'PyTorch', 'Machine Learning & AI', 'ADVANCED', CURRENT_TIMESTAMP),
(7, 2, 'Data Visualization', 'Data Science', 'INTERMEDIATE', CURRENT_TIMESTAMP),
(8, 3, 'Java', 'Backend Development', 'EXPERT', CURRENT_TIMESTAMP),
(9, 3, 'Spring Boot', 'Backend Development', 'EXPERT', CURRENT_TIMESTAMP),
(10, 3, 'PostgreSQL', 'Databases', 'ADVANCED', CURRENT_TIMESTAMP),
(11, 3, 'Docker', 'DevOps & Cloud', 'ADVANCED', CURRENT_TIMESTAMP),
(12, 4, 'Figma', 'UI/UX Design', 'EXPERT', CURRENT_TIMESTAMP),
(13, 4, 'Wireframing', 'UI/UX Design', 'EXPERT', CURRENT_TIMESTAMP),
(14, 4, 'User Research', 'UI/UX Design', 'ADVANCED', CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

SELECT setval('skills_id_seq', (SELECT MAX(id) FROM skills));

-- 3. Seed Projects
INSERT INTO projects (id, title, description, domain, status, max_team_size, current_team_size, deadline, creator_id, github_repo, demo_url, created_at, updated_at)
VALUES
(1, 'Autonomous Drone Navigation System', 'A real-time obstacle avoidance and path planning algorithm for surveillance and parcel delivery quadcopters using computer vision and edge computing.', 'Artificial Intelligence & Robotics', 'IN_PROGRESS', 4, 3, '2026-12-15', 1, 'https://github.com/alexchen/drone-nav', 'https://drone-nav.demo.app', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 'Smart Campus Energy Monitor', 'IoT-enabled telemetry dashboard tracking energy consumption across dormitory halls, laboratories, and lecture theaters with predictive peak-load alerts.', 'IoT & Smart Campus', 'OPEN', 4, 2, '2026-11-30', 3, 'https://github.com/marcusvance/campus-energy', 'https://energy.campus.edu', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 'Decentralized Student Credentials Ledger', 'A blockchain-based verification protocol issuing tamper-proof verifiable digital degrees, skill certifications, and academic transcripts on Polygon.', 'Blockchain & Web3', 'OPEN', 3, 1, '2027-01-20', 2, 'https://github.com/priyasharma/creds-ledger', 'https://creds.poly.network', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 'AI Mental Health Companion for College Students', 'A privacy-first mobile companion offering cognitive behavioral journaling prompts, mood tracking, and campus counseling triage.', 'Healthcare & Mobile', 'OPEN', 4, 1, '2026-12-01', 4, 'https://github.com/sophiadesign/mindful-campus', 'https://mindful.campus.edu', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

SELECT setval('projects_id_seq', (SELECT MAX(id) FROM projects));

-- 4. Seed Project Required Skills
INSERT INTO project_required_skills (project_id, skill_name)
VALUES
(1, 'Python'),
(1, 'PyTorch'),
(1, 'Computer Vision'),
(1, 'ROS'),
(2, 'Java'),
(2, 'Spring Boot'),
(2, 'PostgreSQL'),
(2, 'IoT & Hardware'),
(3, 'Solidity'),
(3, 'React'),
(3, 'Web3.js'),
(4, 'UI/UX Design'),
(4, 'React Native'),
(4, 'FastAPI')
ON CONFLICT (project_id, skill_name) DO NOTHING;

-- 5. Seed Teams
INSERT INTO teams (id, project_id, name, created_at)
VALUES
(1, 1, 'SkyWard Robotics Team', CURRENT_TIMESTAMP),
(2, 2, 'GreenCampus Energy Squad', CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

SELECT setval('teams_id_seq', (SELECT MAX(id) FROM teams));

-- 6. Seed Team Members
INSERT INTO team_members (id, team_id, user_id, role_in_team, joined_at)
VALUES
(1, 1, 1, 'LEADER', CURRENT_TIMESTAMP),
(2, 1, 2, 'AI & CV Engineer', CURRENT_TIMESTAMP),
(3, 1, 3, 'Backend & Cloud Lead', CURRENT_TIMESTAMP),
(4, 2, 3, 'LEADER', CURRENT_TIMESTAMP),
(5, 2, 4, 'UI/UX Lead', CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

SELECT setval('team_members_id_seq', (SELECT MAX(id) FROM team_members));

-- 7. Seed Collaboration Requests
INSERT INTO collaboration_requests (id, project_id, student_id, role_applied_for, message, status, created_at)
VALUES
(1, 2, 1, 'Frontend Engineer', 'Hi Marcus! I would love to build the interactive real-time telemetry dashboard in React for the Energy Monitor project.', 'PENDING', CURRENT_TIMESTAMP),
(2, 3, 3, 'Backend Architect', 'Hi Priya, I can handle the backend microservices, caching layer, and node indexing for the credentials ledger.', 'PENDING', CURRENT_TIMESTAMP),
(3, 1, 4, 'UI/UX Designer', 'Hey Alex, I submitted mockups for the pilot HUD and flight log interface!', 'ACCEPTED', CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

SELECT setval('collaboration_requests_id_seq', (SELECT MAX(id) FROM collaboration_requests));

-- 8. Seed Tasks
INSERT INTO tasks (id, project_id, title, description, status, priority, assignee_id, due_date, created_at, updated_at)
VALUES
(1, 1, 'Implement YOLOv8 Obstacle Detection', 'Integrate lightweight YOLO model on Raspberry Pi 4 edge module with OpenCV pipeline.', 'IN_PROGRESS', 'HIGH', 2, '2026-11-10', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(2, 1, 'Design Ground Control Station Web UI', 'Build telemetry HUD showing drone altitude, battery level, pitch/roll, and GPS coordinates.', 'TODO', 'MEDIUM', 1, '2026-11-18', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(3, 1, 'Setup Mavlink Communication Telemetry', 'Establish UDP stream bridging flight controller and cloud telemetry hub.', 'COMPLETED', 'HIGH', 3, '2026-10-20', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(4, 2, 'Design PostgreSQL Energy Timescale Schema', 'Create partitioned tables for hourly kilowatt readings across campus zones.', 'COMPLETED', 'HIGH', 3, '2026-10-25', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(5, 2, 'Develop Spring Boot Alerting Service', 'Trigger websocket and email notifications when dormitory energy exceeds allocated threshold.', 'IN_PROGRESS', 'MEDIUM', 3, '2026-11-12', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(6, 4, 'Conduct 15 Student Empathy Interviews', 'Gather qualitative insights on stress triggers during midterm and final exam weeks.', 'TODO', 'HIGH', 4, '2026-11-05', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

SELECT setval('tasks_id_seq', (SELECT MAX(id) FROM tasks));

-- 9. Seed Reviews
INSERT INTO reviews (id, project_id, reviewer_id, reviewee_id, rating, comment, created_at)
VALUES
(1, 1, 1, 2, 5, 'Priya is an exceptional AI engineer. Her computer vision models were optimized to run under 40ms on edge hardware!', CURRENT_TIMESTAMP),
(2, 1, 2, 1, 5, 'Alex is a fantastic team lead. Extremely organized, communicative, and supportive throughout our sprints.', CURRENT_TIMESTAMP),
(3, 1, 1, 3, 5, 'Marcus architected rock-solid backend microservices and handled Docker containerization flawlessly.', CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

SELECT setval('reviews_id_seq', (SELECT MAX(id) FROM reviews));

-- 10. Seed Notifications
INSERT INTO notifications (id, recipient_id, title, message, type, is_read, reference_id, created_at)
VALUES
(1, 1, 'Collaboration Accepted', 'Sophia Rodriguez accepted your invitation to join SkyWard Robotics Team as UI/UX Lead.', 'REQUEST', FALSE, 1, CURRENT_TIMESTAMP),
(2, 3, 'New Collaboration Request', 'Alex Chen sent a request to join Smart Campus Energy Monitor as Frontend Engineer.', 'REQUEST', FALSE, 1, CURRENT_TIMESTAMP),
(3, 1, 'Task Completed', 'Marcus Vance marked "Setup Mavlink Communication Telemetry" as Completed.', 'TASK', TRUE, 3, CURRENT_TIMESTAMP),
(4, 1, 'New Peer Review Received', 'Priya Sharma left a 5-star peer review on Autonomous Drone Navigation System.', 'REVIEW', FALSE, 2, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

SELECT setval('notifications_id_seq', COALESCE((SELECT MAX(id) FROM notifications), 1));

-- 11. Seed User Interests
INSERT INTO user_interests (user_id, interest_name)
VALUES
(1, 'Full-Stack Web Development'),
(1, 'Edge AI & Robotics'),
(2, 'Natural Language Processing'),
(2, 'Healthcare AI'),
(3, 'Cloud Architecture'),
(3, 'Distributed Systems'),
(4, 'Design Systems'),
(4, 'Mobile UX Research')
ON CONFLICT (user_id, interest_name) DO NOTHING;

-- 12. Seed Chat Channels
INSERT INTO chat_channels (id, name, type, project_id, created_at)
VALUES
(1, '#autonomous-drone-nav', 'PROJECT', 1, CURRENT_TIMESTAMP),
(2, '#smart-campus-energy', 'PROJECT', 2, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

SELECT setval('chat_channels_id_seq', COALESCE((SELECT MAX(id) FROM chat_channels), 1));

-- 13. Seed Chat Participants
INSERT INTO chat_channel_participants (channel_id, user_id)
VALUES
(1, 1),
(1, 2),
(1, 3),
(2, 3),
(2, 4)
ON CONFLICT (channel_id, user_id) DO NOTHING;

-- 14. Seed Chat Messages
INSERT INTO chat_messages (id, channel_id, sender_id, content, created_at)
VALUES
(1, 1, 1, 'Welcome to SkyWard Robotics! Let us review the obstacle detection sprint milestones today.', CURRENT_TIMESTAMP),
(2, 1, 2, 'YOLOv8 edge quantization is almost done—latency is down to 38ms on the Pi 4.', CURRENT_TIMESTAMP),
(3, 2, 3, 'PostgreSQL energy telemetry schema is ready for the dashboard integration.', CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

SELECT setval('chat_messages_id_seq', COALESCE((SELECT MAX(id) FROM chat_messages), 1));
