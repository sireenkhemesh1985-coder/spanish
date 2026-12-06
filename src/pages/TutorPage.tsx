import React, { useState, useRef } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  BookmarkPlus,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { sendTutorMessage } from '@/services/aiClient';
import { speakSpanish, startSpanishRecognition, isSTTSupported, type SpeechRecognitionSession } from '@/services/speech';
import { getDB, recordActivity } from '@/db/database';
import { generateId } from '@/lib/utils';
import type { CorrectionMode, Dialect, SupportLanguage, TutorMessage } from '@/types';
import { Card, Badge, Button } from '@/components/ui/Primitives';

export function TutorPage() {
  const { profile, settings, mistakes, refreshAll } = useApp();
  const [correctionMode, setCorrectionMode] = useState<CorrectionMode>('immediate');
  const [dialect, setDialect] = useState<Dialect>(profile?.targetDialect || 'spain');
  const [supportLang, setSupportLang] = useState<SupportLanguage>(profile?.supportLanguage || 'en');
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      id: 'init_1',
      role: 'assistant',
      text: '¡Hola! Soy tu tutor de Español Vivo. Podemos hablar de tu día, practicar una situación real o resolver dudas en inglés, turco o árabe. ¿Cómo te ha ido hoy?',
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [deferredCorrections, setDeferredCorrections] = useState<TutorMessage['corrections']>([]);
  const [showSummary, setShowSummary] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const sttRef = useRef<SpeechRecognitionSession | null>(null);

  const recurringMistakes = mistakes
    .filter((m) => !m.resolved)
    .slice(0, 5)
    .map((m) => `${m.category}: "${m.userText}" -> "${m.correction}"`);

  const handleSend = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || sending) return;
    if (!customText) setInput('');
    setSending(true);
    setSpeechError(null);

    const userMsg: TutorMessage = {
      id: generateId('msg'),
      role: 'user',
      text,
      timestamp: Date.now(),
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);

    try {
      const res = await sendTutorMessage({
        message: text,
        history: nextMessages.map((m) => ({ role: m.role, text: m.text })),
        level: profile?.estimatedLevel || 'B1',
        dialect,
        supportLanguage: supportLang,
        correctionMode,
        recurringMistakes,
      });

      if (correctionMode === 'after' && res.corrections.length > 0) {
        setDeferredCorrections((prev) => [...(prev || []), ...res.corrections]);
      }

      const botMsg: TutorMessage = {
        id: generateId('msg'),
        role: 'assistant',
        text: res.reply,
        corrections: correctionMode === 'immediate' ? res.corrections : [],
        naturalAlternative: res.naturalAlternative,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, botMsg]);

      await recordActivity({
        module: 'tutor',
        skill: 'writing',
        minutes: 2,
        label: 'AI Tutor Conversation',
      });
      await refreshAll();
    } finally {
      setSending(false);
    }
  };

  const toggleMic = () => {
    if (listening) {
      sttRef.current?.stop();
      setListening(false);
      return;
    }
    if (!settings?.micEnabled || !isSTTSupported()) {
      setSpeechError('Microphone or Web Speech STT unavailable. Type your Spanish message below.');
      return;
    }
    setSpeechError(null);
    setListening(true);
    sttRef.current = startSpanishRecognition(
      dialect,
      (transcript, isFinal) => {
        setInput(transcript);
        if (isFinal) setListening(false);
      },
      (err) => {
        setSpeechError(err);
        setListening(false);
      }
    );
  };

  const handleSaveWord = async (phrase: string) => {
    const clean = phrase.replace(/[¿?¡!.,;:"]/g, '').trim().split(/\s+/).slice(0, 3).join(' ');
    if (!clean) return;
    const db = await getDB();
    await db.put('vocabulary', {
      id: generateId('voc'),
      word: clean,
      partOfSpeech: 'expression',
      level: profile?.estimatedLevel || 'B1',
      translations: { en: 'Saved from AI Tutor', tr: 'AI Eğitmenden kaydedildi', ar: 'محفوظ من المعلم الذكي' },
      examples: [{ es: phrase, en: 'From AI Tutor conversation' }],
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
      source: 'tutor',
      createdAt: Date.now(),
    });
    setSavedNotice(`Saved "${clean}" to Vocabulary!`);
    setTimeout(() => setSavedNotice(null), 3000);
    await refreshAll();
  };

  const handleGenerateMistakeExercise = () => {
    const top = mistakes.find((m) => !m.resolved);
    const prompt = top
      ? `Crea un ejercicio breve para practicar este error mío: "${top.userText}" (corrección: "${top.correction}").`
      : 'Crea un ejercicio breve de conversación natural para mi nivel.';
    void handleSend(prompt);
  };

  return (
    <div className="space-y-4">
      {/* Tutor Controls */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Correction Mode"
            value={correctionMode}
            onChange={(e) => setCorrectionMode(e.target.value as CorrectionMode)}
            className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium"
          >
            <option value="immediate">Mode 1: Immediate Corrections</option>
            <option value="after">Mode 2: Corrections After Chat</option>
            <option value="fluency">Mode 3: Fluency Mode (Minimal)</option>
          </select>

          <select
            aria-label="Spanish Dialect"
            value={dialect}
            onChange={(e) => setDialect(e.target.value as Dialect)}
            className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium"
          >
            <option value="spain">🇪🇸 Spain (Castellano)</option>
            <option value="latam">🌎 Latin America</option>
          </select>

          <select
            aria-label="Explanation Language"
            value={supportLang}
            onChange={(e) => setSupportLang(e.target.value as SupportLanguage)}
            className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium"
          >
            <option value="en">Explain in English</option>
            <option value="tr">Explain in Türkçe</option>
            <option value="ar">Explain in العربية</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={handleGenerateMistakeExercise}>
            <Sparkles className="w-3.5 h-3.5" /> Drill Past Mistakes
          </Button>
          {correctionMode === 'after' && (
            <Button size="sm" variant="secondary" onClick={() => setShowSummary((s) => !s)}>
              Review Notes ({deferredCorrections?.length || 0})
            </Button>
          )}
        </div>
      </Card>

      {savedNotice && (
        <div className="p-2.5 rounded-xl bg-olive-100 text-olive-600 dark:bg-olive-500/20 dark:text-olive-100 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {savedNotice}
        </div>
      )}

      {showSummary && correctionMode === 'after' && (
        <Card className="space-y-2 border-ochre-500">
          <h3 className="font-display text-base font-bold">Post-Conversation Corrections</h3>
          {!deferredCorrections?.length ? (
            <p className="text-xs text-[var(--text-secondary)]">No mistakes flagged in this session yet.</p>
          ) : (
            deferredCorrections.map((c, i) => (
              <div key={i} className="text-xs p-2.5 rounded-xl bg-[var(--bg-subtle)]">
                <span className="line-through text-red-600">{c.original}</span> →{' '}
                <strong className="text-olive-600 dark:text-olive-100">{c.corrected}</strong>
                <p className="text-[var(--text-secondary)] mt-0.5">{c.explanation}</p>
              </div>
            ))
          )}
        </Card>
      )}

      {/* Chat Thread */}
      <Card className="p-4 sm:p-5 space-y-4 min-h-[420px] max-h-[58vh] overflow-y-auto">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm space-y-2 ${
                msg.role === 'user'
                  ? 'bg-terracotta-500 text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

              {msg.role === 'assistant' && (
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => speakSpanish(msg.text, { dialect })}
                    className="text-xs inline-flex items-center gap-1 text-terracotta-600 dark:text-terracotta-100 hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Listen
                  </button>
                  <button
                    onClick={() => void handleSaveWord(msg.text)}
                    className="text-xs inline-flex items-center gap-1 text-olive-600 dark:text-olive-100 hover:underline cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" /> Save phrase
                  </button>
                </div>
              )}
            </div>

            {msg.corrections && msg.corrections.length > 0 && (
              <div className="mt-1.5 max-w-[85%] space-y-1">
                {msg.corrections.map((c, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl border border-amber-300/60 bg-ochre-100/60 dark:bg-ochre-500/10 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant={c.isRegionalVariant ? 'navy' : 'ochre'}>
                        {c.isRegionalVariant ? 'Regional Variant' : c.category}
                      </Badge>
                      <span className="line-through text-red-600">{c.original}</span> →{' '}
                      <strong className="text-olive-600 dark:text-olive-100">{c.corrected}</strong>
                    </div>
                    <p className="text-[var(--text-secondary)] mt-1">{c.explanation}</p>
                  </div>
                ))}
              </div>
            )}

            {msg.naturalAlternative && (
              <div className="mt-1 max-w-[85%] text-[11px] text-[var(--text-secondary)] italic px-2">
                💡 Native tip: {msg.naturalAlternative}
              </div>
            )}
          </div>
        ))}
      </Card>

      {speechError && (
        <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-ochre-100 bg-ochre-100/70 dark:bg-ochre-500/15 px-3 py-2 rounded-xl">
          <AlertCircle className="w-4 h-4 shrink-0" /> {speechError}
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend();
        }}
        className="flex items-center gap-2"
      >
        <Button
          type="button"
          variant={listening ? 'danger' : 'outline'}
          onClick={toggleMic}
          aria-label="Toggle Spanish voice input"
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </Button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe en español (or ask in English / Türkçe / العربية)..."
          className="flex-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm"
        />
        <Button type="submit" disabled={sending || !input.trim()}>
          <Send className="w-4 h-4" /> {sending ? 'Thinking...' : 'Send'}
        </Button>
      </form>
    </div>
  );
}
