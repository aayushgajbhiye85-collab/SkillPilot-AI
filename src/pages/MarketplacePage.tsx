import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  SKILL_CATEGORIES,
  type ExperienceLevel,
  type SkillCategory,
  type SkillListing,
  type TeachingFormat,
} from '../types';
import { Avatar } from '../components/Avatar';

const EXPERIENCE_LEVELS: ExperienceLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const TEACHING_FORMATS: TeachingFormat[] = [
  'Live 1-on-1 Video',
  'Screen Share + Code Review',
  'Async Notes & Feedback',
  'Campus Study Group',
];

export function MarketplacePage() {
  const {
    currentUser,
    workspace,
    peerDirectory,
    addListing,
    updateListing,
    deleteListing,
    addWantedSkill,
    deleteWantedSkill,
    sendConnectionRequest,
    navigate,
  } = useApp();

  const [tab, setTab] = useState<'explore' | 'teach' | 'learn'>('explore');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'level' | 'mutual'>('mutual');

  // Create / Edit Teach Listing Form
  const [editingListingId, setEditingListingId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Intermediate');
  const [description, setDescription] = useState('');
  const [availableTimes, setAvailableTimes] = useState('Weekdays 6–9 PM');
  const [teachingFormat, setTeachingFormat] = useState<TeachingFormat>('Live 1-on-1 Video');

  // Wanted Skill Form
  const [wantName, setWantName] = useState('');
  const [wantCategory, setWantCategory] = useState<SkillCategory>('Graphic Design');
  const [wantLevel, setWantLevel] = useState<ExperienceLevel>('Intermediate');
  const [wantNotes, setWantNotes] = useState('');

  // Request Exchange Modal State
  const [requestTarget, setRequestTarget] = useState<SkillListing | null>(null);
  const [offeredSkillInput, setOfferedSkillInput] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!currentUser) return null;

  const isMutualListing = (listing: SkillListing): boolean => {
    const userLearnNorm = currentUser.learnSkills.map((s) => s.toLowerCase());
    const userTeachNorm = currentUser.teachSkills.map((s) => s.toLowerCase());
    const wantsMySkill = listing.wantedSkills.some((w) =>
      userTeachNorm.some((t) => t.includes(w.toLowerCase()) || w.toLowerCase().includes(t))
    );
    const offersWhatIWant = userLearnNorm.some(
      (l) =>
        listing.skillName.toLowerCase().includes(l) ||
        l.includes(listing.skillName.toLowerCase()) ||
        listing.category.toLowerCase() === l
    );
    return wantsMySkill && offersWhatIWant;
  };

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const levelRank: Record<ExperienceLevel, number> = {
      Advanced: 3,
      Intermediate: 2,
      Beginner: 1,
    };

    return workspace.listings
      .filter((l) => {
        if (categoryFilter !== 'All' && l.category !== categoryFilter) return false;
        if (levelFilter !== 'All' && l.experienceLevel !== levelFilter) return false;
        if (q) {
          const haystack = `${l.skillName} ${l.category} ${l.studentName} ${l.description} ${l.wantedSkills.join(' ')}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'mutual') {
          const am = isMutualListing(a) ? 1 : 0;
          const bm = isMutualListing(b) ? 1 : 0;
          if (am !== bm) return bm - am;
        }
        if (sortBy === 'level') {
          return levelRank[b.experienceLevel] - levelRank[a.experienceLevel];
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [workspace.listings, searchQuery, categoryFilter, levelFilter, sortBy, currentUser]);

  const myListings = workspace.listings.filter((l) => l.studentId === currentUser.id);
  const myWanted = workspace.wantedSkills.filter((w) => w.studentId === currentUser.id);

  const handleSaveListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim() || !description.trim()) return;
    if (editingListingId) {
      updateListing(editingListingId, {
        skillName: skillName.trim(),
        category,
        experienceLevel,
        description: description.trim(),
        availableTimes: availableTimes.trim(),
        teachingFormat,
        wantedSkills: currentUser.learnSkills,
      });
      setEditingListingId(null);
    } else {
      addListing({
        skillName: skillName.trim(),
        category,
        experienceLevel,
        description: description.trim(),
        availableTimes: availableTimes.trim(),
        teachingFormat,
        wantedSkills: currentUser.learnSkills,
      });
    }
    setSkillName('');
    setDescription('');
    setFeedback({ type: 'ok', text: 'Skill teaching listing saved.' });
  };

  const startEditListing = (l: SkillListing) => {
    setEditingListingId(l.id);
    setSkillName(l.skillName);
    setCategory(l.category);
    setExperienceLevel(l.experienceLevel);
    setDescription(l.description);
    setAvailableTimes(l.availableTimes);
    setTeachingFormat(l.teachingFormat);
    setTab('teach');
  };

  const handleAddWanted = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wantName.trim()) return;
    addWantedSkill({
      skillName: wantName.trim(),
      category: wantCategory,
      targetLevel: wantLevel,
      notes: wantNotes.trim(),
    });
    setWantName('');
    setWantNotes('');
    setFeedback({ type: 'ok', text: 'Added skill to your learning wishlist.' });
  };

  const openRequestModal = (listing: SkillListing) => {
    setRequestTarget(listing);
    setOfferedSkillInput(currentUser.teachSkills[0] || '');
    setRequestMessage(
      `Hi ${listing.studentName.split(' ')[0]}, I'd love to learn ${listing.skillName} and can offer ${currentUser.teachSkills[0] || 'peer mentoring'} in exchange.`
    );
    setFeedback(null);
  };

  const submitExchangeRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestTarget) return;
    const peerObj = peerDirectory.find((p) => p.id === requestTarget.studentId) ?? {
      id: requestTarget.studentId,
      fullName: requestTarget.studentName,
      email: '',
      college: requestTarget.college,
      department: 'Student Peer',
      yearOfStudy: 'Active',
      bio: '',
      avatarUrl: requestTarget.avatarUrl,
      interests: [],
      teachSkills: [requestTarget.skillName],
      learnSkills: requestTarget.wantedSkills,
      availability: [requestTarget.availableTimes],
      studyStreakDays: 1,
      baseLearningHours: 0,
      baseTeachingSessions: 0,
      isDemo: requestTarget.isDemo,
      privacy: { showCollege: true, showStats: true, showAvailability: true },
    };

    const result = sendConnectionRequest({
      toStudent: peerObj,
      offeredSkill: offeredSkillInput.trim() || currentUser.teachSkills[0] || 'Peer Mentoring',
      requestedSkill: requestTarget.skillName,
      message: requestMessage,
    });

    if (!result.ok) {
      setFeedback({ type: 'err', text: result.error || 'Could not send request.' });
      return;
    }
    setRequestTarget(null);
    setFeedback({
      type: 'ok',
      text: `Exchange request sent to ${requestTarget.studentName}. Manage it in My Sessions.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Segmented Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setTab('explore')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer ${
              tab === 'explore'
                ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Explore Marketplace
          </button>
          <button
            type="button"
            onClick={() => setTab('teach')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer ${
              tab === 'teach'
                ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Skills I Can Teach ({myListings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('learn')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer ${
              tab === 'learn'
                ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Skills I Want to Learn ({myWanted.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('matching')}
          className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer w-fit"
        >
          View Smart Mutual Matches →
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-lg border text-xs flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {tab === 'explore' && (
        <div className="space-y-6">
          {/* Search & Filters */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skills, students..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            >
              <option value="All">All Categories</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by experience level"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            >
              <option value="All">All Experience Levels</option>
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort listings"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'level' | 'mutual')}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            >
              <option value="mutual">Sort: Mutual Match First</option>
              <option value="level">Sort: Experience Level</option>
              <option value="newest">Sort: Newest</option>
            </select>
          </div>

          {/* Marketplace Cards */}
          {filteredListings.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No skill listings match your search filters.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredListings.map((listing) => {
                const isOwn = listing.studentId === currentUser.id;
                const mutual = !isOwn && isMutualListing(listing);
                const alreadyPending = workspace.connections.some(
                  (c) =>
                    c.status === 'pending' &&
                    ((c.fromStudentId === currentUser.id &&
                      c.toStudentId === listing.studentId) ||
                      (c.fromStudentId === listing.studentId &&
                        c.toStudentId === currentUser.id))
                );

                return (
                  <div
                    key={listing.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mb-2 flex items-center justify-between gap-2">
                        <span>
                          {listing.category} · {listing.experienceLevel}
                        </span>
                        {mutual && (
                          <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                            Mutual Match
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-slate-950 dark:text-white">
                        {listing.skillName}
                      </h3>

                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                        {listing.description}
                      </p>

                      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                        <div className="flex items-center gap-2.5">
                          <Avatar src={listing.avatarUrl} name={listing.studentName} size="sm" />
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 dark:text-white truncate">
                              {listing.studentName}
                            </div>
                            <div className="text-slate-500 dark:text-slate-400 truncate">
                              {listing.college}
                            </div>
                          </div>
                        </div>

                        <div className="text-slate-600 dark:text-slate-400">
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            Wants to learn:
                          </span>{' '}
                          {listing.wantedSkills.join(', ') || 'Open to suggestions'}
                        </div>
                        <div className="text-slate-600 dark:text-slate-400">
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            Availability:
                          </span>{' '}
                          {listing.availableTimes} · {listing.teachingFormat}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5">
                      {isOwn ? (
                        <button
                          type="button"
                          onClick={() => startEditListing(listing)}
                          className="w-full py-2 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Edit Your Listing
                        </button>
                      ) : alreadyPending ? (
                        <button
                          type="button"
                          onClick={() => navigate('sessions')}
                          className="w-full py-2 px-4 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold cursor-pointer"
                        >
                          Request Pending · View in Sessions
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openRequestModal(listing)}
                          className="w-full py-2 px-4 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Request Exchange
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'teach' && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveListing}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-950 dark:text-white">
              {editingListingId ? 'Update Skill Listing' : 'Add a Skill You Can Teach'}
            </h3>

            <div>
              <label className="block text-xs font-medium mb-1" htmlFor="teach-name">
                Skill name
              </label>
              <input
                id="teach-name"
                type="text"
                required
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder="e.g. Python Data Structures"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="teach-cat">
                  Category
                </label>
                <select
                  id="teach-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="teach-lvl">
                  Experience level
                </label>
                <select
                  id="teach-lvl"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                >
                  {EXPERIENCE_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" htmlFor="teach-desc">
                Short description
              </label>
              <textarea
                id="teach-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what you will cover and how peers benefit."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="teach-avail">
                  Available times
                </label>
                <input
                  id="teach-avail"
                  type="text"
                  required
                  value={availableTimes}
                  onChange={(e) => setAvailableTimes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="teach-fmt">
                  Teaching format
                </label>
                <select
                  id="teach-fmt"
                  value={teachingFormat}
                  onChange={(e) => setTeachingFormat(e.target.value as TeachingFormat)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                >
                  {TEACHING_FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{editingListingId ? 'Save Changes' : 'Publish Skill Offer'}</span>
              </button>
              {editingListingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingListingId(null);
                    setSkillName('');
                    setDescription('');
                  }}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {myListings.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500">
                You haven&apos;t published any teaching listings yet. Add one on the left to appear in the marketplace.
              </div>
            ) : (
              myListings.map((l) => (
                <div
                  key={l.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {l.category} · {l.experienceLevel} · {l.teachingFormat}
                    </div>
                    <h4 className="text-base font-bold text-slate-950 dark:text-white mt-1">
                      {l.skillName}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                      {l.description}
                    </p>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                      Available: {l.availableTimes}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditListing(l)}
                      aria-label={`Edit ${l.skillName}`}
                      className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteListing(l.id)}
                      aria-label={`Remove ${l.skillName}`}
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'learn' && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleAddWanted}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-950 dark:text-white">
              Add a Skill You Want to Learn
            </h3>

            <div>
              <label className="block text-xs font-medium mb-1" htmlFor="want-name">
                Desired skill
              </label>
              <input
                id="want-name"
                type="text"
                required
                value={wantName}
                onChange={(e) => setWantName(e.target.value)}
                placeholder="e.g. Graphic Design, Video Editing"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="want-cat">
                  Category
                </label>
                <select
                  id="want-cat"
                  value={wantCategory}
                  onChange={(e) => setWantCategory(e.target.value as SkillCategory)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="want-lvl">
                  Target level
                </label>
                <select
                  id="want-lvl"
                  value={wantLevel}
                  onChange={(e) => setWantLevel(e.target.value as ExperienceLevel)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                >
                  {EXPERIENCE_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1" htmlFor="want-notes">
                Learning goals
              </label>
              <textarea
                id="want-notes"
                rows={2}
                value={wantNotes}
                onChange={(e) => setWantNotes(e.target.value)}
                placeholder="What projects or concepts do you want to focus on?"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add to Learning Wishlist</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {myWanted.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500">
                No desired skills listed yet. Add skills you want to learn to improve peer match accuracy.
              </div>
            ) : (
              myWanted.map((w) => (
                <div
                  key={w.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {w.category} · Target: {w.targetLevel}
                    </div>
                    <h4 className="text-base font-bold text-slate-950 dark:text-white mt-1">
                      {w.skillName}
                    </h4>
                    {w.notes && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                        {w.notes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteWantedSkill(w.id)}
                    aria-label={`Remove ${w.skillName}`}
                    className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Request Exchange Modal */}
      {requestTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-950 dark:text-white">
              Request Skill Exchange
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Propose an exchange with <span className="font-semibold">{requestTarget.studentName}</span> to learn{' '}
              <span className="font-semibold">{requestTarget.skillName}</span>.
            </p>

            <form onSubmit={submitExchangeRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="req-offer">
                  Skill you will teach in exchange
                </label>
                <input
                  id="req-offer"
                  type="text"
                  required
                  value={offeredSkillInput}
                  onChange={(e) => setOfferedSkillInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" htmlFor="req-msg">
                  Introductory message
                </label>
                <textarea
                  id="req-msg"
                  rows={3}
                  required
                  value={requestMessage}
                  onChange={(e) => setRequestMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRequestTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-950 dark:bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
