import type { Dialect } from '@/types';

export function isTTSSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSTTSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
}

export function speakSpanish(
  text: string,
  options?: { dialect?: Dialect; rate?: number; onEnd?: () => void }
): void {
  if (!isTTSSupported()) {
    options?.onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options?.dialect === 'latam' ? 'es-MX' : 'es-ES';
  utterance.lang = lang;
  utterance.rate = options?.rate ?? 0.95;

  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase())) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('es'));
  if (preferred) utterance.voice = preferred;

  if (options?.onEnd) {
    utterance.onend = options.onEnd;
    utterance.onerror = options.onEnd;
  }
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (isTTSSupported()) {
    window.speechSynthesis.cancel();
  }
}

export interface SpeechRecognitionSession {
  stop: () => void;
}

export function startSpanishRecognition(
  dialect: Dialect,
  onResult: (transcript: string, isFinal: boolean) => void,
  onError: (reason: string) => void
): SpeechRecognitionSession | null {
  if (!isSTTSupported()) {
    onError('Speech recognition is not supported in this browser. Please use text input.');
    return null;
  }

  const Win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  const RecClass = Win.SpeechRecognition || Win.webkitSpeechRecognition;
  if (!RecClass) {
    onError('Speech recognition unavailable.');
    return null;
  }

  const recognition = new RecClass();
  recognition.lang = dialect === 'latam' ? 'es-MX' : 'es-ES';
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.onresult = (event: SpeechRecognitionEventLike) => {
    let transcript = '';
    let isFinal = false;
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
      if (event.results[i].isFinal) isFinal = true;
    }
    onResult(transcript.trim(), isFinal);
  };

  recognition.onerror = (event: { error: string }) => {
    onError(event.error === 'not-allowed' ? 'Microphone permission denied.' : `Speech error: ${event.error}`);
  };

  try {
    recognition.start();
  } catch {
    onError('Could not start microphone recognition.');
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    },
  };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
}

export interface WordDiffToken {
  word: string;
  matched: boolean;
}

export function compareTargetAndRecognized(target: string, recognized: string): {
  tokens: WordDiffToken[];
  wordMatchRatio: number;
} {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[¿?¡!.,;:()"']/g, '')
      .trim();

  const targetWords = target.split(/\s+/).filter(Boolean);
  const recSet = new Set(normalize(recognized).split(/\s+/).filter(Boolean));

  const tokens: WordDiffToken[] = targetWords.map((w) => ({
    word: w,
    matched: recSet.has(normalize(w)),
  }));

  const matchedCount = tokens.filter((t) => t.matched).length;
  const wordMatchRatio = targetWords.length > 0 ? matchedCount / targetWords.length : 0;
  return { tokens, wordMatchRatio };
}
