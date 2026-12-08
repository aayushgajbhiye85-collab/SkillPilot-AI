import { useState } from 'react';
import { CheckCircle2, Send, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { MatchResult } from '../types';
import { Avatar } from '../components/Avatar';

export function MatchingPage() {
  const { currentUser, matches, workspace, sendConnectionRequest, navigate } = useApp();
  const [onlyMutual, setOnlyMutual] = useState(false);
  const [statusBanner, setStatusBanner] = useState('');

  if (!currentUser) return null;

  const displayedMatches = onlyMutual
    ? matches.filter((m) => m.isMutual)
    : matches;

  const handleQuickConnect = (match: MatchResult) => {
    const offered = match.iCanTeachPeer[0] || currentUser.teachSkills[0] || 'Peer Mentoring';
    const requested = match.peerCanTeachMe[0] || match.peer.teachSkills[0] || 'Skill Coaching';
    const result = sendConnectionRequest({
      toStudent: match.peer,
      offeredSkill: offered,
      requestedSkill: requested,
      message: `Hi ${match.peer.fullName.split(' ')[0]}, we have a ${match.matchScore}% match on SkillPilot! I can teach ${offered} and would love to learn ${requested}.`,
    });
    if (result.ok) {
      setStatusBanner(`Connection request sent to ${match.peer.fullName}.`);
    } else {
      setStatusBanner(result.error || 'Unable to send connection request.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Profile Basis */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">
            Transparent Peer Skill Matching
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Calculated directly from your profile: Teaching{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {currentUser.teachSkills.join(', ') || 'None'}
            </span>{' '}
            · Learning{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {currentUser.learnSkills.join(', ') || 'None'}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setOnlyMutual((prev) => !prev)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              onlyMutual
                ? 'bg-indigo-950 text-white border-indigo-950 dark:bg-indigo-600 dark:border-indigo-600'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {onlyMutual ? 'Showing Mutual Only' : 'Filter: Mutual Exchanges'}
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {displayedMatches.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <Users className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No matching students found yet under the current filter.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Update your teaching and learning skills in your Profile or explore the SkillSwap Marketplace.
          </p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {displayedMatches.map((m) => {
            const existingConn = workspace.connections.find(
              (c) =>
                (c.status === 'pending' || c.status === 'accepted') &&
                ((c.fromStudentId === currentUser.id && c.toStudentId === m.peer.id) ||
                  (c.fromStudentId === m.peer.id && c.toStudentId === currentUser.id))
            );

            return (
              <div
                key={m.peer.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Avatar src={m.peer.avatarUrl} name={m.peer.fullName} size="lg" />
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-slate-950 dark:text-white truncate">
                          {m.peer.fullName}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {m.peer.department} · {m.peer.yearOfStudy}
                        </p>
                        {m.peer.privacy.showCollege && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {m.peer.college}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-2xl font-bold font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
                        {m.matchScore}%
                      </div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {m.isMutual ? 'Mutual Exchange' : 'Skill Match'}
                      </div>
                    </div>
                  </div>

                  {/* Skill Exchange Matrix */}
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 grid sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white mb-1">
                        Can Teach You
                      </div>
                      <div className="text-slate-600 dark:text-slate-300">
                        {m.peer.teachSkills.join(', ')}
                      </div>
                      {m.peerCanTeachMe.length > 0 && (
                        <div className="text-emerald-700 dark:text-emerald-400 mt-1 font-medium">
                          Matches your goal: {m.peerCanTeachMe.join(', ')}
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white mb-1">
                        Wants to Learn
                      </div>
                      <div className="text-slate-600 dark:text-slate-300">
                        {m.peer.learnSkills.join(', ')}
                      </div>
                      {m.iCanTeachPeer.length > 0 && (
                        <div className="text-indigo-700 dark:text-indigo-400 mt-1 font-medium">
                          You can teach: {m.iCanTeachPeer.join(', ')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Transparent Match Explanation */}
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white mb-1.5">
                      Why You Match
                    </div>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {m.reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {m.peer.privacy.showAvailability
                      ? m.peer.availability.join(' · ')
                      : 'Schedule private'}
                  </span>

                  {existingConn ? (
                    <button
                      type="button"
                      onClick={() => navigate('sessions')}
                      className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {existingConn.status === 'accepted'
                        ? 'Connected · Schedule'
                        : 'Request Pending'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleQuickConnect(m)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Connection Request</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
