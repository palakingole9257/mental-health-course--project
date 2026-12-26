import { useEffect, useState } from 'react';
import type {
  AppDataState,
  ChatConversation,
  ConsentPreferences,
  DailyActivity,
  JournalEntry,
  MoodKey,
  NotificationSettings,
  OnboardingDraft,
  PageId,
  StudentProfile,
} from './types/wellness';
import {
  isDemoModeEnabled,
  loadLocalState,
  resetLocalState,
  setDemoModeEnabled,
  wellnessApi,
} from './services/api';
import { AppShell } from './components/AppShell';
import { PageSkeleton, StatusBanner } from './components/UiPrimitives';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { ConsentPage } from './pages/ConsentPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { Phq4Page } from './pages/Phq4Page';
import { TrackerPage } from './pages/TrackerPage';
import { ScorePage } from './pages/ScorePage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ChatPage } from './pages/ChatPage';
import { JournalPage } from './pages/JournalPage';
import { CentresPage } from './pages/CentresPage';
import { HelpPage } from './pages/HelpPage';
import { SettingsPage } from './pages/SettingsPage';

const VALID_PAGES: PageId[] = [
  'landing',
  'onboarding',
  'consent',
  'auth',
  'phq4',
  'dashboard',
  'tracker',
  'score',
  'analytics',
  'chat',
  'journal',
  'centres',
  'help',
  'settings',
];

function getInitialPage(): PageId {
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    return 'dashboard';
  }
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as PageId;
  if (VALID_PAGES.includes(hash)) {
    return hash;
  }
  return 'landing';
}

