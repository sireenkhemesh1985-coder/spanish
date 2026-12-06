# Español Vivo AI — Product Requirements Document (PRD)

## 1. Vision & Primary Objective
**Español Vivo AI** is an immersive, AI-powered Spanish learning web application focused on practical everyday communication and developing natural Spanish fluency across CEFR levels **A1, A2, B1, B2, C1, and C2**, with particular emphasis on intermediate and advanced learners (B1–C2).

Rather than passive flashcards or repetitive drills, the platform immerses the learner in real-life situations, adaptive AI tutoring, regional variety awareness (Spain & Latin America), and persistent mistake intelligence—while remaining 100% functional in **offline mode** without requiring an AI API key.

## 2. Target Audience & Personalization
- **Learners**: A1–C2 Spanish learners, especially intermediate/advanced learners aiming for natural fluency, professional communication, and regional nuance.
- **Support Languages**: Explanations available in **English**, **Turkish**, and **Arabic** on request.
- **Regional Varieties**: Spain (`es-ES`) and Latin America (`es-419` / `es-MX`, `es-AR`, `es-CO`), distinguishing true grammatical errors from valid regional expressions.

## 3. Core Modules & Requirements
1. **Personal Learning Dashboard (`Home`)**:
   - Daily personalized learning plan & configurable daily duration (10–60 min).
   - Current estimated CEFR level (explicitly labeled as an internal estimate, not an official certification).
   - Skill indicators: Speaking, Listening, Reading, Writing, Grammar.
   - Daily & weekly learning goals, streaks, achievements, vocabulary retention stats, weakness analysis, recommended next activities, "Continue previous lesson", and Daily Spanish expression, idiom & verb.
   - All metrics computed from actual IndexedDB user activity.
2. **AI Spanish Tutor (`AI Tutor`)**:
   - Text and voice conversation adapting to CEFR level and recurring difficulties.
   - Three correction modes:
     1. **Immediate corrections**
     2. **Corrections after the conversation**
     3. **Fluency mode (minimal interruption)**
   - Distinguishes actual mistakes from valid regional expressions (Spain vs. LatAm).
   - Explains formal vs. informal usage and difficult concepts in English, Turkish, or Arabic.
   - Generates personalized exercises from past mistakes and lets users save words directly to Vocabulary.
3. **Virtual Spanish World (`Virtual World`)**:
   - 15 interactive scenario locations: Cafetería, Restaurante, Supermercado, Aeropuerto, Hotel, Hospital, Farmacia, Universidad, Oficina, Banco, Estación de tren, Centro comercial, Gimnasio, Taller mecánico, Reunión de amigos.
   - AI characters, voice & text interaction, difficulty levels, relevant vocabulary, conversation objectives, unexpected follow-up twists, post-conversation feedback, completion history, and **custom scenario builder**.
4. **Daily Spanish Module (`Daily Spanish`)**:
   - Adaptive daily lesson generated from user performance: 10 useful words, 5 everyday expressions, 1 grammar topic, 1 listening exercise, 1 speaking exercise, 1 short reading, 1 real-life dialogue, 1 daily challenge, plus revision of previously missed vocabulary (avoiding mastered repeats).
5. **Vocabulary Intelligence (`Vocabulary`)**:
   - Personal database with Spanish word/expression, English/Turkish/Arabic translations, gender & plural forms, audio pronunciation, example sentences, synonyms/antonyms, formal/informal usage, regional variations, grammar notes, personal notes, mastery status, and review history.
   - **FSRS (Free Spaced Repetition Scheduler)** algorithm for optimal review scheduling.
   - Auto-save from conversations, CSV/JSON import & export.
6. **Speaking & Pronunciation Laboratory (`Speaking`)**:
   - Microphone recording, Spanish Speech-to-Text (Web Speech API / server fallback), Text-to-Speech playback with adjustable speed (0.6x–1.4x), listen-and-repeat, shadowing exercises, conversation transcription, and target-vs-recognized word diffing.
   - Never presents speech-recognition confidence as a scientifically validated pronunciation score; provides graceful text fallback when mic/speech APIs are unavailable.
7. **Grammar Laboratory (`Grammar`)**:
   - Interactive lessons covering Present/Past/Future, Pretérito perfecto, Pretérito indefinido, Pretérito imperfecto, Subjunctive, Conditional, Ser vs. Estar, Por vs. Para, Direct/Indirect object pronouns, Reflexive verbs, Connectors & discourse markers, and Advanced sentence structures.
8. **Professional & Academic Spanish (`Professional Spanish`)**:
   - Dedicated paths for Business meetings, International relations, Sales & marketing, Negotiations, Distributor communication, Professional emails, Conferences & exhibitions, Scientific discussions, Academic presentations, University communication, and Research/PhD vocabulary, plus custom topic presentation practice.
9. **Listening & Reading Studio (`Listening`)**:
   - AI-generated & curated short stories, everyday conversations, listening comprehension tests, adjustable audio speed, interactive transcripts with clickable vocabulary, reading comprehension questions, and Spanish news discussions (clearly distinguishing fictional AI-generated content from verified real news).
10. **Mistake Intelligence Engine (`My Mistakes`)**:
    - Persistent memory categorizing mistakes into Grammar, Vocabulary, Verb conjugation, Gender agreement, Sentence construction, Comprehension, and Natural expression. Identifies recurring patterns, generates targeted revision drills, and tracks improvement over time.
11. **Assessment & Analytics (`Analytics`)**:
    - Initial adaptive placement test, weekly assessments, monthly progress reports, skill analytics, vocabulary mastery, learning time, conversation participation, scenario completion, mistake trends, and estimated CEFR progression (clearly labeled as internal estimates).
12. **Settings, Data & Cost Control (`Settings`)**:
    - Light/dark theme, target dialect, support language (EN/TR/AR), mic permissions, AI usage limits, token/cost tracking, optional Supabase sync, offline mode toggle, CSV/JSON export/import, and full user data deletion.

## 4. Non-Functional Requirements
- **Design**: Mediterranean-inspired palette (warm ivory, terracotta, deep navy, olive green), refined typography, smooth motion, responsive desktop & mobile layouts, WCAG AA contrast & keyboard navigation.
- **Security**: API keys stored server-side only; modular AI provider adapter pattern (`GeminiAdapter`, `OfflineRuleAdapter`, extensible for future providers).
- **Reliability**: Full offline-first IndexedDB persistence and PWA installability.
