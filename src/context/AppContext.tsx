import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createBlankRealWorkspace,
  createDemoWorkspace,
  DEMO_PEERS_BASE_POINTS,
  DEMO_STUDENTS,
} from '../data/demoData';
import type {
  AchievementBadge,
  ChatMessage,
  ConnectionRequest,
  LearningResource,
  LearningSession,
  MatchResult,
  PageId,
  PrivacySettings,
  SkillCategory,
  SkillListing,
  StudentProfile,
  StudyPlanMeta,
  StudyTask,
  WantedSkill,
  WorkspaceState,
} from '../types';
import {
  awardPointsOnce,
  computeAchievements,
  computeTotalPoints,
  isValidHttpUrl,
  POINTS_VALUES,
} from '../utils/gamification';
import { computeStudentMatches } from '../utils/matching';

const THEME_STORAGE_KEY = 'skillpilot_theme';
const DEMO_WORKSPACE_KEY = 'skillpilot_demo_workspace_v1';
const DEMO_PROFILES_KEY = 'skillpilot_demo_profiles_v1';
const REAL_DIRECTORY_KEY = 'skillpilot_real_directory_v1';
const REAL_WORKSPACE_PREFIX = 'skillpilot_real_workspace_v1_';

interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  college: string;
  department: string;
  yearOfStudy: string;
  interests: string[];
  teachSkills: string[];
  learnSkills: string[];
  availability: string[];
}

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  currentPage: PageId;
  navigate: (page: PageId) => void;
  currentUser: StudentProfile | null;
  authToken: string | null;
  geminiConfigured: boolean;
  workspace: WorkspaceState;
  peerDirectory: StudentProfile[];
  matches: MatchResult[];
  totalPoints: number;
  totalLearningHours: number;
  completedTeachingCount: number;
  achievements: AchievementBadge[];
  leaderboard: {
    id: string;
    name: string;
    college: string;
    avatarUrl: string;
    points: number;
    isCurrentUser: boolean;
    isDemo: boolean;
  }[];
  loginDemo: (studentId?: string) => void;
  switchDemoStudent: (studentId: string) => void;
  registerAccount: (payload: RegisterPayload) => Promise<{ ok: boolean; error?: string }>;
  loginAccount: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  resetDemoWorkspace: () => void;
  updateProfile: (updates: Partial<StudentProfile>) => void;
  updatePrivacy: (privacy: PrivacySettings) => void;
  addTask: (task: Omit<StudyTask, 'id' | 'createdAt' | 'completed'>) => void;
  updateTask: (taskId: string, updates: Partial<StudyTask>) => void;
  deleteTask: (taskId: string) => void;
  toggleTaskCompleted: (taskId: string) => void;
  applyGeneratedStudyPlan: (
    meta: Omit<StudyPlanMeta, 'id' | 'generatedAt'>,
    generatedTasks: Omit<StudyTask, 'id' | 'createdAt' | 'completed'>[]
  ) => void;
  addListing: (
    listing: Omit<
      SkillListing,
      'id' | 'studentId' | 'studentName' | 'college' | 'avatarUrl' | 'createdAt' | 'isDemo'
    >
  ) => void;
  updateListing: (listingId: string, updates: Partial<SkillListing>) => void;
  deleteListing: (listingId: string) => void;
  addWantedSkill: (
    skill: Omit<WantedSkill, 'id' | 'studentId' | 'createdAt'>
  ) => void;
  deleteWantedSkill: (wantedId: string) => void;
  sendConnectionRequest: (params: {
    toStudent: StudentProfile;
    offeredSkill: string;
    requestedSkill: string;
    message: string;
  }) => { ok: boolean; error?: string };
  respondToConnection: (requestId: string, status: 'accepted' | 'rejected') => void;
  cancelConnectionRequest: (requestId: string) => void;
  scheduleSession: (params: {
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
  }) => { ok: boolean; error?: string };
  completeSession: (sessionId: string) => void;
  cancelSession: (sessionId: string) => void;
  addResource: (params: {
    title: string;
    url: string;
    category: SkillCategory;
    description: string;
  }) => { ok: boolean; error?: string };
  toggleSaveResource: (resourceId: string) => void;
  appendChatMessages: (messages: ChatMessage[]) => void;
  clearChatHistory: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [currentPage, setCurrentPage] = useState<PageId>('landing');
  const [currentUser, setCurrentUser] = useState<StudentProfile | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean>(true);

  const [demoProfiles, setDemoProfiles] = useState<StudentProfile[]>(() =>
    loadStoredJson<StudentProfile[]>(DEMO_PROFILES_KEY, DEMO_STUDENTS)
  );
  const [realDirectory, setRealDirectory] = useState<StudentProfile[]>(() =>
    loadStoredJson<StudentProfile[]>(REAL_DIRECTORY_KEY, [])
  );

  const [workspace, setWorkspace] = useState<WorkspaceState>(() => createDemoWorkspace());

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        if (typeof data?.geminiConfigured === 'boolean') {
          setGeminiConfigured(data.geminiConfigured);
        }
      })
      .catch(() => {
        setGeminiConfigured(false);
      });
  }, []);

  useEffect(() => {
    localStorage.setItem(DEMO_PROFILES_KEY, JSON.stringify(demoProfiles));
  }, [demoProfiles]);

  useEffect(() => {
    localStorage.setItem(REAL_DIRECTORY_KEY, JSON.stringify(realDirectory));
  }, [realDirectory]);

  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.isDemo) {
      localStorage.setItem(DEMO_WORKSPACE_KEY, JSON.stringify(workspace));
    } else {
      localStorage.setItem(
        `${REAL_WORKSPACE_PREFIX}${currentUser.id}`,
        JSON.stringify(workspace)
      );
    }
  }, [workspace, currentUser]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const navigate = (page: PageId) => {
    const protectedPages: PageId[] = [
      'dashboard',
      'planner',
      'assistant',
      'marketplace',
      'matching',
      'sessions',
      'resources',
      'achievements',
      'profile',
      'settings',
    ];
    if (protectedPages.includes(page) && !currentUser) {
      setCurrentPage('auth');
      return;
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginDemo = (studentId = 'demo-aayush') => {
    const found = demoProfiles.find((s) => s.id === studentId) ?? demoProfiles[0];
    const savedDemoWs = loadStoredJson<WorkspaceState>(
      DEMO_WORKSPACE_KEY,
      createDemoWorkspace()
    );
    setAuthToken(null);
    setCurrentUser(found);
    setWorkspace(savedDemoWs);
    setCurrentPage('dashboard');
  };

  const switchDemoStudent = (studentId: string) => {
    if (!currentUser?.isDemo) return;
    const found = demoProfiles.find((s) => s.id === studentId);
    if (found) {
      setCurrentUser(found);
    }
  };

  const registerAccount = async (
    payload: RegisterPayload
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Registration failed.' };
      }

      const profile: StudentProfile = {
        id: data.user.id,
        fullName: data.user.fullName,
        email: data.user.email,
        college: data.user.college,
        department: data.user.department,
        yearOfStudy: data.user.yearOfStudy,
        bio: `Studying ${data.user.department} at ${data.user.college}.`,
        avatarUrl: '',
        interests: data.user.interests ?? [],
        teachSkills: data.user.teachSkills ?? [],
        learnSkills: data.user.learnSkills ?? [],
        availability: data.user.availability ?? ['Weekdays Evenings'],
        studyStreakDays: 1,
        baseLearningHours: 0,
        baseTeachingSessions: 0,
        isDemo: false,
        privacy: {
          showCollege: true,
          showStats: true,
          showAvailability: true,
        },
      };

      const freshWs = createBlankRealWorkspace(profile);
      setRealDirectory((prev) => [
        ...prev.filter((u) => u.id !== profile.id),
        profile,
      ]);
      localStorage.setItem(
        `${REAL_WORKSPACE_PREFIX}${profile.id}`,
        JSON.stringify(freshWs)
      );

      setAuthToken(data.token);
      setCurrentUser(profile);
      setWorkspace(freshWs);
      setCurrentPage('dashboard');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while creating account.' };
    }
  };

  const loginAccount = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Sign in failed.' };
      }

      const existingProfile = realDirectory.find((u) => u.id === data.user.id);
      const profile: StudentProfile = existingProfile ?? {
        id: data.user.id,
        fullName: data.user.fullName,
        email: data.user.email,
        college: data.user.college,
        department: data.user.department,
        yearOfStudy: data.user.yearOfStudy,
        bio: `Studying ${data.user.department} at ${data.user.college}.`,
        avatarUrl: '',
        interests: data.user.interests ?? [],
        teachSkills: data.user.teachSkills ?? [],
        learnSkills: data.user.learnSkills ?? [],
        availability: data.user.availability ?? ['Weekdays Evenings'],
        studyStreakDays: 1,
        baseLearningHours: 0,
        baseTeachingSessions: 0,
        isDemo: false,
        privacy: {
          showCollege: true,
          showStats: true,
          showAvailability: true,
        },
      };

      const savedWs = loadStoredJson<WorkspaceState>(
        `${REAL_WORKSPACE_PREFIX}${profile.id}`,
        createBlankRealWorkspace(profile)
      );
      setRealDirectory((prev) =>
        prev.some((u) => u.id === profile.id) ? prev : [...prev, profile]
      );
      setAuthToken(data.token);
      setCurrentUser(profile);
      setWorkspace(savedWs);
      setCurrentPage('dashboard');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while signing in.' };
    }
  };

  const logout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setCurrentPage('landing');
  };

  const resetDemoWorkspace = () => {
    const freshProfiles = DEMO_STUDENTS;
    const freshWs = createDemoWorkspace();
    setDemoProfiles(freshProfiles);
    localStorage.setItem(DEMO_PROFILES_KEY, JSON.stringify(freshProfiles));
    localStorage.setItem(DEMO_WORKSPACE_KEY, JSON.stringify(freshWs));
    setWorkspace(freshWs);
    if (currentUser?.isDemo) {
      setCurrentUser(
        freshProfiles.find((s) => s.id === currentUser.id) ?? freshProfiles[0]
      );
    }
  };

  const updateProfile = (updates: Partial<StudentProfile>) => {
    if (!currentUser) return;
    const updated: StudentProfile = { ...currentUser, ...updates };
    setCurrentUser(updated);
    if (updated.isDemo) {
      setDemoProfiles((prev) =>
        prev.map((s) => (s.id === updated.id ? updated : s))
      );
    } else {
      setRealDirectory((prev) =>
        prev.map((s) => (s.id === updated.id ? updated : s))
      );
    }
  };

  const updatePrivacy = (privacy: PrivacySettings) => {
    updateProfile({ privacy });
  };

  const addTask = (task: Omit<StudyTask, 'id' | 'createdAt' | 'completed'>) => {
    const created: StudyTask = {
      ...task,
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setWorkspace((prev) => ({
      ...prev,
      tasks: [created, ...prev.tasks],
    }));
  };

  const updateTask = (taskId: string, updates: Partial<StudyTask>) => {
    setWorkspace((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
    }));
  };

  const deleteTask = (taskId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const toggleTaskCompleted = (taskId: string) => {
    if (!currentUser) return;
    setWorkspace((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      const nextCompleted = !target.completed;
      const updatedTasks = prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: nextCompleted,
              completedAt: nextCompleted ? new Date().toISOString() : undefined,
            }
          : t
      );

      let nextLedger = prev.pointsLedger;
      if (nextCompleted) {
        nextLedger = awardPointsOnce(
          nextLedger,
          currentUser.id,
          `task:${taskId}`,
          `Completed study task: ${target.topic}`,
          POINTS_VALUES.STUDY_TASK,
          'study'
        );
        if (currentUser.studyStreakDays >= 7) {
          nextLedger = awardPointsOnce(
            nextLedger,
            currentUser.id,
            'streak:7day',
            'Maintained 7-day study streak',
            POINTS_VALUES.STREAK_7_DAY,
            'streak'
          );
        }
      }

      return {
        ...prev,
        tasks: updatedTasks,
        pointsLedger: nextLedger,
      };
    });
  };

  const applyGeneratedStudyPlan = (
    meta: Omit<StudyPlanMeta, 'id' | 'generatedAt'>,
    generatedTasks: Omit<StudyTask, 'id' | 'createdAt' | 'completed'>[]
  ) => {
    const newMeta: StudyPlanMeta = {
      ...meta,
      id: `plan-${Date.now()}`,
      generatedAt: new Date().toISOString(),
    };
    const now = new Date().toISOString();
    const newTasks: StudyTask[] = generatedTasks.map((t, index) => ({
      ...t,
      id: `task-ai-${Date.now()}-${index}`,
      completed: false,
      createdAt: now,
    }));
    setWorkspace((prev) => ({
      ...prev,
      planMeta: newMeta,
      tasks: [...newTasks, ...prev.tasks.filter((t) => t.completed)],
    }));
  };

  const addListing = (
    listing: Omit<
      SkillListing,
      'id' | 'studentId' | 'studentName' | 'college' | 'avatarUrl' | 'createdAt' | 'isDemo'
    >
  ) => {
    if (!currentUser) return;
    const newListing: SkillListing = {
      ...listing,
      id: `listing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId: currentUser.id,
      studentName: currentUser.fullName,
      college: currentUser.college,
      avatarUrl: currentUser.avatarUrl,
      createdAt: new Date().toISOString(),
      isDemo: currentUser.isDemo,
    };
    setWorkspace((prev) => ({
      ...prev,
      listings: [newListing, ...prev.listings],
    }));
    if (!currentUser.teachSkills.includes(listing.skillName)) {
      updateProfile({
        teachSkills: [...currentUser.teachSkills, listing.skillName],
      });
    }
  };

  const updateListing = (listingId: string, updates: Partial<SkillListing>) => {
    if (!currentUser) return;
    setWorkspace((prev) => ({
      ...prev,
      listings: prev.listings.map((l) =>
        l.id === listingId && l.studentId === currentUser.id
          ? { ...l, ...updates }
          : l
      ),
    }));
  };

  const deleteListing = (listingId: string) => {
    if (!currentUser) return;
    setWorkspace((prev) => ({
      ...prev,
      listings: prev.listings.filter(
        (l) => !(l.id === listingId && l.studentId === currentUser.id)
      ),
    }));
  };

  const addWantedSkill = (
    skill: Omit<WantedSkill, 'id' | 'studentId' | 'createdAt'>
  ) => {
    if (!currentUser) return;
    const created: WantedSkill = {
      ...skill,
      id: `want-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId: currentUser.id,
      createdAt: new Date().toISOString(),
    };
    setWorkspace((prev) => ({
      ...prev,
      wantedSkills: [created, ...prev.wantedSkills],
    }));
    if (!currentUser.learnSkills.includes(skill.skillName)) {
      updateProfile({
        learnSkills: [...currentUser.learnSkills, skill.skillName],
      });
    }
  };

  const deleteWantedSkill = (wantedId: string) => {
    if (!currentUser) return;
    setWorkspace((prev) => ({
      ...prev,
      wantedSkills: prev.wantedSkills.filter((w) => w.id !== wantedId),
    }));
  };

  const sendConnectionRequest = (params: {
    toStudent: StudentProfile;
    offeredSkill: string;
    requestedSkill: string;
    message: string;
  }): { ok: boolean; error?: string } => {
    if (!currentUser) return { ok: false, error: 'Please sign in first.' };
    if (params.toStudent.id === currentUser.id) {
      return { ok: false, error: 'You cannot send an exchange request to yourself.' };
    }
    const existingPending = workspace.connections.some(
      (c) =>
        c.status === 'pending' &&
        ((c.fromStudentId === currentUser.id && c.toStudentId === params.toStudent.id) ||
          (c.fromStudentId === params.toStudent.id && c.toStudentId === currentUser.id))
    );
    if (existingPending) {
      return { ok: false, error: 'A pending request already exists with this student.' };
    }
    const reqItem: ConnectionRequest = {
      id: `conn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromStudentId: currentUser.id,
      fromStudentName: currentUser.fullName,
      fromCollege: currentUser.college,
      fromAvatarUrl: currentUser.avatarUrl,
      fromTeachSkills: currentUser.teachSkills,
      fromLearnSkills: currentUser.learnSkills,
      toStudentId: params.toStudent.id,
      toStudentName: params.toStudent.fullName,
      toCollege: params.toStudent.college,
      toAvatarUrl: params.toStudent.avatarUrl,
      offeredSkill: params.offeredSkill,
      requestedSkill: params.requestedSkill,
      message: params.message.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setWorkspace((prev) => ({
      ...prev,
      connections: [reqItem, ...prev.connections],
    }));
    return { ok: true };
  };

  const respondToConnection = (requestId: string, status: 'accepted' | 'rejected') => {
    if (!currentUser) return;
    setWorkspace((prev) => ({
      ...prev,
      connections: prev.connections.map((c) =>
        c.id === requestId && c.toStudentId === currentUser.id
          ? { ...c, status }
          : c
      ),
    }));
  };

  const cancelConnectionRequest = (requestId: string) => {
    if (!currentUser) return;
    setWorkspace((prev) => ({
      ...prev,
      connections: prev.connections.map((c) =>
        c.id === requestId && c.fromStudentId === currentUser.id && c.status === 'pending'
          ? { ...c, status: 'cancelled' }
          : c
      ),
    }));
  };

  const scheduleSession = (params: {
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
  }): { ok: boolean; error?: string } => {
    if (!params.skillTopic.trim() || !params.scheduledDate || !params.scheduledTime) {
      return { ok: false, error: 'Topic, date, and time are required.' };
    }
    const newSession: LearningSession = {
      id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...params,
      status: 'scheduled',
      createdAt: new Date().toISOString(),
    };
    setWorkspace((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions],
    }));
    return { ok: true };
  };

  const completeSession = (sessionId: string) => {
    if (!currentUser) return;
    setWorkspace((prev) => {
      const target = prev.sessions.find((s) => s.id === sessionId);
      if (!target || target.status !== 'scheduled') return prev;
      const updatedSessions = prev.sessions.map((s) =>
        s.id === sessionId
          ? { ...s, status: 'completed' as const, completedAt: new Date().toISOString() }
          : s
      );
      let nextLedger = prev.pointsLedger;
      if (target.teacherId === currentUser.id) {
        nextLedger = awardPointsOnce(
          nextLedger,
          currentUser.id,
          `session-teach:${sessionId}`,
          `Taught peer session: ${target.skillTopic}`,
          POINTS_VALUES.TEACH_SESSION,
          'teach'
        );
      } else if (target.learnerId === currentUser.id) {
        nextLedger = awardPointsOnce(
          nextLedger,
          currentUser.id,
          `session-learn:${sessionId}`,
          `Completed learning session: ${target.skillTopic}`,
          POINTS_VALUES.LEARN_SESSION,
          'learn'
        );
      }
      return {
        ...prev,
        sessions: updatedSessions,
        pointsLedger: nextLedger,
      };
    });
  };

  const cancelSession = (sessionId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId && s.status === 'scheduled'
          ? { ...s, status: 'cancelled' }
          : s
      ),
    }));
  };

  const addResource = (params: {
    title: string;
    url: string;
    category: SkillCategory;
    description: string;
  }): { ok: boolean; error?: string } => {
    if (!currentUser) return { ok: false, error: 'Sign in required.' };
    if (!params.title.trim()) return { ok: false, error: 'Resource title is required.' };
    if (!isValidHttpUrl(params.url)) {
      return { ok: false, error: 'Please enter a valid http:// or https:// URL.' };
    }
    const newResource: LearningResource = {
      id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: params.title.trim(),
      url: params.url.trim(),
      category: params.category,
      description: params.description.trim(),
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      savedByUserIds: [currentUser.id],
      createdAt: new Date().toISOString(),
      isExternal: true,
      isDemo: currentUser.isDemo,
    };
    setWorkspace((prev) => ({
      ...prev,
      resources: [newResource, ...prev.resources],
      pointsLedger: awardPointsOnce(
        prev.pointsLedger,
        currentUser.id,
        `resource:${newResource.id}`,
        `Shared resource: ${newResource.title}`,
        POINTS_VALUES.SHARE_RESOURCE,
        'resource'
      ),
    }));
    return { ok: true };
  };

  const toggleSaveResource = (resourceId: string) => {
    if (!currentUser) return;
    setWorkspace((prev) => ({
      ...prev,
      resources: prev.resources.map((r) => {
        if (r.id !== resourceId) return r;
        const alreadySaved = r.savedByUserIds.includes(currentUser.id);
        return {
          ...r,
          savedByUserIds: alreadySaved
            ? r.savedByUserIds.filter((id) => id !== currentUser.id)
            : [...r.savedByUserIds, currentUser.id],
        };
      }),
    }));
  };

  const appendChatMessages = (messages: ChatMessage[]) => {
    setWorkspace((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, ...messages],
    }));
  };

  const clearChatHistory = () => {
    setWorkspace((prev) => ({
      ...prev,
      chatMessages: [],
    }));
  };

  const peerDirectory = useMemo(() => {
    if (!currentUser) return demoProfiles;
    return currentUser.isDemo ? demoProfiles : realDirectory;
  }, [currentUser, demoProfiles, realDirectory]);

  const matches = useMemo(() => {
    if (!currentUser) return [];
    return computeStudentMatches(currentUser, peerDirectory);
  }, [currentUser, peerDirectory]);

  const totalPoints = useMemo(() => {
    if (!currentUser) return 0;
    return computeTotalPoints(workspace.pointsLedger, currentUser.id);
  }, [workspace.pointsLedger, currentUser]);

  const totalLearningHours = useMemo(() => {
    if (!currentUser) return 0;
    const completedTaskHours = workspace.tasks
      .filter((t) => t.completed)
      .reduce((acc, t) => acc + t.durationMinutes / 60, 0);
    const completedSessionHours = workspace.sessions
      .filter((s) => s.status === 'completed')
      .reduce((acc, s) => acc + s.durationMinutes / 60, 0);
    return Number(
      (currentUser.baseLearningHours + completedTaskHours + completedSessionHours).toFixed(1)
    );
  }, [currentUser, workspace.tasks, workspace.sessions]);

  const completedTeachingCount = useMemo(() => {
    if (!currentUser) return 0;
    const sessionTeaches = workspace.sessions.filter(
      (s) => s.status === 'completed' && s.teacherId === currentUser.id
    ).length;
    return currentUser.baseTeachingSessions + sessionTeaches;
  }, [currentUser, workspace.sessions]);

  const achievements = useMemo(() => {
    if (!currentUser) return [];
    return computeAchievements({
      tasks: workspace.tasks,
      sessions: workspace.sessions,
      resources: workspace.resources,
      userId: currentUser.id,
      streakDays: currentUser.studyStreakDays,
    });
  }, [currentUser, workspace.tasks, workspace.sessions, workspace.resources]);

  const leaderboard = useMemo(() => {
    const entries = peerDirectory.map((student) => {
      const ledgerPts = computeTotalPoints(workspace.pointsLedger, student.id);
      const basePts = student.isDemo
        ? ledgerPts > 0
          ? ledgerPts
          : DEMO_PEERS_BASE_POINTS[student.id] ?? 80
        : ledgerPts;
      return {
        id: student.id,
        name: student.fullName,
        college: student.privacy.showCollege ? student.college : 'Private Campus',
        avatarUrl: student.avatarUrl,
        points: student.id === currentUser?.id ? totalPoints : basePts,
        isCurrentUser: student.id === currentUser?.id,
        isDemo: student.isDemo,
      };
    });
    return entries.sort((a, b) => b.points - a.points);
  }, [peerDirectory, workspace.pointsLedger, currentUser, totalPoints]);

  const value: AppContextValue = {
    theme,
    toggleTheme,
    currentPage,
    navigate,
    currentUser,
    authToken,
    geminiConfigured,
    workspace,
    peerDirectory,
    matches,
    totalPoints,
    totalLearningHours,
    completedTeachingCount,
    achievements,
    leaderboard,
    loginDemo,
    switchDemoStudent,
    registerAccount,
    loginAccount,
    logout,
    resetDemoWorkspace,
    updateProfile,
    updatePrivacy,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompleted,
    applyGeneratedStudyPlan,
    addListing,
    updateListing,
    deleteListing,
    addWantedSkill,
    deleteWantedSkill,
    sendConnectionRequest,
    respondToConnection,
    cancelConnectionRequest,
    scheduleSession,
    completeSession,
    cancelSession,
    addResource,
    toggleSaveResource,
    appendChatMessages,
    clearChatHistory,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
