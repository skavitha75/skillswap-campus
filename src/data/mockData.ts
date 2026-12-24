import avatarAlex from '../assets/images/avatar_alex_student_1798007942150.jpg';
import avatarMaya from '../assets/images/avatar_maya_student_1798007942282.jpg';
import avatarMarcus from '../assets/images/avatar_marcus_student_1798007942170.jpg';
import avatarDevin from '../assets/images/avatar_devin_student_1798007941657.jpg';
import avatarElena from '../assets/images/avatar_elena_student_1798007940316.jpg';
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
  UserSkill
} from '../types';

export const CURRENT_USER: StudentProfile = {
  id: 'usr-1',
  name: 'Alex Rivera',
  email: 'alex.rivera@campus.edu',
  avatar: avatarAlex,
  department: 'Computer Science & Engineering',
  academicYear: '4th Year / Senior',
  gpa: '3.86',
  bio: 'Senior undergrad fascinated by distributed systems and intuitive frontend design. Currently leading the EcoTrack campus sustainability capstone. Eager to collaborate on full-stack and React/TypeScript architectures.',
  location: 'North Campus Labs, Building C',
  availability: 'Available (15+ hrs/wk)',
  githubUrl: 'https://github.com/alexrivera-dev',
  linkedinUrl: 'https://linkedin.com/in/alex-rivera-student',
  portfolioUrl: 'https://alexrivera.work',
  interests: ['Full-Stack Development', 'Clean Tech', 'Human-Computer Interaction', 'Cloud Architectures', 'Open Source'],
  skills: [
    { id: 'sk-1', name: 'React', category: 'Frontend', level: 'Advanced', endorsements: 18 },
    { id: 'sk-2', name: 'TypeScript', category: 'Frontend', level: 'Advanced', endorsements: 14 },
    { id: 'sk-3', name: 'Tailwind CSS', category: 'Frontend', level: 'Expert', endorsements: 22 },
    { id: 'sk-4', name: 'Node.js', category: 'Backend', level: 'Intermediate', endorsements: 11 },
    { id: 'sk-5', name: 'PostgreSQL', category: 'Backend', level: 'Intermediate', endorsements: 9 },
    { id: 'sk-6', name: 'Docker', category: 'DevOps', level: 'Beginner', endorsements: 4 },
    { id: 'sk-7', name: 'UI Prototyping', category: 'Design', level: 'Intermediate', endorsements: 12 },
  ],
  completedProjectsCount: 5,
  rating: 4.9,
  reviewsCount: 14,
};

