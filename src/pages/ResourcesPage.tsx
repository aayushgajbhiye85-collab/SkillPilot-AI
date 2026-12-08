import React, { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Plus, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SKILL_CATEGORIES, type SkillCategory } from '../types';

export function ResourcesPage() {
  const { currentUser, workspace, addResource, toggleSaveResource } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [viewFilter, setViewFilter] = useState<'all' | 'saved'>('all');

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!currentUser) return null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workspace.resources.filter((r) => {
      if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
      if (viewFilter === 'saved' && !r.savedByUserIds.includes(currentUser.id)) {
        return false;
      }
      if (q) {
        const hay = `${r.title} ${r.category} ${r.description} ${r.authorName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [workspace.resources, search, categoryFilter, viewFilter, currentUser.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const result = addResource({
      title,
      url,
      category,
      description,
    });
    if (!result.ok) {
      setError(result.error || 'Could not share resource.');
      return;
    }
    setTitle('');
    setUrl('');
    setDescription('');
    setSuccess('Resource shared with your community (+10 points).');
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8 items-start">
      {/* Left: Share Resource Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-slate-950 dark:text-white">
          Share a Learning Resource
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Submit verified documentation, lecture notes, or open tutorials (+10 pts). Only valid http/https links are accepted.
        </p>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-200">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200">
            {success}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium mb-1" htmlFor="res-title">
            Resource title
          </label>
          <input
            id="res-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Stanford CS229 Linear Algebra Review"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1" htmlFor="res-url">
            External URL (https://...)
          </label>
          <input
            id="res-url"
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1" htmlFor="res-cat">
            Category
          </label>
          <select
            id="res-cat"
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
          <label className="block text-xs font-medium mb-1" htmlFor="res-desc">
            Description
          </label>
          <textarea
            id="res-desc"
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Why is this useful for students?"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Share Resource</span>
        </button>
      </form>

      {/* Right: Browse & Filter */}
      <div className="lg:col-span-8 space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by subject, title, or author..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>

          <select
            aria-label="Filter resource category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          >
            <option value="All">All Categories</option>
            {SKILL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setViewFilter('all')}
              className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                viewFilter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setViewFilter('saved')}
              className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                viewFilter === 'saved'
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Saved
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-sm text-slate-500">
            No learning resources match your current filter.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((res) => {
              const saved = res.savedByUserIds.includes(currentUser.id);
              return (
                <div
                  key={res.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {res.category} · External Resource · Shared by {res.authorName}
                    </div>
                    <h3 className="text-base font-bold text-slate-950 dark:text-white mt-1">
                      {res.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {res.description}
                    </p>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline mt-3"
                    >
                      <span>Open External Resource</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSaveResource(res.id)}
                    aria-label={saved ? 'Remove bookmark' : 'Save resource'}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold shrink-0 cursor-pointer ${
                      saved
                        ? 'bg-indigo-950 text-white border-indigo-950 dark:bg-indigo-600 dark:border-indigo-600'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{saved ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
