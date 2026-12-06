import type {
  ActivityLog,
  CEFRLevel,
  MistakeCategory,
  MistakeRecord,
  SkillKey,
  UserProfile,
  VocabItem,
} from '@/types';
import { getTodayISO } from '@/lib/utils';
import { getMasteryLabel } from './fsrs';

const CEFR_ORDER: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export interface DashboardMetrics {
  todayMinutes: number;
  weekMinutes: number;
  estimatedLevel: CEFRLevel;
  skills: Record<SkillKey, number>;
  vocabStats: {
    total: number;
    mastered: number;
    learning: number;
    dueNow: number;
    retentionRate: number;
  };
  weaknesses: { category: MistakeCategory; count: number; unresolved: number }[];
  streakDays: number;
  recommendedNext: { title: string; reason: string; route: UserProfile['lastLessonRoute'] }[];
}

export function computeDashboardMetrics(
  profile: UserProfile,
  activities: ActivityLog[],
  vocab: VocabItem[],
  mistakes: MistakeRecord[]
): DashboardMetrics {
  const today = getTodayISO();
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

  const todayMinutes = activities
    .filter((a) => a.date === today)
    .reduce((sum, a) => sum + a.minutes, 0);

  const weekMinutes = activities
    .filter((a) => a.timestamp >= sevenDaysAgo)
    .reduce((sum, a) => sum + a.minutes, 0);

  // Compute skill indicators from real activity + base placement level
  const baseIndex = CEFR_ORDER.indexOf(profile.estimatedLevel);
  const baseScore = 25 + baseIndex * 12; // A1=25, A2=37, B1=49, B2=61, C1=73, C2=85

  const skillKeys: SkillKey[] = ['speaking', 'listening', 'reading', 'writing', 'grammar'];
  const skills = {} as Record<SkillKey, number>;

  for (const skill of skillKeys) {
    const skillLogs = activities.filter((a) => a.skill === skill);
    if (skillLogs.length === 0) {
      skills[skill] = baseScore;
    } else {
      const scored = skillLogs.filter((l) => typeof l.score === 'number');
      const avgScore =
        scored.length > 0
          ? scored.reduce((s, l) => s + (l.score ?? 0), 0) / scored.length
          : baseScore;
      const practiceBonus = Math.min(15, skillLogs.length * 2);
      skills[skill] = Math.min(99, Math.round(baseScore * 0.4 + avgScore * 0.5 + practiceBonus));
    }
  }

  // Vocabulary stats
  const mastered = vocab.filter((v) => getMasteryLabel(v) === 'Mastered').length;
  const learning = vocab.filter((v) => getMasteryLabel(v) === 'Learning' || getMasteryLabel(v) === 'Familiar').length;
  const dueNow = vocab.filter((v) => v.due <= now).length;
  const reviewedItems = vocab.filter((v) => v.reps > 0);
  const retentionRate =
    reviewedItems.length > 0
      ? Math.round(
          (reviewedItems.filter((v) => v.lapses === 0 || v.reps > v.lapses * 2).length /
            reviewedItems.length) *
            100
        )
      : 0;

  // Weakness analysis from MistakeRecord
  const catMap = new Map<MistakeCategory, { count: number; unresolved: number }>();
  for (const m of mistakes) {
    const prev = catMap.get(m.category) || { count: 0, unresolved: 0 };
    catMap.set(m.category, {
      count: prev.count + 1,
      unresolved: prev.unresolved + (m.resolved ? 0 : 1),
    });
  }
  const weaknesses = Array.from(catMap.entries())
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.unresolved - a.unresolved || b.count - a.count);

  // Recommended next activities based on actual state
  const recommendedNext: DashboardMetrics['recommendedNext'] = [];
  if (dueNow > 0) {
    recommendedNext.push({
      title: `Review ${dueNow} due vocabulary card${dueNow > 1 ? 's' : ''}`,
      reason: 'FSRS spaced repetition indicates optimal recall window now.',
      route: 'vocabulary',
    });
  }
  if (weaknesses.length > 0 && weaknesses[0].unresolved > 0) {
    recommendedNext.push({
      title: `Target recurring ${weaknesses[0].category} mistakes`,
      reason: `${weaknesses[0].unresolved} unresolved pattern(s) detected in your memory log.`,
      route: 'mistakes',
    });
  }
  if (todayMinutes < profile.dailyGoalMinutes) {
    recommendedNext.push({
      title: 'Complete today’s Daily Spanish module',
      reason: `${Math.max(1, Math.round(profile.dailyGoalMinutes - todayMinutes))} min remaining toward your daily goal.`,
      route: 'daily',
    });
  }
  recommendedNext.push({
    title: 'Practice a live Virtual World scenario',
    reason: 'Build spontaneous fluency in real-life Spanish situations.',
    route: 'world',
  });

  return {
    todayMinutes: Math.round(todayMinutes),
    weekMinutes: Math.round(weekMinutes),
    estimatedLevel: profile.estimatedLevel,
    skills,
    vocabStats: {
      total: vocab.length,
      mastered,
      learning,
      dueNow,
      retentionRate,
    },
    weaknesses,
    streakDays: profile.streakDays,
    recommendedNext: recommendedNext.slice(0, 3),
  };
}
