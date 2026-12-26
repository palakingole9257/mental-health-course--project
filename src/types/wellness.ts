export type PageId =
  | 'landing'
  | 'onboarding'
  | 'consent'
  | 'auth'
  | 'phq4'
  | 'dashboard'
  | 'tracker'
  | 'score'
  | 'analytics'
  | 'chat'
  | 'journal'
  | 'centres'
  | 'help'
  | 'settings';

export type MoodKey = 'depressed' | 'sad' | 'neutral' | 'happy' | 'overjoyed';

export type Phq4Severity = 'Normal' | 'Mild' | 'Moderate' | 'Severe';

export interface StudentProfile {
  id: string;
  name: string;
  preferredName: string;
  email: string;
  university: string;
  yearOfStudy: string;
  pronouns: string;
  avatarId: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  sleepHoursAvg: number;
  stressLevel: number; // 1-5
  currentMood: MoodKey;
  joinedDate: string;
  isDemo: boolean;
}

export interface ConsentPreferences {
  coreDataProcessing: boolean;
  aiSafetyScreening: boolean;
  anonymousAnalytics: boolean;
  researchOptIn: boolean;
  acceptedAt: string | null;
}

export interface NotificationSettings {
  pushEnabled: boolean;
  weeklyPhq4Reminder: boolean;
  dailyMoodCheckin: boolean;
  supportAlerts: boolean;
  soundEnabled: boolean;
  weeklyDigestEmail: boolean;
}

export interface Phq4Submission {
  id: string;
  date: string; // ISO date
  q1Nervous: number; // 0-3
  q2Worrying: number; // 0-3
  q3LittleInterest: number; // 0-3
  q4FeelingDown: number; // 0-3
  totalScore: number; // 0-12
  anxietyScore: number; // 0-6
  depressionScore: number; // 0-6
  severity: Phq4Severity;
  note?: string;
}

export interface DailyActivity {
  id: string;
  title: string;
  category: 'mindfulness' | 'sleep' | 'movement' | 'social' | 'study-break';
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  durationMinutes: number;
  completed: boolean;
  date: string; // YYYY-MM-DD
  soundscape?: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  emotion: MoodKey;
  date: string; // YYYY-MM-DD
  createdAt: string;
  tags: string[];
  isPrivateLocked: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'student' | 'assistant';
  text: string;
  timestamp: string;
  emotionTag?: string;
  isCrisis?: boolean;
  resourceCard?: {
    title: string;
    subtitle: string;
    actionLabel: string;
    targetPage: PageId;
  };
}

export interface ChatConversation {
  id: string;
  topic: string;
  style: 'Casual' | 'Balanced' | 'Structured';
  goal: string;
  isPrivate: boolean;
  emotionSummary: MoodKey;
  updatedAt: string;
  messages: ChatMessage[];
}

export type CentreCity = 'Mumbai' | 'Pune' | 'Nagpur';

export type CentreCategory =
  | 'Mental hospital'
  | 'Hospital psychiatry dept'
  | 'Rehab / de-addiction'
  | 'Psychiatry clinic'
  | 'Counselling / therapy centre';

export type CentreOwnership = 'Government' | 'Trust / NGO' | 'Private';

export type CentreVerification =
  | 'Official / institute page'
  | 'Own website'
  | 'Directory listing - verify'
  | 'Not checked - verify';

export interface MentalHealthCentre {
  id: string;
  sno: number;
  name: string;
  city: CentreCity;
  category: CentreCategory;
  ownership: CentreOwnership;
  address: string;
  pin?: string;
  phone?: string;
  verification: CentreVerification;
  sourceUrl?: string;
  areaLabel: string;
  lat: number;
  lng: number;
  mapX: number; // percentage 8-92 on its dedicated city map
  mapY: number; // percentage 10-90 on its dedicated city map
}

export interface AnalyticsPoint {
  label: string;
  positive: number;
  negative: number;
  moodScore: number; // 0-100
  stressLevel: number; // 1-5
  sleepHours: number;
  mindfulMinutes: number;
  phq4?: number;
}

export interface ScoreBreakdown {
  total: number;
  label: string;
  description: string;
  components: {
    key: string;
    title: string;
    score: number;
    max: number;
    weightPct: number;
    accent: 'green' | 'purple' | 'orange' | 'yellow';
    summary: string;
  }[];
}

export interface OnboardingDraft {
  name: string;
  email: string;
  university: string;
  yearOfStudy: string;
  avatarId: string;
  mood: MoodKey;
  soughtHelpBefore: boolean | null;
  physicalDistress: 'painful' | 'mild' | 'none' | null;
  sleepQuality: number; // 1-5 (1 worst, 5 excellent)
  stressLevel: number; // 1-5
  medications: string;
  expressionNote: string;
}

export interface AppDataState {
  profile: StudentProfile;
  consent: ConsentPreferences;
  notifications: NotificationSettings;
  phq4History: Phq4Submission[];
  activities: DailyActivity[];
  journal: JournalEntry[];
  conversations: ChatConversation[];
  centres: MentalHealthCentre[];
  weeklyAnalytics: AnalyticsPoint[];
  monthlyAnalytics: AnalyticsPoint[];
  quarterAnalytics: AnalyticsPoint[];
  streakDays: number;
  sleepLastNightHours: number;
  sleepDeepHours: number;
  sleepStartTime: string;
  sleepWakeTime: string;
}