export const MOCK_STUDENTS: StudentProfile[] = [
  CURRENT_USER,
  {
    id: 'usr-2',
    name: 'Maya Chen',
    email: 'm.chen@campus.edu',
    avatar: avatarMaya,
    department: 'Artificial Intelligence & Data Science',
    academicYear: '3rd Year',
    gpa: '3.92',
    bio: 'Specializing in computer vision and conversational LLM pipelines. Looking for frontend collaborators to build real-world student interfaces for multimodal healthcare models.',
    location: 'Alan Turing AI Center, Room 204',
    availability: 'Available (15+ hrs/wk)',
    githubUrl: 'https://github.com/mayachen-ai',
    linkedinUrl: 'https://linkedin.com/in/maya-chen-ai',
    interests: ['Deep Learning', 'PyTorch', 'Computer Vision', 'Medical Imaging', 'Ethical AI'],
    skills: [
      { id: 'sk-8', name: 'Python', category: 'AI / ML', level: 'Expert', endorsements: 26 },
      { id: 'sk-9', name: 'PyTorch', category: 'AI / ML', level: 'Advanced', endorsements: 19 },
      { id: 'sk-10', name: 'FastAPI', category: 'Backend', level: 'Intermediate', endorsements: 12 },
      { id: 'sk-11', name: 'TensorFlow', category: 'AI / ML', level: 'Intermediate', endorsements: 10 },
      { id: 'sk-12', name: 'Scikit-Learn', category: 'Data Science', level: 'Advanced', endorsements: 17 },
    ],
    completedProjectsCount: 4,
    rating: 4.8,
    reviewsCount: 11,
  },
  {
    id: 'usr-3',
    name: 'Marcus Vance',
    email: 'marcus.v@campus.edu',
    avatar: avatarMarcus,
    department: 'Human-Centered Design & HCI',
    academicYear: '4th Year / Senior',
    gpa: '3.78',
    bio: 'UI/UX enthusiast focused on accessible micro-interactions, responsive design systems, and rapid user testing. Looking for a developer-led senior thesis capstone project.',
    location: 'Design Studio 4, Arts Annex',
    availability: 'Part-time (5-10 hrs/wk)',
    githubUrl: 'https://github.com/marcusvance',
    linkedinUrl: 'https://linkedin.com/in/marcus-vance-design',
    portfolioUrl: 'https://marcusvance.design',
    interests: ['Figma Design Systems', 'Accessibility (WCAG)', 'Interaction Design', 'Usability Audits'],
    skills: [
      { id: 'sk-13', name: 'Figma', category: 'Design', level: 'Expert', endorsements: 31 },
      { id: 'sk-14', name: 'Design Systems', category: 'Design', level: 'Advanced', endorsements: 23 },
      { id: 'sk-15', name: 'User Research', category: 'Design', level: 'Advanced', endorsements: 18 },
      { id: 'sk-16', name: 'Tailwind CSS', category: 'Frontend', level: 'Intermediate', endorsements: 15 },
      { id: 'sk-17', name: 'Wireframing', category: 'Design', level: 'Expert', endorsements: 25 },
    ],
    completedProjectsCount: 6,
    rating: 5.0,
    reviewsCount: 19,
  },
  {
    id: 'usr-4',
    name: 'Devin Thorne',
    email: 'd.thorne@campus.edu',
    avatar: avatarDevin,
    department: 'Electrical & Computer Engineering',
    academicYear: '4th Year / Senior',
    gpa: '3.81',
    bio: 'Embedded systems tinkerer with hands-on experience in ESP32, MQTT protocols, PCB design, and IoT mesh networks. Seeking React developers to build live monitoring dashboards.',
    location: 'Hardware Prototyping Bay 12',
    availability: 'Available (15+ hrs/wk)',
    githubUrl: 'https://github.com/devinthorne-iot',
    linkedinUrl: 'https://linkedin.com/in/devin-thorne',
    interests: ['Embedded C++', 'ESP32 / Arduino', 'IoT Telemetry', 'Robotics', 'Sensor Networks'],
    skills: [
      { id: 'sk-18', name: 'C / C++', category: 'Backend', level: 'Advanced', endorsements: 19 },
      { id: 'sk-19', name: 'Embedded Systems', category: 'IoT & Hardware', level: 'Expert', endorsements: 24 },
      { id: 'sk-20', name: 'MQTT', category: 'Backend', level: 'Intermediate', endorsements: 11 },
      { id: 'sk-21', name: 'Python', category: 'Backend', level: 'Intermediate', endorsements: 13 },
      { id: 'sk-22', name: 'Circuit Design', category: 'IoT & Hardware', level: 'Intermediate', endorsements: 9 },
    ],
    completedProjectsCount: 3,
    rating: 4.7,
    reviewsCount: 8,
  },
  {
    id: 'usr-5',
    name: 'Priya Sharma',
    email: 'priya.s@campus.edu',
    avatar: avatarElena,
    department: 'Software Engineering',
    academicYear: '3rd Year',
    gpa: '3.95',
    bio: 'Backend enthusiast dedicated to high-concurrency Go services, Kubernetes clustering, and Redis caching. Looking to join teams targeting national hackathons or capstone showcases.',
    location: 'Cloud Computing Lab, Room 102',
    availability: 'Available (15+ hrs/wk)',
    githubUrl: 'https://github.com/priyasharma-dev',
    linkedinUrl: 'https://linkedin.com/in/priya-sharma-swe',
    interests: ['Go (Golang)', 'Microservices', 'Distributed Databases', 'CI/CD Pipelines'],
    skills: [
      { id: 'sk-23', name: 'Go', category: 'Backend', level: 'Advanced', endorsements: 20 },
      { id: 'sk-24', name: 'Docker', category: 'DevOps', level: 'Advanced', endorsements: 16 },
      { id: 'sk-25', name: 'Kubernetes', category: 'DevOps', level: 'Intermediate', endorsements: 12 },
      { id: 'sk-26', name: 'PostgreSQL', category: 'Backend', level: 'Advanced', endorsements: 17 },
      { id: 'sk-27', name: 'Redis', category: 'Backend', level: 'Intermediate', endorsements: 14 },
    ],
    completedProjectsCount: 5,
    rating: 4.9,
    reviewsCount: 15,
  },
  {
    id: 'usr-6',
    name: 'Liam O’Connor',
    email: 'liam.oc@campus.edu',
    avatar: avatarMarcus,
    department: 'Mobile Computing & Interactive Media',
    academicYear: '2nd Year',
    gpa: '3.65',
    bio: 'Cross-platform mobile developer specializing in Flutter and React Native. Active hackathon competitor and enthusiast of mobile-first student campus utilities.',
    location: 'Innovation Hub, Floor 2',
    availability: 'Looking for Capstone',
    githubUrl: 'https://github.com/liam-mobile',
    linkedinUrl: 'https://linkedin.com/in/liam-oconnor-app',
    interests: ['Flutter', 'React Native', 'Mobile UX', 'Firebase', 'State Management'],
    skills: [
      { id: 'sk-28', name: 'Flutter', category: 'Mobile', level: 'Advanced', endorsements: 15 },
      { id: 'sk-29', name: 'React Native', category: 'Mobile', level: 'Intermediate', endorsements: 12 },
      { id: 'sk-30', name: 'Dart', category: 'Mobile', level: 'Advanced', endorsements: 14 },
      { id: 'sk-31', name: 'Firebase', category: 'Backend', level: 'Intermediate', endorsements: 10 },
    ],
    completedProjectsCount: 2,
    rating: 4.6,
    reviewsCount: 6,
  },
  {
    id: 'usr-7',
    name: 'Sofia Rodriguez',
    email: 'sofia.r@campus.edu',
    avatar: avatarMaya,
    department: 'Cybersecurity & Information Assurance',
    academicYear: '4th Year / Senior',
    gpa: '3.88',
    bio: 'Penetration testing enthusiast, CTF player, and security auditor. Excited to help student projects harden their auth systems, API endpoints, and database models.',
    location: 'Cyber Defense Lab 301',
    availability: 'Part-time (5-10 hrs/wk)',
    githubUrl: 'https://github.com/sofiarodriguez-sec',
    linkedinUrl: 'https://linkedin.com/in/sofia-rodriguez-cyber',
    interests: ['Application Security', 'OAuth2 & OIDC', 'OWASP Top 10', 'Zero-Trust Architecture'],
    skills: [
      { id: 'sk-32', name: 'Penetration Testing', category: 'Cybersecurity', level: 'Advanced', endorsements: 18 },
      { id: 'sk-33', name: 'Network Security', category: 'Cybersecurity', level: 'Advanced', endorsements: 15 },
      { id: 'sk-34', name: 'Python', category: 'Backend', level: 'Advanced', endorsements: 16 },
      { id: 'sk-35', name: 'Linux Hardening', category: 'DevOps', level: 'Intermediate', endorsements: 11 },
    ],
    completedProjectsCount: 4,
    rating: 4.8,
    reviewsCount: 12,
  }
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    title: 'EcoTrack: Campus Sustainability & Waste Audit Platform',
    tagline: 'Real-time telemetry and waste-sorting intelligence for university facilities.',
    description: 'EcoTrack is an end-to-end sustainability monitoring solution connecting hardware weighing stations with a student dashboard. It tracks dining hall food waste, recyclable bins, and greenhouse gas metrics across all 14 campus residence halls.',
    category: 'Web Development',
    leadId: 'usr-1',
    leadName: 'Alex Rivera',
    leadAvatar: avatarAlex,
    leadDepartment: 'Computer Science & Engineering',
    status: 'In Progress',
    maxTeamSize: 4,
    members: [
      {
        studentId: 'usr-1',
        name: 'Alex Rivera',
        avatar: avatarAlex,
        role: 'Team Lead & Frontend Developer',
        department: 'Computer Science',
        joinedAt: 'Oct 01, 2026',
        isLead: true,
      },
      {
        studentId: 'usr-3',
        name: 'Marcus Vance',
        avatar: avatarMarcus,
        role: 'UI/UX & Accessibility Lead',
        department: 'Human-Centered Design',
        joinedAt: 'Oct 05, 2026',
      },
      {
        studentId: 'usr-4',
        name: 'Devin Thorne',
        avatar: avatarDevin,
        role: 'IoT Firmware & Hardware Lead',
        department: 'Electrical Engineering',
        joinedAt: 'Oct 08, 2026',
      }
    ],
    requiredSkills: [
      { name: 'React', level: 'Advanced' },
      { name: 'TypeScript', level: 'Intermediate' },
      { name: 'FastAPI', level: 'Intermediate' },
      { name: 'PostgreSQL', level: 'Intermediate' }
    ],
    openRoles: ['Backend Data Engineer', 'QA & Test Specialist'],
    deadline: 'Dec 15, 2026',
    createdAt: 'Oct 01, 2026',
    githubRepo: 'https://github.com/campus-sustainability/ecotrack',
    isBookmarked: true,
    deliverables: [
      'Interactive React telemetry dashboard with live chart feeds',
      'ESP32 sensor node transmitting MQTT payloads over campus WiFi',
      'PostgreSQL data pipeline with automated hourly aggregations',
      'Final capstone technical report and demonstration video'
    ],
    milestones: [
      { id: 'm-1', title: 'Architecture spec & schema approval', dueDate: 'Oct 15, 2026', completed: true },
      { id: 'm-2', title: 'Sensor prototype integration with MQTT', dueDate: 'Nov 05, 2026', completed: true },
      { id: 'm-3', title: 'Frontend dashboard & real-time analytics', dueDate: 'Nov 25, 2026', completed: false },
      { id: 'm-4', title: 'Campus pilot test across 3 dining facilities', dueDate: 'Dec 10, 2026', completed: false },
    ]
  },
  {
    id: 'proj-2',
    title: 'MedVision: Multimodal Chest X-Ray Diagnostic Assistant',
    tagline: 'Deep learning pipeline assisting radiology students with anomaly heatmaps.',
    description: 'An AI-powered diagnostic training tool leveraging vision transformers to analyze de-identified chest radiographs. The platform highlights pneumonia and atelectasis regions with Grad-CAM overlays to assist medical trainees.',
    category: 'Machine Learning',
    leadId: 'usr-2',
    leadName: 'Maya Chen',
    leadAvatar: avatarMaya,
    leadDepartment: 'Artificial Intelligence & Data Science',
    status: 'Recruiting',
    maxTeamSize: 4,
    members: [
      {
        studentId: 'usr-2',
        name: 'Maya Chen',
        avatar: avatarMaya,
        role: 'AI / Model Lead',
        department: 'AI & Data Science',
        joinedAt: 'Sep 28, 2026',
        isLead: true,
      }
    ],
    requiredSkills: [
      { name: 'Python', level: 'Expert' },
      { name: 'PyTorch', level: 'Advanced' },
      { name: 'React', level: 'Intermediate' },
      { name: 'FastAPI', level: 'Intermediate' }
    ],
    openRoles: ['Frontend Developer', 'Clinical Data Pipeline Engineer', 'UI/UX Designer'],
    deadline: 'Jan 20, 2027',
    createdAt: 'Sep 28, 2026',
    githubRepo: 'https://github.com/medvision-team/chest-xray-ai',
    isBookmarked: false,
    deliverables: [
      'Pretrained ViT model with AUC > 0.92 on ChestX-ray14 dataset',
      'Web-based DICOM viewer with interactive confidence sliders',
      'HIPAA-compliant mock data handling guidelines'
    ],
    milestones: [
      { id: 'm-201', title: 'Model fine-tuning and validation', dueDate: 'Nov 12, 2026', completed: false },
      { id: 'm-202', title: 'API gateway development', dueDate: 'Dec 01, 2026', completed: false },
      { id: 'm-203', title: 'React frontend clinical workstation', dueDate: 'Dec 22, 2026', completed: false }
    ]
  },
  {
    id: 'proj-3',
    title: 'StudySync: Micro-Study Group Matching & Room Booking',
    tagline: 'Frictionless peer study rooms and collaborative whiteboard scheduling.',
    description: 'Designed to solve library seat contention and peer cram session discovery. Students match on syllabus topics, upcoming exam dates, and study styles, reserving synchronized study pods across campus libraries.',
    category: 'Mobile App',
    leadId: 'usr-6',
    leadName: 'Liam O’Connor',
    leadAvatar: avatarMarcus,
    leadDepartment: 'Mobile Computing',
    status: 'Recruiting',
    maxTeamSize: 3,
    members: [
      {
        studentId: 'usr-6',
        name: 'Liam O’Connor',
        avatar: avatarMarcus,
        role: 'Mobile Architect',
        department: 'Mobile Computing',
        joinedAt: 'Oct 10, 2026',
        isLead: true,
      }
    ],
    requiredSkills: [
      { name: 'Flutter', level: 'Advanced' },
      { name: 'Firebase', level: 'Intermediate' },
      { name: 'UI Prototyping', level: 'Intermediate' }
    ],
    openRoles: ['Backend Integrations Lead', 'Product Designer'],
    deadline: 'Nov 30, 2026',
    createdAt: 'Oct 10, 2026',
    isBookmarked: true,
    deliverables: [
      'iOS & Android native builds via Flutter',
      'QR code check-in kiosk interface for library rooms',
      'Calendar synchronization via iCal / Google Calendar protocol'
    ]
  },
  {
    id: 'proj-4',
    title: 'ZeroShield: Campus Network Vulnerability Assessment Sandbox',
    tagline: 'Automated vulnerability scanning and security posture auditing for student lab servers.',
    description: 'An educational red-team / blue-team training platform allowing cyber students to safely audit mock infrastructure, simulate MITRE ATT&CK techniques, and generate remediation reports.',
    category: 'Cybersecurity',
    leadId: 'usr-7',
    leadName: 'Sofia Rodriguez',
    leadAvatar: avatarMaya,
    leadDepartment: 'Cybersecurity',
    status: 'In Progress',
    maxTeamSize: 4,
    members: [
      {
        studentId: 'usr-7',
        name: 'Sofia Rodriguez',
        avatar: avatarMaya,
        role: 'Security Engineer & Team Lead',
        department: 'Cybersecurity',
        joinedAt: 'Sep 15, 2026',
        isLead: true,
      },
      {
        studentId: 'usr-5',
        name: 'Priya Sharma',
        avatar: avatarElena,
        role: 'Distributed Systems & Go Developer',
        department: 'Software Engineering',
        joinedAt: 'Sep 20, 2026',
      }
    ],
    requiredSkills: [
      { name: 'Penetration Testing', level: 'Advanced' },
      { name: 'Go', level: 'Intermediate' },
      { name: 'Docker', level: 'Intermediate' },
      { name: 'React', level: 'Beginner' }
    ],
    openRoles: ['Dashboard UI Developer', 'Threat Modeling Analyst'],
    deadline: 'Feb 15, 2027',
    createdAt: 'Sep 15, 2026',
    isBookmarked: false,
    deliverables: [
      'Containerized mock vulnerable web targets (Docker-in-Docker)',
      'Automated vulnerability reporter with CVSS v3.1 scoring',
      'Web-based remediation dashboard'
    ]
  },
  {
    id: 'proj-5',
    title: 'AuraGrid: Decentralized Micro-Energy Exchange',
    tagline: 'Peer-to-peer renewable energy trading model for smart campus buildings.',
    description: 'Simulates solar microgeneration between campus residence halls. Solar rooftop output is modeled with smart contracts ensuring fair kilowatt exchange credits without centralized utility fees.',
    category: 'Blockchain',
    leadId: 'usr-5',
    leadName: 'Priya Sharma',
    leadAvatar: avatarElena,
    leadDepartment: 'Software Engineering',
    status: 'Recruiting',
    maxTeamSize: 4,
    members: [
      {
        studentId: 'usr-5',
        name: 'Priya Sharma',
        avatar: avatarElena,
        role: 'Systems Architect',
        department: 'Software Engineering',
        joinedAt: 'Oct 02, 2026',
        isLead: true,
      }
    ],
    requiredSkills: [
      { name: 'Go', level: 'Advanced' },
      { name: 'PostgreSQL', level: 'Intermediate' },
      { name: 'React', level: 'Intermediate' }
    ],
    openRoles: ['Solidity Smart Contract Developer', 'Frontend UI Engineer'],
    deadline: 'Mar 01, 2027',
    createdAt: 'Oct 02, 2026',
    isBookmarked: false,
    deliverables: [
      'Simulated EV charging station energy marketplace',
      'Hardhat smart contract test suite with 98% coverage',
      'Interactive student energy ledger portal'
    ]
  }
];

