import type { FSRSRating, FSRSState, VocabItem } from '@/types';

/**
 * Simplified, deterministic FSRS-4.5 scheduler.
 * Computes next stability, difficulty, interval (days), and due timestamp.
 */
const INITIAL_STABILITY: Record<FSRSRating, number> = {
  1: 0.4,  // Again
  2: 1.2,  // Hard
  3: 3.0,  // Good
  4: 6.5,  // Easy
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function scheduleFSRS(item: VocabItem, rating: FSRSRating, now = Date.now()): VocabItem {
  const isNew = item.fsrsState === 'new' || item.reps === 0;
  let stability = item.stability || 1;
  let difficulty = item.difficulty || 5;
  let reps = item.reps || 0;
  let lapses = item.lapses || 0;
  let nextState: FSRSState = item.fsrsState;

  if (isNew) {
    stability = INITIAL_STABILITY[rating];
    difficulty = Math.min(10, Math.max(1, 5.5 - (rating - 3) * 0.8));
    reps = 1;
    nextState = rating === 1 ? 'learning' : 'review';
  } else {
    const elapsedDays = item.lastReview ? Math.max(0.1, (now - item.lastReview) / DAY_MS) : 1;
    const retrievability = Math.exp(Math.log(0.9) * (elapsedDays / Math.max(0.5, stability)));

    // Difficulty update
    difficulty = Math.min(10, Math.max(1, difficulty - 0.6 * (rating - 3)));

    if (rating === 1) {
      // Lapse
      lapses += 1;
      stability = Math.max(0.4, stability * 0.35);
      nextState = 'relearning';
    } else {
      const hardFactor = rating === 2 ? 0.8 : rating === 4 ? 1.35 : 1.0;
      const growth = 1 + Math.exp(1.1) * (11 - difficulty) * Math.pow(stability, -0.2) * (Math.exp((1 - retrievability) * 0.8) - 1);
      stability = Math.min(365, Math.max(1, stability * growth * hardFactor));
      reps += 1;
      nextState = 'review';
    }
  }

  const intervalDays = rating === 1 ? 0.01 : Math.max(1, Math.round(stability));
  const due = rating === 1 ? now + 10 * 60 * 1000 : now + intervalDays * DAY_MS;

  return {
    ...item,
    fsrsState: nextState,
    stability: Number(stability.toFixed(2)),
    difficulty: Number(difficulty.toFixed(2)),
    reps,
    lapses,
    due,
    lastReview: now,
    reviewHistory: [
      ...item.reviewHistory,
      { timestamp: now, rating, intervalDays: Number(intervalDays.toFixed(2)) },
    ],
  };
}

export function getMasteryLabel(item: VocabItem): 'New' | 'Learning' | 'Familiar' | 'Mastered' {
  if (item.fsrsState === 'new' || item.reps === 0) return 'New';
  if (item.fsrsState === 'relearning' || item.stability < 3) return 'Learning';
  if (item.stability < 14) return 'Familiar';
  return 'Mastered';
}
