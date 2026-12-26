import { ArrowRight, Info } from 'lucide-react';
import type { AppDataState, PageId } from '../types/wellness';
import { CircularBackButton, CurvedHeroHeader, WarmCard } from '../components/UiPrimitives';
import { computeWellnessScore, formatShortDate } from '../utils/wellness';

export function ScorePage({
  data,
  onNavigate,
}: {
  data: AppDataState;
  onNavigate: (page: PageId) => void;
}) {
  const latestPhq = data.phq4History[0];
  const ratio =
    data.activities.length > 0
      ? data.activities.filter((a) => a.completed).length / data.activities.length
      : 0;

  const breakdown = computeWellnessScore({
    latestPhq4Total: latestPhq?.totalScore ?? 2,
    sleepHoursAvg: data.profile.sleepHoursAvg,
    currentMood: data.profile.currentMood,
    stressLevel: data.profile.stressLevel,
    completedActivitiesRatio: ratio,
  });

  const barColors = {
    green: 'bg-[#9BB068]',
    purple: 'bg-[#9E8FF2]',
    orange: 'bg-[#FE814B]',
    yellow: 'bg-[#FFCE54]',
  };

  return (
    <div className="space-y-6">
      {/* Faithful Figma Serenity Green Hero Score Screen */}
      <CurvedHeroHeader tone="green" className="text-[#0B0B0B]">
        <div className="flex items-center justify-between">
          <CircularBackButton
            onClick={() => onNavigate('dashboard')}
            label="Back to dashboard"
            className="border-[#0B0B0B]/30 bg-[#0B0B0B]/10 text-[#0B0B0B] hover:bg-[#0B0B0B]/20"
          />
          <span className="text-sm font-bold text-[#0B0B0B]">Wellness Score Explained</span>
          <span className="text-xs font-extrabold uppercase tracking-wide text-[#0B0B0B]/80">
            {breakdown.label}
          </span>
        </div>
        <div className="mt-6 text-center pb-2">
          <p className="text-[clamp(4.5rem,10vw,6.5rem)] font-extrabold leading-none text-[#FFFFFF] drop-shadow-sm tabular-nums">
            {breakdown.total}
          </p>
          <h1 className="mt-3 text-xl sm:text-2xl font-extrabold text-[#FFFFFF]">
            {breakdown.label}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm sm:text-base font-medium text-[#FFFFFF]/90">
            {breakdown.description}
          </p>
        </div>
      </CurvedHeroHeader>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 4-Component Transparent Formula */}
        <WarmCard className="lg:col-span-7 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-[#FFFFFF]">How your score adds up</h2>
            <p className="mt-1 text-sm text-[#B8B8B8]">
              Your 0–100 wellness score combines four transparent signals—no black-box AI guesses.
            </p>
          </div>
          <div className="space-y-4">
            {breakdown.components.map((comp) => (
              <div key={comp.key} className="rounded-2xl bg-[#0B0B0B] p-4 border border-[#FFFFFF]/[0.05]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#FFFFFF]">{comp.title}</p>
                    <p className="text-xs text-[#B8B8B8]">
                      {comp.summary} · {comp.weightPct}% weight
                    </p>
                  </div>
                  <p className="text-xl font-extrabold text-[#FFFFFF] tabular-nums">
                    {comp.score}
                    <span className="text-xs font-semibold text-[#8E8E8E]">/{comp.max}</span>
                  </p>
                </div>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#222222]">
                  <div
                    className={`h-full rounded-full ${barColors[comp.accent]}`}
                    style={{ width: `${Math.round((comp.score / comp.max) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-[#141414] p-4 text-xs text-[#B8B8B8] border border-[#FFFFFF]/[0.06]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9BB068]" />
            <p>
              This score is an educational self-reflection snapshot—not a clinical diagnosis. If
              your scores drop or stay low for more than two weeks, consider speaking with a campus
              counsellor or trusted healthcare provider.
            </p>
          </div>
        </WarmCard>

        {/* Score History Rings matching Figma */}
        <WarmCard className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#FFFFFF]">Recent PHQ-4 History</h2>
            <p className="mt-1 text-sm text-[#B8B8B8]">
              Each check-in updates your score immediately.
            </p>
            <div className="mt-4 space-y-3">
              {data.phq4History.map((item) => {
                const derivedScore = Math.max(20, Math.round(((12 - item.totalScore) / 12) * 100));
                const ringColor =
                  item.severity === 'Normal'
                    ? '#9BB068'
                    : item.severity === 'Mild'
                      ? '#9E8FF2'
                      : item.severity === 'Moderate'
                        ? '#FFCE54'
                        : '#FE814B';
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#0B0B0B] p-3.5 border border-[#FFFFFF]/[0.05]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#B8B8B8]">
                        {formatShortDate(item.date)}
                      </p>
                      <p className="text-sm font-bold text-[#FFFFFF] truncate">
                        {item.severity} · PHQ-4 {item.totalScore}/12
                      </p>
                      {item.note && <p className="text-xs text-[#8E8E8E] truncate">{item.note}</p>}
                    </div>
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                      <svg viewBox="0 0 48 48" className="h-12 w-12 -rotate-90" aria-hidden="true">
                        <circle cx="24" cy="24" r="19" stroke="#222222" strokeWidth="5" fill="none" />
                        <circle
                          cx="24"
                          cy="24"
                          r="19"
                          stroke={ringColor}
                          strokeWidth="5"
                          strokeLinecap="round"
                          fill="none"
                          strokeDasharray={`${(derivedScore / 100) * 119.3} 119.3`}
                        />
                      </svg>
                      <span className="absolute text-xs font-extrabold text-[#FFFFFF] tabular-nums">
                        {derivedScore}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('phq4')}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#9BB068] px-4 py-2.5 text-sm font-bold text-[#0B0B0B] cursor-pointer"
            >
              Take PHQ-4
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#262626] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] hover:bg-[#333333] cursor-pointer"
            >
              Full Analytics
            </button>
          </div>
        </WarmCard>
      </div>
    </div>
  );
}
