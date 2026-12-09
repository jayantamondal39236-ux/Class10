import { Archive, CheckCircle2, Download, FileText } from 'lucide-react';
import { PYQ_YEARS } from '../data/subjects';
import { UITranslations } from '../i18n/translations';
import { PYQPaper } from '../types';
import { downloadDocumentAsPdf, PrintableDocument, pyqToPrintable } from '../utils/pdfGenerator';

interface PyqsSectionProps {
  papers: PYQPaper[];
  selectedYear: 'All' | number;
  onYearChange: (year: 'All' | number) => void;
  onPreview: (doc: PrintableDocument, showSolutions: boolean) => void;
  onResetFilters: () => void;
  t: UITranslations;
}

export function PyqsSection({
  papers,
  selectedYear,
  onYearChange,
  onPreview,
  onResetFilters,
  t,
}: PyqsSectionProps) {
  return (
    <div className="space-y-5">
      {/* Year Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100/95 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-800 overflow-x-auto max-w-full"
          role="group"
          aria-label="Filter PYQs by year"
        >
          <button
            type="button"
            onClick={() => onYearChange('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedYear === 'All'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {t.allYears}
          </button>
          {PYQ_YEARS.map((yr) => {
            const active = selectedYear === yr;
            return (
              <button
                key={yr}
                type="button"
                onClick={() => onYearChange(yr)}
                className={`px-3 py-1.5 text-xs font-mono tabular-nums font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {yr}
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
          <Archive className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No PYQ papers match your selected year & subject
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Switch to All Years or All Subjects to browse the complete 2018–2026 board paper archive.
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
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 overflow-hidden">
          {papers.map((paper) => (
            <div
              key={paper.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums mb-1">
                  <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                    {paper.year}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {t.subjectLabels[paper.subject]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{paper.paperCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {paper.totalMarks} Marks ({paper.duration})
                  </span>
                </div>

                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t.subjectLabels[paper.subject]} — {paper.boardExam} ({paper.year})
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {paper.topicsCovered.join(' · ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onPreview(pyqToPrintable(paper), false)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{t.viewPaper}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onPreview(pyqToPrintable(paper), true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.viewSolutions}</span>
                </button>

                <button
                  type="button"
                  onClick={() => downloadDocumentAsPdf(pyqToPrintable(paper), true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.downloadPdf}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
