import { useState } from 'react';
import {
  Search,
  ArrowRight,
  Clock,
  Moon,
  BookOpen,
  Flame,
  Smile,
  MessageCircleHeart,
  ClipboardCheck,
  Sparkles,
} from 'lucide-react';
import type { AppDataState, PageId } from '../types/wellness';
import { GeometricAvatar, MoodFace, RobotCompanionIllustration } from '../components/Illustrations';
import { WarmCard } from '../components/UiPrimitives';
import { JOURNAL_HEATMAP_DAYS } from '../data/demoData';
import { computeWellnessScore, MOOD_META } from '../utils/wellness';

export function DashboardPage({
  data,
  onNavigate,
}: {
  data: AppDataState;
  onNavigate: (page: PageId) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const latestPhq = data.phq4History[0];
  const completedCount = data.activities.filter((a) => a.completed).length;
  const totalActs = data.activities.length || 1;
  const ratio = completedCount / totalActs;
  const totalMindfulMins = data.activities
    .filter((a) => a.completed)
    .reduce((sum, a) => sum + a.durationMinutes, 0);

  const score = computeWellnessScore({
    latestPhq4Total: latestPhq?.totalScore ?? 2,
    sleepHoursAvg: data.profile.sleepHoursAvg,
    currentMood: data.profile.currentMood,
    stressLevel: data.profile.stressLevel,
    completedActivitiesRatio: ratio,
  });

  const moodMeta = MOOD_META[data.profile.currentMood];

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const quickSearchTargets: Array<{ label: string; desc: string; page: PageId }> = [
    { label: 'Weekly PHQ-4 Check-in', desc: 'Take your 2-minute screening', page: 'phq4' },
    { label: 'Daily Activity Tracker', desc: 'Log mood, breathing & sleep', page: 'tracker' },
    { label: 'Mental-Health Score', desc: 'How your 0–100 score works', page: 'score' },
    { label: 'Weekly & Monthly Analytics', desc: 'Charts & CSV report export', page: 'analytics' },
    { label: 'AI Companion Chat', desc: 'Supportive guided reflections', page: 'chat' },
    { label: 'Private Journal', desc: 'Write & filter reflections', page: 'journal' },
    { label: 'Mental-Health Centres', desc: 'Find campus counselling near you', page: 'centres' },
    { label: 'Get Help & Hotlines', desc: '24/7 crisis & grounding tools', page: 'help' },
  ];

  const searchMatches = searchQuery.trim()
    ? quickSearchTargets.filter(
        (t) =>
          t.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.desc.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const trackerRows = [
    {
      id: 'hours',
      title: 'Mindful Hours',
      meta: `${(totalMindfulMins / 60).toFixed(2)}h / 1.5h goal`,
      icon: Clock,
      iconBg: 'bg-[#37431F]',
      iconColor: 'text-[#C5D49B]',
      target: 'tracker' as PageId,
      visual: (
        <div className="flex items-end gap-1 h-7">
          {[35, 60, 45, 85, 70, 92].map((h, idx) => (
            <span
              key={idx}
              className="w-1.5 rounded-full bg-[#9BB068]"
              style={{ height: `${h}%`, opacity: 0.45 + idx * 0.1 }}
            />
          ))}
        </div>
      ),
    },
    {
      id: 'sleep',
      title: 'Sleep Quality',
      meta: `Last night · ${Math.floor(data.sleepLastNightHours)}h ${Math.round((data.sleepLastNightHours % 1) * 60)}m`,
      icon: Moon,
      iconBg: 'bg-[#2B1F74]',
      iconColor: 'text-[#BDB2F7]',
      target: 'tracker' as PageId,
      visual: (
        <span className="text-sm font-bold text-[#BDB2F7] tabular-nums">
          {data.profile.sleepHoursAvg.toFixed(1)}h avg
        </span>
      ),
    },
    {
      id: 'journal',
      title: 'Mindful Journal',
      meta: `${data.streakDays} day streak · ${data.journal.length} entries`,
      icon: BookOpen,
      iconBg: 'bg-[#5E2108]',
      iconColor: 'text-[#FFA57D]',
      target: 'journal' as PageId,
      visual: (
        <div className="grid grid-cols-5 gap-1">
          {JOURNAL_HEATMAP_DAYS.slice(0, 10).map((d) => (
            <span
              key={d.day}
              className={`h-2.5 w-2.5 rounded-[4px] ${
                d.status === 'positive'
                  ? 'bg-[#9BB068]'
                  : d.status === 'negative'
                    ? 'bg-[#FE814B]'
                    : 'bg-[#333333]'
              }`}
            />
          ))}
        </div>
      ),
    },
    {
      id: 'stress',
      title: 'Stress Level',
      meta: `Level ${data.profile.stressLevel} of 5 · ${data.profile.stressLevel <= 2 ? 'Low' : data.profile.stressLevel === 3 ? 'Moderate' : 'High'}`,
      icon: Flame,
      iconBg: 'bg-[#543F06]',
      iconColor: 'text-[#FFE082]',
      target: 'analytics' as PageId,
      visual: (
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((lvl) => (
            <span
              key={lvl}
              className={`h-2 w-4 rounded-full ${
                lvl <= data.profile.stressLevel ? 'bg-[#FFCE54]' : 'bg-[#262626]'
              }`}
            />
          ))}
        </div>
      ),
    },
    {
      id: 'mood',
      title: 'Mood Tracker',
      meta: moodMeta.label,
      icon: Smile,
      iconBg: 'bg-[#262626]',
      iconColor: 'text-[#E5E5E5]',
      target: 'tracker' as PageId,
      visual: <MoodFace mood={data.profile.currentMood} size={32} />,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Greeting Header matching Figma Home */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <GeometricAvatar avatarId={data.profile.avatarId} size={58} />
          <div>
            <p className="text-xs font-medium text-[#B8B8B8]">{todayFormatted}</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
              Hi, {data.profile.preferredName}!
            </h1>
            <p className="text-xs sm:text-sm text-[#B8B8B8]">
              Wellness {score.total}% · {moodMeta.shortLabel} · {data.streakDays} day streak
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-[340px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8E8E]" />
          <input
            type="search"
            aria-label="Search tools and wellness pages"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search mood, PHQ-4, centres..."
            className="w-full rounded-full border border-[#333333] bg-[#161616] py-3 pl-11 pr-4 text-sm text-[#FFFFFF] placeholder-[#8E8E8E] focus:border-[#9BB068] focus:outline-none"
          />
          {searchMatches.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-20 mt-2 rounded-[22px] bg-[#161616] p-2 shadow-2xl border border-[#FFFFFF]/10">
              {searchMatches.map((m) => (
                <button
                  key={m.page}
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    onNavigate(m.page);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-[#222222] cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-bold text-[#FFFFFF]">{m.label}</p>
                    <p className="text-xs text-[#8E8E8E]">{m.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#C5D49B]" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Signature Figma Colored Metric Cards */}
      <section aria-label="Mental health metrics">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#FFFFFF]">Mental Health Metrics</h2>
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="text-xs font-semibold text-[#C5D49B] hover:underline cursor-pointer"
          >
            View full analytics
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Serenity Green Score Card */}
          <button
            type="button"
            onClick={() => onNavigate('score')}
            className="group relative flex h-[184px] flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#9BB068] to-[#778D44] p-5 text-left text-[#0B0B0B] shadow-[0_16px_34px_-14px_rgba(155,176,104,0.45)] transition hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Wellness Score</span>
              <Sparkles className="h-4 w-4 opacity-80" />
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-5xl font-extrabold leading-none tabular-nums">{score.total}</p>
                <p className="mt-1.5 text-xs font-bold opacity-85">{score.label}</p>
              </div>
              {/* Radial Ring */}
              <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden="true">
                <circle cx="32" cy="32" r="26" stroke="rgba(31,18,9,0.18)" strokeWidth="7" fill="none" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="#FFFFFF"
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={`${(score.total / 100) * 163.3} 163.3`}
                />
              </svg>
            </div>
          </button>

          {/* Empathy Orange Mood Card */}
          <button
            type="button"
            onClick={() => onNavigate('tracker')}
            className="group relative flex h-[184px] flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#FE814B] to-[#DC5D29] p-5 text-left text-[#FFFFFF] shadow-[0_16px_34px_-14px_rgba(254,129,75,0.45)] transition hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Mood</span>
              <Smile className="h-4 w-4 opacity-90" />
            </div>
            <div>
              <p className="text-3xl font-extrabold leading-tight">{moodMeta.shortLabel}</p>
              <div className="mt-3 flex items-end justify-between gap-1.5 h-12">
                {[38, 62, 48, 86, 65, 92, 54, 78, 70].map((h, idx) => (
                  <span
                    key={idx}
                    className="flex-1 max-w-[12px] rounded-full bg-[#FFFFFF]"
                    style={{ height: `${h}%`, opacity: idx === 5 ? 1 : 0.6 }}
                  />
                ))}
              </div>
            </div>
          </button>

          {/* Gentle Purple Sleep Card */}
          <button
            type="button"
            onClick={() => onNavigate('tracker')}
            className="group relative flex h-[184px] flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#9E8FF2] to-[#6855C7] p-5 text-left text-[#FFFFFF] shadow-[0_16px_34px_-14px_rgba(158,143,242,0.4)] transition hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Sleep Quality</span>
              <Moon className="h-4 w-4 opacity-90" />
            </div>
            <div>
              <p className="text-4xl font-extrabold tabular-nums">
                {data.profile.sleepHoursAvg.toFixed(1)}h
              </p>
              <p className="mt-1 text-xs font-semibold text-[#EAE5FF]">
                {data.sleepStartTime} – {data.sleepWakeTime} average
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#1B1252]/40">
                <div
                  className="h-full rounded-full bg-[#FFFFFF]"
                  style={{ width: `${Math.min(100, (data.profile.sleepHoursAvg / 9) * 100)}%` }}
                />
              </div>
            </div>
          </button>

          {/* Weekly PHQ-4 Check-in Card */}
          <button
            type="button"
            onClick={() => onNavigate('phq4')}
            className="group relative flex h-[184px] flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#6B4F08] to-[#4E3905] p-5 text-left text-[#FFFFFF] border border-[#FFCE54]/25 shadow-[0_16px_34px_-14px_rgba(0, 0, 0,0.65)] transition hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#FFE082]">Weekly PHQ-4</span>
              <ClipboardCheck className="h-4 w-4 text-[#FFE082]" />
            </div>
            <div>
              <p className="text-4xl font-extrabold tabular-nums text-[#FFFFFF]">
                {latestPhq ? `${latestPhq.totalScore}/12` : '—'}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#FFE082]">
                {latestPhq ? `${latestPhq.severity} range · Take check-in` : 'Start weekly check-in'}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#FFFFFF] group-hover:underline">
                Update check-in <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Main Split Grid: Mindful Tracker + AI Companion Spotlight */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Mindful Tracker List */}
        <WarmCard className="lg:col-span-7 flex flex-col">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#FFFFFF]">Mindful Tracker</h2>
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="text-xs font-semibold text-[#C5D49B] hover:underline cursor-pointer"
            >
              Open tracker
            </button>
          </div>
          <div className="flex-1 divide-y divide-[#FFFFFF]/[0.06]">
            {trackerRows.map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => onNavigate(row.target)}
                  className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition hover:bg-[#222222]/60 rounded-2xl px-2 -mx-2 cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${row.iconBg} ${row.iconColor}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#FFFFFF] truncate">{row.title}</p>
                      <p className="text-xs text-[#B8B8B8] truncate">{row.meta}</p>
                    </div>
                  </div>
                  <div className="shrink-0">{row.visual}</div>
                </button>
              );
            })}
          </div>
        </WarmCard>

        {/* AI Companion Spotlight Card matching Figma */}
        <WarmCard className="lg:col-span-5 flex flex-col justify-between bg-gradient-to-br from-[#1D1D1D] to-[#131313]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#FFFFFF]">AI Companion</h2>
              <p className="mt-1 text-3xl font-extrabold text-[#FFFFFF] tabular-nums">
                {data.conversations.length}
              </p>
              <p className="text-xs text-[#B8B8B8]">Saved conversations</p>
            </div>
            <MessageCircleHeart className="h-6 w-6 text-[#9BB068]" />
          </div>

          <div className="my-3 flex justify-center">
            <RobotCompanionIllustration className="h-44 w-44" />
          </div>

          <div className="space-y-2.5">
            <p className="text-sm text-[#E5E5E5]">
              Feeling overwhelmed by deadlines or need a quiet grounding prompt? Start a guided chat anytime.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('chat')}
                className="flex-1 min-h-[44px] rounded-full bg-[#9BB068] px-4 py-2.5 text-sm font-bold text-[#0B0B0B] hover:bg-[#ACC07A] transition cursor-pointer"
              >
                New Chat
              </button>
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="min-h-[44px] rounded-full bg-[#FE814B] px-4 py-2.5 text-sm font-bold text-[#0B0B0B] hover:bg-[#FF9466] transition cursor-pointer"
              >
                Journal
              </button>
            </div>
          </div>
        </WarmCard>
      </div>

      {/* Campus Support & Resources Row */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('centres')}
          className="rounded-[26px] bg-[#161616] p-5 text-left border border-[#FFFFFF]/[0.06] hover:bg-[#222222] transition cursor-pointer"
        >
          <p className="text-xs font-semibold text-[#C5D49B]">Regional Directory</p>
          <h3 className="mt-1 text-base font-bold text-[#FFFFFF]">Find nearby care centres</h3>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            {data.centres.length} listed centres across Mumbai, Pune &amp; Nagpur · Tele-MANAS 14416.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('score')}
          className="rounded-[26px] bg-[#161616] p-5 text-left border border-[#FFFFFF]/[0.06] hover:bg-[#222222] transition cursor-pointer"
        >
          <p className="text-xs font-semibold text-[#BDB2F7]">Transparency</p>
          <h3 className="mt-1 text-base font-bold text-[#FFFFFF]">How your score is calculated</h3>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            See the exact 4-pillar weighting behind your {score.total}/100 wellness snapshot.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('help')}
          className="rounded-[26px] bg-[#5E2108]/65 p-5 text-left border border-[#FE814B]/30 hover:bg-[#5E2108]/85 transition cursor-pointer"
        >
          <p className="text-xs font-semibold text-[#FFA57D]">Always Available</p>
          <h3 className="mt-1 text-base font-bold text-[#FFFFFF]">Need urgent support?</h3>
          <p className="mt-1 text-xs text-[#FFD9C8]">
            Access 988 Lifeline, Crisis Text Line, and calm 5-4-3-2-1 grounding steps.
          </p>
        </button>
      </div>
    </div>
  );
}
