import {
  ArrowRight,
  Award,
  Bot,
  Calendar,
  Check,
  Clock,
  Flame,
  Repeat,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Avatar } from '../components/Avatar';

export function DashboardPage() {
  const {
    currentUser,
    navigate,
    workspace,
    matches,
    totalPoints,
    totalLearningHours,
    completedTeachingCount,
    achievements,
    toggleTaskCompleted,
    respondToConnection,
  } = useApp();

  if (!currentUser) return null;

  const firstName = currentUser.fullName.split(' ')[0];
  const upcomingTasks = workspace.tasks.filter((t) => !t.completed).slice(0, 4);
  const completedTasksCount = workspace.tasks.filter((t) => t.completed).length;
  const activeSessionsCount = workspace.sessions.filter(
    (s) => s.status === 'scheduled'
  ).length;
  const incomingRequests = workspace.connections.filter(
    (c) => c.toStudentId === currentUser.id && c.status === 'pending'
  );
  const unlockedBadges = achievements.filter((b) => b.unlocked);
  const topMatches = matches.slice(0, 3);

  const quickActions = [
    {
      title: 'Create Study Plan',
      subtitle: 'Build an AI-structured weekly schedule',
      icon: Calendar,
      page: 'planner' as const,
    },
    {
      title: 'Ask AI Assistant',
      subtitle: 'Explain concepts, notes, or MCQs',
      icon: Bot,
      page: 'assistant' as const,
    },
    {
      title: 'Find Learning Partners',
      subtitle: 'Browse mutual peer skill matches',
      icon: Users,
      page: 'matching' as const,
    },
    {
      title: 'Explore Skills',
      subtitle: 'Discover offers in SkillSwap Market',
      icon: Repeat,
      page: 'marketplace' as const,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400">
            {currentUser.department} · {currentUser.yearOfStudy}
            {currentUser.isDemo ? ' · Demo Workspace' : ''}
          </p>
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white mt-1">
            Welcome back, {firstName}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            You have {upcomingTasks.length} pending study {upcomingTasks.length === 1 ? 'task' : 'tasks'} and{' '}
            {incomingRequests.length} incoming skill exchange{' '}
            {incomingRequests.length === 1 ? 'request' : 'requests'}.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Earned Points</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
              {totalPoints}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Study Streak</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white inline-flex items-center gap-1.5">
              <Flame className="w-5 h-5 text-amber-500" />
              <span>{currentUser.studyStreakDays}d</span>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Learning Hours</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
            {totalLearningHours}h
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {completedTasksCount} tasks done
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Skills Learning</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
            {currentUser.learnSkills.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
            {currentUser.learnSkills.slice(0, 2).join(', ') || 'None added'}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Skills Teaching</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
            {currentUser.teachSkills.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {completedTeachingCount} sessions taught
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Active Sessions</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
            {activeSessionsCount}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Scheduled peer exchanges
          </div>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Badges Unlocked</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
            {unlockedBadges.length}/{achievements.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Achievement milestones
          </div>
        </div>
      </div>

      {/* Quick Access Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.page}
              type="button"
              onClick={() => navigate(action.page)}
              className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 rounded-xl p-5 transition-colors group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <Icon className="w-5 h-5 text-indigo-700 dark:text-indigo-400" />
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
              </div>
              <div className="text-sm font-semibold text-slate-950 dark:text-white">
                {action.title}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {action.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Two-Column Grid: Chart + Upcoming Tasks */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                Weekly Learning Progress
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Solo AI-planned study hours vs peer skill exchange hours
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={workspace.weeklyProgress} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" unit="h" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="studyHours" name="Study Hours" fill="#4338ca" radius={[4, 4, 0, 0]} />
                <Bar dataKey="peerHours" name="Peer Exchange" fill="#7c3aed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Study Tasks */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-950 dark:text-white">
              Upcoming Study Tasks
            </h3>
            <button
              type="button"
              onClick={() => navigate('planner')}
              className="text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Open Planner
            </button>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No pending study tasks right now.
              </p>
              <button
                type="button"
                onClick={() => navigate('planner')}
                className="mt-3 px-4 py-2 rounded-lg bg-indigo-950 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
              >
                Generate Study Plan
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingTasks.map((task) => (
                <div key={task.id} className="py-3 flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleTaskCompleted(task.id)}
                    aria-label={`Mark ${task.topic} completed`}
                    className="mt-0.5 w-5 h-5 rounded border border-slate-300 dark:border-slate-600 hover:border-indigo-600 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    {task.completed && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {task.topic}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span>{task.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{task.day}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {task.durationMinutes}m
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom 3 Columns: Recommended Students, Pending Requests, Recent Achievements */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recommended Students */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-950 dark:text-white">
              Recommended Students
            </h3>
            <button
              type="button"
              onClick={() => navigate('matching')}
              className="text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          {topMatches.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Add skills to your profile or invite peers to see student matches.
            </p>
          ) : (
            <div className="space-y-4">
              {topMatches.map((m) => (
                <div
                  key={m.peer.id}
                  className="flex items-center justify-between gap-3 pb-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={m.peer.avatarUrl} name={m.peer.fullName} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {m.peer.fullName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        Teaches {m.peer.teachSkills.slice(0, 2).join(', ')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
                      {m.matchScore}%
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {m.isMutual ? 'Mutual' : 'Match'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Skill Exchange Requests */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-950 dark:text-white">
              Pending Requests
            </h3>
            <button
              type="button"
              onClick={() => navigate('sessions')}
              className="text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Manage
            </button>
          </div>
          {incomingRequests.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              No pending incoming requests.
            </p>
          ) : (
            <div className="space-y-4">
              {incomingRequests.map((req) => (
                <div
                  key={req.id}
                  className="pb-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar src={req.fromAvatarUrl} name={req.fromStudentName} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {req.fromStudentName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Offers {req.offeredSkill} · Wants {req.requestedSkill}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => respondToConnection(req.id, 'accepted')}
                      className="px-3 py-1.5 rounded-md bg-indigo-950 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => respondToConnection(req.id, 'rejected')}
                      className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Achievements */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-slate-950 dark:text-white">
              Recent Achievements
            </h3>
            <button
              type="button"
              onClick={() => navigate('achievements')}
              className="text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Leaderboard
            </button>
          </div>
          {unlockedBadges.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Complete a study task or peer session to unlock your first badge.
            </p>
          ) : (
            <div className="space-y-3">
              {unlockedBadges.slice(0, 4).map((badge) => (
                <div
                  key={badge.id}
                  className="flex items-start gap-3 pb-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                >
                  <Award className="w-5 h-5 text-indigo-700 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {badge.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {badge.description}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
