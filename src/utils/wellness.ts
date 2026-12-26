import type {
  JournalEntry,
  MentalHealthCentre,
  MoodKey,
  Phq4Severity,
  Phq4Submission,
  ScoreBreakdown,
} from '../types/wellness';

export const MOOD_META: Record<
  MoodKey,
  { label: string; score: number; color: string; bg: string; shortLabel: string }
> = {
  depressed: {
    label: 'Feeling Overwhelmed',
    shortLabel: 'Down',
    score: 20,
    color: '#9E8FF2',
    bg: '#281B78',
  },
  sad: {
    label: 'Feeling Sad',
    shortLabel: 'Sad',
    score: 40,
    color: '#FE814B',
    bg: '#7F300F',
  },
  neutral: {
    label: 'Feeling Neutral',
    shortLabel: 'Neutral',
    score: 62,
    color: '#9E9E9E',
    bg: '#2C2C2C',
  },
  happy: {
    label: 'Feeling Happy',
    shortLabel: 'Happy',
    score: 82,
    color: '#FFCE54',
    bg: '#684F09',
  },
  overjoyed: {
    label: 'Feeling Overjoyed',
    shortLabel: 'Great',
    score: 96,
    color: '#9BB068',
    bg: '#3B4A22',
  },
};

export const MOOD_ORDER: MoodKey[] = ['depressed', 'sad', 'neutral', 'happy', 'overjoyed'];

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function calculatePhq4(
  q1Nervous: number,
  q2Worrying: number,
  q3LittleInterest: number,
  q4FeelingDown: number
): {
  anxietyScore: number;
  depressionScore: number;
  totalScore: number;
  severity: Phq4Severity;
  recommendation: string;
} {
  const c1 = clamp(Math.round(q1Nervous), 0, 3);
  const c2 = clamp(Math.round(q2Worrying), 0, 3);
  const c3 = clamp(Math.round(q3LittleInterest), 0, 3);
  const c4 = clamp(Math.round(q4FeelingDown), 0, 3);

  const anxietyScore = c1 + c2;
  const depressionScore = c3 + c4;
  const totalScore = anxietyScore + depressionScore;

  let severity: Phq4Severity = 'Normal';
  let recommendation =
    'Your recent responses fall in the minimal distress range. Keep up your steady sleep, journaling, and mindful study breaks.';

  if (totalScore >= 9) {
    severity = 'Severe';
    recommendation =
      'Your score indicates significant recent distress. Reaching out to campus counselling or a trusted crisis line today can give you immediate, caring support.';
  } else if (totalScore >= 6) {
    severity = 'Moderate';
    recommendation =
      'You have been carrying notable stress lately. Consider booking a confidential chat with a student counsellor and leaning on shorter, restorative routines.';
  } else if (totalScore >= 3) {
    severity = 'Mild';
    recommendation =
      'Mild signs of tension or low energy are showing up. Try a 10-minute breathing reset, lighter evening screen time, and checking in with a friend.';
  }

  return { anxietyScore, depressionScore, totalScore, severity, recommendation };
}

export function computeWellnessScore(input: {
  latestPhq4Total: number;
  sleepHoursAvg: number;
  currentMood: MoodKey;
  stressLevel: number; // 1-5
  completedActivitiesRatio: number; // 0-1
}): ScoreBreakdown {
  const phq4Score = clamp(Math.round(((12 - clamp(input.latestPhq4Total, 0, 12)) / 12) * 35), 0, 35);

  const sleepDiff = Math.abs(clamp(input.sleepHoursAvg, 0, 12) - 8);
  const sleepScore = clamp(Math.round(25 - sleepDiff * 4.5), 4, 25);

  const moodRaw = MOOD_META[input.currentMood]?.score ?? 62;
  const moodWeighted = clamp(Math.round((moodRaw / 100) * 14 + ((6 - clamp(input.stressLevel, 1, 5)) / 5) * 6), 0, 20);

  const mindfulnessScore = clamp(Math.round(clamp(input.completedActivitiesRatio, 0, 1) * 20), 0, 20);

  const total = clamp(phq4Score + sleepScore + moodWeighted + mindfulnessScore, 0, 100);

  let label = 'Healthy Balance';
  let description = 'You are maintaining strong, steady habits across sleep, mood, and weekly check-ins.';
  if (total < 45) {
    label = 'Needs Extra Care';
    description = 'Your check-ins reflect heavy pressure right now. Prioritize rest and consider speaking with campus support.';
  } else if (total < 65) {
    label = 'Building Steadiness';
    description = 'Some areas feel stretched this week. Small daily resets can help restore calm and energy.';
  } else if (total < 80) {
    label = 'Steady Progress';
    description = 'You are doing well overall, with gentle room to strengthen sleep or stress recovery.';
  }

  return {
    total,
    label,
    description,
    components: [
      {
        key: 'phq4',
        title: 'Weekly PHQ-4 Check-in',
        score: phq4Score,
        max: 35,
        weightPct: 35,
        accent: 'green',
        summary: `Latest score ${input.latestPhq4Total}/12`,
      },
      {
        key: 'sleep',
        title: 'Sleep Consistency',
        score: sleepScore,
        max: 25,
        weightPct: 25,
        accent: 'purple',
        summary: `${input.sleepHoursAvg.toFixed(1)}h nightly avg (target 8h)`,
      },
      {
        key: 'mood',
        title: 'Mood & Stress Balance',
        score: moodWeighted,
        max: 20,
        weightPct: 20,
        accent: 'orange',
        summary: `${MOOD_META[input.currentMood].shortLabel} · Stress ${input.stressLevel}/5`,
      },
      {
        key: 'mindfulness',
        title: 'Daily Mindfulness Habits',
        score: mindfulnessScore,
        max: 20,
        weightPct: 20,
        accent: 'yellow',
        summary: `${Math.round(clamp(input.completedActivitiesRatio, 0, 1) * 100)}% of today's plan`,
      },
    ],
  };
}