export const MOCK_REQUESTS: CollaborationRequest[] = [
  {
    id: 'req-1',
    type: 'join',
    projectId: 'proj-1',
    projectTitle: 'EcoTrack: Campus Sustainability & Waste Audit Platform',
    senderId: 'usr-5',
    senderName: 'Priya Sharma',
    senderAvatar: avatarElena,
    senderDepartment: 'Software Engineering',
    senderYear: '3rd Year',
    senderSkills: ['Go', 'PostgreSQL', 'Docker', 'Redis'],
    receiverId: 'usr-1',
    receiverName: 'Alex Rivera',
    roleRequested: 'Backend Data Engineer',
    message: 'Hey Alex! I saw your post looking for a backend data engineer for EcoTrack. I have substantial experience with high-throughput PostgreSQL ingestion pipelines and would love to build the automated metrics aggregation service.',
    status: 'Pending',
    createdAt: 'Yesterday at 3:15 PM'
  },
  {
    id: 'req-2',
    type: 'invite',
    projectId: 'proj-2',
    projectTitle: 'MedVision: Multimodal Chest X-Ray Diagnostic Assistant',
    senderId: 'usr-2',
    senderName: 'Maya Chen',
    senderAvatar: avatarMaya,
    senderDepartment: 'AI & Data Science',
    senderYear: '3rd Year',
    senderSkills: ['Python', 'PyTorch', 'FastAPI'],
    receiverId: 'usr-1',
    receiverName: 'Alex Rivera',
    roleRequested: 'Frontend Lead',
    message: 'Hi Alex! Your portfolio of interactive React dashboards is stellar. We need a frontend developer to create an intuitive DICOM image viewer and confidence score sliders for MedVision. Would you like to join as our frontend architect?',
    status: 'Pending',
    createdAt: '2 days ago'
  },
  {
    id: 'req-3',
    type: 'join',
    projectId: 'proj-1',
    projectTitle: 'EcoTrack: Campus Sustainability & Waste Audit Platform',
    senderId: 'usr-6',
    senderName: 'Liam O’Connor',
    senderAvatar: avatarMarcus,
    senderDepartment: 'Mobile Computing',
    senderYear: '2nd Year',
    senderSkills: ['Flutter', 'React Native'],
    receiverId: 'usr-1',
    receiverName: 'Alex Rivera',
    roleRequested: 'Mobile App Contributor',
    message: 'Hi Alex, I can package a companion mobile barcode scanner for EcoTrack so campus dining staff can quickly log food containers.',
    status: 'Accepted',
    createdAt: '5 days ago'
  },
  {
    id: 'req-4',
    type: 'join',
    projectId: 'proj-4',
    projectTitle: 'ZeroShield: Campus Network Vulnerability Assessment Sandbox',
    senderId: 'usr-1',
    senderName: 'Alex Rivera',
    senderAvatar: avatarAlex,
    senderDepartment: 'Computer Science',
    senderYear: '4th Year / Senior',
    senderSkills: ['React', 'TypeScript', 'Tailwind CSS'],
    receiverId: 'usr-7',
    receiverName: 'Sofia Rodriguez',
    roleRequested: 'Dashboard UI Developer',
    message: 'Hi Sofia, I would love to contribute 5-8 hours a week to make ZeroShield’s telemetry reports interactive and clean for demo day.',
    status: 'Pending',
    createdAt: '3 days ago'
  }
];

