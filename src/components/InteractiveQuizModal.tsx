import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { MockTestPaper } from '../types';

interface InteractiveQuizModalProps {
  paper: MockTestPaper | null;
  onClose: () => void;
  onAskGemini: (questionText: string, paperTitle: string) => void;
  onSaveScore: (paperId: string, pct: number) => void;
}

interface FlatQuestion {
  qNo: string;
  sectionTitle: string;
  prompt: string;
  marks: number;
  options?: string[];
  correctOptionIndex?: number;
  solutionHint?: string;
}

export function InteractiveQuizModal({
  paper,
  onClose,
  onAskGemini,
  onSaveScore,
}: InteractiveQuizModalProps) {
  const flatQuestions = useMemo<FlatQuestion[]>(() => {
    if (!paper) return [];
    return paper.sections.flatMap((sec) =>
      sec.questions.map((q) => ({
        ...q,
        sectionTitle: sec.sectionTitle,
      }))
    );
  }, [paper]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({});
  const [selfEvaluations, setSelfEvaluations] = useState<Record<number, boolean>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!paper) return;
    setCurrentIdx(0);
    setSelectedOptions({});
    setSelfEvaluations({});
    setRevealedAnswers({});
    setSubmitted(false);
    setSecondsLeft(Math.max(180, flatQuestions.length * 120));
  }, [paper?.id, flatQuestions.length]);

  useEffect(() => {
    if (!paper || submitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paper, submitted]);

  useEffect(() => {
    if (!paper) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paper, onClose]);

  if (!paper || flatQuestions.length === 0) return null;

  const currentQ = flatQuestions[currentIdx];
  const isMcq = Boolean(currentQ.options && currentQ.options.length > 0);
  const chosenOpt = selectedOptions[currentIdx];
  const isRevealed = submitted || Boolean(revealedAnswers[currentIdx]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const computeScore = () => {
    let earned = 0;
    let total = 0;
    flatQuestions.forEach((q, idx) => {
      total += q.marks;
      if (q.options && typeof q.correctOptionIndex === 'number') {
        if (selectedOptions[idx] === q.correctOptionIndex) earned += q.marks;
      } else if (selfEvaluations[idx]) {
        earned += q.marks;
      }
    });
    const pct = total > 0 ? Math.round((earned / total) * 100) : 0;
    return { earned, total, pct };
  };

  const handleFinishTest = () => {
    setSubmitted(true);
    const { pct } = computeScore();
    onSaveScore(paper.id, pct);
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOptions({});
    setSelfEvaluations({});
    setRevealedAnswers({});
    setSubmitted(false);
    setSecondsLeft(Math.max(180, flatQuestions.length * 120));
  };

  const scoreSummary = computeScore();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
    >
      <div className="flex flex-col w-full max-w-3xl max-h-[94vh] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-sky-700 dark:text-sky-400">
                {paper.subject}
              </span>
              <span aria-hidden="true">·</span>
              <span>{paper.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Q{currentIdx + 1}/{flatQuestions.length}
              </span>
            </div>
            <h2
              id="quiz-modal-title"
              className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate mt-0.5"
            >
              {paper.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono tabular-nums text-slate-800 dark:text-slate-100">
              <Clock className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close interactive quiz"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Question Palette Strip */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto bg-white dark:bg-slate-900">
          {flatQuestions.map((q, idx) => {
            const isCurrent = idx === currentIdx;
            const answered =
              selectedOptions[idx] !== undefined || selfEvaluations[idx] !== undefined;
            const isCorrect =
              submitted &&
              ((q.options &&
                typeof q.correctOptionIndex === 'number' &&
                selectedOptions[idx] === q.correctOptionIndex) ||
                (!q.options && selfEvaluations[idx] === true));

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md border transition-colors shrink-0 ${
                  isCurrent
                    ? 'bg-sky-700 border-sky-700 text-white'
                    : submitted
                    ? isCorrect
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                      : 'bg-red-50 dark:bg-red-950/50 border-red-300 text-red-800 dark:text-red-200'
                    : answered
                    ? 'bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                Q{q.qNo}
              </button>
            );
          })}
        </div>

        {/* Main Question / Score Stage */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {submitted && (
            <div className="rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-sky-700 text-white flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Test Completed — {scoreSummary.pct}% Score
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    Earned {scoreSummary.earned} out of {scoreSummary.total} marks across{' '}
                    {flatQuestions.length} questions
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry Test</span>
              </button>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{currentQ.sectionTitle}</span>
              <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                [{currentQ.marks} {currentQ.marks === 1 ? 'Mark' : 'Marks'}]
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
              <span className="font-mono font-semibold mr-2">Q{currentQ.qNo}.</span>
              {currentQ.prompt}
            </h3>

            {isMcq && currentQ.options ? (
              <div className="space-y-2.5">
                {currentQ.options.map((opt, oIdx) => {
                  const isSelected = chosenOpt === oIdx;
                  const isCorrectOpt = currentQ.correctOptionIndex === oIdx;

                  let stateClasses =
                    'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-sky-500 text-slate-800 dark:text-slate-200';
                  if (isRevealed) {
                    if (isCorrectOpt) {
                      stateClasses =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100';
                    } else if (isSelected && !isCorrectOpt) {
                      stateClasses =
                        'border-red-500 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-100';
                    }
                  } else if (isSelected) {
                    stateClasses =
                      'border-sky-700 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-100';
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() =>
                        setSelectedOptions((prev) => ({ ...prev, [currentIdx]: oIdx }))
                      }
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm flex items-center justify-between gap-3 transition-colors ${stateClasses}`}
                    >
                      <span>
                        <span className="font-mono text-xs mr-2.5 opacity-75">
                          ({String.fromCharCode(97 + oIdx)})
                        </span>
                        {opt}
                      </span>
                      {isRevealed && isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {isRevealed && isSelected && !isCorrectOpt && (
                        <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Write or work out your solution on paper, then reveal the model answer to
                  self-check your steps.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedAnswers((prev) => ({
                        ...prev,
                        [currentIdx]: !prev[currentIdx],
                      }))
                    }
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    {isRevealed ? 'Hide Solution Check' : 'Reveal Solution Check'}
                  </button>

                  {isRevealed && !submitted && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setSelfEvaluations((prev) => ({ ...prev, [currentIdx]: true }))
                        }
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          selfEvaluations[currentIdx] === true
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Solved Correctly
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSelfEvaluations((prev) => ({ ...prev, [currentIdx]: false }))
                        }
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          selfEvaluations[currentIdx] === false
                            ? 'bg-amber-600 border-amber-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Needs Review
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Instant Solution Hint & Ask Gemini */}
            {isRevealed && currentQ.solutionHint && (
              <div className="rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/30 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                    Explanation
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onAskGemini(currentQ.prompt, paper.title);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:underline"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ask Gemini to Explain</span>
                  </button>
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {currentQ.solutionHint}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={currentIdx === flatQuestions.length - 1}
              onClick={() =>
                setCurrentIdx((i) => Math.min(flatQuestions.length - 1, i + 1))
              }
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!submitted && isMcq && chosenOpt !== undefined && (
              <button
                type="button"
                onClick={() =>
                  setRevealedAnswers((prev) => ({ ...prev, [currentIdx]: true }))
                }
                className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300"
              >
                Check Answer
              </button>
            )}

            {!submitted && (
              <button
                type="button"
                onClick={handleFinishTest}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors"
              >
                Finish &amp; Score
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
