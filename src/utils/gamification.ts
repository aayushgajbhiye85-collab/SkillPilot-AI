import type {
  AchievementBadge,
  LearningResource,
  LearningSession,
  PointsEntry,
  StudyTask,
} from '../types';

export const POINTS_VALUES = {
  STUDY_TASK: 10,
  TEACH_SESSION: 30,
  LEARN_SESSION: 20,
  SHARE_RESOURCE: 10,
  STREAK_7_DAY: 50,
} as const;

export function awardPointsOnce(
  ledger: PointsEntry[],
  userId: string,
  activityKey: string,
  label: string,
  points: number,
  category: PointsEntry['category']
): PointsEntry[] {
  if (ledger.some((entry) => entry.activityKey === activityKey && entry.userId === userId)) {
    return ledger;
  }
  const newEntry: PointsEntry = {
    id: `pts-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    activityKey,
    userId,
    label,
    points,
    category,
    earnedAt: new Date().toISOString(),
  };
  return [newEntry, ...ledger];
}

export function computeTotalPoints(ledger: PointsEntry[], userId: string): number {
  return ledger
    .filter((entry) => entry.userId === userId)
    .reduce((sum, entry) => sum + entry.points, 0);
}

export function computeAchievements(params: {
  tasks: StudyTask[];
  sessions: LearningSession[];
  resources: LearningResource[];
  userId: string;
  streakDays: number;
}): AchievementBadge[] {
  const { tasks, sessions, resources, userId, streakDays } = params;

  const completedTasks = tasks.filter((t) => t.completed).length;
  const completedTeachSessions = sessions.filter(
    (s) => s.status === 'completed' && s.teacherId === userId
  ).length;
  const completedLearnSessions = sessions.filter(
    (s) => s.status === 'completed' && s.learnerId === userId
  ).length;
  const sharedResources = resources.filter((r) => r.authorId === userId).length;
  const totalSessions = completedTeachSessions + completedLearnSessions;

  return [
    {
      id: 'first-step',
      title: 'First Step',
      description: 'Complete your first study task in the AI Study Planner.',
      requirementLabel: '1 study task completed',
      unlocked: completedTasks >= 1,
    },
    {
      id: 'knowledge-explorer',
      title: 'Knowledge Explorer',
      description: 'Complete at least 5 structured study tasks across your subjects.',
      requirementLabel: '5 study tasks completed',
      unlocked: completedTasks >= 5,
    },
    {
      id: 'skill-mentor',
      title: 'Skill Mentor',
      description: 'Teach at least 1 peer-to-peer skill exchange session.',
      requirementLabel: '1 teaching session completed',
      unlocked: completedTeachSessions >= 1,
    },
    {
      id: 'learning-champion',
      title: 'Learning Champion',
      description: 'Complete 3 peer learning or teaching exchange sessions.',
      requirementLabel: '3 peer sessions completed',
      unlocked: totalSessions >= 3,
    },
    {
      id: 'consistency-master',
      title: 'Consistency Master',
      description: 'Maintain a 7-day continuous study streak.',
      requirementLabel: '7-day study streak',
      unlocked: streakDays >= 7,
    },
    {
      id: 'community-contributor',
      title: 'Community Contributor',
      description: 'Share 2 verified learning resources with fellow students.',
      requirementLabel: '2 resources shared',
      unlocked: sharedResources >= 2,
    },
  ];
}

export function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
