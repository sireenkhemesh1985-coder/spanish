import React from 'react';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from '@/context/AppContext';
import { AppShell } from '@/components/layout/AppShell';
import { OnboardingModal } from '@/components/OnboardingModal';
import { HomePage } from '@/pages/HomePage';
import { DailyPage } from '@/pages/DailyPage';
import { TutorPage } from '@/pages/TutorPage';
import { WorldPage } from '@/pages/WorldPage';
import { VocabularyPage } from '@/pages/VocabularyPage';
import { GrammarPage } from '@/pages/GrammarPage';
import { SpeakingPage } from '@/pages/SpeakingPage';
import { ListeningPage } from '@/pages/ListeningPage';
import { NewsPage } from '@/pages/NewsPage';
import { ProfessionalPage } from '@/pages/ProfessionalPage';
import { MistakesPage } from '@/pages/MistakesPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { SettingsPage } from '@/pages/SettingsPage';

function ActiveView() {
  const { ready, activeRoute } = useApp();

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <div className="text-center space-y-2">
          <div className="font-display text-2xl font-bold text-terracotta-500">Español Vivo AI</div>
          <p className="text-sm text-[var(--text-secondary)]">Loading your Spanish studio...</p>
        </div>
      </div>
    );
  }

  return (
    <AppShell>
      <OnboardingModal />
      {activeRoute === 'home' && <HomePage />}
      {activeRoute === 'daily' && <DailyPage />}
      {activeRoute === 'tutor' && <TutorPage />}
      {activeRoute === 'world' && <WorldPage />}
      {activeRoute === 'vocabulary' && <VocabularyPage />}
      {activeRoute === 'grammar' && <GrammarPage />}
      {activeRoute === 'speaking' && <SpeakingPage />}
      {activeRoute === 'listening' && <ListeningPage />}
      {activeRoute === 'news' && <NewsPage />}
      {activeRoute === 'professional' && <ProfessionalPage />}
      {activeRoute === 'mistakes' && <MistakesPage />}
      {activeRoute === 'analytics' && <AnalyticsPage />}
      {activeRoute === 'settings' && <SettingsPage />}
    </AppShell>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <ActiveView />
      </AppProvider>
    </MotionConfig>
  );
}
