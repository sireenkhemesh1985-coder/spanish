import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Volume2, BookOpen, Sparkles } from 'lucide-react';
import { SEED_GRAMMAR_LESSONS } from '@/data/seedGrammar';
import { GRAMMAR_CONJUGATIONS, PRONOUNS } from '@/data/grammarConjugations';
import type { GrammarLesson, GrammarProgress } from '@/types';
import { getDB, recordActivity } from '@/db/database';
import { useApp } from '@/context/AppContext';
import { speakSpanish } from '@/services/speech';
import { generateId } from '@/lib/utils';
import { Card, Badge, Button } from '@/components/ui/Primitives';

export function GrammarPage() {
  const { profile, refreshAll } = useApp();
  const [selectedId, setSelectedId] = useState<string>(SEED_GRAMMAR_LESSONS[0].id);
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [progressMap, setProgressMap] = useState<Record<string, GrammarProgress>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});

  useEffect(() => {
    void (async () => {
      const db = await getDB();
      const all = await db.getAll('grammarProgress');
      const map: Record<string, GrammarProgress> = {};
      for (const item of all) map[item.lessonId] = item;
      setProgressMap(map);
    })();
  }, []);

  const filtered = SEED_GRAMMAR_LESSONS.filter(
    (l) => levelFilter === 'ALL' || l.level === levelFilter
  );
  const lesson: GrammarLesson =
    filtered.find((l) => l.id === selectedId) || filtered[0] || SEED_GRAMMAR_LESSONS[0];

  const handleCheckExercise = async (exId: string, selectedOpt: string, correctOpt: string, explanation: string) => {
    setAnswers((prev) => ({ ...prev, [exId]: selectedOpt }));
    setSubmitted((prev) => ({ ...prev, [exId]: true }));

    const isCorrect = selectedOpt === correctOpt;
    const db = await getDB();

    if (!isCorrect) {
      await db.put('mistakes', {
        id: generateId('mis'),
        category: 'grammar',
        userText: selectedOpt,
        correction: correctOpt,
        explanation,
        context: `Grammar Lab — ${lesson.title}`,
        timestamp: Date.now(),
        resolved: false,
        practiceCount: 0,
      });
    }

    const prev = progressMap[lesson.id];
    const nextProgress: GrammarProgress = {
      lessonId: lesson.id,
      completed: true,
      score: isCorrect ? 100 : Math.max(prev?.score || 0, 50),
      attempts: (prev?.attempts || 0) + 1,
      lastPracticed: Date.now(),
    };
    await db.put('grammarProgress', nextProgress);
    setProgressMap((p) => ({ ...p, [lesson.id]: nextProgress }));

    await recordActivity({
      module: 'grammar',
      skill: 'grammar',
      minutes: 4,
      score: isCorrect ? 100 : 50,
      label: `Grammar: ${lesson.title}`,
    });
    await refreshAll();
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Lesson Sidebar */}
      <div className="lg:col-span-4 min-w-0 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'A2', 'B1', 'B2', 'C1'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(lvl)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                levelFilter === lvl
                  ? 'bg-terracotta-500 text-white'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-soft)]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
          {filtered.map((item) => {
            const done = progressMap[item.id]?.completed;
            const active = lesson.id === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'border-terracotta-500 bg-terracotta-100/50 dark:bg-terracotta-500/20'
                    : 'border-[var(--border-soft)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="navy">{item.level}</Badge>
                  {done && <CheckCircle2 className="w-4 h-4 text-olive-500" />}
                </div>
                <div className="font-semibold text-sm mt-1.5">{item.title}</div>
                <div className="text-xs text-[var(--text-secondary)]">{item.spanishTitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lesson Detail */}
      <div className="lg:col-span-8 min-w-0 space-y-5">
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge variant="terracotta">{lesson.level}</Badge>
              <Badge variant="olive">{lesson.category}</Badge>
            </div>
            {progressMap[lesson.id] && (
              <span className="text-xs text-[var(--text-secondary)]">
                Practiced {progressMap[lesson.id].attempts}x
              </span>
            )}
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold">{lesson.title}</h2>
            <p className="text-sm text-terracotta-600 dark:text-terracotta-100 font-medium">
              {lesson.spanishTitle}
            </p>
          </div>
          <p className="text-sm leading-relaxed">{lesson.explanation}</p>

          <div className="space-y-2 pt-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Practical Examples
            </div>
            {lesson.examples.map((ex, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-[var(--bg-subtle)] flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium">{ex.es}</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{ex.en}</p>
                  {ex.note && <Badge variant="ochre" className="mt-1">{ex.note}</Badge>}
                </div>
                <button
                  onClick={() => speakSpanish(ex.es, { dialect: profile?.targetDialect })}
                  aria-label="Play example audio"
                  className="p-2 rounded-lg hover:bg-[var(--bg-surface)] text-terracotta-500 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl border border-amber-300/60 bg-ochre-100/50 dark:bg-ochre-500/10 text-xs">
            <strong>Common Pitfall:</strong> {lesson.commonPitfalls.join(' ')}
          </div>
        </Card>

        {/* Interactive Exercises */}
        <Card className="space-y-4">
          <h3 className="font-display text-lg font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-terracotta-500" /> Interactive Practice
          </h3>
          {lesson.exercises.map((ex) => {
            const chosen = answers[ex.id];
            const isDone = submitted[ex.id];
            const isRight = chosen === ex.answer;
            return (
              <div key={ex.id} className="p-4 rounded-xl border border-[var(--border-soft)] space-y-3">
                <p className="font-medium text-sm">{ex.prompt}</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {ex.options?.map((opt) => (
                    <Button
                      key={opt}
                      variant={chosen === opt ? 'primary' : 'outline'}
                      size="sm"
                      className="justify-start"
                      onClick={() => void handleCheckExercise(ex.id, opt, ex.answer, ex.explanation)}
                    >
                      {opt}
                    </Button>
                  ))}
                </div>
                {isDone && (
                  <div
                    className={`flex items-start gap-2 text-xs p-3 rounded-lg ${
                      isRight
                        ? 'bg-olive-100 text-olive-600 dark:bg-olive-500/20 dark:text-olive-100'
                        : 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-200'
                    }`}
                  >
                    {isRight ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <strong>{isRight ? '¡Correcto!' : `Answer: ${ex.answer}`}</strong> —{' '}
                      {ex.explanation}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </Card>

        {/* Conjugation examples for each pronoun */}
        {(GRAMMAR_CONJUGATIONS[lesson.id] || []).length > 0 && (
          <Card className="space-y-5">
            <h3 className="font-display text-lg font-semibold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-terracotta-500" /> Example Verbs for Each Pronoun
            </h3>
            {(GRAMMAR_CONJUGATIONS[lesson.id] || []).map((group) => (
              <div key={group.tense} className="space-y-2">
                <div className="text-sm font-semibold text-terracotta-600 dark:text-terracotta-100">
                  {group.tense}
                </div>
                {group.note && (
                  <p className="text-xs text-[var(--text-secondary)]">{group.note}</p>
                )}
                <div className="overflow-x-auto rounded-xl border border-[var(--border-soft)]">
                  <table className="w-full text-sm min-w-[640px]">
                    <thead>
                      <tr className="bg-[var(--bg-subtle)] text-left">
                        <th className="p-2.5 text-xs uppercase tracking-wide text-[var(--text-secondary)]">Verb</th>
                        {PRONOUNS.map((p) => (
                          <th key={p.es} className="p-2.5 text-xs font-semibold">
                            {p.es}
                            {p.note && (
                              <span className="block text-[10px] font-normal text-[var(--text-secondary)]">
                                {p.note}
                              </span>
                            )}
                          </th>
                        ))}
                        <th className="p-2.5 w-10" aria-label="Listen" />
                      </tr>
                    </thead>
                    <tbody>
                      {group.verbs.map((v) => (
                        <tr key={v.verb} className="border-t border-[var(--border-soft)] align-top">
                          <td className="p-2.5">
                            <div className="font-display font-bold">{v.verb}</div>
                            <div className="text-[11px] text-[var(--text-secondary)]">{v.en}</div>
                            {v.irregular && <Badge variant="ochre" className="mt-1">irregular</Badge>}
                          </td>
                          {v.forms.map((f, i) => (
                            <td key={i} className="p-2.5 font-medium">{f}</td>
                          ))}
                          <td className="p-2.5">
                            <button
                              onClick={() =>
                                speakSpanish(
                                  v.forms
                                    .map((f, i) => `${PRONOUNS[i].es.split(' / ')[0]} ${f}`)
                                    .join('. '),
                                  { dialect: profile?.targetDialect, rate: 0.85 }
                                )
                              }
                              aria-label={`Listen to conjugation of ${v.verb}`}
                              className="p-1.5 rounded-lg text-terracotta-500 hover:bg-[var(--bg-subtle)] cursor-pointer"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}
