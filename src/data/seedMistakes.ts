import type { MistakeRecord } from '@/types';

const now = Date.now();

export const SEED_MISTAKES: MistakeRecord[] = [
  {
    id: 'mis_ser_estar',
    category: 'grammar',
    userText: 'La reunión es en la sala 4, pero el director es muy cansado hoy.',
    correction: 'La reunión es en la sala 4, pero el director está muy cansado hoy.',
    explanation: 'Use "ser" for event locations ("la reunión es en..."), but "estar" for temporary physical or emotional states ("está cansado").',
    context: 'Oficina — Daily standup',
    timestamp: now - 2 * 24 * 60 * 60 * 1000,
    resolved: false,
    practiceCount: 1,
  },
  {
    id: 'mis_por_para',
    category: 'grammar',
    userText: 'Este documento es por el cliente de Madrid.',
    correction: 'Este documento es para el cliente de Madrid.',
    explanation: 'Use "para" for recipients and intended destinations.',
    context: 'Professional Spanish — Email drafting',
    timestamp: now - 24 * 60 * 60 * 1000,
    resolved: false,
    practiceCount: 0,
  },
  {
    id: 'mis_gender_problema',
    category: 'gender',
    userText: 'Tenemos una problema con el envío.',
    correction: 'Tenemos un problema con el envío.',
    explanation: 'Nouns of Greek origin ending in -ma (el problema, el tema, el sistema) are masculine.',
    context: 'AI Tutor — Distributor call',
    timestamp: now - 3 * 24 * 60 * 60 * 1000,
    resolved: true,
    practiceCount: 3,
  },
];
