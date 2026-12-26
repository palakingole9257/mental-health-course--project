import { useEffect, useState, type FormEvent } from 'react';
import { Play, Pause, RotateCcw, Plus, Trash2, Check, Moon, Clock } from 'lucide-react';
import type { DailyActivity, MoodKey, PageId } from '../types/wellness';
import { MoodFace } from '../components/Illustrations';
import { CircularBackButton, CurvedHeroHeader, StatusBanner, WarmCard } from '../components/UiPrimitives';
import { MOOD_META, MOOD_ORDER } from '../utils/wellness';

export function TrackerPage({
  currentMood,
  activities,
  sleepLastNightHours,
  sleepDeepHours,
  sleepStartTime,
  sleepWakeTime,
  onSetMood,
  onToggleActivity,
  onAddActivity,
  onDeleteActivity,
  onNavigate,
}: {
  currentMood: MoodKey;
  activities: DailyActivity[];
  sleepLastNightHours: number;
  sleepDeepHours: number;
  sleepStartTime: string;
  sleepWakeTime: string;
  onSetMood: (mood: MoodKey) => Promise<void>;
  onToggleActivity: (id: string) => Promise<void>;
  onAddActivity: (activity: Omit<DailyActivity, 'id'>) => Promise<void>;
  onDeleteActivity: (id: string) => Promise<void>;
  onNavigate: (page: PageId) => void;
}) {
  const [selectedMood, setSelectedMood] = useState<MoodKey>(currentMood);
  const [moodFeedback, setMoodFeedback] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState<'all' | 'morning' | 'afternoon' | 'evening'>('all');

  // New Activity Form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<DailyActivity['category']>('mindfulness');
  const [newTimeOfDay, setNewTimeOfDay] = useState<DailyActivity['timeOfDay']>('afternoon');
  const [newDuration, setNewDuration] = useState(15);
  const [formError, setFormError] = useState<string | null>(null);

  // Breathing Exercise Countdown Timer (matching Figma Stress Relief screen)
  const [breathSeconds, setBreathSeconds] = useState(300); // 5 min default
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    setSelectedMood(currentMood);
  }, [currentMood]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setBreathSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  const handleSaveMood = async () => {
    await onSetMood(selectedMood);
    setMoodFeedback(`Mood updated to ${MOOD_META[selectedMood].shortLabel}.`);
    setTimeout(() => setMoodFeedback(null), 2600);
  };

  const handleAddSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!newTitle.trim()) {
      setFormError('Please enter a name for the activity.');
      return;
    }
    await onAddActivity({
      title: newTitle.trim(),
      category: newCategory,
      timeOfDay: newTimeOfDay,
      durationMinutes: Number(newDuration) || 10,
      completed: false,
      date: new Date().toISOString().slice(0, 10),
    });
    setNewTitle('');
  };

  const filtered =
    timeFilter === 'all' ? activities : activities.filter((a) => a.timeOfDay === timeFilter);
  const completedMins = activities
    .filter((a) => a.completed)
    .reduce((sum, a) => sum + a.durationMinutes, 0);
  const goalMins = 90;
  const arcPct = Math.min(1, completedMins / goalMins);

  const fmtTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const moodToneMap: Record<MoodKey, 'purple' | 'orange' | 'brown' | 'yellow' | 'green'> = {
    depressed: 'purple',
    sad: 'orange',
    neutral: 'brown',
    happy: 'yellow',
    overjoyed: 'green',
  };

  return (
    <div className="space-y-6">
      {/* Interactive Mood Check-in Dome matching Figma "How are you feeling this day?" */}
      <CurvedHeroHeader tone={moodToneMap[selectedMood]}>
        <div className="flex items-start justify-between gap-4">
          <CircularBackButton onClick={() => onNavigate('dashboard')} label="Back to dashboard" />
          <p className="text-sm font-bold text-[#FFFFFF]/90">Daily Activity Tracker</p>
          <span className="w-11" />
        </div>

        <div className="mt-4 flex flex-col items-center text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
            How are you feeling this day?
          </h1>
          <div className="my-5">
            <MoodFace mood={selectedMood} size={88} selected />
          </div>
          <p className="text-base font-bold text-[#FFFFFF]">{MOOD_META[selectedMood].label}</p>

          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {MOOD_ORDER.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMood(m)}
                aria-label={`Choose mood ${MOOD_META[m].shortLabel}`}
                className={`flex flex-col items-center gap-1 rounded-2xl px-3 py-2 transition cursor-pointer ${
                  selectedMood === m
                    ? 'bg-[#FFFFFF]/25 ring-2 ring-[#FFFFFF]'
                    : 'bg-[#0B0B0B]/25 hover:bg-[#0B0B0B]/40'
                }`}
              >
                <MoodFace mood={m} size={32} />
                <span className="text-[11px] font-bold text-[#FFFFFF]">
                  {MOOD_META[m].shortLabel}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSaveMood}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FFFFFF] px-7 py-2.5 text-sm font-extrabold text-[#0B0B0B] hover:bg-[#E5E5E5] transition cursor-pointer"
          >
            <Check className="h-4 w-4" />
            Set Mood
          </button>
        </div>
      </CurvedHeroHeader>

      {moodFeedback && <StatusBanner tone="success" message={moodFeedback} />}

      {/* Stats + Breathing Exercise */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Mindful Hours Arc Gauge */}
        <WarmCard className="lg:col-span-4 flex flex-col items-center justify-between text-center">
          <div className="flex w-full items-center justify-between">
            <h2 className="text-lg font-bold text-[#FFFFFF]">Mindful Hours</h2>
            <Clock className="h-5 w-5 text-[#9BB068]" />
          </div>
          <div className="relative my-4">
            <svg viewBox="0 0 220 130" className="h-36 w-56" aria-hidden="true">
              <path
                d="M 20 115 A 90 90 0 0 1 200 115"
                fill="none"
                stroke="#262626"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <path
                d="M 20 115 A 90 90 0 0 1 200 115"
                fill="none"
                stroke="#9BB068"
                strokeWidth="18"
                strokeLinecap="round"
                strokeDasharray={`${arcPct * 283} 283`}
              />
            </svg>
            <div className="absolute inset-x-0 bottom-2 text-center">
              <p className="text-3xl font-extrabold text-[#FFFFFF] tabular-nums">
                {(completedMins / 60).toFixed(2)}h
              </p>
              <p className="text-xs text-[#B8B8B8]">
                {completedMins} of {goalMins} min daily goal
              </p>
            </div>
          </div>
          <p className="text-xs text-[#B8B8B8]">
            {activities.filter((a) => a.completed).length} of {activities.length} habits checked off today.
          </p>
        </WarmCard>

        {/* Breathing Exercise Timer matching Figma Stress Relief */}
        <WarmCard className="lg:col-span-4 flex flex-col items-center justify-between bg-gradient-to-b from-[#3E4D25] to-[#2B3619] text-center">
          <div>
            <h2 className="text-lg font-bold text-[#FFFFFF]">Stress Relief Breathing</h2>
            <p className="text-xs text-[#DCE7B9]">
              {isRunning ? 'Inhale 4s · Hold 4s · Exhale 6s' : 'Soundscape: Chirping Birds'}
            </p>
          </div>
          <div className="my-4 flex h-32 w-32 items-center justify-center rounded-full bg-[#9BB068]/25 ring-4 ring-[#C5D49B]/50">
            <span className="text-3xl font-extrabold text-[#FFFFFF] tabular-nums">
              {fmtTimer(breathSeconds)}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              aria-label={isRunning ? 'Pause breathing exercise' : 'Start breathing exercise'}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFFFFF] text-[#0B0B0B] hover:bg-[#E5E5E5] transition cursor-pointer"
            >
              {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setBreathSeconds(300);
              }}
              aria-label="Reset breathing timer"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0B0B0B]/35 text-[#FFFFFF] hover:bg-[#0B0B0B]/55 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </WarmCard>

        {/* Sleep Quality Card matching Figma */}
        <WarmCard className="lg:col-span-4 flex flex-col justify-between bg-gradient-to-b from-[#3B2E8A] to-[#261B5E]">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#FFFFFF]">Sleep Quality</h2>
            <Moon className="h-5 w-5 text-[#BDB2F7]" />
          </div>
          <div className="my-3 text-center">
            <p className="text-4xl font-extrabold text-[#FFFFFF] tabular-nums">
              {Math.floor(sleepLastNightHours)}h {Math.round((sleepLastNightHours % 1) * 60)}m
            </p>
            <p className="text-xs text-[#DCD6FA]">Last night duration</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-[#1B1252]/60 p-2.5">
              <p className="text-[11px] text-[#BDB2F7]">Bedtime</p>
              <p className="text-sm font-bold text-[#FFFFFF] tabular-nums">{sleepStartTime}</p>
            </div>
            <div className="rounded-2xl bg-[#1B1252]/60 p-2.5">
              <p className="text-[11px] text-[#BDB2F7]">Wake</p>
              <p className="text-sm font-bold text-[#FFFFFF] tabular-nums">{sleepWakeTime}</p>
            </div>
            <div className="rounded-2xl bg-[#1B1252]/60 p-2.5">
              <p className="text-[11px] text-[#BDB2F7]">Deep</p>
              <p className="text-sm font-bold text-[#FFFFFF] tabular-nums">{sleepDeepHours}h</p>
            </div>
          </div>
        </WarmCard>
      </div>

      {/* Activity List & Add Form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <WarmCard className="lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#FFFFFF]">Today&apos;s Activities</h2>
            <div className="flex flex-wrap gap-1.5 rounded-full bg-[#0B0B0B] p-1">
              {(['all', 'morning', 'afternoon', 'evening'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setTimeFilter(tab)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition cursor-pointer ${
                    timeFilter === tab
                      ? 'bg-[#9BB068] text-[#0B0B0B]'
                      : 'text-[#B8B8B8] hover:text-[#FFFFFF]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#8E8E8E]">
                No activities scheduled for this time block yet.
              </p>
            ) : (
              filtered.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-3 rounded-[22px] bg-[#0B0B0B] p-4 border border-[#FFFFFF]/[0.05]"
                >
                  <button
                    type="button"
                    onClick={() => onToggleActivity(act.id)}
                    aria-label={act.completed ? `Mark ${act.title} incomplete` : `Mark ${act.title} complete`}
                    className="flex min-w-0 flex-1 items-center gap-3.5 text-left cursor-pointer"
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        act.completed
                          ? 'border-[#9BB068] bg-[#9BB068] text-[#0B0B0B]'
                          : 'border-[#686868]'
                      }`}
                    >
                      {act.completed && <Check className="h-4 w-4 stroke-[3]" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-bold truncate ${
                          act.completed ? 'text-[#8E8E8E] line-through' : 'text-[#FFFFFF]'
                        }`}
                      >
                        {act.title}
                      </p>
                      <p className="text-xs text-[#8E8E8E] capitalize">
                        {act.category} · {act.timeOfDay} · {act.durationMinutes} min
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteActivity(act.id)}
                    aria-label={`Delete ${act.title}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#8E8E8E] hover:bg-[#5E2108]/60 hover:text-[#FFA57D] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </WarmCard>

        <WarmCard className="lg:col-span-4">
          <h2 className="text-lg font-bold text-[#FFFFFF]">Log New Activity</h2>
          {formError && (
            <div className="mt-3">
              <StatusBanner tone="error" message={formError} />
            </div>
          )}
          <form onSubmit={handleAddSubmit} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="act-title" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                Activity Name
              </label>
              <input
                id="act-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Sunset stretch"
                className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="act-cat" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                Category
              </label>
              <select
                id="act-cat"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as DailyActivity['category'])}
                className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
              >
                <option value="mindfulness">Mindfulness</option>
                <option value="movement">Movement</option>
                <option value="sleep">Sleep</option>
                <option value="social">Social</option>
                <option value="study-break">Study Break</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="act-time" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                  Time of Day
                </label>
                <select
                  id="act-time"
                  value={newTimeOfDay}
                  onChange={(e) => setNewTimeOfDay(e.target.value as DailyActivity['timeOfDay'])}
                  className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-3 py-2.5 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                </select>
              </div>
              <div>
                <label htmlFor="act-dur" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                  Minutes
                </label>
                <input
                  id="act-dur"
                  type="number"
                  min={1}
                  max={180}
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-3 py-2.5 text-sm text-[#FFFFFF] tabular-nums focus:border-[#9BB068] focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#9BB068] px-5 py-2.5 text-sm font-bold text-[#0B0B0B] hover:bg-[#ACC07A] transition cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Activity
            </button>
          </form>
        </WarmCard>
      </div>
    </div>
  );
}
