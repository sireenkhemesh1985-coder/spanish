import React, { useMemo } from 'react';
import {
  Flame,
  Volume2,
  ArrowRight,
  Award,
  AlertTriangle,
  BookOpen,
  Clock,
  Sparkles,
  Play,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { computeDashboardMetrics } from '@/services/analytics';
import { speakSpanish } from '@/services/speech';
import { Card, Badge, Button, ProgressBar } from '@/components/ui/Primitives';

const DAILY_HIGHLIGHTS = [
  {
    expression: 'Estar en las nubes',
    meaning: 'To have one’s head in the clouds / daydream',
    idiom: 'Más vale tarde que nunca (Better late than never)',
    verb: 'Aprovechar — to make the most of',
    example: 'Perdona, hoy estoy en las nubes; ¡aprovechemos el café para despertarnos!',
  },
  {
    expression: 'Tomar el pelo',
    meaning: 'To pull someone’s leg / tease playfully',
    idiom: 'No hay mal que por bien no venga (Every cloud has a silver lining)',
    verb: 'Desenvolverse — to manage / get along naturally',
    example: '¿Me estás tomando el pelo o de verdad hablas cuatro idiomas?',
  },
  {
    expression: 'Dar en el clavo',
    meaning: 'To hit the nail on the head',
    idiom: 'A mal tiempo, buena cara (Put on a brave face)',
    verb: 'Matizar — to clarify / add nuance',
    example: 'Has dado en el clavo con ese comentario en la reunión.',
  },
];

export function HomePage() {
  const { profile, vocab, mistakes, activities, setActiveRoute, updateProfile } = useApp();

  const metrics = useMemo(() => {
    if (!profile) return null;
    return computeDashboardMetrics(profile, activities, vocab, mistakes);
  }, [profile, activities, vocab, mistakes]);

  const dailySpotlight = useMemo(() => {
    const dayIndex = new Date().getDate() % DAILY_HIGHLIGHTS.length;
    return DAILY_HIGHLIGHTS[dayIndex];
  }, []);

  if (!profile || !metrics) return null;

  return (
    <div className="space-y-6">
      {/* Welcome & Continue Banner */}
      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 bg-gradient-to-br from-navy-800 to-navy-900 text-ivory-50 border-none p-6 sm:p-7 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-white/15 text-ivory-50">
                  Estimated CEFR: {metrics.estimatedLevel} (Internal Estimate)
                </Badge>
                <Badge className="bg-terracotta-500 text-white">
                  <Flame className="w-3.5 h-3.5" /> {metrics.streakDays} day streak
                </Badge>
              </div>
              <div className="h-12 w-16 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-sm shrink-0">
                <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Sireen Khemesh Logo" className="h-full w-full object-contain" />
              </div>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold pt-1">
              ¡Hola, {profile.name}! Tu espacio de español vivo.
            </h2>
            <p className="text-ivory-200 text-sm max-w-xl">
              Focus on natural communication today. You have completed{' '}
              <strong className="text-white">{metrics.todayMinutes} min</strong> of your{' '}
              <strong className="text-white">{profile.dailyGoalMinutes} min</strong> daily goal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-6">
            <Button
              onClick={() => setActiveRoute(profile.lastLessonRoute || 'daily')}
              className="bg-terracotta-500 hover:bg-terracotta-600 text-white"
            >
              <Play className="w-4 h-4" /> Continue: {profile.lastLessonLabel || 'Daily Spanish'}
            </Button>
            <Button
              variant="outline"
              onClick={() => setActiveRoute('tutor')}
              className="border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              Chat with AI Tutor
            </Button>
          </div>
        </Card>

        {/* Daily Spotlight: Expression, Idiom, Verb */}
        <Card className="flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="terracotta">
                <Sparkles className="w-3 h-3" /> Today’s Spanish
              </Badge>
              <button
                type="button"
                onClick={() => speakSpanish(dailySpotlight.example, { dialect: profile.targetDialect })}
                aria-label="Listen to daily expression"
                className="p-2 rounded-xl bg-[var(--bg-subtle)] hover:bg-terracotta-100 text-terracotta-600 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
                Expression
              </div>
              <div className="font-display text-lg font-bold text-terracotta-600 dark:text-terracotta-100">
                {dailySpotlight.expression}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{dailySpotlight.meaning}</p>
            </div>
            <div className="text-xs space-y-1 pt-1 border-t border-[var(--border-soft)]">
              <p>
                <strong>Idiom:</strong> {dailySpotlight.idiom}
              </p>
              <p>
                <strong>Verb:</strong> {dailySpotlight.verb}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Goals, Vocabulary Retention & Duration Settings */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            <span>Daily Goal</span>
            <Clock className="w-4 h-4 text-terracotta-500" />
          </div>
          <div className="text-2xl font-display font-bold">
            {metrics.todayMinutes} / {profile.dailyGoalMinutes} min
          </div>
          <ProgressBar value={metrics.todayMinutes} max={profile.dailyGoalMinutes} color="terracotta" />
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-[var(--text-secondary)]">Daily target:</span>
            <select
              aria-label="Daily learning duration"
              value={profile.dailyGoalMinutes}
              onChange={(e) => {
                const mins = Number(e.target.value);
                void updateProfile({ ...profile, dailyGoalMinutes: mins, weeklyGoalMinutes: mins * 7 });
              }}
              className="text-xs rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-2 py-1"
            >
              <option value={10}>10 min</option>
              <option value={20}>20 min</option>
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
              <option value={60}>60 min</option>
            </select>
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            <span>Weekly Goal</span>
            <Flame className="w-4 h-4 text-ochre-500" />
          </div>
          <div className="text-2xl font-display font-bold">
            {metrics.weekMinutes} / {profile.weeklyGoalMinutes} min
          </div>
          <ProgressBar value={metrics.weekMinutes} max={profile.weeklyGoalMinutes} color="ochre" />
          <p className="text-xs text-[var(--text-secondary)]">
            Calculated from logged study sessions
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            <span>Vocabulary Retention</span>
            <BookOpen className="w-4 h-4 text-olive-500" />
          </div>
          <div className="text-2xl font-display font-bold">
            {metrics.vocabStats.retentionRate}%
          </div>
          <ProgressBar value={metrics.vocabStats.retentionRate} max={100} color="olive" />
          <p className="text-xs text-[var(--text-secondary)]">
            {metrics.vocabStats.mastered} mastered · {metrics.vocabStats.dueNow} due now
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            <span>Achievements</span>
            <Award className="w-4 h-4 text-navy-700 dark:text-sky-400" />
          </div>
          <div className="text-2xl font-display font-bold">{profile.achievements.length}</div>
          <div className="flex flex-wrap gap-1.5">
            {profile.achievements.slice(0, 3).map((ach) => (
              <Badge key={ach} variant="olive">
                {ach}
              </Badge>
            ))}
          </div>
        </Card>
      </div>

      {/* Skill Indicators + Recommended Next + Weakness Analysis */}
      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="space-y-4">
          <h3 className="font-display text-lg font-semibold">Skill Indicators (Internal Estimate)</h3>
          <div className="space-y-3">
            {(
              [
                ['Speaking', metrics.skills.speaking, 'terracotta'],
                ['Listening', metrics.skills.listening, 'olive'],
                ['Reading', metrics.skills.reading, 'navy'],
                ['Writing', metrics.skills.writing, 'ochre'],
                ['Grammar', metrics.skills.grammar, 'terracotta'],
              ] as const
            ).map(([label, val, color]) => (
              <div key={label} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span>{label}</span>
                  <span>{val}%</span>
                </div>
                <ProgressBar value={val} max={100} color={color} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="font-display text-lg font-semibold">Recommended Next</h3>
          <div className="space-y-2.5">
            {metrics.recommendedNext.map((rec) => (
              <button
                key={rec.title}
                onClick={() => rec.route && setActiveRoute(rec.route)}
                className="w-full text-left p-3 rounded-xl border border-[var(--border-soft)] hover:bg-[var(--bg-subtle)] transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div>
                  <div className="text-sm font-semibold">{rec.title}</div>
                  <div className="text-xs text-[var(--text-secondary)]">{rec.reason}</div>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 text-terracotta-500" />
              </button>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">Weakness Analysis</h3>
            <AlertTriangle className="w-4 h-4 text-ochre-500" />
          </div>
          {metrics.weaknesses.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">
              No recurring mistakes logged yet. Start a conversation in AI Tutor or Virtual World!
            </p>
          ) : (
            <div className="space-y-2.5">
              {metrics.weaknesses.slice(0, 4).map((w) => (
                <div
                  key={w.category}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--bg-subtle)]"
                >
                  <div>
                    <div className="text-sm font-semibold capitalize">{w.category}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {w.unresolved} unresolved · {w.count} total
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setActiveRoute('mistakes')}>
                    Drill
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
