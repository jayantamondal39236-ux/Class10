import { useState } from 'react';
import { BookMarked, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { UITranslations } from '../i18n/translations';
import { ImportantQuestion, MarkWeightage } from '../types';

interface ImportantQuestionsSectionProps {
  questions: ImportantQuestion[];
  selectedWeightage: 'All' | MarkWeightage;
  onWeightageChange: (weightage: 'All' | MarkWeightage) => void;
  onAskGemini: (question: ImportantQuestion) => void;
  onResetFilters: () => void;
  t: UITranslations;
}

export function ImportantQuestionsSection({
  questions,
  selectedWeightage,
  onWeightageChange,
  onAskGemini,
  onResetFilters,
  t,
}: ImportantQuestionsSectionProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const weightageFilters: Array<{ label: string; value: 'All' | MarkWeightage }> = [
    { label: t.allMarks, value: 'All' },
    { label: t.oneMarkMcq, value: 1 },
    { label: t.twoMarkShort, value: 2 },
    { label: t.fiveMarkAnalytical, value: 5 },
  ];

  const toggleAnswer = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-5">
      {/* Mark Weightage Segmented Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100/95 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-800 overflow-x-auto max-w-full"
          role="group"
          aria-label="Filter questions by mark weightage"
        >
          {weightageFilters.map((f) => {
            const active = selectedWeightage === f.value;
            return (
              <button
                key={String(f.value)}
                type="button"
                onClick={() => onWeightageChange(f.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          {questions.length} {questions.length === 1 ? 'question' : 'questions'}
        </p>
      </div>

      {questions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-10 text-center">
          <BookMarked className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No important questions match these filters
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Try switching the mark weightage or clearing your search keywords.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => {
            const isOpen = Boolean(expandedIds[q.id]);
            return (
              <article
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5"
              >
                {/* Unboxed metadata header */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold text-sky-700 dark:text-sky-400">
                      {t.subjectLabels[q.subject]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{q.chapter}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                      {q.marks} {q.marks === 1 ? 'Mark' : 'Marks'} ({q.questionType})
                    </span>
                  </div>
                  <span className="text-slate-500 dark:text-slate-400">{q.examFrequency}</span>
                </div>

                {/* Question Prompt */}
                <h3 className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                  {q.question}
                </h3>

                {/* MCQ Options if present */}
                {q.options && q.options.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-sm text-slate-700 dark:text-slate-300">
                    {q.options.map((opt, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-800"
                      >
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 mr-2">
                          ({String.fromCharCode(97 + idx)})
                        </span>
                        {opt}
                      </div>
                    ))}
                  </div>
                )}

                {/* Action Controls */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleAnswer(q.id)}
                    aria-expanded={isOpen}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                  >
                    {isOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                    <span>{isOpen ? t.hideModelAnswer : t.showModelAnswer}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAskGemini(q)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.askGeminiExplain}</span>
                  </button>
                </div>

                {/* Accordion Model Answer */}
                {isOpen && (
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-sm">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400 mb-1">
                        Model Board Answer
                      </p>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        {q.modelAnswer}
                      </p>
                    </div>
                    {q.keyPoints.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Examiner Marking Key Points:
                        </p>
                        <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                          {q.keyPoints.map((pt, idx) => (
                            <li key={idx}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
