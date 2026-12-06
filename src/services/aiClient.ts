import type { CEFRLevel, CorrectionMode, Dialect, MistakeCategory, SupportLanguage } from '@/types';
import { getDB, getSettings } from '@/db/database';
import { generateId, getTodayISO } from '@/lib/utils';

export interface ClientChatRequest {
  message: string;
  history: { role: 'user' | 'assistant'; text: string }[];
  level: CEFRLevel;
  dialect: Dialect;
  supportLanguage: SupportLanguage;
  correctionMode: CorrectionMode;
  recurringMistakes?: string[];
  scenarioContext?: string;
}

export interface ClientCorrection {
  original: string;
  corrected: string;
  explanation: string;
  category: MistakeCategory;
  isRegionalVariant?: boolean;
}

export interface ClientChatResponse {
  reply: string;
  corrections: ClientCorrection[];
  naturalAlternative?: string;
  followUpQuestion?: string;
  warning?: string;
  usage: {
    provider: 'gemini' | 'offline';
    model: string;
    promptTokens: number;
    completionTokens: number;
    estimatedCostUsd: number;
  };
}

function localOfflineFallback(req: ClientChatRequest): ClientChatResponse {
  const lower = req.message.toLowerCase();
  const corrections: ClientCorrection[] = [];

  const maMatch = lower.match(/\buna\s+(problema|tema|sistema|programa|idioma|clima)\b/);
  if (maMatch) {
    corrections.push({
      original: `una ${maMatch[1]}`,
      corrected: `un ${maMatch[1]}`,
      explanation: `Nouns of Greek origin ending in -ma like "${maMatch[1]}" are masculine ("un ${maMatch[1]}").`,
      category: 'gender',
    });
  }

  return {
    reply:
      req.dialect === 'spain'
        ? '¡Buen aporte! Seguimos practicando en modo sin conexión. ¿Cómo continuarías esta idea?'
        : '¡Muy bien! Seguimos practicando en modo sin conexión. ¿Cómo continuarías esta idea?',
    corrections: req.correctionMode === 'fluency' ? [] : corrections,
    naturalAlternative: 'Prueba a usar conectores como "sin embargo" o "de hecho" para enriquecer tu respuesta.',
    usage: {
      provider: 'offline',
      model: 'local-pwa-fallback',
      promptTokens: 0,
      completionTokens: 0,
      estimatedCostUsd: 0,
    },
  };
}

export async function sendTutorMessage(req: ClientChatRequest): Promise<ClientChatResponse> {
  const settings = await getSettings();
  const db = await getDB();
  const today = getTodayISO();

  // Check daily token limit
  const allLogs = await db.getAll('aiUsageLogs');
  const todayTokens = allLogs
    .filter((l) => l.date === today)
    .reduce((s, l) => s + l.promptTokens + l.completionTokens, 0);

  const forceOffline = settings.offlineOnlyMode || todayTokens >= settings.dailyTokenLimit;

  let data: ClientChatResponse;
  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...req, forceOffline }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = (await res.json()) as ClientChatResponse;
  } catch {
    data = localOfflineFallback(req);
  }

  // Log usage
  await db.put('aiUsageLogs', {
    id: generateId('ai'),
    date: today,
    timestamp: Date.now(),
    provider: data.usage.provider,
    model: data.usage.model,
    promptTokens: data.usage.promptTokens,
    completionTokens: data.usage.completionTokens,
    estimatedCostUsd: data.usage.estimatedCostUsd,
    endpoint: '/api/ai/chat',
  });

  // Persist genuine mistakes (ignore regional variants)
  for (const c of data.corrections) {
    if (!c.isRegionalVariant && c.original && c.corrected) {
      await db.put('mistakes', {
        id: generateId('mis'),
        category: c.category || 'grammar',
        userText: c.original,
        correction: c.corrected,
        explanation: c.explanation,
        context: req.scenarioContext || 'AI Tutor Conversation',
        timestamp: Date.now(),
        resolved: false,
        practiceCount: 0,
      });
    }
  }

  return data;
}
