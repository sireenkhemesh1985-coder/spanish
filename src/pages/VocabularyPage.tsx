import React, { useMemo, useState } from 'react';
import {
  Volume2,
  Plus,
  Download,
  Upload,
  Search,
  RotateCw,
  Trash2,
  Save,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getDB, recordActivity, vocabularyToCSV } from '@/db/database';
import { scheduleFSRS, getMasteryLabel } from '@/services/fsrs';
import { speakSpanish } from '@/services/speech';
import { generateId } from '@/lib/utils';
import type { CEFRLevel, FSRSRating, VocabItem } from '@/types';
import { Card, Badge, Button } from '@/components/ui/Primitives';

export function VocabularyPage() {
  const { vocab, profile, refreshAll } = useApp();
  const [search, setSearch] = useState('');
  const [masteryFilter, setMasteryFilter] = useState<string>('ALL');
  const [mode, setMode] = useState<'browse' | 'review'>('browse');
  const [selectedWord, setSelectedWord] = useState<VocabItem | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  // Review state
  const [revealed, setRevealed] = useState(false);

  // Add form state
  const [newWord, setNewWord] = useState('');
  const [newEn, setNewEn] = useState('');
  const [newTr, setNewTr] = useState('');
  const [newFr, setNewFr] = useState('');
  const [newAr, setNewAr] = useState('');
  const [newLevel, setNewLevel] = useState<CEFRLevel>('B1');
  const [newExample, setNewExample] = useState('');

  const dueCards = useMemo(() => {
    const now = Date.now();
    return vocab.filter((v) => v.due <= now);
  }, [vocab]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vocab.filter((v) => {
      const mLabel = getMasteryLabel(v);
      if (masteryFilter !== 'ALL' && mLabel !== masteryFilter) return false;
      if (!q) return true;
      return (
        v.word.toLowerCase().includes(q) ||
        v.translations.en.toLowerCase().includes(q) ||
        v.translations.tr.toLowerCase().includes(q) ||
        (v.translations.fr || '').toLowerCase().includes(q)
      );
    });
  }, [vocab, search, masteryFilter]);

  const activeReviewCard = dueCards[0];

  const handleRateCard = async (rating: FSRSRating) => {
    if (!activeReviewCard) return;
    const updated = scheduleFSRS(activeReviewCard, rating);
    const db = await getDB();
    await db.put('vocabulary', updated);
    await recordActivity({
      module: 'vocabulary',
      skill: 'reading',
      minutes: 1,
      score: rating >= 3 ? 100 : 50,
      label: `Vocab FSRS: ${activeReviewCard.word}`,
    });
    setRevealed(false);
    await refreshAll();
  };

  const handleSaveNotes = async () => {
    if (!selectedWord) return;
    const db = await getDB();
    const updated = { ...selectedWord, personalNotes: noteDraft };
    await db.put('vocabulary', updated);
    setSelectedWord(updated);
    await refreshAll();
  };

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newEn.trim()) return;
    const db = await getDB();
    const item: VocabItem = {
      id: generateId('voc'),
      word: newWord.trim(),
      partOfSpeech: 'noun',
      level: newLevel,
      translations: {
        en: newEn.trim(),
        tr: newTr.trim() || '—',
        fr: newFr.trim() || '—',
        ar: newAr.trim() || '—',
      },
      examples: newExample.trim() ? [{ es: newExample.trim(), en: newEn.trim() }] : [],
      synonyms: [],
      antonyms: [],
      register: 'neutral',
      fsrsState: 'new',
      stability: 1,
      difficulty: 5,
      reps: 0,
      lapses: 0,
      due: Date.now(),
      reviewHistory: [],
      source: 'manual',
      createdAt: Date.now(),
    };
    await db.put('vocabulary', item);
    setNewWord('');
    setNewEn('');
    setNewTr('');
    setNewFr('');
    setNewAr('');
    setNewExample('');
    setShowAdd(false);
    await refreshAll();
  };

  const handleDeleteWord = async (id: string) => {
    const db = await getDB();
    await db.delete('vocabulary', id);
    if (selectedWord?.id === id) setSelectedWord(null);
    await refreshAll();
  };

  const handleExport = (format: 'csv' | 'json') => {
    const content = format === 'csv' ? vocabularyToCSV(vocab) : JSON.stringify(vocab, null, 2);
    const blob = new Blob([content], { type: format === 'csv' ? 'text/csv' : 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `espanol-vivo-vocabulary.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as VocabItem[];
      if (Array.isArray(parsed)) {
        const db = await getDB();
        for (const item of parsed) {
          if (item.word && item.translations) {
            await db.put('vocabulary', { ...item, id: item.id || generateId('voc') });
          }
        }
        await refreshAll();
      }
    } catch {
      // ignore malformed
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant={mode === 'browse' ? 'primary' : 'outline'}
            onClick={() => setMode('browse')}
          >
            Library ({vocab.length})
          </Button>
          <Button
            variant={mode === 'review' ? 'primary' : 'outline'}
            onClick={() => {
              setMode('review');
              setRevealed(false);
            }}
          >
            <RotateCw className="w-4 h-4" /> FSRS Review ({dueCards.length} due)
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4" /> Add Word
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport('csv')}>
            <Download className="w-4 h-4" /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport('json')}>
            <Download className="w-4 h-4" /> JSON
          </Button>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-xs font-medium cursor-pointer hover:bg-[var(--bg-subtle)]">
            <Upload className="w-3.5 h-3.5" /> Import JSON
            <input type="file" accept=".json" className="hidden" onChange={(e) => void handleImportJSON(e)} />
          </label>
        </div>
      </div>

      {mode === 'review' ? (
        <Card className="max-w-2xl mx-auto p-6 sm:p-8 text-center space-y-6">
          {!activeReviewCard ? (
            <div className="space-y-3 py-6">
              <h2 className="font-display text-2xl font-bold">¡Todo al día!</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                You have reviewed all due FSRS cards for now. Browse your library or add new words from conversations.
              </p>
              <Button onClick={() => setMode('browse')}>Back to Library</Button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <Badge variant="terracotta">{activeReviewCard.level}</Badge>
                <span>{dueCards.length} remaining in queue</span>
              </div>

              <div className="py-6 space-y-3">
                <div className="flex items-center justify-center gap-3">
                  <h2 className="font-display text-3xl sm:text-4xl font-bold">
                    {activeReviewCard.word}
                  </h2>
                  <button
                    onClick={() =>
                      speakSpanish(activeReviewCard.word, { dialect: profile?.targetDialect })
                    }
                    aria-label="Pronounce word"
                    className="p-2.5 rounded-xl bg-[var(--bg-subtle)] text-terracotta-500 cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>
                {activeReviewCard.gender && activeReviewCard.gender !== 'n/a' && (
                  <div className="text-xs text-[var(--text-secondary)]">
                    {activeReviewCard.gender}
                    {activeReviewCard.plural ? ` · plural: ${activeReviewCard.plural}` : ''}
                  </div>
                )}
              </div>

              {!revealed ? (
                <Button size="lg" onClick={() => setRevealed(true)}>
                  Reveal Meaning & Notes
                </Button>
              ) : (
                <div className="space-y-5 text-left border-t border-[var(--border-soft)] pt-5">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                    <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
                      <div className="text-[10px] uppercase font-bold text-[var(--text-secondary)]">English</div>
                      <div className="font-semibold">{activeReviewCard.translations.en}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
                      <div className="text-[10px] uppercase font-bold text-[var(--text-secondary)]">Türkçe</div>
                      <div className="font-semibold">{activeReviewCard.translations.tr}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
                      <div className="text-[10px] uppercase font-bold text-[var(--text-secondary)]">Français</div>
                      <div className="font-semibold">{activeReviewCard.translations.fr || '—'}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
                      <div className="text-[10px] uppercase font-bold text-[var(--text-secondary)]">العربية</div>
                      <div className="font-semibold">{activeReviewCard.translations.ar}</div>
                    </div>
                  </div>

                  {activeReviewCard.examples[0] && (
                    <div className="p-3 rounded-xl border border-[var(--border-soft)] text-sm">
                      <p className="font-medium">{activeReviewCard.examples[0].es}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{activeReviewCard.examples[0].en}</p>
                    </div>
                  )}

                  {activeReviewCard.regionalVariations && (
                    <p className="text-xs text-[var(--text-secondary)]">
                      <strong>Regional Note:</strong> {activeReviewCard.regionalVariations}
                    </p>
                  )}

                  <div className="grid grid-cols-4 gap-2 pt-2">
                    <Button variant="danger" size="sm" onClick={() => void handleRateCard(1)}>
                      Again
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => void handleRateCard(2)}>
                      Hard
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => void handleRateCard(3)}>
                      Good
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => void handleRateCard(4)}>
                      Easy
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Spanish, English, Turkish..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] text-sm"
                />
              </div>
              <select
                value={masteryFilter}
                onChange={(e) => setMasteryFilter(e.target.value)}
                className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2 text-sm"
              >
                <option value="ALL">All Mastery</option>
                <option value="New">New</option>
                <option value="Learning">Learning</option>
                <option value="Familiar">Familiar</option>
                <option value="Mastered">Mastered</option>
              </select>
            </div>

            <div className="space-y-2 max-h-[65vh] overflow-y-auto pr-1">
              {filtered.map((item) => {
                const mastery = getMasteryLabel(item);
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSelectedWord(item);
                      setNoteDraft(item.personalNotes || '');
                    }}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      selectedWord?.id === item.id
                        ? 'border-terracotta-500 bg-terracotta-100/40 dark:bg-terracotta-500/15'
                        : 'border-[var(--border-soft)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-base">{item.word}</span>
                        <Badge variant="navy">{item.level}</Badge>
                        <Badge variant={mastery === 'Mastered' ? 'olive' : 'ochre'}>{mastery}</Badge>
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                        <span className="font-medium text-[var(--text-primary)]/80">EN:</span> {item.translations.en}
                        {' · '}
                        <span className="font-medium text-[var(--text-primary)]/80">TR:</span> {item.translations.tr}
                        {item.translations.fr ? (
                          <>
                            {' · '}
                            <span className="font-medium text-[var(--text-primary)]/80">FR:</span> {item.translations.fr}
                          </>
                        ) : null}
                      </div>
                      {item.examples[0] && (
                        <div className="mt-1.5 text-xs italic text-[var(--text-primary)]/85 border-l-2 border-terracotta-500/50 pl-2">
                          “{item.examples[0].es}”
                          <span className="block not-italic text-[11px] text-[var(--text-secondary)]">
                            {item.examples[0].en}
                          </span>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speakSpanish(item.word, { dialect: profile?.targetDialect });
                      }}
                      aria-label={`Listen to ${item.word}`}
                      className="p-2 rounded-lg hover:bg-[var(--bg-subtle)] text-terracotta-500 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            {selectedWord ? (
              <Card className="space-y-4 sticky top-20">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-2xl font-bold">{selectedWord.word}</h3>
                      <Badge variant="terracotta">{selectedWord.register}</Badge>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {selectedWord.partOfSpeech}
                      {selectedWord.gender && selectedWord.gender !== 'n/a' ? ` · ${selectedWord.gender}` : ''}
                      {selectedWord.plural ? ` · pl: ${selectedWord.plural}` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => void handleDeleteWord(selectedWord.id)}
                    aria-label="Delete word"
                    className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[var(--bg-subtle)]">
                    <div className="font-bold text-[10px] uppercase">EN</div>
                    {selectedWord.translations.en}
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--bg-subtle)]">
                    <div className="font-bold text-[10px] uppercase">TR</div>
                    {selectedWord.translations.tr}
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--bg-subtle)]">
                    <div className="font-bold text-[10px] uppercase">FR</div>
                    {selectedWord.translations.fr || '—'}
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--bg-subtle)]">
                    <div className="font-bold text-[10px] uppercase">AR</div>
                    {selectedWord.translations.ar}
                  </div>
                </div>

                {selectedWord.examples.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold uppercase text-[var(--text-secondary)]">Examples</div>
                    {selectedWord.examples.map((ex, idx) => (
                      <div key={idx} className="text-xs p-2.5 rounded-xl border border-[var(--border-soft)]">
                        <div className="font-medium">{ex.es}</div>
                        <div className="text-[var(--text-secondary)]">{ex.en}</div>
                      </div>
                    ))}
                  </div>
                )}

                {(selectedWord.synonyms.length > 0 || selectedWord.antonyms.length > 0) && (
                  <div className="text-xs space-y-1">
                    {selectedWord.synonyms.length > 0 && (
                      <p><strong>Synonyms:</strong> {selectedWord.synonyms.join(', ')}</p>
                    )}
                    {selectedWord.antonyms.length > 0 && (
                      <p><strong>Antonyms:</strong> {selectedWord.antonyms.join(', ')}</p>
                    )}
                  </div>
                )}

                {selectedWord.regionalVariations && (
                  <p className="text-xs p-2.5 rounded-xl bg-ochre-100/50 dark:bg-ochre-500/10">
                    <strong>Regional:</strong> {selectedWord.regionalVariations}
                  </p>
                )}

                {selectedWord.grammarNotes && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    <strong>Grammar Note:</strong> {selectedWord.grammarNotes}
                  </p>
                )}

                <div className="space-y-1.5 pt-2 border-t border-[var(--border-soft)]">
                  <label className="text-xs font-semibold uppercase text-[var(--text-secondary)]">
                    Personal Notes
                  </label>
                  <textarea
                    rows={2}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Add memory hook or personal example..."
                    className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-2.5 text-xs"
                  />
                  <Button size="sm" onClick={() => void handleSaveNotes()}>
                    <Save className="w-3.5 h-3.5" /> Save Note
                  </Button>
                </div>
              </Card>
            ) : (
              <Card className="text-center py-12 text-sm text-[var(--text-secondary)]">
                Select any word from your personal database to inspect translations, regional nuances, FSRS history, and notes.
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Add Word Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md space-y-4">
            <h3 className="font-display text-xl font-bold">Add Vocabulary Entry</h3>
            <form onSubmit={(e) => void handleAddWord(e)} className="space-y-3">
              <input
                required
                placeholder="Spanish word or expression"
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="English translation"
                value={newEn}
                onChange={(e) => setNewEn(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  placeholder="Turkish (optional)"
                  value={newTr}
                  onChange={(e) => setNewTr(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
                <input
                  placeholder="French (optional)"
                  value={newFr}
                  onChange={(e) => setNewFr(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
                <input
                  placeholder="Arabic (optional)"
                  value={newAr}
                  onChange={(e) => setNewAr(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
                />
              </div>
              <select
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value as CEFRLevel)}
                className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              >
                {(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as CEFRLevel[]).map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <input
                placeholder="Example sentence in Spanish (optional)"
                value={newExample}
                onChange={(e) => setNewExample(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" onClick={() => setShowAdd(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Word</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
