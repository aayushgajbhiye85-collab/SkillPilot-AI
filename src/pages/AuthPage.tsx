import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Info, Lock, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_STUDENTS } from '../data/demoData';
import { Avatar } from '../components/Avatar';

export function AuthPage() {
  const { navigate, registerAccount, loginAccount, loginDemo } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [college, setCollege] = useState('');
  const [department, setDepartment] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('2nd Year');
  const [interestsInput, setInterestsInput] = useState('');
  const [teachInput, setTeachInput] = useState('');
  const [learnInput, setLearnInput] = useState('');
  const [availabilityInput, setAvailabilityInput] = useState('Weekdays 6–9 PM');

  const parseCommaList = (val: string) =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const passwordHasMin = password.length >= 8;
  const passwordHasUpper = /[A-Z]/.test(password);
  const passwordHasLower = /[a-z]/.test(password);
  const passwordHasNum = /[0-9]/.test(password);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await loginAccount(loginEmail, loginPassword);
    setLoading(false);
    if (!result.ok) {
      setError(result.error || 'Unable to sign in.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!passwordHasMin || !passwordHasUpper || !passwordHasLower || !passwordHasNum) {
      setError(
        'Password must be at least 8 characters and include uppercase, lowercase, and a number.'
      );
      return;
    }

    const teachSkills = parseCommaList(teachInput);
    const learnSkills = parseCommaList(learnInput);
    if (teachSkills.length === 0 || learnSkills.length === 0) {
      setError('Please list at least one skill you can teach and one skill you want to learn.');
      return;
    }

    setLoading(true);
    const result = await registerAccount({
      fullName,
      email,
      password,
      college,
      department,
      yearOfStudy,
      interests: parseCommaList(interestsInput),
      teachSkills,
      learnSkills,
      availability: parseCommaList(availabilityInput),
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.error || 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to SkillPilot AI</span>
          </button>
          <span className="text-lg font-bold text-slate-950 dark:text-white">
            SkillPilot AI
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Account Form */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg mb-6 w-fit">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Student Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-800 dark:text-red-200"
              >
                {error}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                    Sign in to your student account
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Access your personal study plans, peer sessions, and saved resources.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" htmlFor="login-email">
                    Email address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" htmlFor="login-password">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                    Create your student profile
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Registered accounts start with a clean personal workspace separate from Demo Mode.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5" htmlFor="reg-name">
                      Full name
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ananya Rao"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5" htmlFor="reg-email">
                      Email address
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ananya@college.edu"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" htmlFor="reg-password">
                    Password
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars, uppercase, lowercase, number"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <span className={passwordHasMin ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                      {passwordHasMin ? '✓' : '·'} 8+ characters
                    </span>
                    <span className={passwordHasUpper ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                      {passwordHasUpper ? '✓' : '·'} Uppercase letter
                    </span>
                    <span className={passwordHasLower ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                      {passwordHasLower ? '✓' : '·'} Lowercase letter
                    </span>
                    <span className={passwordHasNum ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                      {passwordHasNum ? '✓' : '·'} Number
                    </span>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="block text-sm font-medium mb-1.5" htmlFor="reg-college">
                      College name
                    </label>
                    <input
                      id="reg-college"
                      type="text"
                      required
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="NIT / State Univ"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-sm font-medium mb-1.5" htmlFor="reg-dept">
                      Department
                    </label>
                    <input
                      id="reg-dept"
                      type="text"
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Computer Science"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-sm font-medium mb-1.5" htmlFor="reg-year">
                      Year of study
                    </label>
                    <select
                      id="reg-year"
                      value={yearOfStudy}
                      onChange={(e) => setYearOfStudy(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      <option>1st Year</option>
                      <option>2nd Year</option>
                      <option>3rd Year</option>
                      <option>4th Year</option>
                      <option>Postgraduate</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" htmlFor="reg-teach">
                    Skills you can teach (comma-separated)
                  </label>
                  <input
                    id="reg-teach"
                    type="text"
                    required
                    value={teachInput}
                    onChange={(e) => setTeachInput(e.target.value)}
                    placeholder="e.g. Python, Calculus, Public Speaking"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" htmlFor="reg-learn">
                    Skills you want to learn (comma-separated)
                  </label>
                  <input
                    id="reg-learn"
                    type="text"
                    required
                    value={learnInput}
                    onChange={(e) => setLearnInput(e.target.value)}
                    placeholder="e.g. Graphic Design, Web Development, Data Science"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1.5" htmlFor="reg-interests">
                      Learning interests (comma-separated)
                    </label>
                    <input
                      id="reg-interests"
                      type="text"
                      value={interestsInput}
                      onChange={(e) => setInterestsInput(e.target.value)}
                      placeholder="AI, UI Systems, Hackathons"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5" htmlFor="reg-avail">
                      Availability
                    </label>
                    <input
                      id="reg-avail"
                      type="text"
                      value={availabilityInput}
                      onChange={(e) => setAvailabilityInput(e.target.value)}
                      placeholder="Weekdays 6–9 PM, Saturdays"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{loading ? 'Creating account...' : 'Create Student Account'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Demo Mode Quick Access */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
              <div className="flex items-start gap-3 mb-4">
                <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white">
                    Hackathon Demo Mode
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Firebase cloud persistence is optional. Launch Demo Mode with isolated sample student profiles, pre-loaded study tasks, and live mutual matching—stored locally without mixing into registered accounts.
                  </p>
                </div>
              </div>

              <div className="space-y-3 mt-5">
                {DEMO_STUDENTS.map((student) => (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => loginDemo(student.id)}
                    className="w-full text-left p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 bg-slate-50 dark:bg-slate-950 transition-colors flex items-center gap-3 cursor-pointer"
                  >
                    <Avatar src={student.avatarUrl} name={student.fullName} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-950 dark:text-white">
                        Enter Demo as {student.fullName}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">
                        Teaches: {student.teachSkills.slice(0, 2).join(', ')} · Wants: {student.learnSkills.slice(0, 2).join(', ')}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Account passwords are salted and hashed on the server via scrypt. Private emails are never displayed on public marketplace or matching cards.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
