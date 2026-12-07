import React, { useState } from 'react';
import {
  Home,
  Sun,
  Moon,
  CalendarDays,
  MessageSquareHeart,
  Globe2,
  BookOpen,
  GraduationCap,
  Mic,
  Headphones,
  Newspaper,
  Briefcase,
  AlertCircle,
  BarChart3,
  Settings,
  Menu,
  X,
  Flame,
  WifiOff,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { NavRoute } from '@/types';
import { cn } from '@/lib/utils';

export const NAV_ITEMS: { id: NavRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'daily', label: 'Daily Spanish', icon: CalendarDays },
  { id: 'tutor', label: 'AI Tutor', icon: MessageSquareHeart },
  { id: 'world', label: 'Virtual World', icon: Globe2 },
  { id: 'vocabulary', label: 'Vocabulary', icon: BookOpen },
  { id: 'grammar', label: 'Grammar', icon: GraduationCap },
  { id: 'speaking', label: 'Speaking', icon: Mic },
  { id: 'listening', label: 'Listening', icon: Headphones },
  { id: 'news', label: 'News & Reading', icon: Newspaper },
  { id: 'professional', label: 'Professional Spanish', icon: Briefcase },
  { id: 'mistakes', label: 'My Mistakes', icon: AlertCircle },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { activeRoute, setActiveRoute, profile, settings, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: NavRoute) => {
    setActiveRoute(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border-soft)] bg-[var(--bg-surface)] z-30">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border-soft)]">
          <div className="h-11 w-14 rounded-xl bg-white p-1 flex items-center justify-center border border-[var(--border-soft)] shadow-xs shrink-0">
            <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Sireen Khemesh Logo" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-base leading-tight truncate">Español Vivo</div>
            <div className="text-[11px] uppercase tracking-widest text-[var(--text-secondary)] truncate">
              AI Fluency Studio
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer text-left',
                  active
                    ? 'bg-terracotta-500 text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                )}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--border-soft)] space-y-3">
          {settings?.offlineOnlyMode && (
            <div className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-ochre-100 text-amber-900 dark:bg-ochre-500/20 dark:text-ochre-100">
              <WifiOff className="w-3.5 h-3.5" />
              <span>Offline Mode Active</span>
            </div>
          )}
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="flex items-center gap-1.5 font-medium">
              <Flame className="w-4 h-4 text-terracotta-500" />
              {profile?.streakDays ?? 1} day streak
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]">
              {profile?.estimatedLevel ?? 'B1'} (Est.)
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[var(--bg-surface)] h-full flex flex-col shadow-xl z-10">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-soft)]">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-12 rounded-xl bg-white p-1 flex items-center justify-center border border-[var(--border-soft)] shrink-0">
                  <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Sireen Khemesh Logo" className="h-full w-full object-contain" />
                </div>
                <span className="font-display font-bold">Español Vivo AI</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left',
                      active
                        ? 'bg-terracotta-500 text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-8 py-3.5 border-b border-[var(--border-soft)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden h-8 w-10 rounded-lg bg-white p-0.5 flex items-center justify-center border border-[var(--border-soft)] shrink-0">
              <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Sireen Khemesh Logo" className="h-full w-full object-contain" />
            </div>
            <h1 className="font-display text-lg sm:text-xl font-semibold tracking-tight">
              {NAV_ITEMS.find((n) => n.id === activeRoute)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-soft)]">
              {profile?.targetDialect === 'spain' ? '🇪🇸 España' : '🌎 Latinoamérica'}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-soft)] uppercase">
              Help: {profile?.supportLanguage ?? 'en'}
            </span>
            <button
              onClick={() => void toggleTheme()}
              aria-label="Toggle color theme"
              className="p-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            >
              {profile?.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-ochre-500" />
              ) : (
                <Moon className="w-4 h-4 text-navy-800" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <footer className="border-t border-[var(--border-soft)] bg-[var(--bg-surface)]/70 py-5 px-4 sm:px-8 text-center text-xs text-[var(--text-secondary)]">
          <div className="max-w-7xl mx-auto flex flex-col items-center gap-1">
            <p className="font-medium text-[var(--text-primary)]">
              Conceived &amp; Directed by Sireen Khemesh
            </p>
            <p>© All rights reserved</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
