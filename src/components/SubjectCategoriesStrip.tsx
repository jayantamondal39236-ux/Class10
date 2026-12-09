import {
  Atom,
  BookOpen,
  Calculator,
  Compass,
  Dna,
  Globe2,
  Landmark,
} from 'lucide-react';
import { IMPORTANT_QUESTIONS } from '../data/importantQuestions';
import { MOCK_TESTS } from '../data/mockTests';
import { PYQ_PAPERS } from '../data/pyqs';
import { SUBJECTS } from '../data/subjects';
import { UITranslations } from '../i18n/translations';
import { SubjectFilter, SubjectName } from '../types';

interface SubjectCategoriesStripProps {
  activeSubject: SubjectFilter;
  onSelectSubject: (subject: SubjectFilter) => void;
  t: UITranslations;
}

const SUBJECT_ICONS: Record<SubjectName, typeof Calculator> = {
  Mathematics: Calculator,
  'Physical Science': Atom,
  'Life Science': Dna,
  History: Landmark,
  Geography: Compass,
  English: BookOpen,
  'First Language': Globe2,
};

export function SubjectCategoriesStrip({
  activeSubject,
  onSelectSubject,
  t,
}: SubjectCategoriesStripProps) {
  return (
    <section className="space-y-3" aria-labelledby="subject-categories-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="subject-categories-heading"
            className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white"
          >
            {t.subjectCategoriesHeading}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {t.subjectCategoriesSubheading}
          </p>
        </div>

        {activeSubject !== 'All Subjects' && (
          <button
            type="button"
            onClick={() => onSelectSubject('All Subjects')}
            className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
          >
            {t.allSubjectsLabel}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {SUBJECTS.map((subj) => {
          const Icon = SUBJECT_ICONS[subj];
          const isActive = activeSubject === subj;
          const mockCount = MOCK_TESTS.filter(
            (m) => m.subject === subj || m.subject === 'Full Syllabus'
          ).length;
          const qCount = IMPORTANT_QUESTIONS.filter((q) => q.subject === subj).length;
          const pyqCount = PYQ_PAPERS.filter((p) => p.subject === subj).length;

          return (
            <button
              key={subj}
              type="button"
              onClick={() =>
                onSelectSubject(isActive ? 'All Subjects' : subj)
              }
              className={`group text-left p-3 rounded-xl border transition-all duration-150 ${
                isActive
                  ? 'bg-sky-700 border-sky-700 text-white shadow-sm -translate-y-0.5'
                  : 'bg-white/92 dark:bg-slate-900/92 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 hover:border-sky-500/60 hover:-translate-y-0.5'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive
                      ? 'text-white'
                      : 'text-sky-700 dark:text-sky-400'
                  }`}
                />
                <span
                  className={`text-[11px] font-mono tabular-nums ${
                    isActive
                      ? 'text-sky-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {mockCount + qCount + pyqCount}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-semibold truncate">
                {t.subjectLabels[subj]}
              </div>
              <div
                className={`text-[11px] mt-0.5 truncate tabular-nums ${
                  isActive
                    ? 'text-sky-100'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {mockCount}M · {qCount}Q · {pyqCount}P
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
