import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Bot,
  Calendar,
  CheckCircle2,
  LineChart,
  Moon,
  Repeat,
  Sun,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_AVATARS } from '../data/demoData';
import { Avatar } from '../components/Avatar';

const FEATURES = [
  {
    number: '01',
    title: 'Personalized AI Study Planner',
    description:
      'Enter your subjects, topics, exam dates, and daily hours to generate an editable weekly timetable with spaced revision blocks.',
    icon: Calendar,
  },
  {
    number: '02',
    title: 'AI Academic Assistant',
    description:
      'Ask tough course questions, turn lecture notes into concise summaries, and generate practice MCQs and worked examples.',
    icon: Bot,
  },
  {
    number: '03',
    title: 'Peer-to-Peer Skill Exchange',
    description:
      'List skills you can teach alongside skills you want to learn, and collaborate directly with peers across departments.',
    icon: Repeat,
  },
  {
    number: '04',
    title: 'Smart Student Matching',
    description:
      'Transparent matching pairs mutual learners—like Python mentors seeking Graphic Design with designers seeking Python.',
    icon: Users,
  },
  {
    number: '05',
    title: 'Learning Progress Tracking',
    description:
      'Monitor weekly study hours, completed sessions, task completion rates, and exam readiness in one focused workspace.',
    icon: LineChart,
  },
  {
    number: '06',
    title: 'Rewards & Achievements',
    description:
      'Earn verified points for completed study tasks, peer teaching sessions, shared resources, and consistent study streaks.',
    icon: Award,
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    name: 'Aayush Sharma',
    role: '3rd Year Computer Science',
    college: 'National Institute of Technology',
    avatar: DEMO_AVATARS.aayush,
    quote:
      'Before finals I struggled to balance Algorithms prep with learning UI design. SkillPilot organized my daily revision blocks and matched me with Rahul for weekly design critiques.',
  },
  {
    name: 'Rahul Verma',
    role: '3rd Year Design & Visual Media',
    college: 'National Institute of Technology',
    avatar: DEMO_AVATARS.rahul,
    quote:
      'Teaching Figma layout systems in exchange for hands-on Python scripting sessions saved me weeks of trial and error and turned studying into a collaborative routine.',
  },
  {
    name: 'Priya Nair',
    role: '4th Year Data Science',
    college: 'Indian Institute of Science & Tech',
    avatar: DEMO_AVATARS.priya,
    quote:
      'The AI tutor breaks down dense linear algebra derivations step by step, and sharing resources with peers keeps our study group accountable every week.',
  },
];

