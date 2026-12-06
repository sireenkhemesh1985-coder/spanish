export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type Dialect = 'spain' | 'latam';
export type SupportLanguage = 'en' | 'tr' | 'ar';
export type CorrectionMode = 'immediate' | 'after' | 'fluency';

export type NavRoute =
  | 'home'
  | 'daily'
  | 'tutor'
  | 'world'
  | 'vocabulary'
  | 'grammar'
  | 'speaking'
  | 'listening'
  | 'news'
  | 'professional'
  | 'mistakes'
  | 'analytics'
  | 'settings';

export type SkillKey = 'speaking' | 'listening' | 'reading' | 'writing' | 'grammar';

export interface UserProfile {
  id: 'default';
  name: string;
  estimatedLevel: CEFRLevel;
  targetDialect: Dialect;
  supportLanguage: SupportLanguage;
  dailyGoalMinutes: number;
  weeklyGoalMinutes: number;
  onboardingCompleted: boolean;
  placementScore?: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  theme: 'light' | 'dark';
  lastLessonRoute?: NavRoute;
  lastLessonLabel?: string;
  achievements: string[];
  createdAt: number;
}

export type FSRSState = 'new' | 'learning' | 'review' | 'relearning';
export type FSRSRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export interface VocabReviewEntry {
  timestamp: number;
  rating: FSRSRating;
  intervalDays: number;
}

export interface VocabItem {
  id: string;
  word: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'adverb' | 'expression' | 'connector';
  level: CEFRLevel;
  translations: {
    en: string;
    tr: string;
    ar: string;
    fr?: string;
  };
  gender?: 'masculine' | 'feminine' | 'invariable' | 'n/a';
  plural?: string;
  examples: { es: string; en: string }[];
  synonyms: string[];
  antonyms: string[];
  register: 'formal' | 'informal' | 'neutral';
  regionalVariations?: string;
  grammarNotes?: string;
  personalNotes?: string;
  // FSRS fields
  fsrsState: FSRSState;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  due: number; // epoch ms
  lastReview?: number;
  reviewHistory: VocabReviewEntry[];
  source: 'seed' | 'tutor' | 'daily' | 'listening' | 'manual';
  createdAt: number;
}

export type MistakeCategory =
  | 'grammar'
  | 'vocabulary'
  | 'conjugation'
  | 'gender'
  | 'construction'
  | 'comprehension'
  | 'expression';

export interface MistakeRecord {
  id: string;
  category: MistakeCategory;
  userText: string;
  correction: string;
  explanation: string;
  regionalNote?: string;
  context: string;
  timestamp: number;
  resolved: boolean;
  practiceCount: number;
}

export interface ScenarioLocation {
  id: string;
  name: string;
  icon: string;
  category: 'everyday' | 'travel' | 'services' | 'social' | 'custom';
  description: string;
  characterName: string;
  characterRole: string;
  dialect: Dialect;
  difficulty: CEFRLevel;
  objectives: string[];
  keyVocabulary: { es: string; en: string }[];
  openingLine: string;
  twists: string[];
  isCustom?: boolean;
}

export interface ScenarioCompletion {
  id: string;
  scenarioId: string;
  scenarioName: string;
  completedAt: number;
  turnsCount: number;
  objectivesMet: number;
  totalObjectives: number;
  feedbackSummary: string;
}

export interface GrammarExercise {
  id: string;
  type: 'multiple-choice' | 'fill-blank' | 'rewrite';
  prompt: string;
  options?: string[];
  answer: string;
  explanation: string;
}

export interface GrammarLesson {
  id: string;
  title: string;
  spanishTitle: string;
  level: CEFRLevel;
  category: string;
  summary: string;
  explanation: string;
  examples: { es: string; en: string; note?: string }[];
  commonPitfalls: string[];
  exercises: GrammarExercise[];
}

export interface GrammarProgress {
  lessonId: string;
  completed: boolean;
  score: number;
  attempts: number;
  lastPracticed: number;
}

export interface DailyCompletion {
  date: string; // YYYY-MM-DD
  completedSections: string[]; // 'words' | 'expressions' | 'grammar' | 'listening' | 'speaking' | 'reading' | 'dialogue' | 'challenge' | 'revision'
  minutesSpent: number;
}

export interface ActivityLog {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  module: NavRoute;
  skill: SkillKey;
  minutes: number;
  score?: number; // 0-100
  label: string;
}

export interface AIUsageLog {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  provider: 'gemini' | 'offline';
  model: string;
  promptTokens: number;
  completionTokens: number;
  estimatedCostUsd: number;
  endpoint: string;
}

export interface AppSettings {
  id: 'default';
  offlineOnlyMode: boolean;
  micEnabled: boolean;
  speechRate: number;
  dailyTokenLimit: number;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  lastSyncAt?: number;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  corrections?: {
    original: string;
    corrected: string;
    explanation: string;
    category: MistakeCategory;
    isRegionalVariant?: boolean;
  }[];
  naturalAlternative?: string;
  savedWords?: string[];
  timestamp: number;
}

export interface AssessmentResult {
  id: string;
  type: 'placement' | 'weekly' | 'monthly';
  timestamp: number;
  score: number;
  estimatedLevel: CEFRLevel;
  skillBreakdown: Record<SkillKey, number>;
}
