import React, { useState } from 'react';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button, Card, Badge } from '@/components/ui/Primitives';
import { PLACEMENT_QUESTIONS, scoreToCEFR } from '@/data/placementTest';
import type { CEFRLevel, Dialect, SupportLanguage } from '@/types';
import { getDB } from '@/db/database';
import { generateId } from '@/lib/utils';

const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function OnboardingModal() {
  const { profile, updateProfile } = useApp();
  const [step, setStep] = useState<'welcome' | 'placement'>('welcome');
  const [name, setName] = useState(profile?.name === 'Estudiante' ? '' : profile?.name || '');
  const [dialect, setDialect] = useState<Dialect>(profile?.targetDialect || 'spain');
  const [supportLang, setSupportLang] = useState<SupportLanguage>(profile?.supportLanguage || 'en');
  const [dailyMinutes, setDailyMinutes] = useState<number>(profile?.dailyGoalMinutes || 20);
  const [manualLevel, setManualLevel] = useState<CEFRLevel>(profile?.estimatedLevel || 'B1');

  // Placement state
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  if (!profile || profile.onboardingCompleted) return null;

  const finishOnboarding = async (level: CEFRLevel, placementScore?: number) => {
    await updateProfile({
      ...profile,
      name: name.trim() || 'Estudiante',
      targetDialect: dialect,
      supportLanguage: supportLang,
      dailyGoalMinutes: dailyMinutes,
      weeklyGoalMinutes: dailyMinutes * 7,
      estimatedLevel: level,
      placementScore,
      onboardingCompleted: true,
    });
  };

  const handleFinishPlacement = async () => {
    let correct = 0;
    for (const q of PLACEMENT_QUESTIONS) {
      if (answers[q.id] === q.answerIndex) correct += 1;
    }
    const estLevel = scoreToCEFR(correct, PLACEMENT_QUESTIONS.length);
    const pct = Math.round((correct / PLACEMENT_QUESTIONS.length) * 100);
    const db = await getDB();
    await db.put('assessments', {
      id: generateId('asm'),
      type: 'placement',
      timestamp: Date.now(),
      score: pct,
      estimatedLevel: estLevel,
      skillBreakdown: {
        speaking: pct,
        listening: pct,
        reading: pct,
        writing: pct,
        grammar: pct,
      },
    });
    await finishOnboarding(estLevel, pct);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <Card className="w-full max-w-2xl p-6 sm:p-8 space-y-6 my-8">
        {step === 'welcome' ? (
          <>
            <div className="space-y-2">
              <Badge variant="terracotta">
                <Sparkles className="w-3.5 h-3.5" /> Bienvenido a Español Vivo AI
              </Badge>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Personalize your Spanish studio
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Configure your dialect, support language, and daily goal. Works seamlessly online or offline.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Your Name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Leyla, Omar, Alex"
                  className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Daily Goal (minutes)
                </span>
                <select
                  value={dailyMinutes}
                  onChange={(e) => setDailyMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm"
                >
                  <option value={10}>10 min / day (Light)</option>
                  <option value={20}>20 min / day (Recommended)</option>
                  <option value={30}>30 min / day (Focused)</option>
                  <option value={45}>45 min / day (Intensive)</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Preferred Spanish Variety
                </span>
                <select
                  value={dialect}
                  onChange={(e) => setDialect(e.target.value as Dialect)}
                  className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm"
                >
                  <option value="spain">Spain (Castellano / Vosotros)</option>
                  <option value="latam">Latin America (Ustedes)</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Explanation Language
                </span>
                <select
                  value={supportLang}
                  onChange={(e) => setSupportLang(e.target.value as SupportLanguage)}
                  className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm"
                >
                  <option value="en">English</option>
                  <option value="tr">Türkçe (Turkish)</option>
                  <option value="ar">العربية (Arabic)</option>
                </select>
              </label>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Starting Level (or take the 2-min adaptive check)
              </span>
              <div className="flex flex-wrap gap-2">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setManualLevel(lvl)}
                    className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold border cursor-pointer transition-all ${
                      manualLevel === lvl
                        ? 'bg-terracotta-500 text-white border-terracotta-500'
                        : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-end">
              <Button variant="outline" onClick={() => void finishOnboarding(manualLevel)}>
                Start at {manualLevel}
              </Button>
              <Button onClick={() => setStep('placement')}>
                Take Quick Placement Check <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <Badge variant="olive">
                Placement Check · Question {qIdx + 1} of {PLACEMENT_QUESTIONS.length}
              </Badge>
              <span className="text-xs text-[var(--text-secondary)]">
                Target: {PLACEMENT_QUESTIONS[qIdx].level}
              </span>
            </div>

            <div className="space-y-4">
              <h3 className="font-display text-xl font-semibold">
                {PLACEMENT_QUESTIONS[qIdx].prompt}
              </h3>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {PLACEMENT_QUESTIONS[qIdx].options.map((opt, idx) => {
                  const selected = answers[PLACEMENT_QUESTIONS[qIdx].id] === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [PLACEMENT_QUESTIONS[qIdx].id]: idx }))
                      }
                      className={`p-3.5 rounded-xl border text-left text-sm font-medium transition-all cursor-pointer flex items-center justify-between ${
                        selected
                          ? 'border-terracotta-500 bg-terracotta-100/60 dark:bg-terracotta-500/20'
                          : 'border-[var(--border-soft)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && <CheckCircle2 className="w-4 h-4 text-terracotta-500" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep('welcome')}>
                Back
              </Button>
              {qIdx < PLACEMENT_QUESTIONS.length - 1 ? (
                <Button
                  disabled={answers[PLACEMENT_QUESTIONS[qIdx].id] === undefined}
                  onClick={() => setQIdx((i) => i + 1)}
                >
                  Next <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  disabled={answers[PLACEMENT_QUESTIONS[qIdx].id] === undefined}
                  onClick={() => void handleFinishPlacement()}
                >
                  Complete & Enter Studio
                </Button>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
