import { useState } from 'react';
import { ClipboardCheck, ArrowRight, LifeBuoy, CheckCircle2 } from 'lucide-react';
import type { PageId, Phq4Submission } from '../types/wellness';
import { CircularBackButton, CurvedHeroHeader, StatusBanner, WarmCard } from '../components/UiPrimitives';
import { calculatePhq4, formatShortDate } from '../utils/wellness';

const QUESTIONS = [
  { key: 'q1', domain: 'Anxiety · GAD-2', text: 'Feeling nervous, anxious, or on edge' },
  { key: 'q2', domain: 'Anxiety · GAD-2', text: 'Not being able to stop or control worrying' },
  { key: 'q3', domain: 'Depression · PHQ-2', text: 'Little interest or pleasure in doing things' },
  { key: 'q4', domain: 'Depression · PHQ-2', text: 'Feeling down, depressed, or hopeless' },
] as const;

const OPTIONS = [
  { value: 0, label: 'Not at all' },
  { value: 1, label: 'Several days' },
  { value: 2, label: 'More than half the days' },
  { value: 3, label: 'Nearly every day' },
];

export function Phq4Page({
  history,
  onSubmitPhq4,
  onNavigate,
}: {
  history: Phq4Submission[];
  onSubmitPhq4: (payload: {
    q1Nervous: number;
    q2Worrying: number;
    q3LittleInterest: number;
    q4FeelingDown: number;
    note?: string;
  }) => Promise<Phq4Submission>;
  onNavigate: (page: PageId) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, number | null>>({
    q1: null,
    q2: null,
    q3: null,
    q4: null,
  });
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Phq4Submission | null>(null);

  const allAnswered = QUESTIONS.every((q) => answers[q.key] !== null);
  const preview = allAnswered
    ? calculatePhq4(answers.q1!, answers.q2!, answers.q3!, answers.q4!)
    : null;

  const handleSubmit = async () => {
    setError(null);
    if (!allAnswered) {
      setError('Please answer all four PHQ-4 questions before submitting your weekly check-in.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await onSubmitPhq4({
        q1Nervous: answers.q1!,
        q2Worrying: answers.q2!,
        q3LittleInterest: answers.q3!,
        q4FeelingDown: answers.q4!,
        note: note.trim() || undefined,
      });
      setResult(created);
      setNote('');
    } catch (e) {
      setError((e as Error).message || 'Unable to submit check-in.');
    } finally {
      setSubmitting(false);
    }
  };

  const severityTone = (sev: Phq4Submission['severity']) => {
    if (sev === 'Severe') return 'text-[#FFA57D] bg-[#5E2108]';
    if (sev === 'Moderate') return 'text-[#FFE082] bg-[#543F06]';
    if (sev === 'Mild') return 'text-[#BDB2F7] bg-[#2B1F74]';
    return 'text-[#DCE7B9] bg-[#37431F]';
  };

  return (
    <div className="space-y-6">
      <CurvedHeroHeader tone="olive">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <CircularBackButton onClick={() => onNavigate('dashboard')} label="Back to dashboard" />
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF]">
                Weekly PHQ-4 Check-in
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm sm:text-base text-[#DCE7B9]">
                Over the <strong className="text-[#FFFFFF]">last 2 weeks</strong>, how often have
                you been bothered by the following problems?
              </p>
            </div>
          </div>
          <ClipboardCheck className="hidden sm:block h-14 w-14 text-[#C5D49B]" />
        </div>
      </CurvedHeroHeader>

      {error && <StatusBanner tone="error" message={error} />}

      {result && (
        <WarmCard className="border-[#9BB068]/40 bg-gradient-to-br from-[#37431F] to-[#121212]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[#C5D49B]">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-bold">Weekly Check-in Saved</span>
              </div>
              <h2 className="text-2xl font-extrabold text-[#FFFFFF] tabular-nums">
                Total Score: {result.totalScore}/12 — {result.severity}
              </h2>
              <p className="text-sm text-[#DCE7B9]">
                Anxiety subscale: {result.anxietyScore}/6 · Depression subscale: {result.depressionScore}/6
              </p>
              <p className="max-w-xl text-sm text-[#E5E5E5] pt-1">
                {calculatePhq4(result.q1Nervous, result.q2Worrying, result.q3LittleInterest, result.q4FeelingDown).recommendation}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              {result.totalScore >= 6 && (
                <button
                  type="button"
                  onClick={() => onNavigate('help')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FE814B] px-5 py-2.5 text-sm font-bold text-[#0B0B0B] cursor-pointer"
                >
                  <LifeBuoy className="h-4 w-4" />
                  Get Help
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('score')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C5D49B] px-5 py-2.5 text-sm font-bold text-[#0B0B0B] cursor-pointer"
              >
                View Score Impact
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </WarmCard>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          {QUESTIONS.map((q, idx) => (
            <WarmCard key={q.key}>
              <p className="text-xs font-semibold text-[#C5D49B]">
                Question {idx + 1} of 4 · {q.domain}
              </p>
              <h2 className="mt-1 text-lg font-bold text-[#FFFFFF]">{q.text}</h2>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {OPTIONS.map((opt) => {
                  const selected = answers[q.key] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.key]: opt.value }))}
                      aria-pressed={selected}
                      className={`flex min-h-[48px] items-center justify-between rounded-[20px] px-4 py-3 text-left text-sm font-bold transition cursor-pointer ${
                        selected
                          ? 'bg-[#9BB068] text-[#0B0B0B]'
                          : 'bg-[#0B0B0B] text-[#E5E5E5] border border-[#FFFFFF]/[0.07] hover:bg-[#222222]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-xs opacity-80 tabular-nums">+{opt.value}</span>
                    </button>
                  );
                })}
              </div>
            </WarmCard>
          ))}

          <WarmCard>
            <label htmlFor="phq-note" className="block text-sm font-bold text-[#FFFFFF]">
              Optional context note for this week
            </label>
            <textarea
              id="phq-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Exams started, slept late a few nights, or felt supported by friends..."
              className="mt-2 w-full rounded-2xl border border-[#333333] bg-[#0B0B0B] p-3.5 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#B8B8B8]">
                {preview
                  ? `Preview score: ${preview.totalScore}/12 (${preview.severity})`
                  : 'Select an answer for all 4 items to preview your score.'}
              </p>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#9BB068] px-7 py-3 text-sm font-bold text-[#0B0B0B] hover:bg-[#ACC07A] transition disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Weekly Check-in'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </WarmCard>
        </div>

        {/* History Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <WarmCard>
            <h2 className="text-lg font-bold text-[#FFFFFF]">Scoring Guide</h2>
            <div className="mt-3 space-y-2.5 text-sm">
              {[
                { range: '0–2', label: 'Normal / Minimal', cls: 'text-[#DCE7B9]' },
                { range: '3–5', label: 'Mild distress', cls: 'text-[#BDB2F7]' },
                { range: '6–8', label: 'Moderate distress', cls: 'text-[#FFE082]' },
                { range: '9–12', label: 'Severe distress', cls: 'text-[#FFA57D]' },
              ].map((b) => (
                <div key={b.range} className="flex items-center justify-between border-b border-[#FFFFFF]/[0.06] pb-2 last:border-0">
                  <span className="font-bold text-[#FFFFFF] tabular-nums">{b.range}</span>
                  <span className={`font-semibold ${b.cls}`}>{b.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-[#8E8E8E]">
              PHQ-4 is a validated ultra-brief screening tool, not a medical diagnosis.
            </p>
          </WarmCard>

          <WarmCard>
            <h2 className="text-lg font-bold text-[#FFFFFF]">Recent History</h2>
            <div className="mt-3 space-y-2.5">
              {history.length === 0 ? (
                <p className="text-sm text-[#8E8E8E]">No check-ins recorded yet.</p>
              ) : (
                history.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#0B0B0B] p-3.5 border border-[#FFFFFF]/[0.05]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#B8B8B8]">
                        {formatShortDate(item.date)}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${severityTone(item.severity)}`}>
                        {item.severity}
                      </span>
                    </div>
                    <p className="mt-1 text-lg font-extrabold text-[#FFFFFF] tabular-nums">
                      {item.totalScore}/12
                      <span className="ml-2 text-xs font-medium text-[#8E8E8E]">
                        GAD-2: {item.anxietyScore} · PHQ-2: {item.depressionScore}
                      </span>
                    </p>
                    {item.note && <p className="mt-1 text-xs text-[#B8B8B8]">{item.note}</p>}
                  </div>
                ))
              )}
            </div>
          </WarmCard>
        </div>
      </div>
    </div>
  );
}
