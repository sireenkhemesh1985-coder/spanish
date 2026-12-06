import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GeminiAdapter } from './adapters/GeminiAdapter.js';
import { OfflineAdapter } from './adapters/OfflineAdapter.js';
import type { AIChatRequest } from './adapters/AIProviderAdapter.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const geminiAdapter = new GeminiAdapter();
const offlineAdapter = new OfflineAdapter();

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: geminiAdapter.isAvailable(),
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    dailyTokenLimit: Number(process.env.AI_DAILY_TOKEN_LIMIT) || 100000,
  });
});

interface NewsArticleItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  isLive: boolean;
  category: string;
}

const CURATED_OFFLINE_NEWS: NewsArticleItem[] = [
  {
    id: 'news_offline_1',
    title: 'España impulsa nuevas rutas ferroviarias sostenibles entre ciudades medianas',
    summary:
      'El Ministerio de Transportes ha presentado un plan para modernizar las conexiones regionales de tren durante los próximos cinco años. El objetivo principal es reducir las emisiones del transporte interurbano y facilitar los desplazamientos diarios de miles de trabajadores y estudiantes.',
    source: 'Español Vivo Curated Digest (Offline Cache)',
    url: 'https://www.rtve.es/noticias/',
    publishedAt: new Date().toISOString(),
    isLive: false,
    category: 'Sociedad',
  },
  {
    id: 'news_offline_2',
    title: 'La ciencia en español gana presencia en revistas internacionales de investigación',
    summary:
      'Universidades de España, México, Colombia y Argentina colaboran en una iniciativa abierta para difundir estudios científicos en español junto con resúmenes técnicos. Los investigadores destacan que compartir el conocimiento en la lengua materna fortalece la divulgación pública.',
    source: 'Español Vivo Curated Digest (Offline Cache)',
    url: 'https://www.bbc.com/mundo',
    publishedAt: new Date().toISOString(),
    isLive: false,
    category: 'Ciencia',
  },
  {
    id: 'news_offline_3',
    title: 'El comercio electrónico transfronterizo crece un 18 % en América Latina',
    summary:
      'Un informe reciente señala que las pequeñas y medianas empresas están aprovechando las plataformas digitales para exportar productos artesanales y servicios profesionales a nuevos mercados regionales, superando barreras logísticas tradicionales.',
    source: 'Español Vivo Curated Digest (Offline Cache)',
    url: 'https://www.bbc.com/mundo',
    publishedAt: new Date().toISOString(),
    isLive: false,
    category: 'Economía',
  },
];

function parseRssItems(xml: string, sourceName: string, category: string): NewsArticleItem[] {
  const items: NewsArticleItem[] = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  for (let i = 0; i < Math.min(6, itemMatches.length); i++) {
    const block = itemMatches[i];
    const extract = (tag: string) => {
      const m = block.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
      return m ? m[1].replace(/<[^>]+>/g, '').trim() : '';
    };
    const title = extract('title');
    const summary = extract('description');
    const url = extract('link');
    const pubDate = extract('pubDate') || new Date().toISOString();
    if (title && summary) {
      items.push({
        id: `live_${i}_${Date.now()}`,
        title,
        summary,
        source: sourceName,
        url,
        publishedAt: pubDate,
        isLive: true,
        category,
      });
    }
  }
  return items;
}

app.get('/api/news', async (req, res) => {
  const offline = req.query.offline === 'true';
  if (offline) {
    res.json({ articles: CURATED_OFFLINE_NEWS, mode: 'offline' });
    return;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const response = await fetch('https://feeds.bbci.co.uk/mundo/rss.xml', {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const xml = await response.text();
    const parsed = parseRssItems(xml, 'BBC News Mundo', 'Actualidad');
    if (parsed.length > 0) {
      res.json({ articles: parsed, mode: 'live' });
      return;
    }
  } catch {
    // Graceful fallback when offline or feed unreachable
  }

  res.json({ articles: CURATED_OFFLINE_NEWS, mode: 'offline' });
});

app.post('/api/ai/chat', async (req, res) => {
  const body = req.body as AIChatRequest & { forceOffline?: boolean };

  if (!body?.message || typeof body.message !== 'string') {
    res.status(400).json({ error: 'Message is required.' });
    return;
  }

  try {
    if (!body.forceOffline && geminiAdapter.isAvailable()) {
      const result = await geminiAdapter.chat(body);
      res.json(result);
      return;
    }
    const fallback = await offlineAdapter.chat(body);
    res.json(fallback);
  } catch (err) {
    console.error('[AI Proxy Error]', err);
    // Graceful fallback to OfflineAdapter if Gemini fails (quota, network, etc.)
    const fallback = await offlineAdapter.chat(body);
    res.json({
      ...fallback,
      warning: 'Gemini API unavailable; responded using Offline Pedagogical Engine.',
    });
  }
});

// Serve built frontend in production
if (process.env.NODE_ENV === 'production') {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const distDir = path.resolve(__dirname, '../dist');
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(port, () => {
  console.log(`[Español Vivo API] running on http://localhost:${port} (Gemini configured: ${geminiAdapter.isAvailable()})`);
});
