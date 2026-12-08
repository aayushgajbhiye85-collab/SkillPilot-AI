import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ConnectionRequest } from '../types';
import { Avatar } from '../components/Avatar';

type SessionsTab =
  | 'incoming'
  | 'sent'
  | 'connections'
  | 'scheduled'
  | 'completed';

export function SessionsPage() {
  const {
    currentUser,
    workspace,
    respondToConnection,
    cancelConnectionRequest,
    scheduleSession,
    completeSession,
    cancelSession,
  } = useApp();

  const [activeTab, setActiveTab] = useState<SessionsTab>('incoming');
  const [scheduleTarget, setScheduleTarget] = useState<ConnectionRequest | null>(null);
  const [roleMode, setRoleMode] = useState<'learn' | 'teach'>('learn');
  const [skillTopic, setSkillTopic] = useState('');
  const [scheduledDate, setScheduledDate] = useState('2026-12-12');
  const [scheduledTime, setScheduledTime] = useState('18:30');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [description, setDescription] = useState('');
  const [notice, setNotice] = useState('');

  if (!currentUser) return null;

  const incoming = workspace.connections.filter(
    (c) => c.toStudentId === currentUser.id && c.status === 'pending'
  );
  const sent = workspace.connections.filter(
    (c) => c.fromStudentId === currentUser.id && c.status === 'pending'
  );
  const activeConnections = workspace.connections.filter(
    (c) =>
      c.status === 'accepted' &&
      (c.fromStudentId === currentUser.id || c.toStudentId === currentUser.id)
  );
  const scheduledSessions = workspace.sessions.filter(
    (s) =>
      s.status === 'scheduled' &&
      (s.teacherId === currentUser.id || s.learnerId === currentUser.id)
  );
  const completedSessions = workspace.sessions.filter(
    (s) =>
      s.status === 'completed' &&
      (s.teacherId === currentUser.id || s.learnerId === currentUser.id)
  );

  const openScheduleModal = (conn: ConnectionRequest) => {
    const peerIsFrom = conn.toStudentId === currentUser.id;
    setScheduleTarget(conn);
    setRoleMode('learn');
    setSkillTopic(peerIsFrom ? conn.offeredSkill : conn.requestedSkill);
    setDescription('');
    setNotice('');
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleTarget) return;

    const peerId =
      scheduleTarget.fromStudentId === currentUser.id
        ? scheduleTarget.toStudentId
        : scheduleTarget.fromStudentId;
    const peerName =
      scheduleTarget.fromStudentId === currentUser.id
        ? scheduleTarget.toStudentName
        : scheduleTarget.fromStudentName;

    const teacherId = roleMode === 'teach' ? currentUser.id : peerId;
    const teacherName = roleMode === 'teach' ? currentUser.fullName : peerName;
    const learnerId = roleMode === 'learn' ? currentUser.id : peerId;
    const learnerName = roleMode === 'learn' ? currentUser.fullName : peerName;

    const result = scheduleSession({
      connectionId: scheduleTarget.id,
      teacherId,
      teacherName,
      learnerId,
      learnerName,
      skillTopic: skillTopic.trim(),
      scheduledDate,
      scheduledTime,
      durationMinutes: Math.max(15, Number(durationMinutes) || 60),
      description: description.trim(),
    });

    if (result.ok) {
      setScheduleTarget(null);
      setActiveTab('scheduled');
      setNotice('Learning session scheduled. Mark it completed afterward to earn points.');
    }
  };

  const tabs: { id: SessionsTab; label: string; count: number }[] = [
    { id: 'incoming', label: 'Incoming Requests', count: incoming.length },
    { id: 'sent', label: 'Sent Requests', count: sent.length },
    { id: 'connections', label: 'Active Connections', count: activeConnections.length },
    { id: 'scheduled', label: 'Scheduled Sessions', count: scheduledSessions.length },
    { id: 'completed', label: 'Completed Sessions', count: completedSessions.length },
  ];

  return (
    <div className="space-y-6">
      {/* 5 Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === t.id
                ? 'bg-indigo-950 text-white dark:bg-indigo-600'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {notice && (
        <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Incoming Requests */}
      {activeTab === 'incoming' && (
        <div className="space-y-4">
          {incoming.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-sm text-slate-500">
              No incoming skill exchange requests right now.
            </div>
          ) : (
            incoming.map((req) => (
              <div
                key={req.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <Avatar src={req.fromAvatarUrl} name={req.fromStudentName} size="md" />
                  <div>
                    <div className="text-sm font-bold text-slate-950 dark:text-white">
                      {req.fromStudentName} · {req.fromCollege}
                    </div>
                    <div className="text-xs text-indigo-700 dark:text-indigo-400 font-medium mt-0.5">
                      Offers: {req.offeredSkill} · Requests: {req.requestedSkill}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                      {req.message}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      respondToConnection(req.id, 'accepted');
                      setNotice(`Accepted exchange with ${req.fromStudentName}.`);
                    }}
                    className="px-4 py-2 rounded-lg bg-indigo-950 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => respondToConnection(req.id, 'rejected')}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Sent Requests */}
      {activeTab === 'sent' && (
        <div className="space-y-4">
          {sent.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-sm text-slate-500">
              You have no pending outgoing requests.
            </div>
          ) : (
            sent.map((req) => (
              <div
                key={req.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <Avatar src={req.toAvatarUrl} name={req.toStudentName} size="md" />
                  <div>
                    <div className="text-sm font-bold text-slate-950 dark:text-white">
                      To: {req.toStudentName} · {req.toCollege}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Offering {req.offeredSkill} · Requesting {req.requestedSkill} · Status: Pending
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                      {req.message}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => cancelConnectionRequest(req.id)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-red-600 cursor-pointer shrink-0"
                >
                  Cancel Request
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Active Connections */}
      {activeTab === 'connections' && (
        <div className="grid md:grid-cols-2 gap-5">
          {activeConnections.length === 0 ? (
            <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-sm text-slate-500">
              No active connections yet. Accept an incoming request or send one from Student Matching.
            </div>
          ) : (
            activeConnections.map((conn) => {
              const peerName =
                conn.fromStudentId === currentUser.id
                  ? conn.toStudentName
                  : conn.fromStudentName;
              const peerCollege =
                conn.fromStudentId === currentUser.id
                  ? conn.toCollege
                  : conn.fromCollege;
              const peerAvatar =
                conn.fromStudentId === currentUser.id
                  ? conn.toAvatarUrl
                  : conn.fromAvatarUrl;

              return (
                <div
                  key={conn.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <Avatar src={peerAvatar} name={peerName} size="md" />
                    <div>
                      <div className="text-sm font-bold text-slate-950 dark:text-white">
                        {peerName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {peerCollege} · Exchange: {conn.offeredSkill} ↔ {conn.requestedSkill}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      Connected in-platform
                    </span>
                    <button
                      type="button"
                      onClick={() => openScheduleModal(conn)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-950 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Schedule Session</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Scheduled Sessions */}
      {activeTab === 'scheduled' && (
        <div className="space-y-4">
          {scheduledSessions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-sm text-slate-500">
              No scheduled sessions. Pick an active connection to schedule a peer session.
            </div>
          ) : (
            scheduledSessions.map((sess) => {
              const iAmTeacher = sess.teacherId === currentUser.id;
              return (
                <div
                  key={sess.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-indigo-700 dark:text-indigo-400 font-semibold">
                      {iAmTeacher ? 'You are Teaching (+30 pts)' : 'You are Learning (+20 pts)'}
                    </div>
                    <h4 className="text-base font-bold text-slate-950 dark:text-white mt-0.5">
                      {sess.skillTopic}
                    </h4>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 flex-wrap tabular-nums">
                      <span>
                        With {iAmTeacher ? sess.learnerName : sess.teacherName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{sess.scheduledDate} at {sess.scheduledTime}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {sess.durationMinutes} min
                      </span>
                    </div>
                    {sess.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                        {sess.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        completeSession(sess.id);
                        setNotice(
                          `Session marked completed! Points awarded (${iAmTeacher ? '+30' : '+20'} pts).`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Completed</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => cancelSession(sess.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-red-600 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Completed Sessions */}
      {activeTab === 'completed' && (
        <div className="space-y-4">
          {completedSessions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-sm text-slate-500">
              No completed learning sessions yet.
            </div>
          ) : (
            completedSessions.map((sess) => {
              const iAmTeacher = sess.teacherId === currentUser.id;
              return (
                <div
                  key={sess.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                      Completed · {iAmTeacher ? 'Taught (+30 pts)' : 'Learned (+20 pts)'}
                    </div>
                    <h4 className="text-base font-bold text-slate-950 dark:text-white mt-0.5">
                      {sess.skillTopic}
                    </h4>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                      Partner: {iAmTeacher ? sess.learnerName : sess.teacherName} · {sess.scheduledDate} · {sess.durationMinutes} min
                    </div>
                    {sess.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                        {sess.description}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Schedule Modal */}
      {scheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">
              Schedule Learning Session
            </h3>
            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div>
                <span className="block text-xs font-medium mb-1.5">Your role in this session</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRoleMode('learn')}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                      roleMode === 'learn'
                        ? 'bg-indigo-950 text-white border-indigo-950 dark:bg-indigo-600 dark:border-indigo-600'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    Learning (+20 pts)
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoleMode('teach')}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                      roleMode === 'teach'
                        ? 'bg-indigo-950 text-white border-indigo-950 dark:bg-indigo-600 dark:border-indigo-600'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    Teaching (+30 pts)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="sess-topic">
                  Skill topic
                </label>
                <input
                  id="sess-topic"
                  type="text"
                  required
                  value={skillTopic}
                  onChange={(e) => setSkillTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1" htmlFor="sess-date">
                    Date
                  </label>
                  <input
                    id="sess-date"
                    type="date"
                    required
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1" htmlFor="sess-time">
                    Time
                  </label>
                  <input
                    id="sess-time"
                    type="time"
                    required
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1" htmlFor="sess-dur">
                    Minutes
                  </label>
                  <input
                    id="sess-dur"
                    type="number"
                    min="15"
                    max="240"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="sess-desc">
                  Session agenda
                </label>
                <textarea
                  id="sess-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Goals, exercises, or files to review together"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setScheduleTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-950 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
