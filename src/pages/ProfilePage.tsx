import React, { useState } from 'react';
import { Award, CheckCircle2, Edit3, Shield } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Avatar } from '../components/Avatar';

export function ProfilePage() {
  const {
    currentUser,
    workspace,
    totalLearningHours,
    completedTeachingCount,
    achievements,
    totalPoints,
    updateProfile,
    updatePrivacy,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [college, setCollege] = useState(currentUser?.college ?? '');
  const [department, setDepartment] = useState(currentUser?.department ?? '');
  const [yearOfStudy, setYearOfStudy] = useState(currentUser?.yearOfStudy ?? '');
  const [bio, setBio] = useState(currentUser?.bio ?? '');
  const [teachInput, setTeachInput] = useState(
    currentUser?.teachSkills.join(', ') ?? ''
  );
  const [learnInput, setLearnInput] = useState(
    currentUser?.learnSkills.join(', ') ?? ''
  );
  const [interestsInput, setInterestsInput] = useState(
    currentUser?.interests.join(', ') ?? ''
  );
  const [availabilityInput, setAvailabilityInput] = useState(
    currentUser?.availability.join(', ') ?? ''
  );

  if (!currentUser) return null;

  const completedTasks = workspace.tasks.filter((t) => t.completed).length;
  const totalTasks = workspace.tasks.length;
  const studyProgressPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const unlockedBadges = achievements.filter((a) => a.unlocked);

  const parseList = (val: string) =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const startEditing = () => {
    setFullName(currentUser.fullName);
    setCollege(currentUser.college);
    setDepartment(currentUser.department);
    setYearOfStudy(currentUser.yearOfStudy);
    setBio(currentUser.bio);
    setTeachInput(currentUser.teachSkills.join(', '));
    setLearnInput(currentUser.learnSkills.join(', '));
    setInterestsInput(currentUser.interests.join(', '));
    setAvailabilityInput(currentUser.availability.join(', '));
    setEditing(true);
    setSavedNotice('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: fullName.trim() || currentUser.fullName,
      college: college.trim() || currentUser.college,
      department: department.trim() || currentUser.department,
      yearOfStudy: yearOfStudy.trim() || currentUser.yearOfStudy,
      bio: bio.trim(),
      teachSkills: parseList(teachInput),
      learnSkills: parseList(learnInput),
      interests: parseList(interestsInput),
      availability: parseList(availabilityInput),
    });
    setEditing(false);
    setSavedNotice('Profile updated. Student matching scores have been refreshed.');
  };

  return (
    <div className="space-y-8">
      {savedNotice && (
        <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Profile Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
          <div className="flex items-start gap-4">
            <Avatar src={currentUser.avatarUrl} name={currentUser.fullName} size="xl" />
            <div>
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                {currentUser.fullName}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                {currentUser.college} · {currentUser.department} · {currentUser.yearOfStudy}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Private account email: {currentUser.email} (never shown publicly)
              </p>
              {currentUser.bio && (
                <p className="text-sm text-slate-700 dark:text-slate-300 mt-3 max-w-2xl leading-relaxed">
                  {currentUser.bio}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => (editing ? setEditing(false) : startEditing())}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 cursor-pointer w-fit"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{editing ? 'Cancel Editing' : 'Edit Profile'}</span>
          </button>
        </div>

        {editing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Full name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">College</label>
                <input
                  type="text"
                  required
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Department</label>
                <input
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Year of study</label>
                <input
                  type="text"
                  required
                  value={yearOfStudy}
                  onChange={(e) => setYearOfStudy(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Bio</label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Skills you can teach (comma-separated)
                </label>
                <input
                  type="text"
                  value={teachInput}
                  onChange={(e) => setTeachInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Skills you want to learn (comma-separated)
                </label>
                <input
                  type="text"
                  value={learnInput}
                  onChange={(e) => setLearnInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Learning interests (comma-separated)
                </label>
                <input
                  type="text"
                  value={interestsInput}
                  onChange={(e) => setInterestsInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Availability windows (comma-separated)
                </label>
                <input
                  type="text"
                  value={availabilityInput}
                  onChange={(e) => setAvailabilityInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-indigo-950 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
              >
                Save Profile Changes
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Learning Hours</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
            {totalLearningHours}h
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Teaching Sessions</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
            {completedTeachingCount}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Study Plan Progress</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
            {studyProgressPct}%
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Reputation Points</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
            {totalPoints}
          </div>
        </div>
      </div>

      {/* Skills + Weekly Activity Chart */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <h3 className="text-base font-bold text-slate-950 dark:text-white">
            Skills & Interests
          </h3>
          <div className="space-y-4 text-sm">
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Skills Offered
              </div>
              <div className="text-slate-900 dark:text-slate-100">
                {currentUser.teachSkills.join(' · ') || 'None specified'}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Skills Learning
              </div>
              <div className="text-slate-900 dark:text-slate-100">
                {currentUser.learnSkills.join(' · ') || 'None specified'}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Learning Interests
              </div>
              <div className="text-slate-900 dark:text-slate-100">
                {currentUser.interests.join(' · ') || 'None specified'}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Availability
              </div>
              <div className="text-slate-900 dark:text-slate-100">
                {currentUser.availability.join(' · ') || 'Flexible'}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Unlocked Badges ({unlockedBadges.length})
            </div>
            {unlockedBadges.length === 0 ? (
              <p className="text-xs text-slate-500">No badges unlocked yet.</p>
            ) : (
              <div className="space-y-2">
                {unlockedBadges.map((b) => (
                  <div key={b.id} className="flex items-center gap-2 text-xs font-medium">
                    <Award className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />
                    <span>{b.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-bold text-slate-950 dark:text-white mb-1">
            Weekly Activity Analytics
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            Hours logged across personal study blocks and peer skill exchanges
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={workspace.weeklyProgress}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" unit="h" />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="studyHours"
                  name="Study Hours"
                  stroke="#4338ca"
                  fill="#4338ca"
                  fillOpacity={0.18}
                />
                <Area
                  type="monotone"
                  dataKey="peerHours"
                  name="Peer Hours"
                  stroke="#7c3aed"
                  fill="#7c3aed"
                  fillOpacity={0.18}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Privacy Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-1">
          <Shield className="w-5 h-5 text-indigo-700 dark:text-indigo-400" />
          <h3 className="text-base font-bold text-slate-950 dark:text-white">
            Profile Privacy Controls
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          Control which profile details are visible to other students in matching and marketplace views.
        </p>

        <div className="grid sm:grid-cols-3 gap-4">
          <label className="flex items-center justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
            <span className="text-xs font-medium">Show college name</span>
            <input
              type="checkbox"
              checked={currentUser.privacy.showCollege}
              onChange={(e) =>
                updatePrivacy({ ...currentUser.privacy, showCollege: e.target.checked })
              }
              className="w-4 h-4 accent-indigo-600"
            />
          </label>
          <label className="flex items-center justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
            <span className="text-xs font-medium">Show learning stats</span>
            <input
              type="checkbox"
              checked={currentUser.privacy.showStats}
              onChange={(e) =>
                updatePrivacy({ ...currentUser.privacy, showStats: e.target.checked })
              }
              className="w-4 h-4 accent-indigo-600"
            />
          </label>
          <label className="flex items-center justify-between p-4 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
            <span className="text-xs font-medium">Show schedule availability</span>
            <input
              type="checkbox"
              checked={currentUser.privacy.showAvailability}
              onChange={(e) =>
                updatePrivacy({
                  ...currentUser.privacy,
                  showAvailability: e.target.checked,
                })
              }
              className="w-4 h-4 accent-indigo-600"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
