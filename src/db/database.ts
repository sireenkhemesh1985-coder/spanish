import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  ActivityLog,
  AIUsageLog,
  AppSettings,
  AssessmentResult,
  DailyCompletion,
  GrammarProgress,
  MistakeRecord,
  ScenarioCompletion,
  ScenarioLocation,
  SkillKey,
  UserProfile,
  VocabItem,
} from '@/types';
import { getTodayISO, generateId } from '@/lib/utils';
import { SEED_VOCABULARY } from '@/data/seedVocabulary';
import { SEED_MISTAKES } from '@/data/seedMistakes';

interface EspanolVivoDB extends DBSchema {
  profile: { key: string; value: UserProfile };
  vocabulary: { key: string; value: VocabItem };
  mistakes: { key: string; value: MistakeRecord };
  activities: { key: string; value: ActivityLog };
  grammarProgress: { key: string; value: GrammarProgress };
  dailyCompletions: { key: string; value: DailyCompletion };
  scenarioCompletions: { key: string; value: ScenarioCompletion };
  customScenarios: { key: string; value: ScenarioLocation };
  assessments: { key: string; value: AssessmentResult };
  aiUsageLogs: { key: string; value: AIUsageLog };
  settings: { key: string; value: AppSettings };
}

const DB_NAME = 'espanol-vivo-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<EspanolVivoDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<EspanolVivoDB>> {
  if (!dbPromise) {
    dbPromise = openDB<EspanolVivoDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('profile')) db.createObjectStore('profile', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('vocabulary')) db.createObjectStore('vocabulary', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('mistakes')) db.createObjectStore('mistakes', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('activities')) db.createObjectStore('activities', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('grammarProgress')) db.createObjectStore('grammarProgress', { keyPath: 'lessonId' });
        if (!db.objectStoreNames.contains('dailyCompletions')) db.createObjectStore('dailyCompletions', { keyPath: 'date' });
        if (!db.objectStoreNames.contains('scenarioCompletions')) db.createObjectStore('scenarioCompletions', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('customScenarios')) db.createObjectStore('customScenarios', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('assessments')) db.createObjectStore('assessments', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('aiUsageLogs')) db.createObjectStore('aiUsageLogs', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'id' });
      },
    });
  }
  return dbPromise;
}

export const DEFAULT_PROFILE: UserProfile = {
  id: 'default',
  name: 'Sireen',
  estimatedLevel: 'B1',
  targetDialect: 'spain',
  supportLanguage: 'en',
  dailyGoalMinutes: 20,
  weeklyGoalMinutes: 140,
  onboardingCompleted: false,
  streakDays: 1,
  lastActiveDate: getTodayISO(),
  theme: 'light',
  lastLessonRoute: 'daily',
  lastLessonLabel: 'Daily Spanish Module',
  achievements: ['First Step'],
  createdAt: Date.now(),
};

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'default',
  offlineOnlyMode: false,
  micEnabled: true,
  speechRate: 0.95,
  dailyTokenLimit: 100000,
};

export async function ensureSeedData(): Promise<{
  profile: UserProfile;
  settings: AppSettings;
}> {
  const db = await getDB();
  let profile = await db.get('profile', 'default');
  if (!profile) {
    profile = { ...DEFAULT_PROFILE, createdAt: Date.now(), lastActiveDate: getTodayISO() };
    await db.put('profile', profile);
  }

  let settings = await db.get('settings', 'default');
  if (!settings) {
    settings = { ...DEFAULT_SETTINGS };
    await db.put('settings', settings);
  }

  const vocabCount = await db.count('vocabulary');
  if (vocabCount === 0) {
    const tx = db.transaction('vocabulary', 'readwrite');
    for (const item of SEED_VOCABULARY) {
      await tx.store.put(item);
    }
    await tx.done;
  } else {
    // Backfill newly added French translations on existing seed items
    const existing = await db.getAll('vocabulary');
    const seedById = new Map(SEED_VOCABULARY.map((s) => [s.id, s]));
    for (const item of existing) {
      const seed = seedById.get(item.id);
      if (seed && !item.translations.fr && seed.translations.fr) {
        await db.put('vocabulary', {
          ...item,
          translations: { ...item.translations, fr: seed.translations.fr },
        });
      }
    }
  }

  const mistakeCount = await db.count('mistakes');
  if (mistakeCount === 0) {
    const tx = db.transaction('mistakes', 'readwrite');
    for (const m of SEED_MISTAKES) {
      await tx.store.put(m);
    }
    await tx.done;
  }

  return { profile, settings };
}

export async function getProfile(): Promise<UserProfile> {
  const db = await getDB();
  return (await db.get('profile', 'default')) ?? DEFAULT_PROFILE;
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  const db = await getDB();
  await db.put('profile', profile);
}

export async function getSettings(): Promise<AppSettings> {
  const db = await getDB();
  return (await db.get('settings', 'default')) ?? DEFAULT_SETTINGS;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDB();
  await db.put('settings', settings);
}

export async function recordActivity(params: {
  module: UserProfile['lastLessonRoute'];
  skill: SkillKey;
  minutes: number;
  score?: number;
  label: string;
}): Promise<void> {
  const db = await getDB();
  const today = getTodayISO();
  const entry: ActivityLog = {
    id: generateId('act'),
    date: today,
    timestamp: Date.now(),
    module: params.module || 'home',
    skill: params.skill,
    minutes: params.minutes,
    score: params.score,
    label: params.label,
  };
  await db.put('activities', entry);

  // Update streak & last lesson
  const profile = await getProfile();
  let streakDays = profile.streakDays;
  if (profile.lastActiveDate !== today) {
    const last = new Date(profile.lastActiveDate);
    const curr = new Date(today);
    const diffDays = Math.round((curr.getTime() - last.getTime()) / (24 * 60 * 60 * 1000));
    streakDays = diffDays === 1 ? streakDays + 1 : 1;
  }

  const achievements = new Set(profile.achievements);
  if (streakDays >= 3) achievements.add('3-Day Streak');
  if (streakDays >= 7) achievements.add('7-Day Streak');
  const totalActivities = await db.count('activities');
  if (totalActivities >= 5) achievements.add('Consistent Learner');
  if (totalActivities >= 20) achievements.add('Fluency Builder');

  await saveProfile({
    ...profile,
    streakDays,
    lastActiveDate: today,
    lastLessonRoute: params.module,
    lastLessonLabel: params.label,
    achievements: Array.from(achievements),
  });
}

export async function deleteAllUserData(): Promise<void> {
  const db = await getDB();
  const stores = [
    'profile',
    'vocabulary',
    'mistakes',
    'activities',
    'grammarProgress',
    'dailyCompletions',
    'scenarioCompletions',
    'customScenarios',
    'assessments',
    'aiUsageLogs',
    'settings',
  ] as const;
  for (const store of stores) {
    await db.clear(store);
  }
  await ensureSeedData();
}

export function vocabularyToCSV(items: VocabItem[]): string {
  const headers = ['word', 'partOfSpeech', 'level', 'en', 'tr', 'ar', 'gender', 'plural', 'register', 'regionalVariations', 'personalNotes'];
  const escape = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
  const rows = items.map((v) =>
    [
      v.word,
      v.partOfSpeech,
      v.level,
      v.translations.en,
      v.translations.tr,
      v.translations.ar,
      v.gender || 'n/a',
      v.plural || '',
      v.register,
      v.regionalVariations || '',
      v.personalNotes || '',
    ]
      .map(escape)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