const CRISIS_PATTERNS = [
  /\bsuicid/i,
  /\bkill myself\b/i,
  /\bend my life\b/i,
  /\bdon'?t want to (live|be alive|exist)\b/i,
  /\bhurt myself\b/i,
  /\bself[- ]?harm\b/i,
  /\bhopeless\b.*\bdie\b/i,
];

export function detectCrisisLanguage(text: string): boolean {
  if (!text) return false;
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

export function detectSimpleEmotion(text: string): { label: string; mood: MoodKey } {
  const lower = text.toLowerCase();
  if (detectCrisisLanguage(lower)) {
    return { label: 'Crisis Support Active', mood: 'depressed' };
  }
  if (/anxious|panic|worried|exam|deadline|overwhelmed|stressed/.test(lower)) {
    return { label: 'Stressed & Anxious', mood: 'sad' };
  }
  if (/sad|lonely|tired|cry|exhausted|empty|bad day/.test(lower)) {
    return { label: 'Low Energy & Sad', mood: 'sad' };
  }
  if (/happy|grateful|proud|calm|peaceful|good|better|relieved|great/.test(lower)) {
    return { label: 'Calm & Positive', mood: 'overjoyed' };
  }
  return { label: 'Reflective & Neutral', mood: 'neutral' };
}

export function filterJournalEntries(
  entries: JournalEntry[],
  query: string,
  emotion: MoodKey | 'all'
): JournalEntry[] {
  const normalized = query.trim().toLowerCase();
  return entries.filter((entry) => {
    if (emotion !== 'all' && entry.emotion !== emotion) {
      return false;
    }
    if (!normalized) return true;
    return (
      entry.title.toLowerCase().includes(normalized) ||
      entry.content.toLowerCase().includes(normalized) ||
      entry.tags.some((t) => t.toLowerCase().includes(normalized))
    );
  });
}

export function filterCentres(
  centres: MentalHealthCentre[],
  query: string,
  category: string,
  city = 'All',
  ownership = 'All',
  hasPhoneOnly = false
): MentalHealthCentre[] {
  const normalized = query.trim().toLowerCase();
  return centres.filter((c) => {
    if (city !== 'All' && c.city !== city) return false;
    if (category !== 'All' && c.category !== category) return false;
    if (ownership !== 'All' && c.ownership !== ownership) return false;
    if (hasPhoneOnly && !c.phone) return false;
    if (!normalized) return true;
    return (
      c.name.toLowerCase().includes(normalized) ||
      c.city.toLowerCase().includes(normalized) ||
      c.address.toLowerCase().includes(normalized) ||
      c.areaLabel.toLowerCase().includes(normalized) ||
      (c.pin ?? '').toLowerCase().includes(normalized) ||
      (c.phone ?? '').toLowerCase().includes(normalized) ||
      c.category.toLowerCase().includes(normalized)
    );
  });
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function evaluatePasswordStrength(password: string): {
  score: number; // 0-4
  label: string;
  issues: string[];
} {
  const issues: string[] = [];
  if (password.length < 8) issues.push('At least 8 characters');
  if (!/[A-Z]/.test(password)) issues.push('Add an uppercase letter');
  if (!/[0-9]/.test(password)) issues.push('Add a number');
  if (!/[^A-Za-z0-9]/.test(password)) issues.push('Add a symbol');

  const score = 4 - issues.length;
  let label = 'Weak';
  if (score === 4) label = 'Strong';
  else if (score === 3) label = 'Good';
  else if (score === 2) label = 'Fair';
  return { score, label, issues };
}

export function formatShortDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function buildCsvReport(phq4History: Phq4Submission[], entries: JournalEntry[]): string {
  const header = 'Record Type,Date,Metric/Title,Value/Emotion,Details';
  const phqRows = phq4History.map(
    (s) =>
      `PHQ-4,${s.date},"Weekly Check-in","${s.totalScore}/12 (${s.severity})","Anxiety ${s.anxietyScore}/6; Depression ${s.depressionScore}/6"`
  );
  const journalRows = entries.map(
    (e) =>
      `Journal,${e.date},"${e.title.replace(/"/g, '""')}","${e.emotion}","${e.tags.join('; ')}"`
  );
  return [header, ...phqRows, ...journalRows].join('\n');
}
