import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  ActivityLog,
  AppSettings,
  MistakeRecord,
  NavRoute,
  UserProfile,
  VocabItem,
} from '@/types';
import { ensureSeedData, getDB, saveProfile, saveSettings } from '@/db/database';

interface AppContextValue {
  ready: boolean;
  activeRoute: NavRoute;
  setActiveRoute: (route: NavRoute) => void;
  profile: UserProfile | null;
  settings: AppSettings | null;
  vocab: VocabItem[];
  mistakes: MistakeRecord[];
  activities: ActivityLog[];
  refreshAll: () => Promise<void>;
  updateProfile: (next: UserProfile) => Promise<void>;
  updateSettings: (next: AppSettings) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [activeRoute, setActiveRoute] = useState<NavRoute>('home');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [vocab, setVocab] = useState<VocabItem[]>([]);
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  const refreshAll = useCallback(async () => {
    const { profile: p, settings: s } = await ensureSeedData();
    const db = await getDB();
    const [v, m, a] = await Promise.all([
      db.getAll('vocabulary'),
      db.getAll('mistakes'),
      db.getAll('activities'),
    ]);
    setProfile(p);
    setSettings(s);
    setVocab(v);
    setMistakes(m.sort((x, y) => y.timestamp - x.timestamp));
    setActivities(a.sort((x, y) => y.timestamp - x.timestamp));
    document.documentElement.classList.toggle('dark', p.theme === 'dark');
    setReady(true);
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const updateProfile = useCallback(async (next: UserProfile) => {
    await saveProfile(next);
    setProfile(next);
    document.documentElement.classList.toggle('dark', next.theme === 'dark');
  }, []);

  const updateSettings = useCallback(async (next: AppSettings) => {
    await saveSettings(next);
    setSettings(next);
  }, []);

  const toggleTheme = useCallback(async () => {
    if (!profile) return;
    const nextTheme = profile.theme === 'light' ? 'dark' : 'light';
    await updateProfile({ ...profile, theme: nextTheme });
  }, [profile, updateProfile]);

  return (
    <AppContext.Provider
      value={{
        ready,
        activeRoute,
        setActiveRoute,
        profile,
        settings,
        vocab,
        mistakes,
        activities,
        refreshAll,
        updateProfile,
        updateSettings,
        toggleTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
