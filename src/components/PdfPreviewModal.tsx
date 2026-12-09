import { useEffect, useState } from 'react';
import {
  Download,
  Eye,
  EyeOff,
  Languages,
  Loader2,
  Printer,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import { AppLanguage } from '../types';
import {
  downloadDocumentAsPdf,
  PDF_LOCALE_LABELS,
  PrintableDocument,
} from '../utils/pdfGenerator';

interface PdfPreviewModalProps {
  document: PrintableDocument | null;
  initialShowSolutions?: boolean;
  defaultLanguage?: AppLanguage;
  onClose: () => void;
  onAskGemini?: (questionText: string, subjectTitle: string) => void;
}

const translationCache = new Map<string, PrintableDocument>();

export function PdfPreviewModal({
  document: docData,
  initialShowSolutions = false,
  defaultLanguage = 'en',
  onClose,
  onAskGemini,
}: PdfPreviewModalProps) {
  const [showSolutions, setShowSolutions] = useState(initialShowSolutions);
  const [zoom, setZoom] = useState(100);
  const [pdfLanguage, setPdfLanguage] = useState<AppLanguage>(defaultLanguage);
  const [translatedDoc, setTranslatedDoc] = useState<PrintableDocument | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);

  useEffect(() => {
    setShowSolutions(initialShowSolutions);
    setZoom(100);
    setPdfLanguage(defaultLanguage);
    setTranslatedDoc(null);
    setTranslateError(null);
  }, [docData?.id, initialShowSolutions, defaultLanguage]);

  useEffect(() => {
    if (!docData) return;
    if (pdfLanguage === 'en') {
      setTranslatedDoc(null);
      setTranslateError(null);
      return;
    }

    const cacheKey = `${docData.id}:${pdfLanguage}`;
    const cached = translationCache.get(cacheKey);
    if (cached) {
      setTranslatedDoc(cached);
      setTranslateError(null);
      return;
    }

    let cancelled = false;
    setTranslating(true);
    setTranslateError(null);

    fetch('/api/gemini/translate-paper', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetLanguage: pdfLanguage,
        paper: {
          title: docData.title,
          subtitle: docData.subtitle,
          generalInstructions: docData.generalInstructions,
          sections: docData.sections,
        },
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'Translation unavailable');
        }
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const tr = data?.translated;
        if (tr && tr.title && Array.isArray(tr.sections)) {
          const merged: PrintableDocument = {
            ...docData,
            title: tr.title,
            subtitle: tr.subtitle || docData.subtitle,
            generalInstructions: tr.generalInstructions || docData.generalInstructions,
            sections: tr.sections,
          };
          translationCache.set(cacheKey, merged);
          setTranslatedDoc(merged);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setTranslateError(
          err instanceof Error ? err.message : 'Unable to translate PDF right now.'
        );
      })
      .finally(() => {
        if (!cancelled) setTranslating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [docData, pdfLanguage]);

  useEffect(() => {
    if (!docData) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [docData, onClose]);

  if (!docData) return null;

  const activeDoc = pdfLanguage === 'en' ? docData : translatedDoc || docData;
  const localeLabels = PDF_LOCALE_LABELS[pdfLanguage];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-preview-title"
    >
      <div className="flex flex-col w-full max-w-4xl max-h-[94vh] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
          <div className="min-w-0 flex-1">
            <h2
              id="pdf-preview-title"
              className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              {activeDoc.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
              {activeDoc.totalMarks} {localeLabels.markPlural} · {activeDoc.duration}
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap">
            {/* PDF Language Changer */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
              <Languages className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 shrink-0" />
              <select
                value={pdfLanguage}
                onChange={(e) => setPdfLanguage(e.target.value as AppLanguage)}
                aria-label="PDF Language Changer"
                className="bg-transparent text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option
                    key={opt.code}
                    value={opt.code}
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    {opt.nativeName}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden md:flex items-center border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(80, z - 10))}
                className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="px-2 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200">
                {zoom}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(120, z + 10))}
                className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowSolutions((s) => !s)}
              aria-label={showSolutions ? 'Hide Solutions' : 'Show Solutions'}
              title={showSolutions ? 'Hide Solutions' : 'Show Solutions'}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              {showSolutions ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {showSolutions ? 'Hide Solutions' : 'Show Solutions'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              type="button"
              disabled={translating}
              onClick={() =>
                downloadDocumentAsPdf(activeDoc, showSolutions, pdfLanguage)
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 disabled:opacity-60 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close PDF preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Translation status strip */}
        {translating && (
          <div className="px-4 py-2 bg-sky-50 dark:bg-sky-950/60 border-b border-sky-200 dark:border-sky-800 flex items-center gap-2 text-xs text-sky-800 dark:text-sky-200">
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            <span>Translating full question paper &amp; solutions for PDF preview...</span>
          </div>
        )}
        {translateError && (
          <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200">
            {translateError} (Showing original English paper.)
          </div>
        )}

        {/* Simulated A4 PDF Viewport */}
        <div className="flex-1 overflow-y-auto bg-slate-200/80 dark:bg-slate-950 p-3 sm:p-8">
          <div
            className="printable-paper mx-auto bg-white text-slate-900 rounded-md shadow-md border border-slate-300 p-5 sm:p-10 transition-transform origin-top"
            style={{
              maxWidth: '794px',
              fontSize: `${zoom}%`,
            }}
          >
            {/* Paper Masthead */}
            <div className="border-b-2 border-slate-900 pb-4 mb-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs font-mono text-slate-600 mb-1.5">
                <span>{localeLabels.archiveHeader}</span>
                <span className="tabular-nums">
                  {localeLabels.maxMarks}: {activeDoc.totalMarks} · {localeLabels.timeAllowed}:{' '}
                  {activeDoc.duration}
                </span>
              </div>
              <h3 className="text-lg sm:text-2xl font-bold text-slate-900 leading-snug">
                {activeDoc.title}
              </h3>
              <p className="text-sm text-slate-600 mt-1">{activeDoc.subtitle}</p>
              <p className="text-xs text-slate-500 mt-1">{activeDoc.metaLine}</p>
            </div>

            {/* General Instructions */}
            {activeDoc.generalInstructions.length > 0 && (
              <div className="mb-6 bg-slate-50 border border-slate-200 rounded-md p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  {localeLabels.instructionsHeading}
                </h4>
                <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm text-slate-700">
                  {activeDoc.generalInstructions.map((inst, i) => (
                    <li key={i}>{inst}</li>
                  ))}
                </ol>
              </div>
            )}

            {/* Paper Sections */}
            <div className="space-y-6">
              {activeDoc.sections.map((section, sIdx) => (
                <section key={sIdx} className="space-y-3">
                  <div className="border-b border-slate-200 pb-1.5">
                    <h4 className="text-sm sm:text-base font-bold text-slate-900">
                      {section.sectionTitle}
                    </h4>
                    <p className="text-xs italic text-slate-600">{section.instructions}</p>
                  </div>

                  <div className="space-y-4">
                    {section.questions.map((q) => (
                      <div key={q.qNo} className="text-sm text-slate-800">
                        <div className="flex items-start justify-between gap-4">
                          <p className="leading-relaxed">
                            <span className="font-mono font-semibold mr-2">Q{q.qNo}.</span>
                            {q.prompt}
                          </p>
                          <span className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0 tabular-nums pt-0.5">
                            [{q.marks} {q.marks === 1 ? localeLabels.markSingular : localeLabels.markPlural}]
                          </span>
                        </div>

                        {q.options && q.options.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-4 sm:pl-6 mt-2 text-xs sm:text-sm text-slate-700">
                            {q.options.map((opt, oIdx) => (
                              <div key={oIdx}>
                                <span className="font-mono mr-1.5">
                                  ({String.fromCharCode(97 + oIdx)})
                                </span>
                                {opt}
                              </div>
                            ))}
                          </div>
                        )}

                        {showSolutions && q.solutionHint && (
                          <div className="mt-2.5 ml-3 sm:ml-6 p-3 rounded-md bg-sky-50 border border-sky-200 text-xs sm:text-sm text-slate-800">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="font-semibold text-sky-900">
                                {localeLabels.modelSolutionLabel}
                              </span>
                              {onAskGemini && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onAskGemini(q.prompt, activeDoc.title);
                                  }}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-900 print:hidden"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  <span>Ask Gemini</span>
                                </button>
                              )}
                            </div>
                            <p className="leading-relaxed">{q.solutionHint}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
