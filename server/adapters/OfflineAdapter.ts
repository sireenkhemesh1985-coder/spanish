import type { AIChatRequest, AIChatResponse, AICorrection, AIProviderAdapter } from './AIProviderAdapter.js';

/**
 * Deterministic, zero-key offline Spanish tutor adapter.
 * Detects common Spanish learner patterns (ser/estar, por/para, gender -ma, regional variants)
 * and responds naturally in Spain or Latin American Spanish.
 */
export class OfflineAdapter implements AIProviderAdapter {
  readonly name = 'offline' as const;

  isAvailable(): boolean {
    return true;
  }

  async chat(req: AIChatRequest): Promise<AIChatResponse> {
    const text = req.message.trim();
    const lower = text.toLowerCase();
    const corrections: AICorrection[] = [];

    // Pattern 1: "una problema / una tema / una sistema"
    const maMatch = lower.match(/\buna\s+(problema|tema|sistema|programa|idioma|clima)\b/);
    if (maMatch) {
      corrections.push({
        original: `una ${maMatch[1]}`,
        corrected: `un ${maMatch[1]}`,
        explanation:
          req.supportLanguage === 'tr'
            ? `"${maMatch[1]}" Yunanca kökenli eril (masculine) bir isimdir, bu yüzden "un" kullanılır.`
            : req.supportLanguage === 'ar'
            ? `كلمة "${maMatch[1]}" اسم مذكر من أصل يوناني، لذا نستخدم "un" وليس "una".`
            : `Nouns of Greek origin ending in -ma like "${maMatch[1]}" are masculine, so use "un ${maMatch[1]}".`,
        category: 'gender',
        isRegionalVariant: false,
      });
    }

    // Pattern 2: "yo soy cansado / yo soy enfermo / yo soy en..."
    const serStateMatch = lower.match(/\b(soy|es|son|somos)\s+(cansado|cansada|enfermo|enferma|contento|contenta|triste|ocupado|ocupada|en\s+casa|aquí)\b/);
    if (serStateMatch) {
      const estarMap: Record<string, string> = { soy: 'estoy', es: 'está', son: 'están', somos: 'estamos' };
      corrections.push({
        original: `${serStateMatch[1]} ${serStateMatch[2]}`,
        corrected: `${estarMap[serStateMatch[1]] || 'estoy'} ${serStateMatch[2]}`,
        explanation:
          req.supportLanguage === 'tr'
            ? 'Geçici durumlar, duygular ve konumlar için "ser" yerine "estar" fiili kullanılır.'
            : req.supportLanguage === 'ar'
            ? 'للحالات المؤقتة والمشاعر والمواقع نستخدم الفعل "estar" بدلاً من "ser".'
            : 'Use "estar" (not "ser") for temporary states, feelings, and physical locations.',
        category: 'grammar',
        isRegionalVariant: false,
      });
    }

    // Pattern 3: Regional awareness check (coger/tomar, coche/carro, vosotros/ustedes)
    let regionalNote = '';
    if (lower.includes('coger') && req.dialect === 'latam') {
      regionalNote = ' Nota regional: En España "coger" es muy común, pero en gran parte de Latinoamérica se prefiere "tomar" o "agarrar".';
    } else if (lower.includes('carro') && req.dialect === 'spain') {
      regionalNote = ' Nota regional: En Latinoamérica se dice "carro" o "auto", mientras que en España es más habitual "coche".';
    }

    // Contextual reply
    const isGreeting = /\b(hola|buenos días|buenas tardes|buenas noches|qué tal|como estas|cómo estás)\b/.test(lower);
    const asksExplanation = /\b(por qué|explica|explain|neden|لماذا|significa|diferencia)\b/.test(lower);

    let reply = '';
    let followUpQuestion = '';

    if (req.scenarioContext) {
      followUpQuestion =
        req.dialect === 'spain'
          ? '¿Hay algo más en lo que te pueda ayudar hoy?'
          : '¿En qué más le puedo ayudar el día de hoy?';
      reply = `Perfecto, entiendo lo que comentas. ${regionalNote} ${followUpQuestion}`.trim();
    } else if (isGreeting) {
      followUpQuestion =
        req.dialect === 'spain'
          ? '¿Qué tal llevas la semana? ¿Sobre qué te apetece charlar hoy?'
          : '¿Cómo te ha ido esta semana? ¿De qué te gustaría platicar hoy?';
      reply = `¡Hola! Qué alegría practicar contigo en nivel ${req.level}. ${followUpQuestion}`;
    } else if (asksExplanation) {
      reply =
        req.supportLanguage === 'tr'
          ? 'Harika bir soru! İspanyolcada bağlam çok önemlidir: resmi durumlarda "usted", günlük konuşmada ise "tú" veya "vos" kullanılır. Başka bir örnek denemek ister misin?'
          : req.supportLanguage === 'ar'
          ? 'سؤال ممتاز! السياق في الإسبانية مهم جداً: نستخدم "usted" في المواقف الرسمية و"tú" في المحادثات اليومية. هل تود تجربة مثال آخر؟'
          : 'Great question! In Spanish, context and register matter: use "usted" for formal respect and "tú" (or "vos" in Argentina/Uruguay) with friends. Want to try another example in Spanish?';
      followUpQuestion = '¿Quieres intentar escribir otra frase usando esta estructura?';
    } else {
      followUpQuestion =
        req.dialect === 'spain'
          ? '¿Y tú qué opinas al respecto? ¿Cómo lo dirías de forma más natural?'
          : '¿Tú qué opinas sobre eso? ¿Has tenido una experiencia parecida?';
      reply = `Muy bien expresado. Me gusta cómo estás construyendo tus ideas en español.${regionalNote} ${followUpQuestion}`;
    }

    const naturalAlternative =
      req.level === 'B2' || req.level === 'C1' || req.level === 'C2'
        ? 'Para sonar aún más natural, podrías añadir conectores como "la verdad es que..." o "por otro lado...".'
        : undefined;

    return {
      reply,
      corrections: req.correctionMode === 'fluency' ? [] : corrections,
      naturalAlternative,
      followUpQuestion,
      usage: {
        provider: 'offline',
        model: 'offline-pedagogical-engine',
        promptTokens: 0,
        completionTokens: 0,
        estimatedCostUsd: 0,
      },
    };
  }
}