export const MOCK_TASKS: KanbanTask[] = [
  {
    id: 'tsk-1',
    projectId: 'proj-1',
    projectTitle: 'EcoTrack',
    title: 'Finalize real-time WebSocket sensor stream UI',
    description: 'Implement line graph with threshold alert overlays when food waste bin exceeds 80% volume capacity.',
    status: 'in_progress',
    priority: 'High',
    assigneeId: 'usr-1',
    assigneeName: 'Alex Rivera',
    assigneeAvatar: avatarAlex,
    dueDate: 'Nov 02, 2026',
    tags: ['Frontend', 'Charts', 'UX']
  },
  {
    id: 'tsk-2',
    projectId: 'proj-1',
    projectTitle: 'EcoTrack',
    title: 'Calibrate load-cell tare offsets on Hardware Station Beta',
    description: 'Connect ESP32 serial monitor and verify zero-weight equilibrium after 50 continuous weigh cycles.',
    status: 'in_progress',
    priority: 'Urgent',
    assigneeId: 'usr-4',
    assigneeName: 'Devin Thorne',
    assigneeAvatar: avatarDevin,
    dueDate: 'Oct 30, 2026',
    tags: ['Hardware', 'ESP32', 'Firmware']
  },
  {
    id: 'tsk-3',
    projectId: 'proj-1',
    projectTitle: 'EcoTrack',
    title: 'Audit color contrast & keyboard focus states (WCAG AA)',
    description: 'Verify all interactive controls pass 4.5:1 ratio and tab indexes do not jump unexpectedly.',
    status: 'todo',
    priority: 'Medium',
    assigneeId: 'usr-3',
    assigneeName: 'Marcus Vance',
    assigneeAvatar: avatarMarcus,
    dueDate: 'Nov 06, 2026',
    tags: ['Design', 'Accessibility']
  },
  {
    id: 'tsk-4',
    projectId: 'proj-1',
    projectTitle: 'EcoTrack',
    title: 'Configure automated database backup cron job',
    description: 'Set up pg_dump routine with local file compression and error notification alert.',
    status: 'todo',
    priority: 'Low',
    dueDate: 'Nov 10, 2026',
    tags: ['DevOps', 'PostgreSQL']
  },
  {
    id: 'tsk-5',
    projectId: 'proj-1',
    projectTitle: 'EcoTrack',
    title: 'Define system architecture RFC and ERD diagram',
    description: 'Complete entity relationship diagrams for students, sensors, logs, and facility metrics.',
    status: 'done',
    priority: 'High',
    assigneeId: 'usr-1',
    assigneeName: 'Alex Rivera',
    assigneeAvatar: avatarAlex,
    dueDate: 'Oct 15, 2026',
    tags: ['Documentation', 'Architecture']
  },
  {
    id: 'tsk-6',
    projectId: 'proj-1',
    projectTitle: 'EcoTrack',
    title: 'Initial ESP32 Wi-Fi captive portal setup',
    description: 'Allow lab assistants to provision sensor nodes on campus enterprise Wi-Fi using smartphone hotspot.',
    status: 'done',
    priority: 'Medium',
    assigneeId: 'usr-4',
    assigneeName: 'Devin Thorne',
    assigneeAvatar: avatarDevin,
    dueDate: 'Oct 20, 2026',
    tags: ['IoT', 'Networking']
  }
];

