import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  BookMarked,
  FileText,
  Languages,
  Layers,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { FlashcardsSection } from './components/FlashcardsSection';
import { GeminiTutorPanel } from './components/GeminiTutorPanel';
import { ImportantQuestionsSection } from './components/ImportantQuestionsSection';
import { Interactive3DBackground } from './components/Interactive3DBackground';
import { InteractiveQuizModal } from './components/InteractiveQuizModal';
import { MockTestsSection } from './components/MockTestsSection';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { PyqsSection } from './components/PyqsSection';
import { SubjectCategoriesStrip } from './components/SubjectCategoriesStrip';
import { IMPORTANT_QUESTIONS } from './data/importantQuestions';
import { MOCK_TESTS } from './data/mockTests';
import { PYQ_PAPERS } from './data/pyqs';
import { SUBJECTS } from './data/subjects';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from './i18n/translations';
import {
  AppLanguage,
  ChatMessage,
  DifficultyFilter,
  ImportantQuestion,
  MainCategory,
  MarkWeightage,
  MockTestPaper,
  SubjectFilter,
} from './types';
import { PrintableDocument } from './utils/pdfGenerator';

const SUBJECT_FILTERS: SubjectFilter[] = ['All Subjects', ...SUBJECTS];

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = localStorage.getItem('boardprep-theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const [language, setLanguage] = useState<AppLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    try {
      const saved = localStorage.getItem('boardprep-lang');
      if (saved === 'en' || saved === 'bn' || saved === 'hi') return saved;
      return 'en';
    } catch {
      return 'en';
    }
  });

  const [activeCategory, setActiveCategory] = useState<MainCategory>('mock-tests');
  const [activeSubject, setActiveSubject] = useState<SubjectFilter>('All Subjects');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWeightage, setSelectedWeightage] = useState<'All' | MarkWeightage>('All');
  const [selectedPyqYear, setSelectedPyqYear] = useState<'All' | number>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyFilter>('All');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tutorDrawerOpen, setTutorDrawerOpen] = useState(false);

  const [previewDoc, setPreviewDoc] = useState<PrintableDocument | null>(null);
  const [previewShowSolutions, setPreviewShowSolutions] = useState(false);
  const [activeQuizPaper, setActiveQuizPaper] = useState<MockTestPaper | null>(null);
  const [bestScores, setBestScores] = useState<Record<string, number>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = localStorage.getItem('boardprep-quiz-scores');
      return saved ? (JSON.parse(saved) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  // Shared Gemini Tutor Session State (persists across drawer and full-page tab)
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const workspaceRef = useRef<HTMLElement>(null);

  const t = TRANSLATIONS[language];

  const categoryTabs: Array<{ id: MainCategory; label: string }> = [
    { id: 'mock-tests', label: t.navMockTests },
    { id: 'important-questions', label: t.navQuestions },
    { id: 'pyqs', label: t.navPyqs },
    { id: 'flashcards', label: t.navFlashcards },
    { id: 'ask-gemini', label: t.navAskGemini },
  ];

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('boardprep-theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage restrictions
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('boardprep-lang', language);
    } catch {
      // Ignore storage restrictions
    }
    document.documentElement.lang = language;
  }, [language]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredMockTests = useMemo(() => {
    return MOCK_TESTS.filter((paper) => {
      const matchesSubject =
        activeSubject === 'All Subjects' ||
        paper.subject === activeSubject ||
        paper.subject === 'Full Syllabus';
      const matchesDifficulty =
        selectedDifficulty === 'All' || paper.difficulty === selectedDifficulty;
      if (!matchesSubject || !matchesDifficulty) return false;
      if (!normalizedQuery) return true;
      return (
        paper.title.toLowerCase().includes(normalizedQuery) ||
        paper.subject.toLowerCase().includes(normalizedQuery) ||
        paper.syllabusScope.toLowerCase().includes(normalizedQuery) ||
        paper.difficulty.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [activeSubject, selectedDifficulty, normalizedQuery]);

  const filteredQuestions = useMemo(() => {
    return IMPORTANT_QUESTIONS.filter((q) => {
      const matchesSubject =
        activeSubject === 'All Subjects' || q.subject === activeSubject;
      const matchesMarks =
        selectedWeightage === 'All' || q.marks === selectedWeightage;
      if (!matchesSubject || !matchesMarks) return false;
      if (!normalizedQuery) return true;
      return (
        q.question.toLowerCase().includes(normalizedQuery) ||
        q.chapter.toLowerCase().includes(normalizedQuery) ||
        q.subject.toLowerCase().includes(normalizedQuery) ||
        q.modelAnswer.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [activeSubject, selectedWeightage, normalizedQuery]);

  const filteredPyqs = useMemo(() => {
    return PYQ_PAPERS.filter((paper) => {
      const matchesSubject =
        activeSubject === 'All Subjects' || paper.subject === activeSubject;
      const matchesYear =
        selectedPyqYear === 'All' || paper.year === selectedPyqYear;
      if (!matchesSubject || !matchesYear) return false;
      if (!normalizedQuery) return true;
      return (
        paper.subject.toLowerCase().includes(normalizedQuery) ||
        String(paper.year).includes(normalizedQuery) ||
        paper.paperCode.toLowerCase().includes(normalizedQuery) ||
        paper.topicsCovered.some((topic) => topic.toLowerCase().includes(normalizedQuery))
      );
    }).sort((a, b) => b.year - a.year);
  }, [activeSubject, selectedPyqYear, normalizedQuery]);

  const jumpToCategory = (category: MainCategory) => {
    setActiveCategory(category);
    setMobileMenuOpen(false);
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectSubjectFromCategory = (subj: SubjectFilter) => {
    setActiveSubject(subj);
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSendMessage = async (
    text: string,
    image?: { previewUrl: string; mimeType: string; data: string }
  ) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: formatTimeNow(),
      imagePreviewUrl: image?.previewUrl,
      imagePayload: image ? { mimeType: image.mimeType, data: image.data } : undefined,
    };

    const assistantMsgId = `model-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantMsgId,
      role: 'model',
      text: '',
      timestamp: formatTimeNow(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages([...nextHistory, placeholderAssistant]);
    setIsStreaming(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectContext:
            activeSubject !== 'All Subjects' ? activeSubject : undefined,
          language,
          messages: nextHistory.map((m) => ({
            role: m.role,
            text: m.text,
            image: m.imagePayload,
          })),
        }),
      });

      if (!response.ok) {
        if (response.status === 404 || response.status === 405) {
          throw new Error(
            'Live Gemini AI Tutor requires the Node backend server (static GitHub Pages hosting supports all Mock Tests, Timed Quizzes, Flashcards, Important Questions, PYQs, and PDF downloads offline).'
          );
        }
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.error || `Request failed with status ${response.status}`
        );
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Unable to read streaming response from server.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulatedText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const event of events) {
          const line = event
            .split('\n')
            .find((l) => l.startsWith('data: '));
          if (!line) continue;

          const payloadStr = line.slice(6);
          try {
            const payload = JSON.parse(payloadStr) as {
              text?: string;
              error?: string;
              done?: boolean;
            };

            if (payload.error) {
              throw new Error(payload.error);
            }

            if (payload.text) {
              accumulatedText += payload.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: accumulatedText } : m
                )
              );
            }
          } catch (parseErr) {
            if (parseErr instanceof Error && parseErr.message !== 'Unexpected end of JSON input') {
              throw parseErr;
            }
          }
        }
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Could not reach Gemini AI Tutor. Please try again.';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                text: `Unable to generate an answer right now: ${errorMessage}`,
                error: true,
              }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleAskGeminiQuestion = (question: ImportantQuestion) => {
    if (activeCategory !== 'ask-gemini') {
      setTutorDrawerOpen(true);
    }
    const optionsPart =
      question.options && question.options.length > 0
        ? `\nOptions:\n${question.options
            .map((o, i) => `(${String.fromCharCode(97 + i)}) ${o}`)
            .join('\n')}`
        : '';

    const prompt = `Explain this Class 10 ${question.subject} (${question.chapter}, ${question.marks} ${
      question.marks === 1 ? 'Mark' : 'Marks'
    }) question step-by-step for board exams:\n\n${question.question}${optionsPart}`;

    handleSendMessage(prompt);
  };

  const handleAskGeminiFromPreview = (questionText: string, paperTitle: string) => {
    if (activeCategory !== 'ask-gemini') {
      setTutorDrawerOpen(true);
    }
    handleSendMessage(
      `From "${paperTitle}", explain how to solve this Class 10 question step-by-step:\n\n${questionText}`
    );
  };

  const handleSaveQuizScore = (paperId: string, pct: number) => {
    setBestScores((prev) => {
      const prevBest = prev[paperId] ?? -1;
      if (pct <= prevBest) return prev;
      const next = { ...prev, [paperId]: pct };
      try {
        localStorage.setItem('boardprep-quiz-scores', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const resetAllFilters = () => {
    setActiveSubject('All Subjects');
    setSearchQuery('');
    setSelectedWeightage('All');
    setSelectedPyqYear('All');
    setSelectedDifficulty('All');
  };

  return (
    <div className="relative min-h-screen flex flex-col text-slate-900 dark:text-slate-100">
      {/* Continuous 3D Interactive WebGL Backdrop & Mouse/Touch FX */}
      <Interactive3DBackground darkMode={darkMode} activeSubject={activeSubject} />

      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-6">
          {/* Zone 1: Single-line Brand Title */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            {t.brandName}
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            className="hidden lg:flex items-center gap-5 text-sm font-medium"
            aria-label="Main Categories"
          >
            {categoryTabs.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => jumpToCategory(tab.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-sky-700 dark:text-sky-400 border-sky-700 dark:border-sky-400'
                      : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Search + Language Selector + Theme Toggle + AI Drawer Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative hidden md:block w-44 xl:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-600/30 focus:border-sky-600"
              />
            </div>

            {/* Language Selector */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              <Languages className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 shrink-0" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                aria-label="Select interface language"
                className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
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

            {/* Light / Dark Mode Switch */}
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0 text-xs font-medium"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden xl:inline">
                {darkMode ? t.lightModeLabel : t.darkModeLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTutorDrawerOpen((open) => !open)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.aiTutorBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu, Search & Language Selector */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
                />
              </div>

              <div className="flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                <Languages className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                  aria-label="Select interface language"
                  className="bg-transparent text-xs font-medium focus:outline-none"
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
            </div>

            <div className="grid grid-cols-2 gap-2">
              {categoryTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => jumpToCategory(tab.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                    activeCategory === tab.id
                      ? 'bg-sky-700 border-sky-700 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Layered Cleanly Over Interactive 3D Backdrop */}
      <main id="top" className="relative z-10 flex-1">
        {/* Hero Welcome Banner */}
        <section className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/75">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400 mb-2">
                  {t.heroEyebrow}
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-tight">
                  {t.heroTitle}
                </h1>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 mt-3 leading-relaxed">
                  {t.heroSubtitle}
                </p>

                {/* Quick-Jump Buttons */}
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => jumpToCategory('mock-tests')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white transition-colors whitespace-nowrap"
                  >
                    <FileText className="w-4 h-4" />
                    <span>{t.jumpMockTests}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => jumpToCategory('important-questions')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                  >
                    <BookMarked className="w-4 h-4" />
                    <span>{t.jumpQuestions}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => jumpToCategory('pyqs')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                  >
                    <Archive className="w-4 h-4" />
                    <span>{t.jumpPyqs}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => jumpToCategory('flashcards')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                  >
                    <Layers className="w-4 h-4" />
                    <span>{t.jumpFlashcards}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => jumpToCategory('ask-gemini')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{t.jumpAskGemini}</span>
                  </button>
                </div>
              </div>

              {/* Clean Tabular Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0 lg:w-80">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 py-3">
                  <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {MOCK_TESTS.length}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t.statMockPdfs}</div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 py-3">
                  <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {IMPORTANT_QUESTIONS.length}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t.statKeyQuestions}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 py-3">
                  <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {PYQ_PAPERS.length}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{t.statBoardPyqs}</div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 py-3">
                  <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {SUBJECTS.length}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t.statCoreSubjects}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dashboard Workspace */}
        <section
          ref={workspaceRef}
          className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6"
        >
          {/* Subject-Wise Categories Interactive Hub */}
          <SubjectCategoriesStrip
            activeSubject={activeSubject}
            onSelectSubject={handleSelectSubjectFromCategory}
            t={t}
          />

          {/* Category Segmented Bar & Subject Filter Pills */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/90 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 overflow-x-auto max-w-full"
                role="tablist"
                aria-label="Study Categories"
              >
                {categoryTabs.map((tab) => {
                  const active = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(tab.id)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {(activeSubject !== 'All Subjects' ||
                searchQuery.trim().length > 0 ||
                selectedDifficulty !== 'All' ||
                selectedWeightage !== 'All' ||
                selectedPyqYear !== 'All') && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="self-start sm:self-auto text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
                >
                  {t.clearFilters}
                </button>
              )}
            </div>

            {/* Subject Filter Bar */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-1"
              role="group"
              aria-label="Filter by Class 10 Subject"
            >
              {SUBJECT_FILTERS.map((subj) => {
                const active = activeSubject === subj;
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setActiveSubject(subj)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-slate-900 dark:bg-sky-700 border-slate-900 dark:border-sky-700 text-white'
                        : 'bg-white/95 dark:bg-slate-900/95 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {t.subjectLabels[subj]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Section Content */}
          {activeCategory === 'mock-tests' && (
            <MockTestsSection
              papers={filteredMockTests}
              selectedDifficulty={selectedDifficulty}
              onDifficultyChange={setSelectedDifficulty}
              bestScores={bestScores}
              onPreview={(doc, showSol = false) => {
                setPreviewDoc(doc);
                setPreviewShowSolutions(showSol);
              }}
              onStartQuiz={(paper) => setActiveQuizPaper(paper)}
              onResetFilters={resetAllFilters}
              t={t}
            />
          )}

          {activeCategory === 'important-questions' && (
            <ImportantQuestionsSection
              questions={filteredQuestions}
              selectedWeightage={selectedWeightage}
              onWeightageChange={setSelectedWeightage}
              onAskGemini={handleAskGeminiQuestion}
              onResetFilters={resetAllFilters}
              t={t}
            />
          )}

          {activeCategory === 'pyqs' && (
            <PyqsSection
              papers={filteredPyqs}
              selectedYear={selectedPyqYear}
              onYearChange={setSelectedPyqYear}
              onPreview={(doc, showSol) => {
                setPreviewDoc(doc);
                setPreviewShowSolutions(showSol);
              }}
              onResetFilters={resetAllFilters}
              t={t}
            />
          )}

          {activeCategory === 'flashcards' && (
            <FlashcardsSection
              activeSubject={activeSubject}
              searchQuery={searchQuery}
              onAskGemini={handleAskGeminiFromPreview}
              onResetFilters={resetAllFilters}
              t={t}
            />
          )}

          {activeCategory === 'ask-gemini' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8">
                <GeminiTutorPanel
                  messages={messages}
                  isStreaming={isStreaming}
                  activeSubject={activeSubject}
                  language={language}
                  onLanguageChange={setLanguage}
                  onSendMessage={handleSendMessage}
                  onClearChat={() => setMessages([])}
                  variant="full"
                  t={t}
                />
              </div>

              <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 space-y-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {t.tutorPromptsHeading}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t.tutorPromptsSubheading}
                  </p>
                </div>

                <div className="space-y-2">
                  {[
                    {
                      subject: 'Mathematics' as const,
                      prompt:
                        'Explain how to find the nature of roots of a quadratic equation using the discriminant, with 2 solved Class 10 examples.',
                    },
                    {
                      subject: 'Physical Science' as const,
                      prompt:
                        'Derive the relation between focal length and radius of curvature of a concave mirror and explain sign convention.',
                    },
                    {
                      subject: 'Life Science' as const,
                      prompt:
                        'Compare Mitosis and Meiosis in a neat Class 10 board-exam comparison table.',
                    },
                    {
                      subject: 'History' as const,
                      prompt:
                        'Summarize the main causes and consequences of the Indigo Revolt (1859–60) in 4 crisp bullet points.',
                    },
                    {
                      subject: 'Geography' as const,
                      prompt:
                        'Explain how altitude, latitude, and monsoon winds control the climate of India.',
                    },
                    {
                      subject: 'English' as const,
                      prompt:
                        'Give me 5 Class 10 voice-change and narration transformation practice questions with answers.',
                    },
                  ].map((item) => (
                    <button
                      key={item.subject}
                      type="button"
                      disabled={isStreaming}
                      onClick={() => handleSendMessage(item.prompt)}
                      className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:border-sky-500 dark:hover:border-sky-500 transition-colors disabled:opacity-50"
                    >
                      <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                        {t.subjectLabels[item.subject]}
                      </div>
                      <div className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                        {item.prompt}
                      </div>
                    </button>
                  ))}
                </div>
              </aside>
            </div>
          )}
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="relative z-10 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {t.brandName} · {t.heroEyebrow}
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => jumpToCategory('mock-tests')}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              {t.navMockTests}
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('important-questions')}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              {t.navQuestions}
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('pyqs')}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              {t.navPyqs}
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('flashcards')}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              {t.navFlashcards}
            </button>
            <button
              type="button"
              onClick={() => setTutorDrawerOpen(true)}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              {t.aiTutorBtn}
            </button>
          </div>
        </div>
      </footer>

      {/* Collapsible Gemini AI Tutor Sidebar Drawer (accessible anywhere) */}
      {tutorDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setTutorDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="relative z-10 w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
            aria-label="Gemini AI Tutor Drawer"
          >
            <GeminiTutorPanel
              messages={messages}
              isStreaming={isStreaming}
              activeSubject={activeSubject}
              language={language}
              onLanguageChange={setLanguage}
              onSendMessage={handleSendMessage}
              onClearChat={() => setMessages([])}
              variant="drawer"
              onCloseDrawer={() => setTutorDrawerOpen(false)}
              t={t}
            />
          </aside>
        </div>
      )}

      {/* PDF Preview Modal */}
      <PdfPreviewModal
        document={previewDoc}
        initialShowSolutions={previewShowSolutions}
        defaultLanguage={language}
        onClose={() => setPreviewDoc(null)}
        onAskGemini={handleAskGeminiFromPreview}
      />

      {/* Interactive Timed Mock Quiz Runner */}
      <InteractiveQuizModal
        paper={activeQuizPaper}
        onClose={() => setActiveQuizPaper(null)}
        onAskGemini={handleAskGeminiFromPreview}
        onSaveScore={handleSaveQuizScore}
      />
    </div>
  );
}
