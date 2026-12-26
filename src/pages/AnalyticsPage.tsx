import { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import { Download } from 'lucide-react';
import type { AppDataState, PageId } from '../types/wellness';
import { JOURNAL_HEATMAP_DAYS } from '../data/demoData';
import { MoodFace } from '../components/Illustrations';
import { CircularBackButton, CurvedHeroHeader, WarmCard } from '../components/UiPrimitives';
import { buildCsvReport, MOOD_ORDER } from '../utils/wellness';

type RangeKey = 'week' | 'month' | 'quarter';

export function AnalyticsPage({
  data,
  onNavigate,
}: {
  data: AppDataState;
  onNavigate: (page: PageId) => void;
}) {
  const [range, setRange] = useState<RangeKey>('week');

  const series =
    range === 'week'
      ? data.weeklyAnalytics
      : range === 'month'
        ? data.monthlyAnalytics
        : data.quarterAnalytics;

  const avgMood = Math.round(series.reduce((s, p) => s + p.moodScore, 0) / (series.length || 1));
  const avgSleep = (series.reduce((s, p) => s + p.sleepHours, 0) / (series.length || 1)).toFixed(1);
  const avgStress = (series.reduce((s, p) => s + p.stressLevel, 0) / (series.length || 1)).toFixed(1);
  const totalMindful = series.reduce((s, p) => s + p.mindfulMinutes, 0);

  const handleDownloadCsv = () => {
    const csv = buildCsvReport(data.phq4History, data.journal);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindful-student-report-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <CurvedHeroHeader tone="brown">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <CircularBackButton onClick={() => onNavigate('dashboard')} label="Back to dashboard" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                Wellness Analytics
              </h1>
              <p className="text-sm text-[#B8B8B8]">
                Positive vs. stressful trends, sleep balance, and PHQ-4 trajectory.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-full bg-[#0B0B0B] p-1 border border-[#FFFFFF]/[0.08]">
              {[
                { id: 'week' as const, label: 'Weekly' },
                { id: 'month' as const, label: 'Monthly' },
                { id: 'quarter' as const, label: 'Semester' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRange(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                    range === tab.id
                      ? 'bg-[#9BB068] text-[#0B0B0B]'
                      : 'text-[#B8B8B8] hover:text-[#FFFFFF]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#262626] px-4 py-2 text-xs font-bold text-[#FFFFFF] hover:bg-[#333333] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </div>
        </div>
      </CurvedHeroHeader>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <WarmCard>
          <p className="text-xs font-semibold text-[#B8B8B8]">Average Mood</p>
          <p className="mt-1 text-3xl font-extrabold text-[#C5D49B] tabular-nums">{avgMood}%</p>
          <p className="text-xs text-[#8E8E8E]">Balanced trend</p>
        </WarmCard>
        <WarmCard>
          <p className="text-xs font-semibold text-[#B8B8B8]">Average Sleep</p>
          <p className="mt-1 text-3xl font-extrabold text-[#BDB2F7] tabular-nums">{avgSleep}h</p>
          <p className="text-xs text-[#8E8E8E]">Target 8.0h nightly</p>
        </WarmCard>
        <WarmCard>
          <p className="text-xs font-semibold text-[#B8B8B8]">Average Stress</p>
          <p className="mt-1 text-3xl font-extrabold text-[#FFA57D] tabular-nums">{avgStress}/5</p>
          <p className="text-xs text-[#8E8E8E]">Lower is calmer</p>
        </WarmCard>
        <WarmCard>
          <p className="text-xs font-semibold text-[#B8B8B8]">Mindful Minutes</p>
          <p className="mt-1 text-3xl font-extrabold text-[#FFE082] tabular-nums">{totalMindful}</p>
          <p className="text-xs text-[#8E8E8E]">Across selected range</p>
        </WarmCard>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Figma Positive vs Negative Bar Chart */}
        <WarmCard className="lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#FFFFFF]">Positive vs. Stress Days</h2>
              <p className="text-xs text-[#B8B8B8]">Relative balance score (0–100)</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#B8B8B8]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#9BB068]" /> Positive
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FE814B]" /> Stress
              </span>
            </div>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="label" stroke="#B8B8B8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#8E8E8E" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0B0B',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '16px',
                    color: '#FFFFFF',
                  }}
                />
                <Bar dataKey="positive" name="Positive" fill="#9BB068" radius={[10, 10, 10, 10]} maxBarSize={22} />
                <Bar dataKey="negative" name="Stress" fill="#FE814B" radius={[10, 10, 10, 10]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </WarmCard>

        {/* Smooth Mood Trend Area Chart */}
        <WarmCard className="lg:col-span-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-[#FFFFFF]">Mood Trajectory</h2>
            <p className="text-xs text-[#B8B8B8]">Composite daily check-in mood index</p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9BB068" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#9BB068" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="label" stroke="#B8B8B8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} stroke="#8E8E8E" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0B0B',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '16px',
                    color: '#FFFFFF',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="moodScore"
                  name="Mood Score"
                  stroke="#C5D49B"
                  strokeWidth={3}
                  fill="url(#moodGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </WarmCard>

        {/* Sleep vs Stress Correlation */}
        <WarmCard className="lg:col-span-7">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-[#FFFFFF]">Sleep Hours &amp; Mindful Pace</h2>
            <p className="text-xs text-[#B8B8B8]">Notice how restorative sleep tracks calmer weeks</p>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="label" stroke="#B8B8B8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#8E8E8E" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0B0B',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '16px',
                    color: '#FFFFFF',
                  }}
                />
                <Line type="monotone" dataKey="sleepHours" name="Sleep (hrs)" stroke="#9E8FF2" strokeWidth={3} dot={{ r: 4, fill: '#BDB2F7' }} />
                <Line type="monotone" dataKey="stressLevel" name="Stress (1-5)" stroke="#FFCE54" strokeWidth={3} dot={{ r: 4, fill: '#FFE082' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </WarmCard>

        {/* Figma Mood Strip & Dot Matrix Heatmap */}
        <WarmCard className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-lg font-bold text-[#FFFFFF]">Recent Journal Consistency</h2>
            <p className="text-xs text-[#B8B8B8] mb-3">28-day dot snapshot</p>
            <div className="grid grid-cols-7 gap-2">
              {JOURNAL_HEATMAP_DAYS.map((d) => (
                <div
                  key={d.day}
                  title={`Day ${d.day}`}
                  className={`flex aspect-square items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                    d.status === 'positive'
                      ? 'bg-[#9BB068] text-[#0B0B0B]'
                      : d.status === 'negative'
                        ? 'bg-[#FE814B] text-[#0B0B0B]'
                        : d.status === 'neutral'
                          ? 'bg-[#333333] text-[#E5E5E5]'
                          : 'bg-[#0B0B0B] text-[#686868]'
                  }`}
                >
                  {d.day}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#FFFFFF]/[0.08] pt-4">
            <p className="text-xs font-semibold text-[#B8B8B8] mb-2.5">Mood Distribution Scale</p>
            <div className="flex items-center justify-between">
              {MOOD_ORDER.map((m) => (
                <MoodFace key={m} mood={m} size={36} />
              ))}
            </div>
          </div>
        </WarmCard>
      </div>
    </div>
  );
}
