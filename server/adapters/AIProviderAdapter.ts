import type { CEFRLevel, CorrectionMode, Dialect, MistakeCategory, SupportLanguage } from '../../src/types/index.js';

export interface AIChatRequest {
  message: string;
  history: { role: 'user' | 'assistant'; text: string }[];
  level: CEFRLevel;
  dialect: Dialect;
  supportLanguage: SupportLanguage;
  correctionMode: CorrectionMode;
  recurringMistakes?: string[];
  scenarioContext?: string;
}

export interface AICorrection {
  original: string;
  corrected: string;
  explanation: string;
  category: MistakeCategory;
  isRegionalVariant?: boolean;
}

export interface AIChatResponse {
  reply: string;
  corrections: AICorrection[];
  naturalAlternative?: string;
  followUpQuestion?: string;
  usage: {
    provider: 'gemini' | 'offline';
    model: string;
    promptTokens: number;
    completionTokens: number;
    estimatedCostUsd: number;
  };
}

export interface AIProviderAdapter {
  readonly name: 'gemini' | 'offline';
  isAvailable(): boolean;
  chat(req: AIChatRequest): Promise<AIChatResponse>;
}