export const MOCK_CHANNELS: ChatChannel[] = [
  {
    id: 'chan-1',
    name: '#ecotrack-core',
    type: 'project',
    projectId: 'proj-1',
    participantIds: ['usr-1', 'usr-3', 'usr-4'],
    lastMessage: 'Devin: Just pushed the MQTT calibration logs to GitHub.',
    lastMessageTime: '10:42 AM',
    unreadCount: 2,
  },
  {
    id: 'chan-2',
    name: 'Maya Chen',
    type: 'direct',
    participantIds: ['usr-1', 'usr-2'],
    lastMessage: 'Let me know if you want to preview the ViT demo this Thursday!',
    lastMessageTime: 'Yesterday',
    unreadCount: 1,
  },
  {
    id: 'chan-3',
    name: 'Marcus Vance',
    type: 'direct',
    participantIds: ['usr-1', 'usr-3'],
    lastMessage: 'Updated the high-contrast palette tokens in Figma.',
    lastMessageTime: 'Oct 24',
    unreadCount: 0,
  }
];

export const MOCK_MESSAGES: Record<string, ChatMessage[]> = {
  'chan-1': [
    {
      id: 'msg-1',
      channelId: 'chan-1',
      senderId: 'usr-3',
      senderName: 'Marcus Vance',
      senderAvatar: avatarMarcus,
      content: 'Morning team! I have updated the design tokens in Figma for the dining hall dashboard cards. The contrast is now WCAG AAA compliant.',
      timestamp: 'Yesterday at 9:15 AM'
    },
    {
      id: 'msg-2',
      channelId: 'chan-1',
      senderId: 'usr-1',
      senderName: 'Alex Rivera',
      senderAvatar: avatarAlex,
      content: 'Awesome Marcus, looks super clean. Devin, how did the sensor stress test go with the load cells yesterday?',
      timestamp: 'Yesterday at 9:40 AM'
    },
    {
      id: 'msg-3',
      channelId: 'chan-1',
      senderId: 'usr-4',
      senderName: 'Devin Thorne',
      senderAvatar: avatarDevin,
      content: 'Station Beta stayed rock solid through 50 continuous weight cycles. We noticed about a 2-gram drift after 4 hours, which we can easily zero out in software.',
      timestamp: 'Yesterday at 10:12 AM'
    },
    {
      id: 'msg-4',
      channelId: 'chan-1',
      senderId: 'usr-4',
      senderName: 'Devin Thorne',
      senderAvatar: avatarDevin,
      content: 'Just pushed the MQTT calibration logs to GitHub repo.',
      timestamp: '10:42 AM'
    }
  ],
  'chan-2': [
    {
      id: 'msg-201',
      channelId: 'chan-2',
      senderId: 'usr-2',
      senderName: 'Maya Chen',
      senderAvatar: avatarMaya,
      content: 'Hey Alex! Hope your capstone prep is going well. We are finalizing the MedVision team roster.',
      timestamp: '2 days ago'
    },
    {
      id: 'msg-202',
      channelId: 'chan-2',
      senderId: 'usr-1',
      senderName: 'Alex Rivera',
      senderAvatar: avatarAlex,
      content: 'Hey Maya! Thanks for reaching out. The project scope looks super impressive.',
      timestamp: 'Yesterday at 2:00 PM'
    },
    {
      id: 'msg-203',
      channelId: 'chan-2',
      senderId: 'usr-2',
      senderName: 'Maya Chen',
      senderAvatar: avatarMaya,
      content: 'Let me know if you want to preview the ViT demo this Thursday! We can do a quick screen share.',
      timestamp: 'Yesterday at 4:30 PM'
    }
  ]
};

