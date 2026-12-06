# Architecture — Español Vivo AI

## 1. High-Level System Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                     Frontend (React + TypeScript + Vite)           │
│  ┌──────────────┐  ┌──────────────────┐  ┌──────────────────────┐  │
│  │ Mediterranean│  │   FSRS Engine    │  │  Web Speech & Audio  │  │
│  │  UI & Motion │  │  & Adaptive Plan │  │  (STT/TTS + Fallback)│  │
│  └──────┬───────┘  └────────┬─────────┘  └──────────┬───────────┘  │
│         │                   │                       │              │
│  ┌──────▼───────────────────▼───────────────────────▼───────────┐  │
│  │              IndexedDB Local Store (idb)                     │  │
│  │  profile · vocabulary · mistakes · scenarios · sessions ·    │  │
│  │  grammarProgress · dailyPlans · assessments · aiUsageLogs    │  │
│  └──────────────────────────┬───────────────────────────────────┘  │
└─────────────────────────────┼──────────────────────────────────────┘
                              │ HTTPS / JSON (API key never in client)
┌─────────────────────────────▼──────────────────────────────────────┐
│                Backend API Proxy (Node + Express)                  │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                AIProviderAdapter Interface                   │  │
│  │   ┌──────────────────────┐    ┌──────────────────────────┐   │  │
│  │   │  GeminiAdapter       │    │  OfflineRuleAdapter      │   │  │
│  │   │  (GEMINI_API_KEY)    │    │  (Zero-key local engine) │   │  │
│  │   └──────────────────────┘    └──────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────────┘  │
│  Optional: Supabase Auth/Sync · Gemini Live WebSocket Bridge       │
└────────────────────────────────────────────────────────────────────┘
```

## 2. Directory Structure
- `src/types/` — Strongly typed domain models (CEFR, Vocabulary, FSRS, Mistakes, Scenarios, Grammar, Analytics, Settings).
- `src/db/` — IndexedDB wrapper (`idb`), schema migrations, seed data loader, and export/import utilities.
- `src/services/`
  - `fsrs.ts` — FSRS-4.5 spaced repetition scheduler.
  - `aiClient.ts` — Frontend client calling `/api/ai/*` with automatic offline fallback, token tracking, and usage-limit enforcement.
  - `speech.ts` — Web Speech API wrapper for Spanish STT (`es-ES`, `es-MX`, `es-AR`, `es-CO`), TTS with speed control, and word-diff comparison.
  - `analytics.ts` — Pure functions computing CEFR estimates, skill scores, streaks, retention, and weakness analysis from real IndexedDB records.
- `src/data/` — Rich seed curriculum: A1–C2 placement test, vocabulary bank (with EN/TR/AR translations), 15 Virtual World locations, 12+ Grammar lessons, 11 Professional paths, Listening/Reading stories & dialogues.
- `src/components/` — Reusable Mediterranean UI primitives, layout shell, audio player, clickable transcript, modals.
- `src/pages/` — 12 primary views matching the main navigation.
- `server/` — Express backend with modular `AIProviderAdapter`, Gemini integration, and cost/token estimation.

## 3. Data & Security Guarantees
- **Zero Client Secrets**: `GEMINI_API_KEY` is read exclusively in `server/`. The frontend only receives AI responses and usage metadata.
- **Offline-First**: Every core learning module works without network or API key using IndexedDB + `OfflineRuleAdapter`.
- **Optional Cloud Sync**: Supabase credentials are optional; when unconfigured, the app operates seamlessly in local-first mode.
