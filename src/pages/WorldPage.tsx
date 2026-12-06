import React, { useEffect, useState } from 'react';
import {
  Send,
  Volume2,
  Plus,
  CheckCircle2,
  Sparkles,
  History,
  ArrowLeft,
} from 'lucide-react';
import { SEED_SCENARIOS } from '@/data/seedScenarios';
import { useApp } from '@/context/AppContext';
import { getDB, recordActivity } from '@/db/database';
import { sendTutorMessage } from '@/services/aiClient';
import { speakSpanish } from '@/services/speech';
import { generateId } from '@/lib/utils';
import type { ScenarioCompletion, ScenarioLocation } from '@/types';
import { Card, Badge, Button } from '@/components/ui/Primitives';

export function WorldPage() {
  const { profile, refreshAll } = useApp();
  const [customScenarios, setCustomScenarios] = useState<ScenarioLocation[]>([]);
  const [completions, setCompletions] = useState<ScenarioCompletion[]>([]);
  const [activeScenario, setActiveScenario] = useState<ScenarioLocation | null>(null);
  const [chat, setChat] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [checkedObjectives, setCheckedObjectives] = useState<number[]>([]);
  const [twistTriggered, setTwistTriggered] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Custom scenario modal
  const [showCreate, setShowCreate] = useState(false);
  const [cName, setCName] = useState('');
  const [cRole, setCRole] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cOpening, setCOpening] = useState('');

  useEffect(() => {
    void (async () => {
      const db = await getDB();
      const [cs, comp] = await Promise.all([
        db.getAll('customScenarios'),
        db.getAll('scenarioCompletions'),
      ]);
      setCustomScenarios(cs);
      setCompletions(comp.sort((a, b) => b.completedAt - a.completedAt));
    })();
  }, []);

  const allScenarios = [...SEED_SCENARIOS, ...customScenarios];

  const startScenario = (sc: ScenarioLocation) => {
    setActiveScenario(sc);
    setChat([{ role: 'assistant', text: sc.openingLine }]);
    setCheckedObjectives([]);
    setTwistTriggered(false);
    setFeedback(null);
  };

  const handleSendTurn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeScenario || !input.trim() || sending) return;
    const text = input.trim();
    setInput('');
    setSending(true);
    const nextChat = [...chat, { role: 'user' as const, text }];
    setChat(nextChat);

    try {
      const res = await sendTutorMessage({
        message: text,
        history: nextChat,
        level: profile?.estimatedLevel || activeScenario.difficulty,
        dialect: activeScenario.dialect,
        supportLanguage: profile?.supportLanguage || 'en',
        correctionMode: 'after',
        scenarioContext: `Roleplay at ${activeScenario.name}. You are ${activeScenario.characterName} (${activeScenario.characterRole}). Scenario: ${activeScenario.description}`,
      });
      setChat((prev) => [...prev, { role: 'assistant', text: res.reply }]);
    } finally {
      setSending(false);
    }
  };

  const triggerTwist = () => {
    if (!activeScenario || twistTriggered) return;
    const twist = activeScenario.twists[0] || 'Por cierto, ha surgido un imprevisto de última hora. ¿Cómo lo resolvemos?';
    setTwistTriggered(true);
    setChat((prev) => [...prev, { role: 'assistant', text: twist }]);
  };

  const completeScenario = async () => {
    if (!activeScenario) return;
    const userTurns = chat.filter((c) => c.role === 'user').length;
    const summary = `Completed ${activeScenario.name} with ${userTurns} turn(s) and ${checkedObjectives.length}/${activeScenario.objectives.length} objectives checked.`;
    const entry: ScenarioCompletion = {
      id: generateId('sc_done'),
      scenarioId: activeScenario.id,
      scenarioName: activeScenario.name,
      completedAt: Date.now(),
      turnsCount: userTurns,
      objectivesMet: checkedObjectives.length,
      totalObjectives: activeScenario.objectives.length,
      feedbackSummary: summary,
    };
    const db = await getDB();
    await db.put('scenarioCompletions', entry);
    setCompletions((prev) => [entry, ...prev]);
    setFeedback(summary);
    await recordActivity({
      module: 'world',
      skill: 'speaking',
      minutes: Math.max(3, userTurns * 2),
      score: Math.round((checkedObjectives.length / Math.max(1, activeScenario.objectives.length)) * 100),
      label: `Virtual World: ${activeScenario.name}`,
    });
    await refreshAll();
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cOpening.trim()) return;
    const sc: ScenarioLocation = {
      id: generateId('sc_cust'),
      name: cName.trim(),
      icon: '🎭',
      category: 'custom',
      description: cDesc.trim() || 'Custom user scenario',
      characterName: cRole.trim() || 'Anfitrión',
      characterRole: 'Custom AI Character',
      dialect: profile?.targetDialect || 'spain',
      difficulty: profile?.estimatedLevel || 'B1',
      objectives: ['Communicate your goal clearly', 'Respond to follow-up questions'],
      keyVocabulary: [],
      openingLine: cOpening.trim(),
      twists: ['¿Podrías darme un poco más de detalle sobre lo que necesitas?'],
      isCustom: true,
    };
    const db = await getDB();
    await db.put('customScenarios', sc);
    setCustomScenarios((prev) => [...prev, sc]);
    setShowCreate(false);
    setCName('');
    setCRole('');
    setCDesc('');
    setCOpening('');
  };

  if (activeScenario) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="ghost" onClick={() => setActiveScenario(null)}>
            <ArrowLeft className="w-4 h-4" /> All Locations
          </Button>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" disabled={twistTriggered} onClick={triggerTwist}>
              <Sparkles className="w-3.5 h-3.5" /> {twistTriggered ? 'Twist Active' : 'Unexpected Twist'}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => void completeScenario()}>
              <CheckCircle2 className="w-3.5 h-3.5" /> Finish & Get Feedback
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="text-3xl">{activeScenario.icon}</div>
              <div>
                <h2 className="font-display text-xl font-bold">{activeScenario.name}</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {activeScenario.characterName} · {activeScenario.characterRole}
                </p>
              </div>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{activeScenario.description}</p>

            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Conversation Objectives
              </div>
              {activeScenario.objectives.map((obj, idx) => {
                const checked = checkedObjectives.includes(idx);
                return (
                  <label key={idx} className="flex items-start gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedObjectives((prev) =>
                          checked ? prev.filter((i) => i !== idx) : [...prev, idx]
                        )
                      }
                      className="mt-0.5 accent-terracotta-500"
                    />
                    <span className={checked ? 'line-through text-[var(--text-secondary)]' : ''}>{obj}</span>
                  </label>
                );
              })}
            </div>

            {activeScenario.keyVocabulary.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-[var(--border-soft)]">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Useful Phrases
                </div>
                {activeScenario.keyVocabulary.map((kv) => (
                  <div key={kv.es} className="text-xs p-2 rounded-lg bg-[var(--bg-subtle)]">
                    <strong>{kv.es}</strong> — {kv.en}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="lg:col-span-8 space-y-3">
            {feedback && (
              <Card className="bg-olive-100/70 dark:bg-olive-500/20 border-olive-500 text-sm">
                <strong>Post-Conversation Feedback:</strong> {feedback}
              </Card>
            )}

            <Card className="p-4 space-y-3 min-h-[360px] max-h-[55vh] overflow-y-auto">
              {chat.map((c, i) => (
                <div key={i} className={`flex ${c.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                      c.role === 'user'
                        ? 'bg-terracotta-500 text-white'
                        : 'bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <p>{c.text}</p>
                    {c.role === 'assistant' && (
                      <button
                        onClick={() => speakSpanish(c.text, { dialect: activeScenario.dialect })}
                        className="mt-1 text-xs inline-flex items-center gap-1 text-terracotta-600 dark:text-terracotta-100 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Listen
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </Card>

            <form onSubmit={(e) => void handleSendTurn(e)} className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Respond to ${activeScenario.characterName} in Spanish...`}
                className="flex-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm"
              />
              <Button type="submit" disabled={sending || !input.trim()}>
                <Send className="w-4 h-4" /> Send
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Virtual Spanish World</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            15 real-life Spanish environments with AI characters, twists, and completion tracking.
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4" /> Create Custom Scenario
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {allScenarios.map((sc) => {
          const doneCount = completions.filter((c) => c.scenarioId === sc.id).length;
          return (
            <Card
              key={sc.id}
              className="flex flex-col justify-between gap-4 hover:border-terracotta-500 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{sc.icon}</span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="navy">{sc.difficulty}</Badge>
                    {doneCount > 0 && <Badge variant="olive">Done {doneCount}x</Badge>}
                  </div>
                </div>
                <h3 className="font-display text-lg font-bold">{sc.name}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{sc.description}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => startScenario(sc)}>
                Enter {sc.name}
              </Button>
            </Card>
          );
        })}
      </div>

      {completions.length > 0 && (
        <Card className="space-y-3">
          <h3 className="font-display text-lg font-semibold flex items-center gap-2">
            <History className="w-4 h-4 text-terracotta-500" /> Recent Scenario History
          </h3>
          <div className="space-y-2">
            {completions.slice(0, 5).map((comp) => (
              <div key={comp.id} className="text-xs p-3 rounded-xl bg-[var(--bg-subtle)] flex justify-between">
                <span>
                  <strong>{comp.scenarioName}</strong> — {comp.feedbackSummary}
                </span>
                <span className="text-[var(--text-secondary)]">
                  {new Date(comp.completedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md space-y-4">
            <h3 className="font-display text-xl font-bold">Create Custom Scenario</h3>
            <form onSubmit={(e) => void handleCreateCustom(e)} className="space-y-3">
              <input
                required
                placeholder="Location / Scenario Title (e.g. Entrevista de trabajo)"
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <input
                placeholder="Character Name (e.g. Sofía)"
                value={cRole}
                onChange={(e) => setCRole(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <input
                placeholder="Short scenario description"
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Character opening line in Spanish"
                value={cOpening}
                onChange={(e) => setCOpening(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setShowCreate(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Scenario</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
