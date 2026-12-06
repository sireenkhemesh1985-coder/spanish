# Implementation Plan — Español Vivo AI

## Phased Delivery Roadmap

### Phase 0: Foundation & Documentation (Current)
- Create `PRD.md`, `IMPLEMENTATION_PLAN.md`, `ARCHITECTURE.md`, `AGENTS.md`, `README.md`, `.env.example`.
- Initialize Vite + React + TypeScript + Tailwind CSS v4 + Motion + Recharts + Lucide Icons + IndexedDB (`idb`) + Express server proxy for Gemini API.

### Phase 1: UI Shell, Navigation, Onboarding & Local Database
- Mediterranean design system tokens (Light & Dark themes: warm ivory, terracotta, deep navy, olive green).
- Responsive App Shell with 12-item navigation (Home, Daily Spanish, AI Tutor, Virtual World, Vocabulary, Grammar, Speaking, Listening, Professional Spanish, My Mistakes, Analytics, Settings).
- IndexedDB schema (`espanol-vivo-db`) storing user profile, onboarding/placement state, vocabulary items (with FSRS state), mistakes, daily lessons, scenario completions, analytics events, AI usage/token logs, and settings.
- Interactive Onboarding & Adaptive Placement Test (A1–C2 estimation) + comprehensive seed content so the app is immediately rich on first launch.
- Home Personal Learning Dashboard calculated dynamically from real IndexedDB activity.

### Phase 2: Daily Spanish, Vocabulary Intelligence & Grammar Laboratory
- **Daily Spanish Module**: Adaptive daily generator (10 words, 5 expressions, 1 grammar topic, listening, speaking, reading, dialogue, challenge, missed-vocab review) avoiding mastered repeats.
- **Vocabulary Intelligence**: Full FSRS v4 scheduler (`stability`, `difficulty`, `reps`, `lapses`, `state`, `due`), EN/TR/AR translations, gender/plural, regional tags, TTS playback, review queue, add/edit/notes, CSV & JSON import/export.
- **Grammar Laboratory**: 12+ interactive grammar modules with contextual explanations, examples, interactive exercises, and targeted mistake-linked revision.

### Phase 3: AI Spanish Tutor & Mistake Intelligence Engine
- **Backend Server (`server/index.ts`)**: Secure Express API (`/api/ai/chat`, `/api/ai/evaluate`, `/api/ai/news`, `/api/health`) using modular `AIProviderAdapter` (`GeminiProvider` with `@google/genai` + `OfflineProvider` fallback). Tracks token usage and estimated cost.
- **AI Spanish Tutor**: Text & voice chat, 3 correction modes (Immediate, After conversation, Fluency), dialect selector (Spain / Latin America), support language selector (EN / TR / AR), save-to-vocabulary action, and mistake-to-exercise generator.
- **Mistake Intelligence Engine**: Categorizes mistakes across 7 dimensions, surfaces recurring patterns, generates targeted revision drills, and tracks resolution trends.

### Phase 4: Virtual Spanish World, Speaking Lab & Listening/Reading Studio
- **Virtual Spanish World**: All 15 locations with rich scenario metadata, AI character personas, difficulty tiers, objectives, unexpected follow-up twists, post-conversation feedback, completion history, and Custom Scenario Creator.
- **Speaking & Pronunciation Lab**: Web Speech API (`SpeechRecognition` & `speechSynthesis`) with adjustable speed, listen-and-repeat, shadowing, word-level target vs. recognized comparison, clear non-diagnostic disclaimer, and graceful text fallback.
- **Listening & Reading Studio**: Curated & AI-generated short stories, dialogues, comprehension quizzes, adjustable audio speed, interactive clickable transcripts (click any word to inspect/save to Vocabulary), and verified news vs. fictional content badges.

### Phase 5: Professional & Academic Spanish, Assessment/Analytics, Settings & PWA
- **Professional & Academic Spanish**: All 11 dedicated paths + custom professional topic presentation practice with AI tutor feedback.
- **Assessment & Analytics**: Weekly assessment, monthly progress report, Recharts visualizations from real activity logs, CEFR progression indicator (labeled as internal estimate).
- **Settings & PWA**: Usage limits, token/cost dashboard, optional Supabase sync configuration, full data deletion, PWA manifest + service worker for offline caching.
- **End-to-End Browser Verification**: Verify all 12 routes, buttons, persistence, mic fallback, responsive layouts, AI error/offline handling via Antigravity browser agent.
