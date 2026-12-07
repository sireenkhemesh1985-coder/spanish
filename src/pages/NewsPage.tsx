import React, { useEffect, useState } from 'react';
import {
  Newspaper,
  RefreshCw,
  Volume2,
  BookmarkPlus,
  ExternalLink,
  CheckCircle2,
  WifiOff,
  Globe,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { speakSpanish } from '@/services/speech';
import { getDB, recordActivity } from '@/db/database';
import { generateId } from '@/lib/utils';
import { Card, Badge, Button } from '@/components/ui/Primitives';

interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  isLive: boolean;
  category: string;
}

export function NewsPage() {
  const { profile, settings, refreshAll } = useApp();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<'live' | 'offline'>('offline');
  const [loading, setLoading] = useState(false);
  const [speed, setSpeed] = useState(0.95);
  const [clickedWord, setClickedWord] = useState<string | null>(null);
  const [savedWord, setSavedWord] = useState<string | null>(null);

  const loadNews = async () => {
    setLoading(true);
    try {
      const offlineParam = settings?.offlineOnlyMode ? '?offline=true' : '';
      const res = await fetch(`/api/news${offlineParam}`);
      if (!res.ok) throw new Error('Failed to load news');
      const data = (await res.json()) as { articles: NewsArticle[]; mode: 'live' | 'offline' };
      setArticles(data.articles);
      setMode(data.mode);
      if (data.articles.length > 0 && !selectedId) {
        setSelectedId(data.articles[0].id);
      }
    } catch {
      // No backend reachable (e.g. static hosting): use built-in offline digest
      const fallback: NewsArticle[] = [
        {
          id: 'news_static_1',
          title: 'España impulsa nuevas rutas ferroviarias sostenibles entre ciudades medianas',
          summary:
            'El Ministerio de Transportes ha presentado un plan para modernizar las conexiones regionales de tren durante los próximos cinco años. El objetivo principal es reducir las emisiones del transporte interurbano y facilitar los desplazamientos diarios de miles de trabajadores y estudiantes.',
          source: 'Español Vivo Curated Digest (Offline Cache)',
          url: 'https://www.rtve.es/noticias/',
          publishedAt: '',
          isLive: false,
          category: 'Sociedad',
        },
        {
          id: 'news_static_2',
          title: 'La ciencia en español gana presencia en revistas internacionales',
          summary:
            'Universidades de España, México, Colombia y Argentina colaboran en una iniciativa abierta para difundir estudios científicos en español. Los investigadores destacan que compartir el conocimiento en la lengua materna fortalece la divulgación pública.',
          source: 'Español Vivo Curated Digest (Offline Cache)',
          url: 'https://www.bbc.com/mundo',
          publishedAt: '',
          isLive: false,
          category: 'Ciencia',
        },
      ];
      setArticles(fallback);
      setSelectedId((prev) => prev ?? fallback[0].id);
      setMode('offline');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadNews();
  }, [settings?.offlineOnlyMode]);

  const active = articles.find((a) => a.id === selectedId) || articles[0];

  const handleWordClick = (raw: string) => {
    const clean = raw.replace(/[¿?¡!.,;:()"'«»]/g, '');
    if (!clean) return;
    setClickedWord(clean);
    speakSpanish(clean, { dialect: profile?.targetDialect, rate: speed });
  };

  const handleSaveWord = async () => {
    if (!clickedWord || !active) return;
    const db = await getDB();
    await db.put('vocabulary', {
      id: generateId('voc'),
      word: clickedWord,
      partOfSpeech: 'noun',
      level: profile?.estimatedLevel || 'B2',
      translations: {
        en: 'Saved from Spanish News',
        tr: 'İspanyolca Haberlerden kaydedildi',
        ar: 'محفوظ من الأخبار الإسبانية',
      },
      examples: [{ es: active.title, en: active.source }],
      synonyms: [],
      antonyms: [],
      register: 'formal',
      fsrsState: 'new',
      stability: 1,
      difficulty: 5,
      reps: 0,
      lapses: 0,
      due: Date.now(),
      reviewHistory: [],
      source: 'listening',
      createdAt: Date.now(),
    });
    setSavedWord(clickedWord);
    await refreshAll();
  };

  const handleMarkRead = async () => {
    if (!active) return;
    await recordActivity({
      module: 'news',
      skill: 'reading',
      minutes: 5,
      score: 100,
      label: `News Reading: ${active.title.slice(0, 32)}...`,
    });
    await refreshAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant={mode === 'live' ? 'olive' : 'ochre'}>
              {mode === 'live' ? (
                <>
                  <Globe className="w-3 h-3" /> Live Verified Feed (BBC Mundo)
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3" /> Offline Curated News Digest
                </>
              )}
            </Badge>
          </div>
          <h2 className="font-display text-2xl font-bold mt-1">Spanish News for Reading</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Read real-world Spanish journalism, click any word to hear &amp; save it, or listen at your own pace.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void loadNews()} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh News
        </Button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Headlines List */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[68vh] overflow-y-auto pr-1">
          {articles.map((art) => (
            <button
              key={art.id}
              onClick={() => {
                setSelectedId(art.id);
                setClickedWord(null);
              }}
              className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                active?.id === art.id
                  ? 'border-terracotta-500 bg-terracotta-100/40 dark:bg-terracotta-500/15'
                  : 'border-[var(--border-soft)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <Badge variant="navy">{art.category}</Badge>
                <span className="text-[11px] text-[var(--text-secondary)]">{art.source}</span>
              </div>
              <div className="font-display font-bold text-sm leading-snug">{art.title}</div>
            </button>
          ))}
        </div>

        {/* Active Article Reader */}
        <div className="lg:col-span-7">
          {active ? (
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant={active.isLive ? 'olive' : 'ochre'}>
                  <Newspaper className="w-3 h-3" /> {active.source}
                </Badge>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Reading audio speed"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
                  >
                    <option value={0.75}>0.75x</option>
                    <option value={0.95}>0.95x</option>
                    <option value={1.15}>1.15x</option>
                  </select>
                  <Button
                    size="sm"
                    onClick={() =>
                      speakSpanish(`${active.title}. ${active.summary}`, {
                        dialect: profile?.targetDialect,
                        rate: speed,
                      })
                    }
                  >
                    <Volume2 className="w-4 h-4" /> Listen
                  </Button>
                </div>
              </div>

              <h3 className="font-display text-2xl font-bold leading-snug">{active.title}</h3>

              <div className="p-4 rounded-2xl bg-[var(--bg-subtle)] leading-relaxed text-base flex flex-wrap gap-x-1.5 gap-y-1">
                {active.summary.split(/\s+/).map((w, i) => (
                  <button
                    key={i}
                    onClick={() => handleWordClick(w)}
                    className="hover:bg-terracotta-500 hover:text-white rounded px-1 transition-colors cursor-pointer"
                  >
                    {w}
                  </button>
                ))}
              </div>

              {clickedWord && (
                <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-soft)] text-sm">
                  <span>
                    Selected: <strong>{clickedWord}</strong>
                  </span>
                  <Button size="sm" variant="secondary" onClick={() => void handleSaveWord()}>
                    <BookmarkPlus className="w-3.5 h-3.5" />{' '}
                    {savedWord === clickedWord ? 'Saved!' : 'Save to Vocabulary'}
                  </Button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-soft)]">
                <Button size="sm" variant="outline" onClick={() => void handleMarkRead()}>
                  <CheckCircle2 className="w-4 h-4" /> Log Reading Session (+5 min)
                </Button>
                {active.url && (
                  <a
                    href={active.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-terracotta-600 dark:text-terracotta-100 hover:underline"
                  >
                    Read full source <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </Card>
          ) : (
            <Card className="text-center py-12 text-sm text-[var(--text-secondary)]">
              Select a Spanish news article to start reading.
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