export default function App() {
  const [page, setPage] = useState<PageId>(getInitialPage);
  const [data, setData] = useState<AppDataState>(() => loadLocalState());
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => isDemoModeEnabled());
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const navigate = (next: PageId) => {
    setPage(next);
    window.location.hash = next === 'landing' ? '' : `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadWorkspace = async () => {
    setLoading(true);
    setError(null);
    try {
      const workspace = await wellnessApi.fetchWorkspace();
      setData(workspace);
    } catch (err) {
      setError((err as Error).message || 'Could not load wellness data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [isDemoMode]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '').trim() as PageId;
      if (VALID_PAGES.includes(hash)) {
        setPage(hash);
      } else if (!hash) {
        setPage('landing');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleEnterDemo = () => {
    setDemoModeEnabled(true);
    setIsDemoMode(true);
    navigate('dashboard');
  };

  const handleAuthenticated = (profile: StudentProfile, isNewUser: boolean) => {
    setData((prev) => ({ ...prev, profile }));
    loadWorkspace();
    navigate(isNewUser ? 'consent' : 'dashboard');
  };

  const handleOnboardingComplete = async (draft: OnboardingDraft) => {
    const updated = await wellnessApi.saveOnboarding(draft);
    setData(updated);
  };

  const handleSaveConsent = async (consent: ConsentPreferences) => {
    const saved = await wellnessApi.saveConsent(consent);
    setData((prev) => ({ ...prev, consent: saved }));
  };

  const handleSubmitPhq4 = async (payload: {
    q1Nervous: number;
    q2Worrying: number;
    q3LittleInterest: number;
    q4FeelingDown: number;
    note?: string;
  }) => {
    const submission = await wellnessApi.submitPhq4(payload);
    setData((prev) => ({ ...prev, phq4History: [submission, ...prev.phq4History] }));
    return submission;
  };

  const handleSetMood = async (mood: MoodKey) => {
    await wellnessApi.setMood(mood);
    setData((prev) => ({ ...prev, profile: { ...prev.profile, currentMood: mood } }));
  };

  const handleToggleActivity = async (id: string) => {
    const updated = await wellnessApi.toggleActivity(id);
    setData((prev) => ({ ...prev, activities: updated }));
  };

  const handleAddActivity = async (activity: Omit<DailyActivity, 'id'>) => {
    const created = await wellnessApi.addActivity(activity);
    setData((prev) => ({ ...prev, activities: [created, ...prev.activities] }));
  };

  const handleDeleteActivity = async (id: string) => {
    const updated = await wellnessApi.deleteActivity(id);
    setData((prev) => ({ ...prev, activities: updated }));
  };

  const handleCreateJournal = async (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
    const created = await wellnessApi.createJournalEntry(entry);
    setData((prev) => ({ ...prev, journal: [created, ...prev.journal] }));
  };

  const handleDeleteJournal = async (id: string) => {
    const updated = await wellnessApi.deleteJournalEntry(id);
    setData((prev) => ({ ...prev, journal: updated }));
  };

  const handleCreateConversation = async (input: {
    topic: string;
    style: ChatConversation['style'];
    goal: string;
    isPrivate: boolean;
  }) => {
    const conv = await wellnessApi.createConversation(input);
    setData((prev) => ({ ...prev, conversations: [conv, ...prev.conversations] }));
    return conv;
  };

  const handleDeleteConversation = async (id: string) => {
    const updated = await wellnessApi.deleteConversation(id);
    setData((prev) => ({ ...prev, conversations: updated }));
  };

  const handleSendMessage = async (
    conversationId: string,
    text: string,
    style: ChatConversation['style']
  ) => {
    const { studentMessage, assistantMessage } = await wellnessApi.sendChatMessage(
      conversationId,
      text,
      style
    );
    setData((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              updatedAt: new Date().toISOString(),
              messages: [...c.messages, studentMessage, assistantMessage],
            }
          : c
      ),
    }));
  };

  const handleSaveProfile = async (profile: StudentProfile) => {
    const saved = await wellnessApi.updateProfile(profile);
    setData((prev) => ({ ...prev, profile: saved }));
  };

  const handleSaveNotifications = async (notifications: NotificationSettings) => {
    const saved = await wellnessApi.updateNotifications(notifications);
    setData((prev) => ({ ...prev, notifications: saved }));
  };

  const handleResetDemo = () => {
    const fresh = resetLocalState();
    setData(fresh);
  };

  // Full-bleed entry flows (no workspace sidebar)
  if (page === 'landing') {
    return <LandingPage onNavigate={navigate} onEnterDemo={handleEnterDemo} />;
  }
  if (page === 'auth') {
    return (
      <AuthPage
        onNavigate={navigate}
        onAuthenticated={handleAuthenticated}
        onEnterDemo={handleEnterDemo}
      />
    );
  }
  if (page === 'onboarding') {
    return (
      <OnboardingPage
        initialName={data.profile.name}
        initialEmail={data.profile.email}
        onComplete={handleOnboardingComplete}
        onNavigate={navigate}
      />
    );
  }

  // Workspace Shell wrapping all authenticated / demo wellness pages
  return (
    <AppShell
      activePage={page}
      onNavigate={navigate}
      profile={data.profile}
      isDemoMode={isDemoMode}
      onQuickCheckin={() => navigate('phq4')}
    >
      {mapsQuotaExceeded && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {error && (
        <div className="mb-5">
          <StatusBanner
            tone="error"
            title="Could not connect to FastAPI backend"
            message={error}
            action={
              <button
                type="button"
                onClick={handleEnterDemo}
                className="rounded-full bg-[#FDF9F5] px-4 py-1.5 text-xs font-bold text-[#1F1209] cursor-pointer"
              >
                Switch to Demo Mode
              </button>
            }
          />
        </div>
      )}

      {loading ? (
        <PageSkeleton />
      ) : page === 'consent' ? (
        <ConsentPage
          consent={data.consent}
          onSaveConsent={handleSaveConsent}
          onNavigate={navigate}
        />
      ) : page === 'phq4' ? (
        <Phq4Page
          history={data.phq4History}
          onSubmitPhq4={handleSubmitPhq4}
          onNavigate={navigate}
        />
      ) : page === 'tracker' ? (
        <TrackerPage
          currentMood={data.profile.currentMood}
          activities={data.activities}
          sleepLastNightHours={data.sleepLastNightHours}
          sleepDeepHours={data.sleepDeepHours}
          sleepStartTime={data.sleepStartTime}
          sleepWakeTime={data.sleepWakeTime}
          onSetMood={handleSetMood}
          onToggleActivity={handleToggleActivity}
          onAddActivity={handleAddActivity}
          onDeleteActivity={handleDeleteActivity}
          onNavigate={navigate}
        />
      ) : page === 'score' ? (
        <ScorePage data={data} onNavigate={navigate} />
      ) : page === 'analytics' ? (
        <AnalyticsPage data={data} onNavigate={navigate} />
      ) : page === 'chat' ? (
        <ChatPage
          conversations={data.conversations}
          onCreateConversation={handleCreateConversation}
          onDeleteConversation={handleDeleteConversation}
          onSendMessage={handleSendMessage}
          onNavigate={navigate}
        />
      ) : page === 'journal' ? (
        <JournalPage
          entries={data.journal}
          onCreateEntry={handleCreateJournal}
          onDeleteEntry={handleDeleteJournal}
          onNavigate={navigate}
        />
      ) : page === 'centres' ? (
        <CentresPage centres={data.centres} onNavigate={navigate} />
      ) : page === 'help' ? (
        <HelpPage onNavigate={navigate} />
      ) : page === 'settings' ? (
        <SettingsPage
          data={data}
          onSaveProfile={handleSaveProfile}
          onSaveNotifications={handleSaveNotifications}
          onResetDemoData={handleResetDemo}
          onToggleDemoMode={(enabled) => setIsDemoMode(enabled)}
          onNavigate={navigate}
        />
      ) : (
        <DashboardPage data={data} onNavigate={navigate} />
      )}
    </AppShell>
  );
}
