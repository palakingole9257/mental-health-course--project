import { INITIAL_DEMO_DATA } from '../data/demoData';
import type {
  AppDataState,
  ChatConversation,
  ChatMessage,
  ConsentPreferences,
  DailyActivity,
  JournalEntry,
  MoodKey,
  NotificationSettings,
  OnboardingDraft,
  Phq4Submission,
  StudentProfile,
} from '../types/wellness';
import { calculatePhq4, detectCrisisLanguage, detectSimpleEmotion } from '../utils/wellness';

const STORAGE_KEY = 'mindful_student_state_v1';
const MODE_KEY = 'mindful_student_demo_mode_v1';
const API_URL_OVERRIDE_KEY = 'mindful_student_api_url_v1';

/**
 * Public configuration read from Vite environment variables.
 * Never store private API keys in frontend env vars.
 */
export const PUBLIC_CONFIG = {
  appName: import.meta.env.VITE_APP_NAME || 'Mindful Student',
  defaultApiBaseUrl: (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, ''),
  demoModeDefault: import.meta.env.VITE_DEMO_MODE_DEFAULT !== 'false',
  supportRegion: import.meta.env.VITE_SUPPORT_REGION || 'US',
};

export function getConfiguredApiBaseUrl(): string {
  try {
    const override = localStorage.getItem(API_URL_OVERRIDE_KEY);
    if (override !== null && override.trim() !== '') {
      return override.trim().replace(/\/+$/, '');
    }
  } catch {
    // ignore storage errors
  }
  return PUBLIC_CONFIG.defaultApiBaseUrl;
}

export function setConfiguredApiBaseUrl(url: string): void {
  try {
    if (!url.trim()) {
      localStorage.removeItem(API_URL_OVERRIDE_KEY);
    } else {
      localStorage.setItem(API_URL_OVERRIDE_KEY, url.trim().replace(/\/+$/, ''));
    }
  } catch {
    // ignore
  }
}

export function isDemoModeEnabled(): boolean {
  try {
    const stored = localStorage.getItem(MODE_KEY);
    if (stored === 'true') return true;
    if (stored === 'false') return false;
  } catch {
    // ignore
  }
  // Default to demo mode when no backend URL is configured
  return !getConfiguredApiBaseUrl() || PUBLIC_CONFIG.demoModeDefault;
}

export function setDemoModeEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(MODE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export function loadLocalState(): AppDataState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppDataState;
      if (parsed && parsed.profile && Array.isArray(parsed.journal)) {
        return {
          ...parsed,
          centres: structuredClone(INITIAL_DEMO_DATA.centres),
        };
      }
    }
  } catch {
    // fall through to seed data
  }
  return structuredClone(INITIAL_DEMO_DATA);
}

export function saveLocalState(state: AppDataState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function resetLocalState(): AppDataState {
  const fresh = structuredClone(INITIAL_DEMO_DATA);
  saveLocalState(fresh);
  return fresh;
}

export class ApiServiceError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiServiceError';
    this.status = status;
  }
}