export const MOCK_FILES: SharedFile[] = [
  {
    id: 'f-1',
    projectId: 'proj-1',
    name: 'EcoTrack_System_Architecture_v2.pdf',
    size: '3.4 MB',
    type: 'PDF',
    uploadedBy: 'usr-1',
    uploadedByName: 'Alex Rivera',
    uploadedAt: 'Oct 16, 2026',
    downloadUrl: '#'
  },
  {
    id: 'f-2',
    projectId: 'proj-1',
    name: 'Hardware_BOM_and_Schematic.zip',
    size: '12.8 MB',
    type: 'ZIP',
    uploadedBy: 'usr-4',
    uploadedByName: 'Devin Thorne',
    uploadedAt: 'Oct 21, 2026',
    downloadUrl: '#'
  },
  {
    id: 'f-3',
    projectId: 'proj-1',
    name: 'User_Testing_Protocols_and_Feedback.docx',
    size: '1.1 MB',
    type: 'DOCX',
    uploadedBy: 'usr-3',
    uploadedByName: 'Marcus Vance',
    uploadedAt: 'Oct 23, 2026',
    downloadUrl: '#'
  },
  {
    id: 'f-4',
    projectId: 'proj-1',
    name: 'Campus_Dining_Hall_Zone_Map.png',
    size: '4.7 MB',
    type: 'IMAGE',
    uploadedBy: 'usr-1',
    uploadedByName: 'Alex Rivera',
    uploadedAt: 'Oct 25, 2026',
    downloadUrl: '#'
  }
];

