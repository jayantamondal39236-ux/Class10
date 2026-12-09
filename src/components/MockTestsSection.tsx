import { Download, Eye, FileText, Flame, Play, ShieldAlert, Sparkles } from 'lucide-react';
import { UITranslations } from '../i18n/translations';
import { DifficultyFilter, DifficultyLevel, MockTestPaper } from '../types';
import { downloadDocumentAsPdf, mockTestToPrintable, PrintableDocument } from '../utils/pdfGenerator';

interface MockTestsSectionProps {
  papers: MockTestPaper[];
  selectedDifficulty: DifficultyFilter;
  onDifficultyChange: (difficulty: DifficultyFilter) => void;
  bestScores: Record<string, number>;
  onPreview: (doc: PrintableDocument, showSolutions?: boolean) => void;
  onStartQuiz: (paper: MockTestPaper) => void;
  onResetFilters: () => void;
  t: UITranslations;
}

const DIFFICULTY_OPTIONS: DifficultyFilter[] = ['All', 'Easy', 'Normal', 'Hard', 'Nightmare'];

function DifficultyLabel({
  level,
  label,
}: {
  level: DifficultyLevel;
  label: string;
}) {
  if (level === 'Nightmare') {
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-400">
        <Flame className="w-3.5 h-3.5" />
        <span>{label}</span>
      </span>
    );
  }
  if (level === 'Hard') {
    return (
      <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
        <ShieldAlert className="w-3.5 h-3.5" />
        <span>{label}</span>
      </span>
    );
  }
  if (level === 'Easy') {
    return (
      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
        {label}
      </span>
    );
  }
  return <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>;
}

export function MockTestsSection({
  papers,
  selectedDifficulty,
  onDifficultyChange,
  bestScores,
  onPreview,
  onStartQuiz,
  onResetFilters,
  t,
}: MockTestsSectionProps) {
  return (
    <div className="space-y-5">
      {/* Difficulty Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100/95 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-800 overflow-x-auto max-w-full"
          role="group"
          aria-label="Filter mock tests by difficulty"
        >
          {DIFFICULTY_OPTIONS.map((diff) => {
            const active = selectedDifficulty === diff;
            const label =
              diff === 'All' ? t.allDifficulties : t.difficultyLabels[diff];
            return (
              <button
                key={diff}
                type="button"
                onClick={() => onDifficultyChange(diff)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                  active
                    ? diff === 'Nightmare'
                      ? 'bg-rose-700 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {diff === 'Nightmare' && <Flame className="w-3 h-3" />}
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          {papers.length} {papers.length === 1 ? 'paper' : 'papers'}
        </p>
      </div>

      {papers.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-10 text-center">
          <FileText className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No matching mock test papers
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Try changing the difficulty filter or switching back to All Subjects.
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {papers.map((paper) => {
            const best = bestScores[paper.id];
            return (
              <article
                key={paper.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 hover:border-sky-500/60 dark:hover:border-sky-500/50 hover:-translate-y-0.5 transition-all duration-150"
              >
                <div>
                  {/* Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums mb-2">
                    <span className="font-semibold text-sky-700 dark:text-sky-400">
                      {paper.subject === 'Full Syllabus'
                        ? paper.subject
                        : t.subjectLabels[paper.subject]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{paper.totalMarks} Marks</span>
                    <span aria-hidden="true">·</span>
                    <span>{paper.duration}</span>
                    <span aria-hidden="true">·</span>
                    <DifficultyLabel
                      level={paper.difficulty}
                      label={t.difficultyLabels[paper.difficulty]}
                    />
                  </div>

                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {paper.title}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    {paper.syllabusScope}
                  </p>

                  {typeof best === 'number' && (
                    <p className="mt-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 tabular-nums">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Personal Best: {best}%</span>
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => onStartQuiz(paper)}
                    className="flex-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-900/60 transition-colors whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.startQuizBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onPreview(mockTestToPrintable(paper), false)}
                    className="flex-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.previewPdf}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadDocumentAsPdf(mockTestToPrintable(paper), false)}
                    className="flex-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.downloadPdf}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
