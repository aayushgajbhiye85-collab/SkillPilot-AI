import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Edit3,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ExamDateInput, StudyTask } from '../types';

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export function StudyPlannerPage() {
  const {
    workspace,
    geminiConfigured,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompleted,
    applyGeneratedStudyPlan,
  } = useApp();

  // AI Plan generator inputs
  const [subjectsInput, setSubjectsInput] = useState(
    workspace.planMeta?.subjects.join(', ') ||
      'Data Structures & Algorithms, Database Management Systems'
  );
  const [topicsInput, setTopicsInput] = useState(
    workspace.planMeta?.topics || ''
  );
  const [examDates, setExamDates] = useState<ExamDateInput[]>(
    workspace.planMeta?.examDates.length
      ? workspace.planMeta.examDates
      : [{ subject: 'Data Structures & Algorithms', date: '' }]
  );
  const [dailyHours, setDailyHours] = useState(
    String(workspace.planMeta?.dailyHours ?? 2.5)
  );
  const [preferredTime, setPreferredTime] = useState(
    workspace.planMeta?.preferredTime || 'Evening (6 PM – 10 PM)'
  );
  const [difficulty, setDifficulty] = useState(
    workspace.planMeta?.difficulty || 'Intermediate'
  );
  const [goalsInput, setGoalsInput] = useState(
    workspace.planMeta?.goals || ''
  );

  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiNotice, setAiNotice] = useState('');

  // Filters & manual task state
  const [dayFilter, setDayFilter] = useState<string>('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newDay, setNewDay] = useState('Monday');
  const [newTimeSlot, setNewTimeSlot] = useState('6:30 PM – 7:30 PM');
  const [newDuration, setNewDuration] = useState('60');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Normal'>('Medium');
  const [newSessionType, setNewSessionType] = useState<'Deep Study' | 'Practice' | 'Revision'>('Deep Study');
  const [newNotes, setNewNotes] = useState('');

  // Edit task modal/inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<StudyTask>>({});

  const completedCount = workspace.tasks.filter((t) => t.completed).length;
  const totalCount = workspace.tasks.length;
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredTasks = useMemo(() => {
    if (dayFilter === 'All') return workspace.tasks;
    return workspace.tasks.filter((t) => t.day === dayFilter);
  }, [workspace.tasks, dayFilter]);

  const handleAddExamRow = () => {
    setExamDates((prev) => [...prev, { subject: '', date: '' }]);
  };

  const handleRemoveExamRow = (idx: number) => {
    setExamDates((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiError('');
    setAiNotice('');

    const subjects = subjectsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (subjects.length === 0) {
      setAiError('Please enter at least one subject.');
      return;
    }

    const parsedHours = Number(dailyHours);
    if (!Number.isFinite(parsedHours) || parsedHours < 0.5 || parsedHours > 16) {
      setAiError('Daily study hours must be between 0.5 and 16.');
      return;
    }

    const cleanExams = examDates.filter(
      (ex) => ex.subject.trim() && ex.date.trim()
    );

    setGenerating(true);
    try {
      const res = await fetch('/api/ai/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjects,
          topics: topicsInput,
          examDates: cleanExams,
          dailyHours: parsedHours,
          preferredTime,
          difficulty,
          goals: goalsInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'Could not generate study plan.');
        setGenerating(false);
        return;
      }

      const plan = data.plan;
      const sessions = (plan.sessions || []).map(
        (s: {
          day: string;
          subject: string;
          topic: string;
          durationMinutes: number;
          timeSlot: string;
          priority: string;
          sessionType: string;
          notes: string;
        }) => ({
          day: DAYS.includes(s.day) ? s.day : 'Monday',
          subject: s.subject || subjects[0],
          topic: s.topic || 'Focused Study Session',
          durationMinutes: Math.max(15, Math.min(240, Number(s.durationMinutes) || 60)),
          timeSlot: s.timeSlot || preferredTime,
          priority:
            s.priority === 'High' || s.priority === 'Medium' || s.priority === 'Normal'
              ? s.priority
              : 'Medium',
          sessionType:
            s.sessionType === 'Deep Study' ||
            s.sessionType === 'Practice' ||
            s.sessionType === 'Revision'
              ? s.sessionType
              : 'Deep Study',
          notes: s.notes || '',
        })
      );

      applyGeneratedStudyPlan(
        {
          subjects,
          topics: topicsInput,
          examDates: cleanExams,
          dailyHours: parsedHours,
          preferredTime,
          difficulty,
          goals: goalsInput,
          weeklySummary: plan.weeklySummary || '',
          examPriorities: Array.isArray(plan.examPriorities) ? plan.examPriorities : [],
          pendingTopics: Array.isArray(plan.pendingTopics) ? plan.pendingTopics : [],
          revisionSchedule: Array.isArray(plan.revisionSchedule) ? plan.revisionSchedule : [],
        },
        sessions
      );
      setAiNotice(`Generated ${sessions.length} structured study sessions for your week.`);
    } catch {
      setAiError('Network error while connecting to the AI Study Planner service.');
    } finally {
      setGenerating(false);
    }
  };

  const handleAddManualTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newTopic.trim()) return;
    addTask({
      subject: newSubject.trim(),
      topic: newTopic.trim(),
      day: newDay,
      timeSlot: newTimeSlot.trim() || '6:00 PM – 7:00 PM',
      durationMinutes: Math.max(15, Number(newDuration) || 60),
      priority: newPriority,
      sessionType: newSessionType,
      notes: newNotes.trim(),
    });
    setNewSubject('');
    setNewTopic('');
    setNewNotes('');
    setShowAddForm(false);
  };

  const startEditing = (task: StudyTask) => {
    setEditingId(task.id);
    setEditDraft({
      subject: task.subject,
      topic: task.topic,
      day: task.day,
      timeSlot: task.timeSlot,
      durationMinutes: task.durationMinutes,
      priority: task.priority,
      notes: task.notes,
    });
  };

  const saveEdit = (taskId: string) => {
    updateTask(taskId, editDraft);
    setEditingId(null);
    setEditDraft({});
  };

  return (
    <div className="space-y-8">
      {/* Top Progress Summary */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              Weekly Study Completion
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {completedCount} of {totalCount} study sessions completed (+10 pts per completed task)
            </p>
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
            {completionPct}%
          </div>
        </div>
        <div className="mt-3 h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: AI Study Plan Generator Form */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-5 h-5 text-indigo-700 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-950 dark:text-white">
              Gemini Study Plan Generator
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Build a personalized weekly timetable from your real subjects and exam dates.
          </p>

          {!geminiConfigured && (
            <div className="mb-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Gemini API key is not configured on the server yet. You can still add and edit tasks manually, or add GEMINI_API_KEY in Settings &gt; Secrets to enable AI generation.
              </span>
            </div>
          )}

          {aiError && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-200"
            >
              {aiError}
            </div>
          )}

          {aiNotice && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200">
              {aiNotice}
            </div>
          )}

          <form onSubmit={handleGeneratePlan} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1" htmlFor="sp-subjects">
                Subjects (comma-separated)
              </label>
              <input
                id="sp-subjects"
                type="text"
                required
                value={subjectsInput}
                onChange={(e) => setSubjectsInput(e.target.value)}
                placeholder="e.g. Algorithms, Operating Systems, Linear Algebra"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" htmlFor="sp-topics">
                Key topics or syllabus units
              </label>
              <textarea
                id="sp-topics"
                rows={2}
                value={topicsInput}
                onChange={(e) => setTopicsInput(e.target.value)}
                placeholder="e.g. Dynamic Programming, Deadlocks, Eigenvalues"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium">Exam dates (optional)</span>
                <button
                  type="button"
                  onClick={handleAddExamRow}
                  className="text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  + Add Exam
                </button>
              </div>
              <div className="space-y-2">
                {examDates.map((ex, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={ex.subject}
                      onChange={(e) =>
                        setExamDates((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, subject: e.target.value } : row
                          )
                        )
                      }
                      placeholder="Subject"
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                    />
                    <input
                      type="date"
                      value={ex.date}
                      onChange={(e) =>
                        setExamDates((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, date: e.target.value } : row
                          )
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                    />
                    {examDates.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveExamRow(idx)}
                        aria-label="Remove exam row"
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="sp-hours">
                  Daily hours
                </label>
                <input
                  id="sp-hours"
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="16"
                  required
                  value={dailyHours}
                  onChange={(e) => setDailyHours(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="sp-diff">
                  Difficulty level
                </label>
                <select
                  id="sp-diff"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                >
                  <option>Foundational</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" htmlFor="sp-time">
                Preferred study time
              </label>
              <select
                id="sp-time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                <option>Morning (6 AM – 10 AM)</option>
                <option>Afternoon (1 PM – 5 PM)</option>
                <option>Evening (6 PM – 10 PM)</option>
                <option>Late Night (9 PM – 12 AM)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" htmlFor="sp-goals">
                Learning goals
              </label>
              <input
                id="sp-goals"
                type="text"
                value={goalsInput}
                onChange={(e) => setGoalsInput(e.target.value)}
                placeholder="e.g. Finish past papers and strengthen graph proofs"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={generating}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
              <span>
                {generating
                  ? 'Generating Plan...'
                  : workspace.planMeta
                  ? 'Regenerate AI Study Plan'
                  : 'Generate AI Study Plan'}
              </span>
            </button>
          </form>
        </div>

        {/* Right: Timetable, Strategy & Editable Tasks */}
        <div className="lg:col-span-7 space-y-6">
          {workspace.planMeta && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-950 dark:text-white">
                  Plan Strategy & Revision Focus
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {workspace.planMeta.dailyHours}h/day · {workspace.planMeta.difficulty}
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {workspace.planMeta.weeklySummary}
              </p>

              <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white mb-2">
                    Exam Priorities
                  </h4>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {workspace.planMeta.examPriorities.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white mb-2">
                    Revision & Pending Topics
                  </h4>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {workspace.planMeta.revisionSchedule.slice(0, 2).map((r, i) => (
                      <li key={`rev-${i}`}>{r}</li>
                    ))}
                    {workspace.planMeta.pendingTopics.slice(0, 2).map((pt, i) => (
                      <li key={`pend-${i}`}>Watch topic: {pt}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Task List & Calendar Filter */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <h3 className="text-base font-bold text-slate-950 dark:text-white">
                Study Timetable & Tasks
              </h3>
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer w-fit"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Study Task</span>
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddManualTask}
                className="mb-6 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder="Subject name"
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    placeholder="Topic or exercise"
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <select
                    value={newDay}
                    onChange={(e) => setNewDay(e.target.value)}
                    className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    {DAYS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newTimeSlot}
                    onChange={(e) => setNewTimeSlot(e.target.value)}
                    placeholder="Time slot"
                    className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                  <input
                    type="number"
                    min="15"
                    max="240"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    placeholder="Mins"
                    className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                  <select
                    value={newPriority}
                    onChange={(e) =>
                      setNewPriority(e.target.value as 'High' | 'Medium' | 'Normal')
                    }
                    className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Normal">Normal Priority</option>
                  </select>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <select
                    value={newSessionType}
                    onChange={(e) =>
                      setNewSessionType(
                        e.target.value as 'Deep Study' | 'Practice' | 'Revision'
                      )
                    }
                    className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="Deep Study">Deep Study</option>
                    <option value="Practice">Practice</option>
                    <option value="Revision">Revision</option>
                  </select>
                  <input
                    type="text"
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="Session notes (optional)"
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
                <div className="flex items-center gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-indigo-950 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Save Task
                  </button>
                </div>
              </form>
            )}

            {/* Day Filter Segmented Bar */}
            <div className="flex items-center gap-1 overflow-x-auto pb-2 mb-4">
              {['All', ...DAYS].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDayFilter(d)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    dayFilter === d
                      ? 'bg-indigo-950 text-white dark:bg-indigo-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {d === 'All' ? 'All Days' : d.slice(0, 3)}
                </button>
              ))}
            </div>

            {filteredTasks.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No study sessions scheduled for {dayFilter}. Generate an AI plan or add a task above.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTasks.map((task) => {
                  const isEditing = editingId === task.id;
                  return (
                    <div key={task.id} className="py-4">
                      {isEditing ? (
                        <div className="space-y-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg">
                          <div className="grid sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={editDraft.subject ?? ''}
                              onChange={(e) =>
                                setEditDraft((prev) => ({ ...prev, subject: e.target.value }))
                              }
                              className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                            />
                            <input
                              type="text"
                              value={editDraft.topic ?? ''}
                              onChange={(e) =>
                                setEditDraft((prev) => ({ ...prev, topic: e.target.value }))
                              }
                              className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                            />
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <select
                              value={editDraft.day ?? 'Monday'}
                              onChange={(e) =>
                                setEditDraft((prev) => ({ ...prev, day: e.target.value }))
                              }
                              className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                            >
                              {DAYS.map((d) => (
                                <option key={d}>{d}</option>
                              ))}
                            </select>
                            <input
                              type="text"
                              value={editDraft.timeSlot ?? ''}
                              onChange={(e) =>
                                setEditDraft((prev) => ({ ...prev, timeSlot: e.target.value }))
                              }
                              className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                            />
                            <input
                              type="number"
                              value={editDraft.durationMinutes ?? 60}
                              onChange={(e) =>
                                setEditDraft((prev) => ({
                                  ...prev,
                                  durationMinutes: Number(e.target.value) || 60,
                                }))
                              }
                              className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-3 py-1 text-xs text-slate-500 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEdit(task.id)}
                              className="px-3 py-1 rounded bg-indigo-950 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => toggleTaskCompleted(task.id)}
                            aria-label={`Toggle completion for ${task.topic}`}
                            className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              task.completed
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                            }`}
                          >
                            {task.completed && <Check className="w-3.5 h-3.5" />}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div
                                className={`text-sm font-semibold ${
                                  task.completed
                                    ? 'line-through text-slate-400 dark:text-slate-500'
                                    : 'text-slate-950 dark:text-white'
                                }`}
                              >
                                {task.topic}
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startEditing(task)}
                                  aria-label={`Edit ${task.topic}`}
                                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteTask(task.id)}
                                  aria-label={`Delete ${task.topic}`}
                                  className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2 flex-wrap">
                              <span className="font-medium text-slate-700 dark:text-slate-300">
                                {task.subject}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{task.day}</span>
                              <span aria-hidden="true">·</span>
                              <span>{task.timeSlot}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Clock className="w-3 h-3" />
                                {task.durationMinutes} min
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{task.sessionType}</span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  task.priority === 'High'
                                    ? 'text-amber-700 dark:text-amber-400 font-medium'
                                    : ''
                                }
                              >
                                {task.priority} Priority
                              </span>
                            </div>

                            {task.notes && (
                              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
                                {task.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
