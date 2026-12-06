import React, { useEffect, useState } from 'react';
import { Trash2, WifiOff, Cpu, ShieldCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { deleteAllUserData, getDB } from '@/db/database';
import type { AIUsageLog, Dialect, SupportLanguage } from '@/types';
import { Card, Badge, Button } from '@/components/ui/Primitives';

export function SettingsPage() {
  const { profile, settings, updateProfile, updateSettings, refreshAll } = useApp();
  const [usageLogs, setUsageLogs] = useState<AIUsageLog[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    void (async () => {
      const db = await getDB();
      const logs = await db.getAll('aiUsageLogs');
      setUsageLogs(logs.sort((a, b) => b.timestamp - a.timestamp));
    })();
  }, []);

  if (!profile || !settings) return null;

  const totalTokens = usageLogs.reduce((s, l) => s + l.promptTokens + l.completionTokens, 0);
  const totalCost = usageLogs.reduce((s, l) => s + l.estimatedCostUsd, 0);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Learning Preferences */}
      <Card className="space-y-4">
        <h2 className="font-display text-xl font-bold">Learning Preferences</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs">
            <span className="font-semibold uppercase text-[var(--text-secondary)]">Display Name</span>
            <input
              value={profile.name}
              onChange={(e) => void updateProfile({ ...profile, name: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold uppercase text-[var(--text-secondary)]">Target Spanish Variety</span>
            <select
              value={profile.targetDialect}
              onChange={(e) => void updateProfile({ ...profile, targetDialect: e.target.value as Dialect })}
              className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            >
              <option value="spain">Spain (Castellano)</option>
              <option value="latam">Latin America</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold uppercase text-[var(--text-secondary)]">Support Language</span>
            <select
              value={profile.supportLanguage}
              onChange={(e) => void updateProfile({ ...profile, supportLanguage: e.target.value as SupportLanguage })}
              className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            >
              <option value="en">English</option>
              <option value="tr">Türkçe</option>
              <option value="ar">العربية</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold uppercase text-[var(--text-secondary)]">Daily Token Limit</span>
            <input
              type="number"
              value={settings.dailyTokenLimit}
              onChange={(e) => void updateSettings({ ...settings, dailyTokenLimit: Number(e.target.value) || 50000 })}
              className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-4 pt-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={settings.offlineOnlyMode}
              onChange={(e) => void updateSettings({ ...settings, offlineOnlyMode: e.target.checked })}
              className="accent-terracotta-500"
            />
            <WifiOff className="w-4 h-4 text-ochre-500" /> Force Offline Learning Mode (No AI API calls)
          </label>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={settings.micEnabled}
              onChange={(e) => void updateSettings({ ...settings, micEnabled: e.target.checked })}
              className="accent-terracotta-500"
            />
            Enable Microphone for Speaking Practice
          </label>
        </div>
      </Card>

      {/* AI Usage & Cost Control */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold flex items-center gap-2">
            <Cpu className="w-4 h-4 text-terracotta-500" /> AI Token & Estimated Cost Tracking
          </h3>
          <Badge variant="olive">Server-side API Key Protected</Badge>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
            <div className="text-xs text-[var(--text-secondary)]">Total Requests</div>
            <div className="font-display text-xl font-bold">{usageLogs.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
            <div className="text-xs text-[var(--text-secondary)]">Total Tokens</div>
            <div className="font-display text-xl font-bold">{totalTokens.toLocaleString()}</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
            <div className="text-xs text-[var(--text-secondary)]">Estimated API Cost</div>
            <div className="font-display text-xl font-bold">${totalCost.toFixed(4)}</div>
          </div>
        </div>
      </Card>

      {/* Optional Cloud Sync & Data Deletion */}
      <Card className="space-y-4">
        <h3 className="font-display text-lg font-semibold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-olive-500" /> Data Management
        </h3>
        <p className="text-xs text-[var(--text-secondary)]">
          All learning progress is stored locally in your browser’s IndexedDB. You can export your vocabulary from the Vocabulary tab or reset all local data below.
        </p>

        {!confirmDelete ? (
          <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="w-4 h-4" /> Delete All Local User Data
          </Button>
        ) : (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-red-50 dark:bg-red-500/10">
            <span className="text-xs font-medium text-red-700 dark:text-red-200">
              Are you sure? This clears all vocabulary, mistakes, and progress.
            </span>
            <Button
              variant="danger"
              size="sm"
              onClick={async () => {
                await deleteAllUserData();
                setConfirmDelete(false);
                await refreshAll();
              }}
            >
              Confirm Reset
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
