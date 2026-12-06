# AGENTS.md — AI & Engineering Conventions for Español Vivo AI

## Role & Pedagogical Principles
- **Language Focus**: Practical, natural Spanish (Spain `es-ES` & Latin America `es-419`) across A1–C2, emphasizing B1–C2 fluency.
- **Regional Respect**: Never mark valid regional variants (e.g., *vosotros* vs. *ustedes*, *coche* vs. *carro*, *ordenador* vs. *computadora*, *coger* vs. *tomar*) as errors; explain the regional nuance instead.
- **Multilingual Support**: Provide clear explanations in English, Turkish, or Arabic when requested.
- **Honest Assessment**: Always label CEFR levels and proficiency indicators as internal learning estimates, never official certifications. Never present Web Speech recognition confidence as a validated pronunciation score.

## Coding Standards
- **TypeScript Strictness**: Keep types explicit in `src/types/index.ts`. Avoid `any`.
- **Real Data Only**: Never hardcode fake analytics, streaks, or charts. All dashboard and analytics metrics must derive from IndexedDB records.
- **Modular AI Adapters**: All LLM calls go through `server/adapters/AIProviderAdapter.ts`. Never call external AI APIs directly from React components.
- **Graceful Degradation**: Every AI feature and speech feature must have a working offline/text fallback.
- **UI Consistency**: Use the Mediterranean theme tokens (`ivory`, `terracotta`, `navy`, `olive`) defined in `src/index.css`. Support both light and dark modes with accessible contrast.
