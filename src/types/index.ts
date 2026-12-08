export type PageId =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'planner'
  | 'assistant'
  | 'marketplace'
  | 'matching'
  | 'sessions'
  | 'resources'
  | 'achievements'
  | 'profile'
  | 'settings';

export const SKILL_CATEGORIES = [
  'Programming',
  'Web Development',
  'Artificial Intelligence',
  'Data Science',
  'Graphic Design',
  'Video Editing',
  'Communication',
  'Mathematics',
  'Electronics',
  'Other',
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type TeachingFormat =
  | 'Live 1-on-1 Video'
  | 'Screen Share + Code Review'
  | 'Async Notes & Feedback'
  | 'Campus Study Group';

export interface PrivacySettings {
  showCollege: boolean;
  showStats: boolean;
  showAvailability: boolean;
}

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  college: string;
  department: string;
  yearOfStudy: string;
  bio: string;
  avatarUrl: string;
  interests: string[];
  teachSkills: string[];
  learnSkills: string[];
  availability: string[];
  studyStreakDays: number;
  baseLearningHours: number;
  baseTeachingSessions: number;
  isDemo: boolean;
  privacy: PrivacySettings;
}

export interface SkillListing {
  id: string;
  studentId: string;
  studentName: string;
  college: string;
  avatarUrl: string;
  skillName: string;
  category: SkillCategory;
  experienceLevel: ExperienceLevel;
  description: string;
  availableTimes: string;
  teachingFormat: TeachingFormat;
  wantedSkills: string[];
  createdAt: string;
  isDemo: boolean;
}

export interface WantedSkill {
  id: string;
  studentId: string;
  skillName: string;
  category: SkillCategory;
  targetLevel: ExperienceLevel;
  notes: string;
  createdAt: string;
}

export type ConnectionStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';

export interface ConnectionRequest {
  id: string;
  fromStudentId: string;
  fromStudentName: string;
  fromCollege: string;
  fromAvatarUrl: string;
  fromTeachSkills: string[];
  fromLearnSkills: string[];
  toStudentId: string;
  toStudentName: string;
  toCollege: string;
  toAvatarUrl: string;
  offeredSkill: string;
  requestedSkill: string;
  message: string;
  status: ConnectionStatus;
  createdAt: string;
}

export type SessionStatus = 'scheduled' | 'completed' | 'cancelled';

export interface LearningSession {
  id: string;
  connectionId: string;
  teacherId: string;
  teacherName: string;
  learnerId: string;
  learnerName: string;
  skillTopic: string;
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes: number;
  description: string;
  status: SessionStatus;
  createdAt: string;
  completedAt?: string;
}

export type StudyDay =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface StudyTask {
  id: string;
  subject: string;
  topic: string;
  day: StudyDay | string;
  timeSlot: string;
  durationMinutes: number;
  priority: 'High' | 'Medium' | 'Normal';
  sessionType: 'Deep Study' | 'Practice' | 'Revision';
  notes: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface ExamDateInput {
  subject: string;
  date: string;
}

export interface StudyPlanMeta {
  id: string;
  subjects: string[];
  topics: string;
  examDates: ExamDateInput[];
  dailyHours: number;
  preferredTime: string;
  difficulty: string;
  goals: string;
  weeklySummary: string;
  examPriorities: string[];
  pendingTopics: string[];
  revisionSchedule: string[];
  generatedAt: string;
}

export type AssistantMode =
  | 'tutor'
  | 'explain'
  | 'notes'
  | 'mcq'
  | 'exercises'
  | 'summarize';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode: AssistantMode;
  timestamp: string;
}

export interface LearningResource {
  id: string;
  title: string;
  url: string;
  category: SkillCategory;
  description: string;
  authorId: string;
  authorName: string;
  savedByUserIds: string[];
  createdAt: string;
  isExternal: boolean;
  isDemo: boolean;
}

export interface PointsEntry {
  id: string;
  activityKey: string;
  userId: string;
  label: string;
  points: number;
  category: 'study' | 'teach' | 'learn' | 'resource' | 'streak';
  earnedAt: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  requirementLabel: string;
  unlocked: boolean;
}

export interface MatchResult {
  peer: StudentProfile;
  matchScore: number;
  isMutual: boolean;
  iCanTeachPeer: string[];
  peerCanTeachMe: string[];
  sharedInterests: string[];
  sharedAvailability: string[];
  reasons: string[];
}

export interface WeeklyProgressPoint {
  day: string;
  studyHours: number;
  peerHours: number;
}

export interface WorkspaceState {
  tasks: StudyTask[];
  planMeta: StudyPlanMeta | null;
  listings: SkillListing[];
  wantedSkills: WantedSkill[];
  connections: ConnectionRequest[];
  sessions: LearningSession[];
  resources: LearningResource[];
  chatMessages: ChatMessage[];
  pointsLedger: PointsEntry[];
  weeklyProgress: WeeklyProgressPoint[];
}
