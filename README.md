# Español Vivo AI

An immersive, AI-powered Spanish learning web application built with React, TypeScript, Tailwind CSS, IndexedDB, and a secure Node/Express AI proxy. Designed around a Mediterranean aesthetic, it helps A1–C2 learners build natural everyday and professional Spanish fluency—online with Gemini AI or 100% offline.

## Key Features
- **Personal Learning Dashboard**: Dynamic daily plan, CEFR internal estimate, skill indicators, streaks, retention stats, and weakness analysis.
- **AI Spanish Tutor**: Text & voice conversations with 3 correction modes (Immediate, Post-conversation, Fluency), Spain/Latin America dialect awareness, and English/Turkish/Arabic explanations.
- **Virtual Spanish World**: 15 interactive real-life locations (Cafetería, Restaurante, Aeropuerto, Hospital, Oficina, etc.) + custom scenario builder.
- **Daily Spanish Module**: Adaptive daily lessons (10 words, 5 expressions, grammar, listening, speaking, reading, dialogue, challenge, missed-vocab review).
- **Vocabulary Intelligence**: FSRS spaced repetition, EN/TR/AR translations, gender/plural, regional notes, audio TTS, CSV/JSON import & export.
- **Speaking & Pronunciation Lab**: Microphone recording, Spanish STT/TTS, adjustable speed, shadowing, word-diff comparison, and graceful text fallback.
- **Grammar Laboratory**: 12+ interactive lessons from tenses and subjunctive to *ser/estar*, *por/para*, and advanced connectors.
- **Professional & Academic Spanish**: 11 specialized tracks (business, diplomacy, sales, research/PhD) + custom presentation practice.
- **Listening & Reading Studio**: Stories, dialogues, comprehension quizzes, adjustable speed, clickable vocabulary transcripts, and clear AI-fiction vs. real-news distinction.
- **Mistake Intelligence Engine**: 7-category persistent error memory with targeted revision drills.
- **Assessment & Analytics**: Adaptive placement test, weekly/monthly reports, Recharts analytics.

## Installation & Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and optionally add your `GEMINI_API_KEY`:
   ```bash
   cp .env.example .env
   ```
   *(The app runs fully in Offline Mode even without a `GEMINI_API_KEY`.)*

3. **Run in development** (starts both Vite frontend and Express API server):
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   npm run start
   ```

## Deployment
- **Frontend + API**: Deploy the Node/Express server (`server/index.ts`) serving the built `dist/` bundle to Render, Railway, Fly.io, or Cloud Run.
- **Streamlit Community Cloud**:
  1. Push this repository to GitHub.
  2. On [share.streamlit.io](https://share.streamlit.io/), select your repo and set **Main file path** to `streamlit_app.py`.
  3. Optionally add `GEMINI_API_KEY` in **App settings → Secrets** (works in Offline Mode even without a key).
- **Environment**: Set `GEMINI_API_KEY` as a server-side secret. Never expose it in `VITE_*` variables.
- **Optional Supabase**: Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` if you want optional cloud sync.
