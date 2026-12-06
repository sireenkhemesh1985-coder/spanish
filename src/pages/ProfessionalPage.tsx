import React, { useState } from 'react';
import { Briefcase, Volume2, Send, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { speakSpanish } from '@/services/speech';
import { sendTutorMessage } from '@/services/aiClient';
import { recordActivity } from '@/db/database';
import { Card, Badge, Button } from '@/components/ui/Primitives';

interface ProPath {
  id: string;
  title: string;
  domain: 'Business' | 'Academic';
  level: string;
  phrases: { es: string; en: string }[];
}

const PRO_PATHS: ProPath[] = [
  {
    id: 'pro_meetings',
    title: 'Business Meetings',
    domain: 'Business',
    level: 'B2',
    phrases: [
      { es: 'Si les parece bien, pasamos al siguiente punto del orden del día.', en: 'If you agree, let us move to the next agenda item.' },
      { es: 'Quisiera matizar ese punto antes de tomar una decisión.', en: 'I would like to clarify that point before making a decision.' },
    ],
  },
  {
    id: 'pro_ir',
    title: 'International Relations',
    domain: 'Business',
    level: 'C1',
    phrases: [
      { es: 'El acuerdo bilateral busca fomentar la cooperación estratégica.', en: 'The bilateral agreement seeks to foster strategic cooperation.' },
      { es: 'Celebramos la disposición al diálogo constructivo.', en: 'We welcome the willingness for constructive dialogue.' },
    ],
  },
  {
    id: 'pro_sales',
    title: 'Sales & Marketing',
    domain: 'Business',
    level: 'B2',
    phrases: [
      { es: 'Nuestra propuesta de valor reduce los costes operativos en un veinte por ciento.', en: 'Our value proposition reduces operating costs by twenty percent.' },
    ],
  },
  {
    id: 'pro_negotiations',
    title: 'Negotiations',
    domain: 'Business',
    level: 'C1',
    phrases: [
      { es: 'Estaríamos dispuestos a ajustar el plazo si ampliamos el volumen mínimo.', en: 'We would be willing to adjust the timeline if we expand the minimum volume.' },
    ],
  },
  {
    id: 'pro_distributors',
    title: 'Distributor Communication',
    domain: 'Business',
    level: 'B2',
    phrases: [
      { es: 'Adjunto encontrará la lista de precios actualizada y las condiciones de envío.', en: 'Attached you will find the updated price list and shipping terms.' },
    ],
  },
  {
    id: 'pro_emails',
    title: 'Professional Emails',
    domain: 'Business',
    level: 'B1',
    phrases: [
      { es: 'Le escribo en relación con nuestra conversación de ayer.', en: 'I am writing to you regarding our conversation yesterday.' },
      { es: 'Quedo a su entera disposición para cualquier aclaración.', en: 'I remain at your full disposal for any clarification.' },
    ],
  },
  {
    id: 'pro_conferences',
    title: 'Conferences & Exhibitions',
    domain: 'Business',
    level: 'B2',
    phrases: [
      { es: '¿Podría dejarme su tarjeta para retomar el contacto tras la feria?', en: 'Could you leave me your card so we can follow up after the trade fair?' },
    ],
  },
  {
    id: 'pro_science',
    title: 'Scientific Discussions',
    domain: 'Academic',
    level: 'C1',
    phrases: [
      { es: 'Los resultados preliminares respaldan nuestra hipótesis inicial.', en: 'Preliminary results support our initial hypothesis.' },
    ],
  },
  {
    id: 'pro_presentations',
    title: 'Academic Presentations',
    domain: 'Academic',
    level: 'C1',
    phrases: [
      { es: 'Como pueden observar en la siguiente gráfica, la tendencia es ascendente.', en: 'As you can see in the following chart, the trend is upward.' },
    ],
  },
  {
    id: 'pro_university',
    title: 'University Communication',
    domain: 'Academic',
    level: 'B2',
    phrases: [
      { es: 'Solicito una tutoría para revisar la estructura de mi trabajo.', en: 'I am requesting an office-hour meeting to review my paper structure.' },
    ],
  },
  {
    id: 'pro_phd',
    title: 'Research & PhD Vocabulary',
    domain: 'Academic',
    level: 'C2',
    phrases: [
      { es: 'La metodología mixta nos permitió triangular los datos cualitativos.', en: 'The mixed methodology allowed us to triangulate the qualitative data.' },
    ],
  },
];

export function ProfessionalPage() {
  const { profile, refreshAll } = useApp();
  const [selectedId, setSelectedId] = useState(PRO_PATHS[0].id);
  const [customTopic, setCustomTopic] = useState('');
  const [pitch, setPitch] = useState('');
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const activePath = PRO_PATHS.find((p) => p.id === selectedId) || PRO_PATHS[0];

  const handlePracticePitch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pitch.trim() || loading) return;
    setLoading(true);
    try {
      const res = await sendTutorMessage({
        message: `Topic: ${customTopic || activePath.title}. My presentation/email draft: "${pitch}". Please evaluate tone, register, and clarity.`,
        history: [],
        level: profile?.estimatedLevel || 'B2',
        dialect: profile?.targetDialect || 'spain',
        supportLanguage: profile?.supportLanguage || 'en',
        correctionMode: 'immediate',
        scenarioContext: `Professional/Academic Spanish coaching for ${activePath.title}`,
      });
      setAiFeedback(res.reply);
      await recordActivity({
        module: 'professional',
        skill: 'writing',
        minutes: 5,
        score: 85,
        label: `Professional: ${activePath.title}`,
      });
      await refreshAll();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 space-y-2 max-h-[72vh] overflow-y-auto pr-1">
        {PRO_PATHS.map((p) => (
          <button
            key={p.id}
            onClick={() => {
              setSelectedId(p.id);
              setAiFeedback(null);
            }}
            className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
              activePath.id === p.id
                ? 'border-terracotta-500 bg-terracotta-100/40 dark:bg-terracotta-500/15'
                : 'border-[var(--border-soft)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <Badge variant={p.domain === 'Business' ? 'navy' : 'olive'}>{p.domain}</Badge>
              <span className="text-xs font-semibold">{p.level}</span>
            </div>
            <div className="font-semibold text-sm mt-1.5">{p.title}</div>
          </button>
        ))}
      </div>

      <div className="lg:col-span-8 space-y-5">
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-terracotta-500" />
            <h2 className="font-display text-2xl font-bold">{activePath.title}</h2>
          </div>
          <div className="space-y-2">
            {activePath.phrases.map((ph, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[var(--bg-subtle)] flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium">{ph.es}</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{ph.en}</p>
                </div>
                <button
                  onClick={() => speakSpanish(ph.es, { dialect: profile?.targetDialect })}
                  className="p-2 text-terracotta-500 cursor-pointer"
                  aria-label="Play phrase"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <h3 className="font-display text-lg font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-terracotta-500" /> Present Your Own Topic
          </h3>
          <form onSubmit={(e) => void handlePracticePitch(e)} className="space-y-3">
            <input
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="Your professional/research topic (e.g. Q3 distributor expansion, PhD abstract)..."
              className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm"
            />
            <textarea
              rows={4}
              required
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="Write your opening pitch, email, or academic summary in Spanish..."
              className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3.5 text-sm"
            />
            <Button type="submit" disabled={loading}>
              <Send className="w-4 h-4" /> {loading ? 'Evaluating...' : 'Get AI Tutor Feedback'}
            </Button>
          </form>

          {aiFeedback && (
            <div className="p-4 rounded-xl bg-olive-100/60 dark:bg-olive-500/15 text-sm leading-relaxed">
              <strong>Tutor Feedback:</strong> {aiFeedback}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
