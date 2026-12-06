import { GoogleGenAI } from '@google/genai';
import type { AIChatRequest, AIChatResponse, AIProviderAdapter } from './AIProviderAdapter.js';

export class GeminiAdapter implements AIProviderAdapter {
  readonly name = 'gemini' as const;
  private client: GoogleGenAI | null = null;
  private model: string;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    this.model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
    if (apiKey) {
      this.client = new GoogleGenAI({ apiKey });
    }
  }

  isAvailable(): boolean {
    return this.client !== null;
  }

  async chat(req: AIChatRequest): Promise<AIChatResponse> {
    if (!this.client) {
      throw new Error('GEMINI_API_KEY is not configured on the server.');
    }

    const dialectNote =
      req.dialect === 'spain'
        ? 'Use natural Peninsular Spanish (Spain: vosotros, vale, ordenador, coche).'
        : 'Use natural Latin American Spanish (ustedes, computadora, carro/auto, qué padre/qué chévere).';

    const modeInstruction =
      req.correctionMode === 'immediate'
        ? 'Provide gentle immediate corrections for any genuine grammar, conjugation, gender, or vocabulary mistakes.'
        : req.correctionMode === 'after'
        ? 'Note any mistakes concisely in the corrections array for post-conversation review, but keep your conversational reply flowing naturally.'
        : 'Fluency mode: minimize interruption; only flag critical comprehension-blocking errors.';

    const supportLangName =
      req.supportLanguage === 'tr' ? 'Turkish' : req.supportLanguage === 'ar' ? 'Arabic' : 'English';

    const systemPrompt = `You are Español Vivo AI, an expert, warm Spanish language tutor and native conversation partner.
Target CEFR Level: ${req.level}. ${dialectNote}
Correction Mode: ${modeInstruction}
If the learner asks for an explanation or seems stuck, explain in ${supportLangName}.
CRITICAL RULE: Distinguish actual mistakes from valid regional expressions (Spain vs Latin America). Never mark a valid regionalism as an error; set isRegionalVariant=true if noting a regional difference.
${req.recurringMistakes?.length ? `Learner's recurring difficulties to watch for: ${req.recurringMistakes.join('; ')}` : ''}
${req.scenarioContext ? `Active Scenario Context: ${req.scenarioContext}` : ''}

Respond ONLY with valid JSON matching this schema:
{
  "reply": "Your natural Spanish response (with a relevant follow-up question)",
  "corrections": [
    {
      "original": "exact phrase from user",
      "corrected": "natural correction",
      "explanation": "brief explanation in ${supportLangName}",
      "category": "grammar|vocabulary|conjugation|gender|construction|comprehension|expression",
      "isRegionalVariant": false
    }
  ],
  "naturalAlternative": "Optional more natural native-speaker phrasing",
  "followUpQuestion": "A short follow-up question in Spanish"
}`;

    const historyText = req.history
      .slice(-8)
      .map((h) => `${h.role === 'user' ? 'Learner' : 'Tutor'}: ${h.text}`)
      .join('\n');

    const prompt = `${historyText ? historyText + '\n' : ''}Learner: ${req.message}`;

    const response = await this.client.models.generateContent({
      model: this.model,
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const rawText = response.text || '{}';
    let parsed: {
      reply?: string;
      corrections?: AIChatResponse['corrections'];
      naturalAlternative?: string;
      followUpQuestion?: string;
    } = {};

    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { reply: rawText, corrections: [] };
    }

    const promptTokens = response.usageMetadata?.promptTokenCount ?? Math.ceil(prompt.length / 4);
    const completionTokens = response.usageMetadata?.candidatesTokenCount ?? Math.ceil(rawText.length / 4);
    // Conservative estimate for flash-tier pricing
    const estimatedCostUsd = Number(((promptTokens * 0.075 + completionTokens * 0.3) / 1_000_000).toFixed(6));

    return {
      reply: parsed.reply || '¡Qué interesante! Cuéntame un poco más sobre eso.',
      corrections: Array.isArray(parsed.corrections) ? parsed.corrections : [],
      naturalAlternative: parsed.naturalAlternative,
      followUpQuestion: parsed.followUpQuestion,
      usage: {
        provider: 'gemini',
        model: this.model,
        promptTokens,
        completionTokens,
        estimatedCostUsd,
      },
    };
  }
}