export const MOCK_REVIEWS: PeerReview[] = [
  {
    id: 'rev-1',
    projectId: 'proj-1',
    projectTitle: 'EcoTrack',
    reviewerId: 'usr-3',
    reviewerName: 'Marcus Vance',
    reviewerAvatar: avatarMarcus,
    revieweeId: 'usr-1',
    revieweeName: 'Alex Rivera',
    rating: 5,
    comment: 'Exceptional team lead and frontend engineer. Alex translates complex design wireframes into responsive, fluid React components with clean state management and zero layout defects.',
    strengths: ['Code quality', 'Punctuality', 'Clear communication', 'Responsive UI'],
    improvements: 'None! Kept our weekly sprint meetings focused and productive.',
    createdAt: 'Oct 22, 2026'
  },
  {
    id: 'rev-2',
    projectId: 'proj-1',
    projectTitle: 'EcoTrack',
    reviewerId: 'usr-4',
    reviewerName: 'Devin Thorne',
    reviewerAvatar: avatarDevin,
    revieweeId: 'usr-1',
    revieweeName: 'Alex Rivera',
    rating: 5,
    comment: 'Great collaborator who takes the time to understand the hardware constraints. Built mock API endpoints early so I could test firmware endpoints smoothly.',
    strengths: ['Technical leadership', 'System design', 'Supportive teammate'],
    improvements: 'Could document WebSocket event payload types slightly earlier in the wiki.',
    createdAt: 'Oct 24, 2026'
  },
  {
    id: 'rev-3',
    projectId: 'proj-4',
    projectTitle: 'ZeroShield',
    reviewerId: 'usr-7',
    reviewerName: 'Sofia Rodriguez',
    reviewerAvatar: avatarMaya,
    revieweeId: 'usr-5',
    revieweeName: 'Priya Sharma',
    rating: 5,
    comment: 'Priya designed a robust, leak-free containerized network sandboxing environment. Highly skilled in Go and concurrency.',
    strengths: ['Performance tuning', 'Reliability', 'Deep systems knowledge'],
    improvements: 'Keep writing detailed inline Godoc comments.',
    createdAt: 'Oct 18, 2026'
  }
];