async function requestFastApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = getConfiguredApiBaseUrl();
  if (!baseUrl) {
    throw new ApiServiceError(
      'No FastAPI backend URL is configured yet. Enable Demo Mode or add your VITE_API_BASE_URL in Settings.',
      0
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 90000);
  const token = localStorage.getItem('ms_token');

  try {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      throw new ApiServiceError(
        `Backend responded with status ${res.status} for ${endpoint}.`,
        res.status
      );
    }
    const body = await res.json();
    if (body?.token) localStorage.setItem('ms_token', body.token);
    return body as T;
  } catch (err) {
    if (err instanceof ApiServiceError) throw err;
    if ((err as Error).name === 'AbortError') {
      throw new ApiServiceError('FastAPI backend request timed out after 8 seconds.');
    }
    throw new ApiServiceError(
      'Could not reach the FastAPI backend. Check that your server is running and CORS allows this origin.'
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

const delay = (ms = 260) => new Promise((resolve) => setTimeout(resolve, ms));

function generatePlaceholderReply(messageText: string, style: ChatConversation['style']): ChatMessage {
  const isCrisis = detectCrisisLanguage(messageText);
  const emotion = detectSimpleEmotion(messageText);
  const time = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  if (isCrisis) {
    return {
      id: `msg-${Date.now()}-a`,
      sender: 'assistant',
      timestamp: time,
      emotionTag: 'Crisis Support Active',
      isCrisis: true,
      text: "I'm really sorry you are feeling this much pain right now. You deserve immediate, real human care—I can't replace a trained crisis counsellor, so please reach out right now to Tele-MANAS on 14416 or your campus urgent care line. You don't have to carry this alone.",
      resourceCard: {
        title: 'Get Help Right Now',
        subtitle: '24/7 confidential hotlines & campus urgent care',
        actionLabel: 'Open Get Help',
        targetPage: 'help',
      },
    };
  }

  let reply = '';
  if (emotion.mood === 'sad') {
    reply =
      style === 'Structured'
        ? "Let's unpack this calmly together: (1) Name the single heaviest pressure right now, (2) take 4 slow breaths (in 4s, out 6s), and (3) pick one tiny next step under 15 minutes. Which part feels most doable first?"
        : style === 'Casual'
          ? "That sounds genuinely heavy—thanks for telling me instead of bottling it up. Want to vent a little more, or try a quick 5-minute reset together?"
          : "I hear how much weight you're carrying right now. When stress builds up, even small steps count. Would it help to walk through a brief grounding exercise or break down what's on your plate?";
  } else if (emotion.mood === 'overjoyed') {
    reply =
      "It's wonderful to hear that lighter energy! Moments like this are worth saving—consider adding a two-line note in your private journal so future-you has proof of what helped you thrive.";
  } else {
    reply =
      "Thanks for checking in. Taking a quiet pause to notice what's on your mind builds real emotional steadiness. How has your sleep and energy felt over the past couple of days?";
  }

  return {
    id: `msg-${Date.now()}-a`,
    sender: 'assistant',
    timestamp: time,
    emotionTag: emotion.label,
    text: reply,
    resourceCard:
      emotion.mood === 'sad'
        ? {
            title: 'Try a Guided Breathing Reset',
            subtitle: 'Slow your heart rate in 5 minutes',
            actionLabel: 'Open Activity Tracker',
            targetPage: 'tracker',
          }
        : undefined,
  };
}

/**
 * Dedicated API facade prepared for Python FastAPI integration.
 * Uses local placeholder responses when in Demo Mode, and calls
 * real FastAPI routes when Demo Mode is disabled and VITE_API_BASE_URL is set.
 */
export const wellnessApi = {
  async healthCheck(): Promise<{ ok: boolean; mode: 'demo' | 'fastapi'; message: string }> {
    if (isDemoModeEnabled()) {
      await delay(180);
      return {
        ok: true,
        mode: 'demo',
        message: 'Demo Mode active — using deterministic synthetic student data stored locally.',
      };
    }
    try {
      await requestFastApi('/health');
      return { ok: true, mode: 'fastapi', message: 'Connected to FastAPI backend.' };
    } catch (e) {
      return { ok: false, mode: 'fastapi', message: (e as Error).message };
    }
  },

  async fetchWorkspace(): Promise<AppDataState> {
    if (isDemoModeEnabled()) {
      await delay(220);
      return loadLocalState();
    }
    const server = await requestFastApi<AppDataState>('/dashboard');
    return { ...server, centres: structuredClone(INITIAL_DEMO_DATA.centres) };
  },

  async login(email: string, _password: string): Promise<StudentProfile> {
    if (isDemoModeEnabled()) {
      await delay(320);
      const state = loadLocalState();
      const updated = { ...state.profile, email: email.trim(), isDemo: true };
      saveLocalState({ ...state, profile: updated });
      return updated;
    }
    return requestFastApi<StudentProfile>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: _password }),
    });
  },

  async register(name: string, email: string, _password: string, university: string): Promise<StudentProfile> {
    if (isDemoModeEnabled()) {
      await delay(340);
      const state = loadLocalState();
      const preferredName = name.trim().split(' ')[0] || 'Student';
      const updated: StudentProfile = {
        ...state.profile,
        name: name.trim(),
        preferredName,
        email: email.trim(),
        university: university.trim() || state.profile.university,
        isDemo: true,
      };
      saveLocalState({ ...state, profile: updated });
      return updated;
    }
    return requestFastApi<StudentProfile>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password: _password, university }),
    });
  },

  async saveOnboarding(draft: OnboardingDraft): Promise<AppDataState> {
    if (isDemoModeEnabled()) {
      await delay(420);
      const state = loadLocalState();
      const sleepMap: Record<number, number> = { 1: 4.5, 2: 5.5, 3: 6.5, 4: 7.4, 5: 8.3 };
      const updated: AppDataState = {
        ...state,
        profile: {
          ...state.profile,
          name: draft.name || state.profile.name,
          preferredName: (draft.name || state.profile.name).split(' ')[0],
          email: draft.email || state.profile.email,
          university: draft.university || state.profile.university,
          yearOfStudy: draft.yearOfStudy || state.profile.yearOfStudy,
          avatarId: draft.avatarId || state.profile.avatarId,
          currentMood: draft.mood,
          stressLevel: draft.stressLevel,
          sleepHoursAvg: sleepMap[draft.sleepQuality] ?? 7.2,
        },
      };
      saveLocalState(updated);
      return updated;
    }
    return requestFastApi<AppDataState>('/onboarding', {
      method: 'POST',
      body: JSON.stringify(draft),
    });
  },

  async saveConsent(consent: ConsentPreferences): Promise<ConsentPreferences> {
    if (isDemoModeEnabled()) {
      await delay(200);
      const state = loadLocalState();
      const next = { ...consent, acceptedAt: new Date().toISOString() };
      saveLocalState({ ...state, consent: next });
      return next;
    }
    return requestFastApi<ConsentPreferences>('/consent', {
      method: 'PUT',
      body: JSON.stringify(consent),
    });
  },

  async submitPhq4(input: {
    q1Nervous: number;
    q2Worrying: number;
    q3LittleInterest: number;
    q4FeelingDown: number;
    note?: string;
  }): Promise<Phq4Submission> {
    const calc = calculatePhq4(
      input.q1Nervous,
      input.q2Worrying,
      input.q3LittleInterest,
      input.q4FeelingDown
    );
    const submission: Phq4Submission = {
      id: `phq-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      ...input,
      totalScore: calc.totalScore,
      anxietyScore: calc.anxietyScore,
      depressionScore: calc.depressionScore,
      severity: calc.severity,
    };
    if (isDemoModeEnabled()) {
      await delay(260);
      const state = loadLocalState();
      saveLocalState({ ...state, phq4History: [submission, ...state.phq4History] });
      return submission;
    }
    return requestFastApi<Phq4Submission>('/assessments/phq4', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async setMood(mood: MoodKey): Promise<MoodKey> {
    if (isDemoModeEnabled()) {
      await delay(140);
      const state = loadLocalState();
      saveLocalState({ ...state, profile: { ...state.profile, currentMood: mood } });
      return mood;
    }
    await requestFastApi('/mood', { method: 'POST', body: JSON.stringify({ mood }) });
    return mood;
  },

  async addActivity(activity: Omit<DailyActivity, 'id'>): Promise<DailyActivity> {
    const created: DailyActivity = { ...activity, id: `act-${Date.now()}` };
    if (isDemoModeEnabled()) {
      await delay(160);
      const state = loadLocalState();
      saveLocalState({ ...state, activities: [created, ...state.activities] });
      return created;
    }
    return requestFastApi<DailyActivity>('/activities', {
      method: 'POST',
      body: JSON.stringify(activity),
    });
  },

  async toggleActivity(id: string): Promise<DailyActivity[]> {
    if (!isDemoModeEnabled()) return requestFastApi<DailyActivity[]>(`/activities/${id}`, { method: 'PATCH' });
    const state = loadLocalState();
    const next = state.activities.map((a) => (a.id === id ? { ...a, completed: !a.completed } : a));
    if (isDemoModeEnabled()) {
      saveLocalState({ ...state, activities: next });
      return next;
    }
    await requestFastApi(`/activities/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed: next.find((a) => a.id === id)?.completed }),
    });
    return next;
  },

  async deleteActivity(id: string): Promise<DailyActivity[]> {
    if (!isDemoModeEnabled()) return requestFastApi<DailyActivity[]>(`/activities/${id}`, { method: 'DELETE' });
    const state = loadLocalState();
    const next = state.activities.filter((a) => a.id !== id);
    if (isDemoModeEnabled()) {
      saveLocalState({ ...state, activities: next });
      return next;
    }
    await requestFastApi(`/activities/${id}`, { method: 'DELETE' });
    return next;
  },

  async createJournalEntry(entry: Omit<JournalEntry, 'id' | 'createdAt'>): Promise<JournalEntry> {
    const created: JournalEntry = {
      ...entry,
      id: `jrn-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    if (isDemoModeEnabled()) {
      await delay(200);
      const state = loadLocalState();
      saveLocalState({ ...state, journal: [created, ...state.journal] });
      return created;
    }
    return requestFastApi<JournalEntry>('/journal', {
      method: 'POST',
      body: JSON.stringify(entry),
    });
  },

  async deleteJournalEntry(id: string): Promise<JournalEntry[]> {
    if (!isDemoModeEnabled()) return requestFastApi<JournalEntry[]>(`/journal/${id}`, { method: 'DELETE' });
    const state = loadLocalState();
    const next = state.journal.filter((j) => j.id !== id);
    if (isDemoModeEnabled()) {
      await delay(140);
      saveLocalState({ ...state, journal: next });
      return next;
    }
    await requestFastApi(`/journal/${id}`, { method: 'DELETE' });
    return next;
  },

  async createConversation(input: {
    topic: string;
    style: ChatConversation['style'];
    goal: string;
    isPrivate: boolean;
  }): Promise<ChatConversation> {
    const conv: ChatConversation = {
      id: `conv-${Date.now()}`,
      topic: input.topic.trim() || 'Mindful Check-in',
      style: input.style,
      goal: input.goal,
      isPrivate: input.isPrivate,
      emotionSummary: 'neutral',
      updatedAt: new Date().toISOString(),
      messages: [
        {
          id: `msg-${Date.now()}-welcome`,
          sender: 'assistant',
          timestamp: new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }),
          text: `Welcome to "${input.topic.trim() || 'Mindful Check-in'}". I'm responding in a ${input.style.toLowerCase()} style focused on ${input.goal.toLowerCase()}. What's on your mind right now?`,
        },
      ],
    };
    if (isDemoModeEnabled()) {
      await delay(180);
      const state = loadLocalState();
      saveLocalState({ ...state, conversations: [conv, ...state.conversations] });
      return conv;
    }
    return requestFastApi<ChatConversation>('/chat/conversations', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async deleteConversation(id: string): Promise<ChatConversation[]> {
    if (!isDemoModeEnabled()) return requestFastApi<ChatConversation[]>(`/chat/conversations/${id}`, { method: 'DELETE' });
    const state = loadLocalState();
    const next = state.conversations.filter((c) => c.id !== id);
    if (isDemoModeEnabled()) {
      await delay(160);
      saveLocalState({ ...state, conversations: next });
      return next;
    }
    await requestFastApi(`/chat/conversations/${id}`, { method: 'DELETE' });
    return next;
  },

  async sendChatMessage(
    conversationId: string,
    text: string,
    style: ChatConversation['style']
  ): Promise<{ studentMessage: ChatMessage; assistantMessage: ChatMessage }> {
    const emotion = detectSimpleEmotion(text);
    const time = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const studentMessage: ChatMessage = {
      id: `msg-${Date.now()}-s`,
      sender: 'student',
      text: text.trim(),
      timestamp: time,
      emotionTag: emotion.label,
    };

    if (isDemoModeEnabled()) {
      await delay(480);
      const assistantMessage = generatePlaceholderReply(text, style);
      const state = loadLocalState();
      const updated = state.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              emotionSummary: emotion.mood,
              updatedAt: new Date().toISOString(),
              messages: [...c.messages, studentMessage, assistantMessage],
            }
          : c
      );
      saveLocalState({ ...state, conversations: updated });
      return { studentMessage, assistantMessage };
    }
    return requestFastApi<{ studentMessage: ChatMessage; assistantMessage: ChatMessage }>(
      `/chat/conversations/${conversationId}/messages`,
      { method: 'POST', body: JSON.stringify({ text, style }) }
    );
  },

  async updateProfile(profile: StudentProfile): Promise<StudentProfile> {
    if (isDemoModeEnabled()) {
      await delay(180);
      const state = loadLocalState();
      saveLocalState({ ...state, profile });
      return profile;
    }
    return requestFastApi<StudentProfile>('/students/me', {
      method: 'PATCH',
      body: JSON.stringify(profile),
    });
  },

  async updateNotifications(notifications: NotificationSettings): Promise<NotificationSettings> {
    if (isDemoModeEnabled()) {
      await delay(150);
      const state = loadLocalState();
      saveLocalState({ ...state, notifications });
      return notifications;
    }
    return requestFastApi<NotificationSettings>('/settings/notifications', {
      method: 'PATCH',
      body: JSON.stringify(notifications),
    });
  },
};
