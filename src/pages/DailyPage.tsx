import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Volume2, ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getDB, recordActivity } from '@/db/database';
import { getMasteryLabel } from '@/services/fsrs';
import { speakSpanish } from '@/services/speech';
import { getTodayISO } from '@/lib/utils';
import { SEED_GRAMMAR_LESSONS } from '@/data/seedGrammar';
import { Card, Badge, Button, ProgressBar } from '@/components/ui/Primitives';

const DAILY_EXPRESSIONS = [
  { es: 'No pasa nada', en: 'No worries / It is fine', note: 'Universal everyday reassurance' },
  { es: 'Por si acaso', en: 'Just in case', note: 'Essential connector' },
  { es: 'A fin de cuentas', en: 'At the end of the day / After all', note: 'Natural B2 discourse' },
  { es: 'Me da igual', en: 'I do not mind / Whatever you prefer', note: 'Informal' },
  { es: 'Tener en cuenta', en: 'To keep in mind / take into account', note: 'Neutral & professional' },
];

export function DailyPage() {
  const { vocab, mistakes, profile, setActiveRoute, refreshAll } = useApp();
  const today = getTodayISO();
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [challengeInput, setChallengeInput] = useState('');
  const [challengeSaved, setChallengeSaved] = useState(false);

  useEffect(() => {
    void (async () => {
      const db = await getDB();
      const record = await db.get('dailyCompletions', today);
      if (record) setCompletedSections(record.completedSections);
    })();
  }, [today]);

  // Avoid mastered material unnecessarily: prioritize non-mastered words
  const todaysWords = useMemo(() => {
    const nonMastered = vocab.filter((v) => getMasteryLabel(v) !== 'Mastered');
    const pool = nonMastered.length >= 10 ? nonMastered : vocab;
    return pool.slice(0, 10);
  }, [vocab]);

  const grammarSpotlight = SEED_GRAMMAR_LESSONS[new Date().getDate() % SEED_GRAMMAR_LESSONS.length];
  const missedRevision = mistakes.filter((m) => !m.resolved).slice(0, 3);

  const markSection = async (sectionId: string, skill: 'reading' | 'listening' | 'speaking' | 'writing' | 'grammar', label: string) => {
    if (completedSections.includes(sectionId)) return;
    const next = [...completedSections, sectionId];
    setCompletedSections(next);
    const db = await getDB();
    await db.put('dailyCompletions', {
      date: today,
      completedSections: next,
      minutesSpent: next.length * 3,
    });
    await recordActivity({
      module: 'daily',
      skill,
      minutes: 3,
      score: 100,
      label: `Daily: ${label}`,
    });
    await refreshAll();
  };

  const totalSections = 8;

  return (
    <div className="space-y-6">
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="terracotta">
            <Sparkles className="w-3 h-3" /> Adaptive Daily Lesson · {today}
          </Badge>
          <h2 className="font-display text-2xl font-bold">Tu Ruta de Hoy</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Tailored to skip mastered items and reinforce your active vocabulary & mistakes.
          </p>
        </div>
        <div className="w-full sm:w-56 space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span>Daily Progress</span>
            <span>{completedSections.length} / {totalSections}</span>
          </div>
          <ProgressBar value={completedSections.length} max={totalSections} color="olive" />
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* 1. 10 Useful Words */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">1. 10 Useful Words</h3>
            <Button
              size="sm"
              variant={completedSections.includes('words') ? 'secondary' : 'outline'}
              onClick={() => void markSection('words', 'reading', '10 Useful Words')}
            >
              {completedSections.includes('words') ? <><CheckCircle2 className="w-3.5 h-3.5" /> Done</> : 'Mark Complete'}
            </Button>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {todaysWords.map((w) => (
              <div
                key={w.id}
                className="p-2.5 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{w.word}</div>
                  <div className="text-xs text-[var(--text-secondary)] truncate">{w.translations.en}</div>
                </div>
                <button
                  onClick={() => speakSpanish(w.word, { dialect: profile?.targetDialect })}
                  className="p-1.5 text-terracotta-500 cursor-pointer"
                  aria-label={`Listen to ${w.word}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* 2. 5 Everyday Expressions */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">2. 5 Everyday Expressions</h3>
            <Button
              size="sm"
              variant={completedSections.includes('expressions') ? 'secondary' : 'outline'}
              onClick={() => void markSection('expressions', 'speaking', '5 Everyday Expressions')}
            >
              {completedSections.includes('expressions') ? <><CheckCircle2 className="w-3.5 h-3.5" /> Done</> : 'Mark Complete'}
            </Button>
          </div>
          <div className="space-y-2">
            {DAILY_EXPRESSIONS.map((exp) => (
              <div key={exp.es} className="p-2.5 rounded-xl border border-[var(--border-soft)] flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold">{exp.es}</div>
                  <div className="text-xs text-[var(--text-secondary)]">{exp.en} · {exp.note}</div>
                </div>
                <button
                  onClick={() => speakSpanish(exp.es, { dialect: profile?.targetDialect })}
                  className="p-1.5 text-terracotta-500 cursor-pointer"
                  aria-label={`Listen to ${exp.es}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* 3. Grammar Topic & Missed Vocab Revision */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">3. Grammar Topic: {grammarSpotlight.title}</h3>
            <Button
              size="sm"
              variant={completedSections.includes('grammar') ? 'secondary' : 'outline'}
              onClick={() => void markSection('grammar', 'grammar', grammarSpotlight.title)}
            >
              {completedSections.includes('grammar') ? <><CheckCircle2 className="w-3.5 h-3.5" /> Done</> : 'Mark Complete'}
            </Button>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{grammarSpotlight.summary}</p>
          <Button size="sm" variant="outline" onClick={() => setActiveRoute('grammar')}>
            Open in Grammar Lab <ArrowRight className="w-3.5 h-3.5" />
          </Button>

          <div className="pt-3 border-t border-[var(--border-soft)] space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Revision of Previously Missed Items
            </h4>
            {missedRevision.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No pending mistakes to revise today!</p>
            ) : (
              missedRevision.map((m) => (
                <div key={m.id} className="p-2.5 rounded-xl bg-ochre-100/50 dark:bg-ochre-500/10 text-xs">
                  <div className="line-through text-red-600 dark:text-red-300">{m.userText}</div>
                  <div className="font-semibold text-olive-600 dark:text-olive-100">→ {m.correction}</div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* 4. Listening, Reading & Dialogue */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">4. Short Reading & Real-Life Dialogue</h3>
            <Button
              size="sm"
              variant={completedSections.includes('dialogue') ? 'secondary' : 'outline'}
              onClick={() => void markSection('dialogue', 'listening', 'Dialogue & Reading')}
            >
              {completedSections.includes('dialogue') ? <><CheckCircle2 className="w-3.5 h-3.5" /> Done</> : 'Mark Complete'}
            </Button>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <Badge variant="navy">En la cafetería del barrio</Badge>
              <button
                onClick={() =>
                  speakSpanish(
                    'Buenos días, ¿me pones un café con leche y una tostada con tomate, por favor? Claro, ¿lo quieres para tomar aquí o para llevar?',
                    { dialect: profile?.targetDialect }
                  )
                }
                className="p-1.5 text-terracotta-500 cursor-pointer"
                aria-label="Play dialogue audio"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            <p><strong>Cliente:</strong> Buenos días, ¿me pones un café con leche y una tostada con tomate, por favor?</p>
            <p><strong>Camarero:</strong> ¡Claro! ¿Lo quieres para tomar aquí o para llevar?</p>
            <p><strong>Cliente:</strong> Para tomar aquí, en la terraza si queda alguna mesa libre.</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setActiveRoute('speaking')}>
              Practice Speaking Exercise
            </Button>
            <Button size="sm" variant="outline" onClick={() => setActiveRoute('listening')}>
              Full Listening Studio
            </Button>
          </div>
        </Card>
      </div>

      {/* 5. Daily Challenge */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">5. Daily Challenge (Reto del Día)</h3>
          {completedSections.includes('challenge') && <Badge variant="olive">Completed</Badge>}
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          Write 2–3 sentences in Spanish using <strong>&ldquo;aprovechar&rdquo;</strong> and <strong>&ldquo;sin embargo&rdquo;</strong> about your plans this week.
        </p>
        <textarea
          rows={3}
          value={challengeInput}
          onChange={(e) => setChallengeInput(e.target.value)}
          placeholder="Escribe tu respuesta aquí..."
          className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3 text-sm"
        />
        <div className="flex items-center gap-3">
          <Button
            disabled={!challengeInput.trim()}
            onClick={() => {
              setChallengeSaved(true);
              void markSection('challenge', 'writing', 'Daily Challenge');
            }}
          >
            Submit Daily Challenge
          </Button>
          {challengeSaved && (
            <span className="text-xs text-olive-600 dark:text-olive-100 font-medium">
              ¡Excelente! Logged to your writing activity.
            </span>
          )}
        </div>
      </Card>
    </div>
  );
}
