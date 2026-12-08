import { Award, CheckCircle2, Lock, Trophy } from 'lucide-react';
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

export function AchievementsPage() {
  const {
    currentUser,
    totalPoints,
    achievements,
    leaderboard,
    workspace,
  } = useApp();

  if (!currentUser) return null;

  const userLedger = workspace.pointsLedger.filter(
    (e) => e.userId === currentUser.id
  );
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-8">
      {/* Points Summary */}
      <div className="grid sm:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Your Total Points</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
            {totalPoints}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Verified across completed actions
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Badges Earned</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
            {unlockedCount}/{achievements.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Milestone achievements unlocked
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Point Rewards Guide</div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-2 space-y-1 tabular-nums">
            <div>Study task: +10 · Share resource: +10</div>
            <div>Learn session: +20 · Teach session: +30 · 7d streak: +50</div>
          </div>
        </div>
      </div>

      {/* Achievement Badges Grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <h2 className="text-base font-bold text-slate-950 dark:text-white mb-5">
          Achievement Badges
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-xl border p-4 flex items-start gap-3.5 ${
                badge.unlocked
                  ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/20'
                  : 'border-slate-200 dark:border-slate-800 opacity-75'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {badge.unlocked ? (
                  <Award className="w-5 h-5 text-indigo-700 dark:text-indigo-400" />
                ) : (
                  <Lock className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-950 dark:text-white">
                    {badge.title}
                  </span>
                  {badge.unlocked && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {badge.description}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-medium">
                  Requirement: {badge.requirementLabel}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Campus Leaderboard + Points History */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold text-slate-950 dark:text-white">
                Campus Leaderboard
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {currentUser.isDemo ? 'Demo Cohort' : 'Registered Students'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">Rank</th>
                  <th className="py-2.5 pr-4 font-medium">Student</th>
                  <th className="py-2.5 pr-4 font-medium">Campus</th>
                  <th className="py-2.5 text-right font-medium">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {leaderboard.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={
                      row.isCurrentUser ? 'bg-indigo-50/50 dark:bg-indigo-950/30 font-semibold' : ''
                    }
                  >
                    <td className="py-3 pr-4 font-mono tabular-nums text-xs text-slate-500">
                      #{idx + 1}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar src={row.avatarUrl} name={row.name} size="sm" />
                        <span className="text-slate-950 dark:text-white">
                          {row.name}
                          {row.isCurrentUser ? ' (You)' : ''}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500 dark:text-slate-400">
                      {row.college}
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums text-slate-950 dark:text-white">
                      {row.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {leaderboard.length > 0 && (
            <div className="mt-6 h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={leaderboard} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#64748b" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#64748b" />
                  <Tooltip />
                  <Bar dataKey="points" name="Points" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Verified Points Ledger */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-bold text-slate-950 dark:text-white mb-4">
            Points Activity Log
          </h3>
          {userLedger.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6">
              No points earned yet. Complete a study task, share a resource, or finish a peer session to earn points.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
              {userLedger.map((entry) => (
                <div key={entry.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-900 dark:text-white">
                      {entry.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {new Date(entry.earnedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400 shrink-0">
                    +{entry.points}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
