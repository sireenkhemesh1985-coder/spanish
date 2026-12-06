import React, { useState } from 'react';
import { Volume2, BookmarkPlus, CheckCircle2, Sparkles, Newspaper } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { speakSpanish } from '@/services/speech';
import { getDB, recordActivity } from '@/db/database';
import { generateId } from '@/lib/utils';
import { Card, Badge, Button } from '@/components/ui/Primitives';

interface StudioPiece {
  id: string;
  title: string;
  kind: 'ai-fiction' | 'ai-dialogue' | 'verified-news';
  sourceNote: string;
  level: string;
  transcript: string;
  question: { prompt: string; options: string[]; answer: string };
}

const STUDIO_PIECES: StudioPiece[] = [
  {
    id: 'st_story_1',
    title: 'Un café inesperado en Granada',
    kind: 'ai-fiction',
    sourceNote: 'Fictional AI-generated short story',
    level: 'B1',
    transcript:
      'Aquella tarde llovía sin parar en Granada. Decidí entrar en una pequeña cafetería cerca de la plaza para aprovechar el tiempo y leer mi libro. Sin embargo, al pedir un café con leche, el camarero me reconoció de la universidad.',
    question: {
      prompt: '¿Por qué entró el protagonista en la cafetería?',
      options: ['Porque tenía hambre', 'Para resguardarse de la lluvia y leer', 'Para reunirse con un cliente'],
      answer: 'Para resguardarse de la lluvia y leer',
    },
  },
  {
    id: 'st_conv_1',
    title: 'Planificando el proyecto trimestral',
    kind: 'ai-dialogue',
    sourceNote: 'Fictional AI-generated everyday workplace dialogue',
    level: 'B2',
    transcript:
      'Mira, aunque el presupuesto sea ajustado, creo que vale la pena invertir en la feria internacional. Si preparamos la presentación con antelación, tendremos margen para negociar con los distribuidores.',
    question: {
      prompt: '¿Qué propone la persona que habla?',
      options: ['Cancelar la feria', 'Preparar la presentación con tiempo para negociar', 'Reducir el equipo'],
      answer: 'Preparar la presentación con tiempo para negociar',
    },
  },
  {
    id: 'st_news_1',
    title: 'Energías renovables y transporte ferroviario en España',
    kind: 'verified-news',
    sourceNote: 'Real-world topic summary (configure online news feed in production for live headlines)',
    level: 'C1',
    transcript:
      'El desarrollo de la red ferroviaria de alta velocidad ha impulsado la movilidad sostenible entre las principales ciudades. No obstante, los expertos señalan que resulta imprescindible mejorar las conexiones regionales.',
    question: {
      prompt: 'Según el texto, ¿qué aspecto necesita todavía mejora?',
      options: ['Las conexiones regionales', 'El precio de los vuelos', 'La velocidad máxima'],
      answer: 'Las conexiones regionales',
    },
  },
];

