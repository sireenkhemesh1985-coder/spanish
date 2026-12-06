import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getDB, recordActivity } from '@/db/database';
import type { MistakeCategory, MistakeRecord } from '@/types';
import { Card, Badge, Button } from '@/components/ui/Primitives';

const CATEGORIES: { id: MistakeCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Categories' },
  { id: 'grammar', label: 'Grammar' },
  { id: 'vocabulary', label: 'Vocabulary' },
  { id: 'conjugation', label: 'Verb Conjugation' },
  { id: 'gender', label: 'Gender Agreement' },
  { id: 'construction', label: 'Sentence Construction' },
  { id: 'comprehension', label: 'Comprehension' },
  { id: 'expression', label: 'Natural Expression' },
];

export function MistakesPage() {
  const { mistakes, refreshAll } = useApp();
  const [catFilter, setCatFilter] = useState<string>('all');
  const [drillTarget, setDrillTarget] = useState<MistakeRecord | null>(null);
  const [drillInput, setDrillInput] = useState('');
  const [drillResult, setDrillResult] = useState<'correct' | 'retry' | null>(null);

  const filtered = useMemo(() => {
    return mistakes.filter((m) => catFilter === 'all' || m.category === catFilter);
  }, [mistakes, catFilter]);

  const resolvedCount = mistakes.filter((m) => m.resolved).length;
  const unresolvedCount = mistakes.length - resolvedCount;

  const toggleResolved = async (m: MistakeRecord) => {
    const db = await getDB();
    await db.put('mistakes', { ...m, resolved: !m.resolved });
    await refreshAll();
  };

  const handleCheckDrill = async () => {
    if (!drillTarget) return;
    const norm = (s: string) => s.trim().toLowerCase().replace(/[¿?¡!.,]/g, '');
    const ok = norm(drillInput) === norm(drillTarget.correction);
    setDrillResult(ok ? 'correct' : 'retry');
    const db = await getDB();
    await db.put('mistakes', {
      ...drillTarget,
      practiceCount: drillTarget.practiceCount + 1,
      resolved: ok ? true : drillTarget.resolved,
    });
    await recordActivity({
      module: 'mistakes',
      skill: 'grammar',
      minutes: 2,
      score: ok ? 100 : 40,
      label: `Mistake Drill: ${drillTarget.category}`,
    });
    await refreshAll();
  };

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <div className="text-xs uppercase font-semibold text-[var(--text-secondary)]">Total Logged</div>
          <div className="font-display text-3xl font-bold mt-1">{mistakes.length}</div>
        </Card>
        <Card>
          <div className="text-xs uppercase font-semibold text-[var(--text-secondary)]">Active Patterns</div>
          <div className="font-display text-3xl font-bold text-terracotta-500 mt-1">{unresolvedCount}</div>
        </Card>
        <Card>
          <div className="text-xs uppercase font-semibold text-[var(--text-secondary)]">Resolved</div>
          <div className="font-display text-3xl font-bold text-olive-500 mt-1">{resolvedCount}</div>
        </Card>
      </div>

      {drillTarget && (
        <Card className="border-terracotta-500 space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="terracotta">Targeted Revision Drill · {drillTarget.category}</Badge>
            <Button size="sm" variant="ghost" onClick={() => setDrillTarget(null)}>
              Close
            </Button>
          </div>
          <p className="text-sm">
            Rewrite this sentence correctly: <span className="line-through text-red-600">{drillTarget.userText}</span>
          </p>
          <p className="text-xs text-[var(--text-secondary)]">Hint: {drillTarget.explanation}</p>
          <div className="flex gap-2">
            <input
              value={drillInput}
              onChange={(e) => setDrillInput(e.target.value)}
              placeholder="Type the corrected Spanish sentence..."
              className="flex-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
            <Button onClick={() => void handleCheckDrill()}>Check</Button>
          </div>
          {drillResult === 'correct' && (
            <p className="text-xs text-olive-600 font-semibold">¡Perfecto! Marked as resolved.</p>
          )}
          {drillResult === 'retry' && (
            <p className="text-xs text-red-600">
              Expected: <strong>{drillTarget.correction}</strong>
            </p>
          )}
        </Card>
      )}

      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCatFilter(c.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
              catFilter === c.id
                ? 'bg-terracotta-500 text-white'
                : 'bg-[var(--bg-surface)] border border-[var(--border-soft)]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card className="text-center py-10 text-sm text-[var(--text-secondary)]">
            No mistakes in this category yet.
          </Card>
        ) : (
          filtered.map((m) => (
            <Card key={m.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={m.resolved ? 'olive' : 'terracotta'}>{m.category}</Badge>
                  <span className="text-xs text-[var(--text-secondary)]">{m.context}</span>
                </div>
                <div className="text-sm">
                  <span className="line-through text-red-600 dark:text-red-300">{m.userText}</span>
                  {' → '}
                  <strong className="text-olive-600 dark:text-olive-100">{m.correction}</strong>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{m.explanation}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setDrillTarget(m);
                    setDrillInput('');
                    setDrillResult(null);
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Practice
                </Button>
                <Button
                  size="sm"
                  variant={m.resolved ? 'secondary' : 'ghost'}
                  onClick={() => void toggleResolved(m)}
                >
                  {m.resolved ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3.5 h-3.5" /> Mark Resolved
                    </>
                  )}
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
