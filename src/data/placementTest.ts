import type { CEFRLevel, SkillKey } from '@/types';

export interface PlacementQuestion {
  id: string;
  level: CEFRLevel;
  skill: SkillKey;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pl_a1',
    level: 'A1',
    skill: 'grammar',
    prompt: 'Hola, me llamo Lucas y ___ de Valencia.',
    options: ['estoy', 'soy', 'tengo', 'hay'],
    answerIndex: 1,
    explanation: 'Use "ser" (soy) for origin and identity.',
  },
  {
    id: 'pl_a2',
    level: 'A2',
    skill: 'grammar',
    prompt: 'Ayer ___ al supermercado porque no quedaba leche.',
    options: ['voy', 'iba', 'fui', 'iré'],
    answerIndex: 2,
    explanation: 'Completed past action at a specific time ("ayer") uses Pretérito Indefinido: "fui".',
  },
  {
    id: 'pl_b1',
    level: 'B1',
    skill: 'reading',
    prompt: 'Te llamo ___ confirmar la cita de mañana por la tarde.',
    options: ['por', 'para', 'sobre', 'desde'],
    answerIndex: 1,
    explanation: 'Use "para" to express purpose or goal ("in order to confirm").',
  },
  {
    id: 'pl_b2',
    level: 'B2',
    skill: 'grammar',
    prompt: 'Es imprescindible que todos los asistentes ___ el informe antes del viernes.',
    options: ['leen', 'lean', 'leyeron', 'leerán'],
    answerIndex: 1,
    explanation: '"Es imprescindible que" expresses necessity and triggers the present subjunctive ("lean").',
  },
  {
    id: 'pl_c1',
    level: 'C1',
    skill: 'writing',
    prompt: '___ hubiéramos salido antes, habríamos evitado el atasco en la autopista.',
    options: ['Si', 'Aunque', 'De', 'Por'],
    answerIndex: 0,
    explanation: 'Third conditional ("Si + pluscuamperfecto de subjuntivo, condicional compuesto") expresses an unreal past condition.',
  },
  {
    id: 'pl_c2',
    level: 'C2',
    skill: 'reading',
    prompt: 'El ponente supo ___ con gran sutileza las objeciones del comité sin perder la compostura.',
    options: ['sortear', 'atropellar', 'desentender', 'menguar'],
    answerIndex: 0,
    explanation: '"Sortear" in formal/academic Spanish means to skillfully navigate or sidestep difficulties/objections.',
  },
];

export function scoreToCEFR(correctCount: number, total: number): CEFRLevel {
  const ratio = correctCount / Math.max(1, total);
  if (ratio >= 0.95) return 'C2';
  if (ratio >= 0.8) return 'C1';
  if (ratio >= 0.65) return 'B2';
  if (ratio >= 0.45) return 'B1';
  if (ratio >= 0.25) return 'A2';
  return 'A1';
}
