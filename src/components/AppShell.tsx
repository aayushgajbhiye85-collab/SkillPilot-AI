import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Bot,
  Calendar,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Repeat,
  Settings,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_STUDENTS } from '../data/demoData';
import type { PageId } from '../types';
import { Avatar } from './Avatar';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'planner', label: 'AI Study Planner', icon: Calendar },
  { id: 'assistant', label: 'AI Assistant', icon: Bot },
  { id: 'marketplace', label: 'SkillSwap Market', icon: Repeat },
  { id: 'matching', label: 'Student Matching', icon: Users },
  { id: 'sessions', label: 'My Sessions', icon: Compass },
  { id: 'resources', label: 'Resources', icon: BookOpen },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const PAGE_TITLES: Record<PageId, string> = {
  landing: 'SkillPilot AI',
  auth: 'Account Access',
  dashboard: 'Student Dashboard',
  planner: 'AI Study Planner',
  assistant: 'AI Learning Assistant',
  marketplace: 'SkillSwap Marketplace',
  matching: 'Smart Student Matching',
  sessions: 'Connections & Learning Sessions',
  resources: 'Learning Resources',
  achievements: 'Achievements & Leaderboard',
  profile: 'Student Profile',
  settings: 'Settings',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    currentPage,
    navigate,
    theme,
    toggleTheme,
    logout,
    switchDemoStudent,
    workspace,
    totalPoints,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const incomingCount = workspace.connections.filter(
    (c) => c.toStudentId === currentUser.id && c.status === 'pending'
  ).length;

  const handleNav = (id: PageId) => {
    navigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-30">
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="text-lg font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            SkillPilot AI
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-950 text-white dark:bg-indigo-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'sessions' && incomingCount > 0 && (
                  <span className="text-xs font-mono tabular-nums font-semibold">
                    {incomingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <button
            type="button"
            onClick={() => handleNav('profile')}
            className="w-full flex items-center gap-3 text-left p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Avatar src={currentUser.avatarUrl} name={currentUser.fullName} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate text-slate-900 dark:text-white">
                {currentUser.fullName}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                {totalPoints} pts · {currentUser.isDemo ? 'Demo' : 'Registered'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Sticky Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white truncate">
              {PAGE_TITLES[currentPage]}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {currentUser.isDemo && (
              <div className="hidden sm:flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 rounded-lg px-3 py-1.5">
                <span className="font-semibold whitespace-nowrap">Demo Mode</span>
                <span aria-hidden="true">·</span>
                <label htmlFor="demo-persona-switch" className="sr-only">
                  Switch demo student
                </label>
                <select
                  id="demo-persona-switch"
                  value={currentUser.id}
                  onChange={(e) => switchDemoStudent(e.target.value)}
                  className="bg-transparent font-medium text-amber-900 dark:text-amber-200 focus:outline-none cursor-pointer"
                >
                  {DEMO_STUDENTS.map((s) => (
                    <option key={s.id} value={s.id} className="text-slate-900 bg-white">
                      Viewing as {s.fullName.split(' ')[0]}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Mobile Demo Mode Notice */}
        {currentUser.isDemo && (
          <div className="sm:hidden px-4 py-2 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800/70 flex items-center justify-between text-xs text-amber-900 dark:text-amber-200">
            <span className="font-semibold">Demo Mode (Sample Data)</span>
            <select
              aria-label="Switch demo student"
              value={currentUser.id}
              onChange={(e) => switchDemoStudent(e.target.value)}
              className="bg-transparent font-medium focus:outline-none"
            >
              {DEMO_STUDENTS.map((s) => (
                <option key={s.id} value={s.id} className="text-slate-900 bg-white">
                  {s.fullName.split(' ')[0]}
                </option>
              ))}
            </select>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full flex flex-col border-r border-slate-200 dark:border-slate-800 z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <span className="text-lg font-bold text-slate-950 dark:text-white">
                SkillPilot AI
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-indigo-950 text-white dark:bg-indigo-600'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'sessions' && incomingCount > 0 && (
                      <span className="text-xs font-mono tabular-nums font-semibold">
                        {incomingCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
