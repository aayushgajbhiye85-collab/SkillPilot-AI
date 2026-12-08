import { useState } from 'react';
import { CheckCircle2, LogOut, Moon, RotateCcw, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_STUDENTS } from '../data/demoData';

export function SettingsPage() {
  const {
    currentUser,
    theme,
    toggleTheme,
    geminiConfigured,
    switchDemoStudent,
    resetDemoWorkspace,
    logout,
    navigate,
  } = useApp();

  const [resetNotice, setResetNotice] = useState('');

  if (!currentUser) return null;

  const handleResetDemo = () => {
    resetDemoWorkspace();
    setResetNotice('Demo workspace restored to initial sample students, tasks, and sessions.');
  };

  return (
    <div className="max-w-3xl space-y-6">
      {resetNotice && (
        <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{resetNotice}</span>
        </div>
      )}

      {/* Appearance */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            Appearance
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Switch between Light and Dark theme across the entire SkillPilot AI workspace.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
        </button>
      </div>

      {/* Account & Data Mode */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-950 dark:text-white">
            Account & Data Environment
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {currentUser.isDemo
              ? 'You are currently using Demo Mode with isolated sample data persisted locally in your browser.'
              : 'You are signed in with a registered student account. Your data is isolated from Demo Mode.'}
          </p>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
          <div>
            <span className="font-semibold">Signed in as:</span> {currentUser.fullName}
          </div>
          <div>
            <span className="font-semibold">Mode:</span>{' '}
            {currentUser.isDemo ? 'Demo Mode (Sample Data)' : 'Registered Student Account'}
          </div>
          <div>
            <span className="font-semibold">Gemini AI Service:</span>{' '}
            {geminiConfigured
              ? 'Connected on server'
              : 'Not configured (set GEMINI_API_KEY in Settings > Secrets)'}
          </div>
        </div>

        {currentUser.isDemo && (
          <div className="pt-2 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Switch Demo Persona
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Test mutual skill exchange requests between Aayush, Rahul, and Priya.
                </div>
              </div>
              <select
                aria-label="Switch demo persona"
                value={currentUser.id}
                onChange={(e) => switchDemoStudent(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium"
              >
                {DEMO_STUDENTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.teachSkills[0]})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Restore sample tasks, connections, and resources
              </div>
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Shortcuts & Sign Out */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('profile')}
          className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          Manage Profile & Privacy
        </button>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
