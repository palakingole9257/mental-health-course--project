import { useState, type FormEvent } from 'react';
import { Plus, Search, Lock, Trash2, Check, X } from 'lucide-react';
import type { JournalEntry, MoodKey, PageId } from '../types/wellness';
import { JOURNAL_HEATMAP_DAYS } from '../data/demoData';
import { MoodFace } from '../components/Illustrations';
import { CircularBackButton, CurvedHeroHeader, StatusBanner, ToggleSwitch, WarmCard } from '../components/UiPrimitives';
import { filterJournalEntries, formatShortDate, MOOD_META, MOOD_ORDER } from '../utils/wellness';

export function JournalPage({
  entries,
  onCreateEntry,
  onDeleteEntry,
  onNavigate,
}: {
  entries: JournalEntry[];
  onCreateEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
  onNavigate: (page: PageId) => void;
}) {
  const [query, setQuery] = useState('');
  const [emotionFilter, setEmotionFilter] = useState<MoodKey | 'all'>('all');
  const [showEditor, setShowEditor] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [emotion, setEmotion] = useState<MoodKey>('neutral');
  const [tagsInput, setTagsInput] = useState('');
  const [isPrivateLocked, setIsPrivateLocked] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const visibleEntries = filterJournalEntries(entries, query, emotionFilter);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!title.trim() || !content.trim()) {
      setFormError('Please enter both a journal title and your reflection text.');
      return;
    }
    setSubmitting(true);
    try {
      await onCreateEntry({
        title: title.trim(),
        content: content.trim(),
        emotion,
        date: new Date().toISOString().slice(0, 10),
        tags: tagsInput
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
        isPrivateLocked,
      });
      setTitle('');
      setContent('');
      setTagsInput('');
      setEmotion('neutral');
      setShowEditor(false);
    } catch (err) {
      setFormError((err as Error).message || 'Could not save journal entry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Faithful Figma Health Journal Hero Counter */}
      <CurvedHeroHeader tone="brown">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <CircularBackButton onClick={() => onNavigate('dashboard')} label="Back to dashboard" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                Private Journal
              </h1>
              <p className="text-sm text-[#B8B8B8]">
                A quiet, private space to untangle thoughts and notice progress.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-right">
              <p className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF] tabular-nums">
                {entries.length}
                <span className="text-lg font-semibold text-[#8E8E8E]">/365</span>
              </p>
              <p className="text-xs text-[#B8B8B8]">Entries recorded</p>
            </div>
            <button
              type="button"
              onClick={() => setShowEditor((v) => !v)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#9BB068] px-5 py-2.5 text-sm font-bold text-[#0B0B0B] hover:bg-[#ACC07A] transition cursor-pointer"
            >
              {showEditor ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showEditor ? 'Close Editor' : 'New Entry'}
            </button>
          </div>
        </div>
      </CurvedHeroHeader>

      {/* New Journal Entry Editor */}
      {showEditor && (
        <WarmCard className="border-[#9BB068]/35">
          <h2 className="text-xl font-bold text-[#FFFFFF]">New Journal Entry</h2>
          {formError && (
            <div className="mt-3">
              <StatusBanner tone="error" message={formError} />
            </div>
          )}
          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <div>
              <label htmlFor="jrn-title" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                Journal Title
              </label>
              <input
                id="jrn-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Feeling lighter after seminar"
                className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-3 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#B8B8B8] mb-2">Select Your Emotion</p>
              <div className="flex flex-wrap gap-2.5">
                {MOOD_ORDER.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setEmotion(m)}
                    className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      emotion === m
                        ? 'bg-[#222222] ring-2 ring-[#9BB068] text-[#FFFFFF]'
                        : 'bg-[#0B0B0B] text-[#B8B8B8] hover:bg-[#1D1D1D]'
                    }`}
                  >
                    <MoodFace mood={m} size={22} />
                    <span>{MOOD_META[m].shortLabel}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="jrn-content" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                Write Your Entry
              </label>
              <textarea
                id="jrn-content"
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What happened today, and what are you noticing in your body or thoughts?"
                className="w-full rounded-[24px] border border-[#333333] bg-[#0B0B0B] p-4 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-center">
              <div>
                <label htmlFor="jrn-tags" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  id="jrn-tags"
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="gratitude, sleep, exams"
                  className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
                />
              </div>
              <ToggleSwitch
                checked={isPrivateLocked}
                onChange={setIsPrivateLocked}
                label="Mark as Private Locked"
                description="Exclude from shared summary exports"
              />
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="rounded-full bg-[#262626] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#2E2E2E] px-7 py-2.5 text-sm font-bold text-[#FFFFFF] hover:bg-[#3F3F3F] transition disabled:opacity-60 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                {submitting ? 'Saving...' : 'Create Journal'}
              </button>
            </div>
          </form>
        </WarmCard>
      )}

      {/* Search, Filter & History Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8E8E]" />
              <input
                type="search"
                aria-label="Search journal entries"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, reflection, or tags..."
                className="w-full rounded-full border border-[#333333] bg-[#161616] py-2.5 pl-11 pr-4 text-sm text-[#FFFFFF] placeholder-[#8E8E8E] focus:border-[#9BB068] focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setEmotionFilter('all')}
                className={`rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  emotionFilter === 'all'
                    ? 'bg-[#9BB068] text-[#0B0B0B]'
                    : 'bg-[#161616] text-[#B8B8B8]'
                }`}
              >
                All
              </button>
              {MOOD_ORDER.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setEmotionFilter(m)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    emotionFilter === m
                      ? 'bg-[#9BB068] text-[#0B0B0B]'
                      : 'bg-[#161616] text-[#B8B8B8]'
                  }`}
                >
                  {MOOD_META[m].shortLabel}
                </button>
              ))}
            </div>
          </div>

          {visibleEntries.length === 0 ? (
            <WarmCard className="py-12 text-center">
              <p className="text-base font-bold text-[#FFFFFF]">No matching journal entries</p>
              <p className="mt-1 text-sm text-[#B8B8B8]">
                Try clearing your filter or write a new reflection today.
              </p>
            </WarmCard>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visibleEntries.map((entry) => (
                <WarmCard key={entry.id} className="flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <MoodFace mood={entry.emotion} size={34} />
                        <div>
                          <p className="text-xs font-semibold text-[#B8B8B8]">
                            {formatShortDate(entry.date)} · {MOOD_META[entry.emotion].shortLabel}
                          </p>
                          {entry.isPrivateLocked && (
                            <p className="inline-flex items-center gap-1 text-[11px] text-[#9BB068]">
                              <Lock className="h-3 w-3" /> Private
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label={`Delete journal entry ${entry.title}`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-[#8E8E8E] hover:bg-[#5E2108]/60 hover:text-[#FFA57D] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#FFFFFF]">{entry.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#B8B8B8]">{entry.content}</p>
                  </div>
                  {entry.tags.length > 0 && (
                    <p className="border-t border-[#FFFFFF]/[0.06] pt-2.5 text-xs text-[#8E8E8E]">
                      {entry.tags.join(' · ')}
                    </p>
                  )}
                </WarmCard>
              ))}
            </div>
          )}
        </div>

        {/* Dot Calendar History */}
        <WarmCard className="lg:col-span-4 h-fit">
          <h2 className="text-lg font-bold text-[#FFFFFF]">Journal History</h2>
          <p className="mt-1 text-xs text-[#B8B8B8]">Past 28 days emotional snapshot</p>
          <div className="mt-4 grid grid-cols-7 gap-2">
            {JOURNAL_HEATMAP_DAYS.map((d) => (
              <div
                key={d.day}
                className={`aspect-square rounded-full flex items-center justify-center text-[11px] font-bold tabular-nums ${
                  d.status === 'positive'
                    ? 'bg-[#9BB068] text-[#0B0B0B]'
                    : d.status === 'negative'
                      ? 'bg-[#FE814B] text-[#0B0B0B]'
                      : d.status === 'neutral'
                        ? 'bg-[#333333] text-[#FFFFFF]'
                        : 'bg-[#0B0B0B] text-[#686868]'
                }`}
              >
                {d.day}
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-[#B8B8B8]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#9BB068]" /> Positive
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#333333]" /> Neutral
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FE814B]" /> Heavy
            </span>
          </div>
        </WarmCard>
      </div>
    </div>
  );
}
