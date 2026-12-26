import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { MoodKey, OnboardingDraft, PageId } from '../types/wellness';
import { DEMO_AVATARS } from '../data/demoData';
import {
  CalmMeditationIllustration,
  GeometricAvatar,
  MindfulBrandMark,
  MoodFace,
} from '../components/Illustrations';
import { CircularBackButton, StatusBanner } from '../components/UiPrimitives';
import { MOOD_META, MOOD_ORDER } from '../utils/wellness';

const TOTAL_STEPS = 7;

export function OnboardingPage({
  initialName,
  initialEmail,
  onComplete,
  onNavigate,
}: {
  initialName: string;
  initialEmail: string;
  onComplete: (draft: OnboardingDraft) => Promise<void>;
  onNavigate: (page: PageId) => void;
}) {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<OnboardingDraft>({
    name: initialName || 'Maya Patel',
    email: initialEmail || 'maya.patel@university.edu',
    university: 'Northbridge University',
    yearOfStudy: 'Junior · Psychology & CS',
    avatarId: 'sage',
    mood: 'neutral',
    soughtHelpBefore: null,
    physicalDistress: 'none',
    sleepQuality: 4,
    stressLevel: 3,
    medications: 'none',
    expressionNote: '',
  });

  const handleNext = async () => {
    setError(null);
    if (step === 1 && !draft.name.trim()) {
      setError('Please enter your name so we can personalize your space.');
      return;
    }
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
      return;
    }
    setSaving(true);
    try {
      await onComplete(draft);
      setDone(true);
    } catch (e) {
      setError((e as Error).message || 'Could not save your onboarding profile.');
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#3E4D25] to-[#0B0B0B] flex items-center justify-center p-5">
        <div className="w-full max-w-[460px] rounded-[36px] bg-[#283116]/90 p-8 text-center shadow-2xl border border-[#C5D49B]/20">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#9BB068] text-[#0B0B0B]">
            <Check className="h-6 w-6 stroke-[3]" />
          </div>
          <h1 className="mt-5 text-3xl font-extrabold text-[#FFFFFF]">You&apos;re all set up.</h1>
          <p className="mt-2 text-sm text-[#DCE7B9]">Your baseline wellness summary is ready.</p>

          <div className="mx-auto my-7 flex h-44 w-44 items-center justify-center rounded-full bg-[#9BB068]/25 ring-8 ring-[#9BB068]/15">
            <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[#9BB068] text-[#0B0B0B]">
              <span className="text-5xl font-extrabold tabular-nums">80</span>
              <span className="text-xs font-bold">Ready</span>
            </div>
          </div>

          <p className="text-sm text-[#DCE7B9]">
            Mood: <strong>{MOOD_META[draft.mood].shortLabel}</strong> · Stress level{' '}
            <strong>{draft.stressLevel}/5</strong>
          </p>

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="mt-7 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#C5D49B] px-6 py-3 text-base font-bold text-[#0B0B0B] hover:bg-[#DCE7B9] transition cursor-pointer"
          >
            Open My Dashboard
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-[540px] rounded-[34px] bg-[#121212] p-6 sm:p-8 shadow-[0_24px_60px_-16px_rgba(0, 0, 0,0.8)] border border-[#FFFFFF]/[0.07]">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-4">
          <CircularBackButton
            onClick={() => (step > 1 ? setStep((s) => s - 1) : onNavigate('landing'))}
            label={step > 1 ? 'Previous step' : 'Back to landing page'}
          />
          <div className="flex items-center gap-2">
            <MindfulBrandMark className="h-5 w-5" />
            <span className="text-sm font-bold text-[#FFFFFF]">Student Onboarding</span>
          </div>
          <span className="rounded-full bg-[#1D1D1D] px-3 py-1 text-xs font-bold text-[#B8B8B8] tabular-nums">
            {step} of {TOTAL_STEPS}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#222222]">
          <div
            className="h-full rounded-full bg-[#9BB068] transition-all duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>

        {error && (
          <div className="mt-4">
            <StatusBanner tone="error" message={error} />
          </div>
        )}

        <div className="mt-7 min-h-[340px]">
          {step === 1 && (
            <div className="space-y-5">
              <div className="text-center">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                  Set up your profile
                </h1>
                <p className="mt-1.5 text-sm text-[#B8B8B8]">
                  Choose an avatar and tell us what to call you.
                </p>
              </div>
              <div className="flex justify-center gap-3">
                {DEMO_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    aria-label={`Select ${av.label} avatar`}
                    onClick={() => setDraft((d) => ({ ...d, avatarId: av.id }))}
                    className={`rounded-full p-1 transition cursor-pointer ${
                      draft.avatarId === av.id ? 'ring-3 ring-[#9BB068] scale-105' : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <GeometricAvatar avatarId={av.id} size={48} />
                  </button>
                ))}
              </div>
              <div className="space-y-3">
                <div>
                  <label htmlFor="ob-name" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                    Full Name
                  </label>
                  <input
                    id="ob-name"
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                    className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-3 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ob-uni" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                      University
                    </label>
                    <input
                      id="ob-uni"
                      type="text"
                      value={draft.university}
                      onChange={(e) => setDraft((d) => ({ ...d, university: e.target.value }))}
                      className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-3 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-year" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                      Year &amp; Major
                    </label>
                    <input
                      id="ob-year"
                      type="text"
                      value={draft.yearOfStudy}
                      onChange={(e) => setDraft((d) => ({ ...d, yearOfStudy: e.target.value }))}
                      className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-3 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 text-center">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                How would you describe your mood today?
              </h1>
              <p className="text-sm font-semibold text-[#E5E5E5]">{MOOD_META[draft.mood].label}</p>
              <div className="flex justify-center">
                <MoodFace mood={draft.mood} size={104} selected />
              </div>
              <div className="grid grid-cols-5 gap-2 pt-2">
                {MOOD_ORDER.map((m: MoodKey) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, mood: m }))}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl p-2.5 transition cursor-pointer ${
                      draft.mood === m
                        ? 'bg-[#1D1D1D] ring-2 ring-[#9BB068]'
                        : 'hover:bg-[#161616] opacity-75'
                    }`}
                  >
                    <MoodFace mood={m} size={36} />
                    <span className="text-[11px] font-semibold text-[#E5E5E5]">
                      {MOOD_META[m].shortLabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 text-center">
              <div className="flex justify-center">
                <CalmMeditationIllustration className="h-40 w-44" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                Have you sought professional help before?
              </h1>
              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  { val: true, label: 'Yes' },
                  { val: false, label: 'No' },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, soughtHelpBefore: opt.val }))}
                    className={`min-h-[52px] rounded-full text-base font-bold transition cursor-pointer ${
                      draft.soughtHelpBefore === opt.val
                        ? 'bg-[#9BB068] text-[#0B0B0B]'
                        : 'bg-[#161616] text-[#F5F5F5] hover:bg-[#222222]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div className="text-center">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                  Any physical symptoms of stress?
                </h1>
                <p className="mt-1.5 text-sm text-[#B8B8B8]">Headaches, tight chest, stomach tension, or fatigue.</p>
              </div>
              <div className="space-y-3">
                {[
                  { id: 'painful' as const, label: 'Yes, very noticeable' },
                  { id: 'mild' as const, label: 'Yes, just a bit lately' },
                  { id: 'none' as const, label: 'No physical symptoms at all' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, physicalDistress: opt.id }))}
                    className={`flex w-full items-center justify-between rounded-[22px] px-5 py-4 text-left text-base font-bold transition cursor-pointer ${
                      draft.physicalDistress === opt.id
                        ? 'bg-[#9BB068] text-[#0B0B0B]'
                        : 'bg-[#161616] text-[#F5F5F5] border border-[#FFFFFF]/[0.07] hover:bg-[#222222]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                        draft.physicalDistress === opt.id ? 'border-[#0B0B0B]' : 'border-[#8E8E8E]'
                      }`}
                    >
                      {draft.physicalDistress === opt.id && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#0B0B0B]" />
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <h1 className="text-center text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                How would you rate your sleep quality?
              </h1>
              <div className="space-y-2.5">
                {[
                  { val: 5, label: 'Excellent', hours: '7–9 hours', mood: 'overjoyed' as MoodKey },
                  { val: 4, label: 'Good', hours: '6–7 hours', mood: 'happy' as MoodKey },
                  { val: 3, label: 'Fair', hours: '5–6 hours', mood: 'neutral' as MoodKey },
                  { val: 2, label: 'Poor', hours: '3–4 hours', mood: 'sad' as MoodKey },
                  { val: 1, label: 'Restless', hours: '< 3 hours', mood: 'depressed' as MoodKey },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, sleepQuality: opt.val }))}
                    className={`flex w-full items-center justify-between rounded-[22px] px-4 py-3 text-left transition cursor-pointer ${
                      draft.sleepQuality === opt.val
                        ? 'bg-[#1D1D1D] ring-2 ring-[#FE814B]'
                        : 'bg-[#161616] hover:bg-[#1D1D1D]'
                    }`}
                  >
                    <div>
                      <p className="text-base font-bold text-[#FFFFFF]">{opt.label}</p>
                      <p className="text-xs text-[#8E8E8E]">{opt.hours}</p>
                    </div>
                    <MoodFace mood={opt.mood} size={36} selected={draft.sleepQuality === opt.val} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-6 text-center">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                How would you rate your stress level?
              </h1>
              <p className="text-7xl font-extrabold text-[#FFFFFF] tabular-nums">
                {draft.stressLevel}
              </p>
              <div className="mx-auto flex max-w-xs items-center justify-between rounded-full bg-[#0B0B0B] p-1.5 border border-[#FFFFFF]/[0.08]">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, stressLevel: lvl }))}
                    className={`h-12 w-12 rounded-full text-base font-extrabold transition cursor-pointer tabular-nums ${
                      draft.stressLevel === lvl
                        ? 'bg-[#FE814B] text-[#0B0B0B] shadow-[0_8px_20px_-4px_rgba(254,129,75,0.6)]'
                        : 'text-[#B8B8B8] hover:bg-[#161616]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <p className="text-sm font-semibold text-[#B8B8B8]">
                {draft.stressLevel <= 2
                  ? 'Feeling calm and manageable.'
                  : draft.stressLevel === 3
                    ? 'Moderately stressed — common during busy weeks.'
                    : 'Carrying heavy pressure — gentle resets will help.'}
              </p>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-5">
              <div className="text-center">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                  Anything else on your mind?
                </h1>
                <p className="mt-1.5 text-sm text-[#B8B8B8]">
                  Optional short note to tailor your starting dashboard.
                </p>
              </div>
              <textarea
                rows={5}
                maxLength={250}
                value={draft.expressionNote}
                onChange={(e) => setDraft((d) => ({ ...d, expressionNote: e.target.value }))}
                placeholder="Write a sentence about exams, sleep, or what you hope to feel more of this term..."
                className="w-full rounded-[24px] border border-[#333333] bg-[#0B0B0B] p-4 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
              />
              <p className="text-right text-xs text-[#8E8E8E] tabular-nums">
                {draft.expressionNote.length}/250
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-sm font-semibold text-[#8E8E8E] hover:text-[#FFFFFF] cursor-pointer"
          >
            Skip for now
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={saving}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#2E2E2E] px-7 py-3 text-base font-bold text-[#FFFFFF] hover:bg-[#3F3F3F] transition disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : step === TOTAL_STEPS ? 'Finish Setup' : 'Continue'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
