import React, { useRef, useState } from 'react';
import { Mic, MicOff, Volume2, AlertCircle, RotateCcw } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  speakSpanish,
  startSpanishRecognition,
  isSTTSupported,
  compareTargetAndRecognized,
  type SpeechRecognitionSession,
} from '@/services/speech';
import { recordActivity } from '@/db/database';
import { Card, Badge, Button } from '@/components/ui/Primitives';

const PRACTICE_PROMPTS = [
  {
    id: 'sp_1',
    mode: 'Listen & Repeat',
    level: 'B1',
    es: 'A pesar de la lluvia, decidimos aprovechar la tarde para dar un paseo por el centro.',
    tip: 'Notice the soft "d" in "decidimos" and smooth linking between "aprovechar la".',
  },
  {
    id: 'sp_2',
    mode: 'Shadowing',
    level: 'B2',
    es: 'Sin embargo, es imprescindible que confirmemos la fecha de la reunión antes del viernes.',
    tip: 'Keep steady rhythm on "imprescindible" and stress the penultimate syllable.',
  },
  {
    id: 'sp_3',
    mode: 'Listen & Repeat',
    level: 'C1',
    es: 'Aunque el desenlace nos sorprendió, supimos sortear los obstáculos con bastante naturalidad.',
    tip: 'Practice the crisp "r" in "sorprendió" and "sortear".',
  },
];

export function SpeakingPage() {
  const { profile, settings, refreshAll } = useApp();
  const [idx, setIdx] = useState(0);
  const [speed, setSpeed] = useState(settings?.speechRate || 0.95);
  const [recognized, setRecognized] = useState('');
  const [listening, setListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const sttRef = useRef<SpeechRecognitionSession | null>(null);

  const current = PRACTICE_PROMPTS[idx];
  const diff = recognized ? compareTargetAndRecognized(current.es, recognized) : null;

  const handleToggleMic = () => {
    if (listening) {
      sttRef.current?.stop();
      setListening(false);
      return;
    }
    if (!settings?.micEnabled || !isSTTSupported()) {
      setErrorMsg('Microphone or browser Spanish SpeechRecognition is unavailable. Use the text fallback box below to compare your phrasing.');
      return;
    }
    setErrorMsg(null);
    setListening(true);
    sttRef.current = startSpanishRecognition(
      profile?.targetDialect || 'spain',
      (transcript, isFinal) => {
        setRecognized(transcript);
        if (isFinal) {
          setListening(false);
          const result = compareTargetAndRecognized(current.es, transcript);
          void recordActivity({
            module: 'speaking',
            skill: 'speaking',
            minutes: 3,
            score: Math.round(result.wordMatchRatio * 100),
            label: `Speaking: ${current.mode}`,
          }).then(refreshAll);
        }
      },
      (err) => {
        setErrorMsg(`${err} You can still type your response below as a fallback.`);
        setListening(false);
      }
    );
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge variant="terracotta">{current.mode}</Badge>
            <Badge variant="navy">{current.level}</Badge>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span>Speed:</span>
            {[0.65, 0.85, 0.95, 1.15].map((r) => (
              <button
                key={r}
                onClick={() => setSpeed(r)}
                className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                  speed === r ? 'bg-terracotta-500 text-white border-terracotta-500' : 'border-[var(--border-soft)]'
                }`}
              >
                {r}x
              </button>
            ))}
          </div>
        </div>

        <p className="font-display text-2xl leading-snug">{current.es}</p>
        <p className="text-xs text-[var(--text-secondary)]">
          <strong>Guidance:</strong> {current.tip}
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button
            onClick={() => speakSpanish(current.es, { dialect: profile?.targetDialect, rate: speed })}
          >
            <Volume2 className="w-4 h-4" /> Play Model Audio
          </Button>
          <Button
            variant={listening ? 'danger' : 'secondary'}
            onClick={handleToggleMic}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {listening ? 'Stop Recording' : 'Record Spanish Speech'}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setIdx((i) => (i + 1) % PRACTICE_PROMPTS.length);
              setRecognized('');
              setErrorMsg(null);
            }}
          >
            <RotateCcw className="w-4 h-4" /> Next Exercise
          </Button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-ochre-100/70 dark:bg-ochre-500/15 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
            <span>{errorMsg}</span>
          </div>
        )}
      </Card>

      {/* Text Fallback & Comparison */}
      <Card className="space-y-4">
        <h3 className="font-display text-lg font-semibold">Transcript & Target Comparison</h3>
        <input
          type="text"
          value={recognized}
          onChange={(e) => setRecognized(e.target.value)}
          placeholder="Your recognized speech appears here (or type manually if mic is unavailable)..."
          className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
        />

        {diff && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-[var(--bg-subtle)]">
              {diff.tokens.map((t, i) => (
                <span
                  key={i}
                  className={`px-2 py-0.5 rounded-md text-sm font-medium ${
                    t.matched
                      ? 'bg-olive-100 text-olive-600 dark:bg-olive-500/20 dark:text-olive-100'
                      : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-200'
                  }`}
                >
                  {t.word}
                </span>
              ))}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Word match: <strong>{Math.round(diff.wordMatchRatio * 100)}%</strong>.{' '}
              <em>
                Note: Speech-recognition word matching is a practice aid and not a scientifically validated pronunciation score.
              </em>
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