export function LandingPage() {
  const { currentUser, navigate, loginDemo, theme, toggleTheme } = useApp();
  const [heroImageError, setHeroImageError] = useState(false);

  const handleGetStarted = () => {
    if (currentUser) {
      navigate('dashboard');
    } else {
      navigate('auth');
    }
  };

  const handleExploreSkills = () => {
    if (currentUser) {
      navigate('marketplace');
    } else {
      loginDemo('demo-aayush');
      navigate('marketplace');
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0"
          >
            SkillPilot AI
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#features"
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#skillswap-preview"
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              SkillSwap
            </a>
            <a
              href="#testimonials"
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Stories
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleGetStarted}
              className="px-4 py-2 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {currentUser ? 'Open Dashboard' : 'Get Started'}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="py-14 sm:py-20 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-indigo-700 dark:text-indigo-400 mb-4">
                Learn Together · Grow Together · Achieve More
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-[1.1] text-balance mb-6">
                Your Skills. Your Goals. Your AI-Powered Future.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8">
                SkillPilot AI pairs a structured, Gemini-powered study planner and academic tutor with a peer-to-peer student skill exchange marketplace—so you prepare smarter for exams while trading real skills with classmates.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleGetStarted}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleExploreSkills}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore Skills</span>
                </button>
                <button
                  type="button"
                  onClick={() => loginDemo('demo-aayush')}
                  className="text-sm font-medium text-indigo-700 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer px-2 py-2"
                >
                  Launch Interactive Demo
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[280px]">
                {!heroImageError ? (
                  <img
                    src={DEMO_AVATARS.hero}
                    alt="College students collaborating on laptops in a bright study commons"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-indigo-950 to-slate-900 text-white">
                    <Bot className="w-10 h-10 mb-3 text-indigo-300" />
                    <p className="text-lg font-semibold">SkillPilot AI Workspace</p>
                    <p className="text-sm text-slate-300 mt-1">
                      AI Study Planning + Peer Skill Exchange
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width workspace summary strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
                7-Day
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Adaptive exam & topic timetables
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
                6 Modes
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Tutor, notes, MCQs, and summaries
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
                10 Categories
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Peer-to-peer student skill exchange
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
                100% Mutual
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Transparent skill & schedule matching
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              Built for how university students actually study and collaborate
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 mt-3">
              Every module works together—turning exam schedules into daily action and pairing complementary learners across campus.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.number}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-mono font-semibold text-indigo-700 dark:text-indigo-400 tabular-nums">
                        {feat.number}
                      </span>
                      <Icon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-950 dark:text-white mb-2">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works & Mutual Matching Preview */}
      <section id="how-it-works" className="py-16 sm:py-20 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 space-y-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                How SkillPilot AI works in three steps
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 mt-3">
                Move from scattered notes and solo cramming to structured study blocks and reciprocal peer mentoring.
              </p>
            </div>

            <div className="space-y-6">
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                  01. Set your academic targets and skills
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  Add your upcoming exams, daily available study hours, subjects you can teach peers, and skills you want to pick up this semester.
                </p>
              </div>
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                  02. Generate plans and learn with Gemini
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  Build an editable weekly timetable prioritized around exam dates, and use the AI tutor for step-by-step explanations, MCQs, and note summaries.
                </p>
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                  03. Match with peers and schedule exchanges
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  Send connection requests to high-match classmates, schedule 1-on-1 teaching or learning sessions, and track your earned points and badges.
                </p>
              </div>
            </div>
          </div>

          {/* Mutual Exchange Concrete Example */}
          <div
            id="skillswap-preview"
            className="lg:col-span-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
          >
            <div className="text-xs font-medium text-indigo-700 dark:text-indigo-400 mb-2">
              Sample Mutual Skill Exchange
            </div>
            <h3 className="text-xl font-bold text-slate-950 dark:text-white mb-6">
              Transparent peer matching in action
            </h3>

            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex items-center gap-4">
                <Avatar src={DEMO_AVATARS.aayush} name="Aayush Sharma" size="md" />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-950 dark:text-white text-sm">
                    Aayush Sharma · Computer Science
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Teaches: Python, HTML · Wants to learn: Graphic Design
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex items-center gap-4">
                <Avatar src={DEMO_AVATARS.rahul} name="Rahul Verma" size="md" />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-950 dark:text-white text-sm">
                    Rahul Verma · Design & Visual Media
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Teaches: Graphic Design, UI Design · Wants to learn: Python
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-sm text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-950 dark:text-white">
                  Mutual Exchange Detected:
                </span>{' '}
                Aayush teaches Python while Rahul teaches Graphic Design, with overlapping weekday evening availability.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits & Sample Testimonials */}
      <section id="testimonials" className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                Student Stories
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                Sample campus scenarios illustrating how students combine AI planning with peer exchange.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
              >
                <blockquote className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-6">
                  "{item.quote}"
                </blockquote>
                <figcaption className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Avatar src={item.avatar} name={item.name} size="md" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-950 dark:text-white truncate">
                      {item.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {item.role} · Sample Profile
                    </div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
            Ready to structure your semester and trade skills with peers?
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-4 max-w-2xl mx-auto">
            Create a student account to save your own study plans and skill listings, or explore the pre-populated Demo Mode immediately.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleGetStarted}
              className="px-6 py-3 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {currentUser ? 'Go to Dashboard' : 'Create Student Account'}
            </button>
            <button
              type="button"
              onClick={() => loginDemo('demo-aayush')}
              className="px-6 py-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold transition-colors cursor-pointer"
            >
              Try Demo Mode as Aayush
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
          <div className="font-medium text-slate-800 dark:text-slate-200">
            SkillPilot AI · Learn Together. Grow Together. Achieve More.
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            <button
              type="button"
              onClick={handleGetStarted}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Student Portal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
