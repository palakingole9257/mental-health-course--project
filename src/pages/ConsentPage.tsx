import { useState } from 'react';
import { ShieldCheck, Lock, Eye, HeartHandshake, ArrowRight, Download } from 'lucide-react';
import type { ConsentPreferences, PageId } from '../types/wellness';
import { CircularBackButton, CurvedHeroHeader, StatusBanner, ToggleSwitch, WarmCard } from '../components/UiPrimitives';

export function ConsentPage({
  consent,
  onSaveConsent,
  onNavigate,
  isStandalone,
}: {
  consent: ConsentPreferences;
  onSaveConsent: (next: ConsentPreferences) => Promise<void>;
  onNavigate: (page: PageId) => void;
  isStandalone?: boolean;
}) {
  const [draft, setDraft] = useState<ConsentPreferences>(consent);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    setError(null);
    setMessage(null);
    if (!draft.coreDataProcessing) {
      setError('Core wellness data processing consent is required to save check-ins and journal entries.');
      return;
    }
    setSaving(true);
    try {
      await onSaveConsent(draft);
      setMessage('Your privacy and consent choices have been saved.');
      if (isStandalone) {
        setTimeout(() => onNavigate('dashboard'), 450);
      }
    } catch (e) {
      setError((e as Error).message || 'Unable to save consent settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={isStandalone ? 'min-h-screen bg-[#0B0B0B] px-4 py-6 sm:px-8' : ''}>
      <div className="mx-auto max-w-[920px] space-y-6">
        <CurvedHeroHeader tone="olive">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <CircularBackButton
                onClick={() => onNavigate(isStandalone ? 'landing' : 'dashboard')}
                label="Go back"
              />
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#FFFFFF]">
                  Consent &amp; Privacy Center
                </h1>
                <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#DCE7B9]">
                  You stay in control of what Mindful Student remembers, how your wellness data is
                  protected, and when you choose to share or export it.
                </p>
              </div>
            </div>
            <ShieldCheck className="hidden sm:block h-14 w-14 text-[#C5D49B] shrink-0" />
          </div>
        </CurvedHeroHeader>

        {error && <StatusBanner tone="error" message={error} />}
        {message && <StatusBanner tone="success" message={message} />}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <WarmCard>
            <Lock className="h-6 w-6 text-[#9BB068]" />
            <h2 className="mt-3 text-base font-bold text-[#FFFFFF]">Private by Design</h2>
            <p className="mt-1.5 text-sm text-[#B8B8B8]">
              Journal entries and PHQ-4 scores stay strictly in your browser during Demo Mode or your
              configured FastAPI backend.
            </p>
          </WarmCard>
          <WarmCard>
            <Eye className="h-6 w-6 text-[#9E8FF2]" />
            <h2 className="mt-3 text-base font-bold text-[#FFFFFF]">Transparent Scoring</h2>
            <p className="mt-1.5 text-sm text-[#B8B8B8]">
              No black-box labels. Every wellness score shows its exact 4-part weighting and is not
              a clinical diagnosis.
            </p>
          </WarmCard>
          <WarmCard>
            <HeartHandshake className="h-6 w-6 text-[#FE814B]" />
            <h2 className="mt-3 text-base font-bold text-[#FFFFFF]">Crisis Safety First</h2>
            <p className="mt-1.5 text-sm text-[#B8B8B8]">
              When high-risk language is detected in chat, we immediately surface 24/7 crisis lines
              rather than silent logging.
            </p>
          </WarmCard>
        </div>

        <WarmCard className="divide-y divide-[#FFFFFF]/[0.08]">
          <ToggleSwitch
            checked={draft.coreDataProcessing}
            onChange={(val) => setDraft((d) => ({ ...d, coreDataProcessing: val }))}
            label="Core Wellness Storage (Required)"
            description="Store your mood check-ins, daily activities, PHQ-4 history, and private journal entries so you can track progress over time."
            accent="green"
          />
          <ToggleSwitch
            checked={draft.aiSafetyScreening}
            onChange={(val) => setDraft((d) => ({ ...d, aiSafetyScreening: val }))}
            label="In-Session Safety Screening"
            description="Allow the companion chat to detect distress or crisis phrases and immediately offer 24/7 helpline resources."
            accent="orange"
          />
          <ToggleSwitch
            checked={draft.anonymousAnalytics}
            onChange={(val) => setDraft((d) => ({ ...d, anonymousAnalytics: val }))}
            label="Personal Weekly & Monthly Analytics"
            description="Compute trend charts comparing sleep consistency, mood balance, and PHQ-4 scores inside your dashboard."
            accent="purple"
          />
          <ToggleSwitch
            checked={draft.researchOptIn}
            onChange={(val) => setDraft((d) => ({ ...d, researchOptIn: val }))}
            label="De-identified Campus Wellness Research (Optional)"
            description="Share anonymized aggregate wellness trends with university researchers. Off by default and revocable anytime."
            accent="green"
          />
        </WarmCard>

        <WarmCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-[#FFFFFF]">Non-Clinical Notice</p>
            <p className="mt-1 text-xs sm:text-sm text-[#B8B8B8]">
              Mindful Student is a self-care and screening companion, not a substitute for emergency
              or professional medical care. If you are in immediate danger, call Tele-MANAS (14416) or local emergency
              services.
            </p>
            {draft.acceptedAt && (
              <p className="mt-1.5 text-xs text-[#8E8E8E]">
                Last updated: {new Date(draft.acceptedAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('help')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#FE814B]/45 px-4 py-2 text-sm font-semibold text-[#FFA57D] hover:bg-[#5E2108]/50 cursor-pointer"
            >
              Get Help
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#9BB068] px-6 py-2.5 text-sm font-bold text-[#0B0B0B] hover:bg-[#ACC07A] transition disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Consent Choices'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </WarmCard>

        <div className="flex items-center justify-between text-xs text-[#8E8E8E] pb-4">
          <span>Prepared for FERPA/GDPR-aligned FastAPI backend deployment.</span>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="inline-flex items-center gap-1 text-[#C5D49B] hover:underline cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Data Export in Settings
          </button>
        </div>
      </div>
    </div>
  );
}
