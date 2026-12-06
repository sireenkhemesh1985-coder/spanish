import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Award, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { computeDashboardMetrics } from '@/services/analytics';
import { getDB } from '@/db/database';
import { generateId } from '@/lib/utils';
import type { AssessmentResult, ScenarioCompletion } from '@/types';
import { Card, Badge, Button } from '@/components/ui/Primitives';

export function AnalyticsPage() {
  const { profile, activities, vocab, mistakes } = useApp();
  const [scenariosDone, setScenariosDone] = useState<ScenarioCompletion[]>([]);
  const [assessments, setAssessments] = useState<AssessmentResult[]>([]);
  const [weeklyCheckDone, setWeeklyCheckDone] = useState(false);

  useEffect(() => {
    void (async () => {
      const db = await getDB();
      const [sc, asm] = await Promise.all([
        db.getAll('scenarioCompletions'),
        db.getAll('assessments'),
      ]);
      setScenariosDone(sc);
      setAssessments(asm.sort((a, b) => b.timestamp - a.timestamp));
    })();
  }, []);

  const metrics = useMemo(() => {
    if (!profile) return null;
    return computeDashboardMetrics(profile, activities, vocab, mistakes);
  }, [profile, activities, vocab, mistakes]);

  const dailyChartData = useMemo(() => {
    const map = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const iso = d.toISOString().slice(0, 10);
      map.set(iso, 0);
    }
    for (const a of activities) {
      if (map.has(a.date)) {
        map.set(a.date, (map.get(a.date) || 0) + a.minutes);
      }
    }
    return Array.from(map.entries()).map(([date, minutes]) => ({
      day: date.slice(5),
      minutes,
    }));
  }, [activities]);

  const skillChartData = useMemo(() => {
    if (!metrics) return [];
    return Object.entries(metrics.skills).map(([skill, score]) => ({
      skill: skill.charAt(0).toUpperCase() + skill.slice(1),
      score,
    }));
  }, [metrics]);

  const runWeeklySnapshot = async () => {
    if (!metrics || !profile) return;
    const avg = Math.round(
      Object.values(metrics.skills).reduce((s, v) => s + v, 0) / 5
    );
    const entry: AssessmentResult = {
      id: generateId('asm_wk'),
      type: 'weekly',
      timestamp: Date.now(),
      score: avg,
      estimatedLevel: profile.estimatedLevel,
      skillBreakdown: metrics.skills,
    };
    const db = await getDB();
    await db.put('assessments', entry);
    setAssessments((prev) => [entry, ...prev]);
    setWeeklyCheckDone(true);
  };

  if (!metrics || !profile) return null;

  return (
    <div className="space-y-6">
      <div className="p-3.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]">
        <strong>Transparency Note:</strong> All proficiency indicators and CEFR levels ({metrics.estimatedLevel}) are{' '}
        <strong>internal learning estimates</strong> computed from your recorded app activity, not official DELE/SIELE certifications.
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="text-xs uppercase font-semibold text-[var(--text-secondary)]">Total Study Time</div>
          <div className="font-display text-3xl font-bold mt-1">
            {activities.reduce((s, a) => s + a.minutes, 0)} min
          </div>
        </Card>
        <Card>
          <div className="text-xs uppercase font-semibold text-[var(--text-secondary)]">Vocab Mastered</div>
          <div className="font-display text-3xl font-bold text-olive-500 mt-1">
            {metrics.vocabStats.mastered} / {metrics.vocabStats.total}
          </div>
        </Card>
        <Card>
          <div className="text-xs uppercase font-semibold text-[var(--text-secondary)]">Scenarios Completed</div>
          <div className="font-display text-3xl font-bold text-terracotta-500 mt-1">
            {scenariosDone.length}
          </div>
        </Card>
        <Card>
          <div className="text-xs uppercase font-semibold text-[var(--text-secondary)]">Sessions Logged</div>
          <div className="font-display text-3xl font-bold mt-1">{activities.length}</div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="space-y-3">
          <h3 className="font-display text-lg font-semibold">7-Day Study Minutes</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="day" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="minutes" fill="#C85A32" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="space-y-3">
          <h3 className="font-display text-lg font-semibold">Skill Breakdown (Internal Estimate)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="skill" fontSize={12} />
                <YAxis domain={[0, 100]} fontSize={12} />
                <Tooltip />
                <Bar dataKey="score" fill="#5D7052" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold flex items-center gap-2">
            <Award className="w-5 h-5 text-terracotta-500" /> Weekly Assessment & Monthly Report
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Generate a snapshot of your current skill estimates and track progression over time.
          </p>
        </div>
        <Button onClick={() => void runWeeklySnapshot()}>
          {weeklyCheckDone ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Snapshot Saved
            </>
          ) : (
            'Record Weekly Assessment'
          )}
        </Button>
      </Card>

      {assessments.length > 0 && (
        <Card className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Assessment History
          </h4>
          {assessments.slice(0, 5).map((a) => (
            <div key={a.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[var(--bg-subtle)]">
              <div className="flex items-center gap-2">
                <Badge variant="navy">{a.type}</Badge>
                <span>Estimated Level: <strong>{a.estimatedLevel}</strong> · Composite: {a.score}%</span>
              </div>
              <span className="text-[var(--text-secondary)]">
                {new Date(a.timestamp).toLocaleDateString()}
              </span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
