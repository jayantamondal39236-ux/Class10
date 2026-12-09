import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { FLASHCARDS } from '../data/flashcards';
import { UITranslations } from '../i18n/translations';
import { FlashcardItem, FlashcardSubject, SubjectFilter } from '../types';

interface FlashcardsSectionProps {
  activeSubject: SubjectFilter;
  searchQuery: string;
  onAskGemini: (questionText: string, deckTitle: string) => void;
  onResetFilters: () => void;
  t: UITranslations;
}

type DeckSubjectFilter = 'All' | FlashcardSubject;
type MasteryFilter = 'all' | 'review';

const DECK_SUBJECT_OPTIONS: DeckSubjectFilter[] = [
  'All',
  'Physical Science',
  'Life Science',
  'History',
];

function isFlashcardSubject(subj: SubjectFilter): subj is FlashcardSubject {
  return (
    subj === 'Physical Science' ||
    subj === 'Life Science' ||
    subj === 'History'
  );
}

export function FlashcardsSection({
  activeSubject,
  searchQuery,
  onAskGemini,
  onResetFilters,
  t,
}: FlashcardsSectionProps) {
  const [deckSubject, setDeckSubject] = useState<DeckSubjectFilter>(() =>
    isFlashcardSubject(activeSubject) ? activeSubject : 'All'
  );
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>('all');
  const [shuffleOrder, setShuffleOrder] = useState<string[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const [masteredIds, setMasteredIds] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = localStorage.getItem('boardprep-flashcards-mastered');
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  // Sync deck subject automatically when user picks Physical Science, Life Science, or History globally
  useEffect(() => {
    if (isFlashcardSubject(activeSubject)) {
      setDeckSubject(activeSubject);
    } else if (activeSubject === 'All Subjects') {
      setDeckSubject('All');
    }
  }, [activeSubject]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'boardprep-flashcards-mastered',
        JSON.stringify(masteredIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [masteredIds]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const subjectCards = useMemo(() => {
    return FLASHCARDS.filter((card) => {
      if (deckSubject !== 'All' && card.subject !== deckSubject) return false;
      if (!normalizedQuery) return true;
      return (
        card.term.toLowerCase().includes(normalizedQuery) ||
        card.chapter.toLowerCase().includes(normalizedQuery) ||
        card.definition.toLowerCase().includes(normalizedQuery) ||
        card.subject.toLowerCase().includes(normalizedQuery) ||
        (card.formulaOrDate?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [deckSubject, normalizedQuery]);

  const activeDeck = useMemo<FlashcardItem[]>(() => {
    const filtered =
      masteryFilter === 'review'
        ? subjectCards.filter((card) => !masteredIds[card.id])
        : subjectCards;

    if (!shuffleOrder) return filtered;

    const orderMap = new Map(shuffleOrder.map((id, idx) => [id, idx]));
    return [...filtered].sort(
      (a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999)
    );
  }, [subjectCards, masteryFilter, masteredIds, shuffleOrder]);

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [deckSubject, masteryFilter, normalizedQuery]);

  const safeIndex =
    activeDeck.length > 0 ? Math.min(currentIndex, activeDeck.length - 1) : 0;
  const currentCard = activeDeck[safeIndex];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (activeDeck.length === 0) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsFlipped(false);
        setCurrentIndex((i) => (i + 1) % activeDeck.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsFlipped(false);
        setCurrentIndex((i) => (i - 1 + activeDeck.length) % activeDeck.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDeck.length]);

  const masteredCountInSubjectDeck = subjectCards.filter(
    (c) => masteredIds[c.id]
  ).length;
  const masteryPct =
    subjectCards.length > 0
      ? Math.round((masteredCountInSubjectDeck / subjectCards.length) * 100)
      : 0;

  const handleShuffle = () => {
    const ids = FLASHCARDS.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffleOrder(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleSetMastery = (cardId: string, mastered: boolean) => {
    setMasteredIds((prev) => ({ ...prev, [cardId]: mastered }));
    setIsFlipped(false);
    if (activeDeck.length > 1) {
      setCurrentIndex((i) => (i + 1) % activeDeck.length);
    }
  };

  const handleResetProgress = () => {
    setMasteredIds({});
    setMasteryFilter('all');
    setShuffleOrder(null);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Mastery Progress */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">
              {t.flashcardsHeading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t.flashcardsSubheading}
            </p>
          </div>

          <div className="shrink-0 min-w-[200px]">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-1.5 tabular-nums">
              <span className="font-medium">{t.flashcardsMastered}</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {masteredCountInSubjectDeck}/{subjectCards.length} ({masteryPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-700 dark:bg-sky-500 transition-[width] duration-300"
                style={{ width: `${masteryPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Deck Toolbar: Subject Tabs + Review Filter + Shuffle/Reset */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100/95 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-800 overflow-x-auto max-w-full"
            role="group"
            aria-label="Filter flashcards by Science or History subject"
          >
            {DECK_SUBJECT_OPTIONS.map((subj) => {
              const active = deckSubject === subj;
              const label =
                subj === 'All' ? t.flashcardsAllDeck : t.subjectLabels[subj];
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setDeckSubject(subj)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100/95 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-800"
              role="group"
              aria-label="Filter cards by mastery status"
            >
              <button
                type="button"
                onClick={() => setMasteryFilter('all')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  masteryFilter === 'all'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {t.flashcardsAllFilter}
              </button>
              <button
                type="button"
                onClick={() => setMasteryFilter('review')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  masteryFilter === 'review'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {t.flashcardsReviewFilter}
              </button>
            </div>

            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5 shrink-0" />
              <span>{t.flashcardsShuffle}</span>
            </button>

            {Object.keys(masteredIds).length > 0 && (
              <button
                type="button"
                onClick={handleResetProgress}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>{t.flashcardsReset}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty State or Active Flashcard Stage */}
      {activeDeck.length === 0 || !currentCard ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-10 text-center space-y-3">
          <Layers className="w-8 h-8 mx-auto text-sky-700 dark:text-sky-400" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {masteryFilter === 'review' && subjectCards.length > 0
              ? 'All terms in this deck are mastered!'
              : 'No matching flashcards found'}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {masteryFilter === 'review' && subjectCards.length > 0
              ? 'Switch back to All Cards to revise them again or reset progress for a fresh sprint.'
              : 'Try clearing your search keywords or switching to All Science & History.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {masteryFilter === 'review' && subjectCards.length > 0 ? (
              <button
                type="button"
                onClick={() => setMasteryFilter('all')}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors"
              >
                {t.flashcardsAllFilter}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDeckSubject('All');
                  setMasteryFilter('all');
                  onResetFilters();
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors"
              >
                {t.clearFilters}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Interactive 3D Flip Card Stage */}
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 px-1 tabular-nums">
              <span className="font-mono font-medium">
                Card {safeIndex + 1} / {activeDeck.length}
              </span>
              {masteredIds[currentCard.id] ? (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.flashcardsMastered}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.flashcardsStillLearning}</span>
                </span>
              )}
            </div>

            <div className="[perspective:1200px]">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setIsFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.code === 'Space') {
                    e.preventDefault();
                    setIsFlipped((f) => !f);
                  }
                }}
                aria-pressed={isFlipped}
                aria-label={`Flashcard: ${currentCard.term}. ${
                  isFlipped ? 'Showing definition' : 'Click to reveal definition'
                }`}
                className={`grid grid-cols-1 w-full cursor-pointer select-none transition-transform duration-300 [transform-style:preserve-3d] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-xl ${
                  isFlipped ? '[transform:rotateY(180deg)]' : ''
                }`}
              >
                {/* Front Face */}
                <div className="col-start-1 row-start-1 [backface-visibility:hidden] min-h-[300px] sm:min-h-[320px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-6 sm:p-8 flex flex-col justify-between shadow-sm">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-sky-700 dark:text-sky-400">
                      {t.subjectLabels[currentCard.subject]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentCard.chapter}</span>
                  </div>

                  <div className="my-6 text-center space-y-3">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                      {currentCard.term}
                    </h3>
                    {currentCard.formulaOrDate && (
                      <p className="font-mono text-xs sm:text-sm text-sky-700 dark:text-sky-300">
                        {currentCard.formulaOrDate}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.flashcardsFlipPrompt}</span>
                  </div>
                </div>

                {/* Back Face */}
                <div className="col-start-1 row-start-1 [backface-visibility:hidden] [transform:rotateY(180deg)] min-h-[300px] sm:min-h-[320px] rounded-xl border border-sky-200 dark:border-sky-800 bg-slate-50/95 dark:bg-slate-900/95 p-6 sm:p-8 flex flex-col justify-between shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-semibold text-sky-700 dark:text-sky-400">
                        {currentCard.term}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{currentCard.chapter}</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAskGemini(
                          `Explain the Class 10 ${currentCard.subject} term "${currentCard.term}" (${currentCard.chapter}) clearly with an example and how to write it for full board-exam marks.`,
                          `${currentCard.subject} Flashcards`
                        );
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:underline whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.flashcardsAskGemini}</span>
                    </button>
                  </div>

                  <div className="my-5 space-y-4">
                    <p className="text-base sm:text-lg text-slate-900 dark:text-slate-100 leading-relaxed">
                      {currentCard.definition}
                    </p>

                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/70 p-3.5 space-y-1">
                      <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                        {t.flashcardsExamTip}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {currentCard.examTip}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                    <span>{t.flashcardsFlipBackPrompt}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Study Action & Navigation Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsFlipped(false);
                    setCurrentIndex(
                      (i) => (i - 1 + activeDeck.length) % activeDeck.length
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.flashcardsPrevious}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsFlipped(false);
                    setCurrentIndex((i) => (i + 1) % activeDeck.length);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <span>{t.flashcardsNext}</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSetMastery(currentCard.id, false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors whitespace-nowrap"
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.flashcardsStillLearning}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSetMastery(currentCard.id, true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.flashcardsMarkMastered}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Deck Overview Quick-Jump Grid */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.flashcardsBrowseDeck}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeDeck.map((card, idx) => {
                const isSelected = idx === safeIndex;
                const isMastered = Boolean(masteredIds[card.id]);
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setIsFlipped(false);
                    }}
                    className={`text-left p-3.5 rounded-xl border transition-colors ${
                      isSelected
                        ? 'border-sky-700 dark:border-sky-500 bg-sky-50/80 dark:bg-sky-950/40'
                        : 'border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 hover:border-sky-500/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span className="truncate">
                        {t.subjectLabels[card.subject]} · {card.chapter}
                      </span>
                      {isMastered ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                      )}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {card.term}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