export function ListeningPage() {
  const { profile, refreshAll } = useApp();
  const [selectedId, setSelectedId] = useState(STUDIO_PIECES[0].id);
  const [speed, setSpeed] = useState(0.95);
  const [clickedWord, setClickedWord] = useState<string | null>(null);
  const [savedWord, setSavedWord] = useState<string | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  const piece = STUDIO_PIECES.find((p) => p.id === selectedId) || STUDIO_PIECES[0];
  const words = piece.transcript.split(/\s+/);

  const handleWordClick = (raw: string) => {
    const clean = raw.replace(/[¿?¡!.,;:"]/g, '');
    if (!clean) return;
    setClickedWord(clean);
    speakSpanish(clean, { dialect: profile?.targetDialect, rate: speed });
  };

  const handleSaveClicked = async () => {
    if (!clickedWord) return;
    const db = await getDB();
    await db.put('vocabulary', {
      id: generateId('voc'),
      word: clickedWord,
      partOfSpeech: 'noun',
      level: profile?.estimatedLevel || 'B1',
      translations: { en: 'Saved from Listening Studio', tr: 'Dinleme Stüdyosundan', ar: 'محفوظ من الاستماع' },
      examples: [{ es: piece.transcript, en: piece.title }],
      synonyms: [],
      antonyms: [],
      register: 'neutral',
      fsrsState: 'new',
      stability: 1,
      difficulty: 5,
      reps: 0,
      lapses: 0,
      due: Date.now(),
      reviewHistory: [],
      source: 'listening',
      createdAt: Date.now(),
    });
    setSavedWord(clickedWord);
    await refreshAll();
  };

  const handleAnswer = async (opt: string) => {
    setSelectedAnswer(opt);
    const ok = opt === piece.question.answer;
    await recordActivity({
      module: 'listening',
      skill: 'listening',
      minutes: 4,
      score: ok ? 100 : 50,
      label: `Listening: ${piece.title}`,
    });
    await refreshAll();
  };

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-3">
        {STUDIO_PIECES.map((p) => (
          <button
            key={p.id}
            onClick={() => {
              setSelectedId(p.id);
              setSelectedAnswer(null);
              setClickedWord(null);
            }}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              piece.id === p.id
                ? 'border-terracotta-500 bg-terracotta-100/40 dark:bg-terracotta-500/15'
                : 'border-[var(--border-soft)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <Badge variant={p.kind === 'verified-news' ? 'navy' : 'terracotta'}>
                {p.kind === 'verified-news' ? (
                  <>
                    <Newspaper className="w-3 h-3" /> Real News Topic
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3" /> AI Fictional
                  </>
                )}
              </Badge>
              <Badge variant="olive">{p.level}</Badge>
            </div>
            <div className="font-display font-bold text-sm">{p.title}</div>
          </button>
        ))}
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold">{piece.title}</h2>
            <p className="text-xs text-[var(--text-secondary)]">{piece.sourceNote}</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Audio playback speed"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
            >
              <option value={0.7}>0.7x Slow</option>
              <option value={0.95}>0.95x Natural</option>
              <option value={1.15}>1.15x Fast</option>
            </select>
            <Button onClick={() => speakSpanish(piece.transcript, { dialect: profile?.targetDialect, rate: speed })}>
              <Volume2 className="w-4 h-4" /> Listen
            </Button>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--bg-subtle)] leading-relaxed text-base flex flex-wrap gap-x-1.5 gap-y-1">
          {words.map((w, i) => (
            <button
              key={i}
              onClick={() => handleWordClick(w)}
              className="hover:bg-terracotta-500 hover:text-white rounded px-1 transition-colors cursor-pointer"
            >
              {w}
            </button>
          ))}
        </div>

        <p className="text-xs text-[var(--text-secondary)]">
          Tip: Click any word in the transcript above to hear it and save it to your personal Vocabulary.
        </p>

        {clickedWord && (
          <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-soft)] text-sm">
            <span>
              Selected word: <strong>{clickedWord}</strong>
            </span>
            <Button size="sm" variant="secondary" onClick={() => void handleSaveClicked()}>
              <BookmarkPlus className="w-3.5 h-3.5" />{' '}
              {savedWord === clickedWord ? 'Saved!' : 'Save to Vocabulary'}
            </Button>
          </div>
        )}
      </Card>

      <Card className="space-y-3">
        <h3 className="font-display text-lg font-semibold">Comprehension Check</h3>
        <p className="text-sm font-medium">{piece.question.prompt}</p>
        <div className="grid sm:grid-cols-3 gap-2">
          {piece.question.options.map((opt) => (
            <Button
              key={opt}
              variant={selectedAnswer === opt ? 'primary' : 'outline'}
              size="sm"
              onClick={() => void handleAnswer(opt)}
            >
              {opt}
            </Button>
          ))}
        </div>
        {selectedAnswer && (
          <div className="text-xs font-medium flex items-center gap-1.5 text-olive-600 dark:text-olive-100">
            <CheckCircle2 className="w-4 h-4" />
            {selectedAnswer === piece.question.answer
              ? '¡Exacto! Comprehension logged.'
              : `Correct answer: ${piece.question.answer}`}
          </div>
        )}
      </Card>
    </div>
  );
}