export const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'New Collaboration Request',
    message: 'Priya Sharma requested to join EcoTrack as Backend Data Engineer.',
    type: 'request',
    link: '/requests',
    read: false,
    createdAt: '15 mins ago'
  },
  {
    id: 'notif-2',
    title: 'Project Invitation',
    message: 'Maya Chen invited you to join MedVision as Frontend Lead.',
    type: 'request',
    link: '/requests',
    read: false,
    createdAt: '2 hours ago'
  },
  {
    id: 'notif-3',
    title: 'Task Status Updated',
    message: 'Devin Thorne moved "Calibrate load-cell tare offsets" to In Progress.',
    type: 'task',
    link: '/tasks',
    read: true,
    createdAt: 'Yesterday'
  },
  {
    id: 'notif-4',
    title: 'Milestone Approaching',
    message: 'EcoTrack milestone "Frontend dashboard & analytics" is due in 3 weeks.',
    type: 'project',
    link: '/projects/proj-1',
    read: true,
    createdAt: '2 days ago'
  },
  {
    id: 'notif-5',
    title: 'Peer Review Received',
    message: 'Marcus Vance submitted a 5-star peer evaluation for your work on EcoTrack.',
    type: 'review',
    link: '/reviews',
    read: true,
    createdAt: '5 days ago'
  }
];

export const ALL_SKILLS_CATALOG: { name: string; category: UserSkill['category'] }[] = [
  { name: 'React', category: 'Frontend' },
  { name: 'TypeScript', category: 'Frontend' },
  { name: 'JavaScript', category: 'Frontend' },
  { name: 'Tailwind CSS', category: 'Frontend' },
  { name: 'Next.js', category: 'Frontend' },
  { name: 'Vue.js', category: 'Frontend' },
  { name: 'Node.js', category: 'Backend' },
  { name: 'Python', category: 'Backend' },
  { name: 'FastAPI', category: 'Backend' },
  { name: 'Go', category: 'Backend' },
  { name: 'Java / Spring', category: 'Backend' },
  { name: 'PostgreSQL', category: 'Backend' },
  { name: 'MongoDB', category: 'Backend' },
  { name: 'Redis', category: 'Backend' },
  { name: 'PyTorch', category: 'AI / ML' },
  { name: 'TensorFlow', category: 'AI / ML' },
  { name: 'Computer Vision', category: 'AI / ML' },
  { name: 'NLP & LLMs', category: 'AI / ML' },
  { name: 'Flutter', category: 'Mobile' },
  { name: 'React Native', category: 'Mobile' },
  { name: 'Swift / iOS', category: 'Mobile' },
  { name: 'Kotlin / Android', category: 'Mobile' },
  { name: 'Figma', category: 'Design' },
  { name: 'UI Prototyping', category: 'Design' },
  { name: 'Design Systems', category: 'Design' },
  { name: 'User Research', category: 'Design' },
  { name: 'Docker', category: 'DevOps' },
  { name: 'Kubernetes', category: 'DevOps' },
  { name: 'CI/CD Actions', category: 'DevOps' },
  { name: 'AWS / GCP', category: 'DevOps' },
  { name: 'Penetration Testing', category: 'Cybersecurity' },
  { name: 'Network Security', category: 'Cybersecurity' },
  { name: 'Cryptography', category: 'Cybersecurity' },
  { name: 'Embedded C++', category: 'Backend' },
];
