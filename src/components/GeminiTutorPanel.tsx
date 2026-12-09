import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  ImagePlus,
  Loader2,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { LANGUAGE_OPTIONS, UITranslations } from '../i18n/translations';
import { AppLanguage, ChatMessage, SubjectFilter } from '../types';
import { MarkdownMessage } from './MarkdownMessage';

interface GeminiTutorPanelProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  activeSubject: SubjectFilter;
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  onSendMessage: (
    text: string,
    image?: { previewUrl: string; mimeType: string; data: string }
  ) => void;
  onClearChat: () => void;
  variant: 'drawer' | 'full';
  onCloseDrawer?: () => void;
  t: UITranslations;
}

const QUICK_PROMPTS = [
  'Explain this step-by-step',
  'Give me 5 practice MCQs on this topic',
  'Summarize this chapter',
  'Common board exam mistakes here',
];

export function GeminiTutorPanel({
  messages,
  isStreaming,
  activeSubject,
  language,
  onLanguageChange,
  onSendMessage,
  onClearChat,
  variant,
  onCloseDrawer,
  t,
}: GeminiTutorPanelProps) {
  const [input, setInput] = useState('');
  const [pendingImage, setPendingImage] = useState<{
    previewUrl: string;
    mimeType: string;
    data: string;
    fileName: string;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const handleImageFile = (file: File) => {
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a PNG, JPG, or WebP image of your question.');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setUploadError('Image must be under 6 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : '';
      if (base64) {
        setPendingImage({
          previewUrl: result,
          mimeType: file.type,
          data: base64,
          fileName: file.name || 'handwritten-problem.png',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          handleImageFile(file);
          break;
        }
      }
    }
  };

  const submitForm = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isStreaming) return;
    const trimmed = input.trim();
    if (!trimmed && !pendingImage) return;

    onSendMessage(
      trimmed || 'Please solve the problem in this uploaded image step-by-step.',
      pendingImage
        ? {
            previewUrl: pendingImage.previewUrl,
            mimeType: pendingImage.mimeType,
            data: pendingImage.data,
          }
        : undefined
    );
    setInput('');
    setPendingImage(null);
    setUploadError(null);
  };

  const handleQuickPrompt = (chipText: string) => {
    if (isStreaming) return;
    const subjectNote =
      activeSubject !== 'All Subjects' ? ` (${activeSubject}, Class 10)` : ' (Class 10)';

    if (input.trim().length > 0) {
      onSendMessage(`${chipText}: ${input.trim()}`);
      setInput('');
      return;
    }

    if (messages.length > 0) {
      onSendMessage(chipText);
      return;
    }

    if (chipText === 'Summarize this chapter') {
      setInput(
        activeSubject !== 'All Subjects'
          ? `Summarize key formulas and exam points for a Class 10 ${activeSubject} chapter: `
          : 'Summarize key concepts and formulas for Class 10 chapter: '
      );
      textareaRef.current?.focus();
      return;
    }

    onSendMessage(`${chipText}${subjectNote}`);
  };

  const handleTranslateLastReply = (targetLang: AppLanguage, promptText: string) => {
    if (isStreaming) return;
    onLanguageChange(targetLang);
    onSendMessage(promptText);
  };

  return (
    <div
      className={`flex flex-col bg-white/95 dark:bg-slate-900/95 ${
        variant === 'full'
          ? 'rounded-xl border border-slate-200 dark:border-slate-800 h-[calc(100vh-13rem)] min-h-[540px]'
          : 'h-full'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-sky-700 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {t.tutorHeaderTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {t.subjectLabels[activeSubject]} · Board Standard
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Quick Reply Language Switcher */}
          <div
            className="inline-flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
            role="group"
            aria-label="Tutor reply language"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {opt.nativeName}
                </button>
              );
            })}
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearChat}
              className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              title="Reset conversation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          {variant === 'drawer' && onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close AI Tutor drawer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-3 py-6">
            <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 flex items-center justify-center mb-3">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.tutorEmptyTitle}
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mt-1.5 leading-relaxed">
              {t.tutorEmptySubtitle}
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isLastCompletedModel =
              msg.role === 'model' &&
              !msg.error &&
              msg.text.length > 0 &&
              index === messages.length - 1 &&
              !isStreaming;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-xl px-3.5 py-2.5 ${
                    msg.role === 'user'
                      ? 'bg-sky-700 text-white'
                      : msg.error
                      ? 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
                      : 'bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {msg.imagePreviewUrl && (
                    <img
                      src={msg.imagePreviewUrl}
                      alt="Uploaded handwritten problem"
                      referrerPolicy="no-referrer"
                      className="max-h-48 rounded-lg mb-2 border border-white/20 object-contain"
                    />
                  )}
                  {msg.role === 'user' ? (
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  ) : msg.text ? (
                    <MarkdownMessage content={msg.text} />
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-1">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Working through the steps...</span>
                    </div>
                  )}
                </div>

                {/* Interactive Follow-Up Actions under latest reply */}
                {isLastCompletedModel && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onSendMessage(
                          'Explain that in even simpler everyday words as if teaching a friend.'
                        )
                      }
                      className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
                    >
                      Explain simpler
                    </button>

                    {language !== 'bn' ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleTranslateLastReply(
                            'bn',
                            'সহজ বাংলায় উপরের উত্তরটি আবার বুঝিয়ে দাও।'
                          )
                        }
                        className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
                      >
                        বাংলায় বুঝুন
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          handleTranslateLastReply(
                            'en',
                            'Explain the same answer again in simple, friendly English.'
                          )
                        }
                        className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
                      >
                        Read in English
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onSendMessage(
                          'Give me 1 quick practice question on this so I can test myself (wait for my answer before revealing the solution).'
                        )
                      }
                      className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 hover:border-sky-500 transition-colors"
                    >
                      Quiz me on this
                    </button>
                  </div>
                )}

                <span className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 px-1 tabular-nums">
                  {msg.role === 'user' ? 'You' : 'Gemini Tutor'} · {msg.timestamp}
                </span>
              </div>
            );
          })
        )}
        <div ref={scrollEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {QUICK_PROMPTS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={isStreaming}
              onClick={() => handleQuickPrompt(chip)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Input Composer */}
      <form
        onSubmit={submitForm}
        className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0"
      >
        {uploadError && (
          <p className="text-xs text-red-600 dark:text-red-400 mb-2">{uploadError}</p>
        )}

        {pendingImage && (
          <div className="mb-2.5 inline-flex items-center gap-2.5 p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            <img
              src={pendingImage.previewUrl}
              alt="Selected problem preview"
              className="w-11 h-11 rounded object-cover border border-slate-200 dark:border-slate-700"
            />
            <div className="min-w-0 max-w-[180px]">
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                {pendingImage.fileName}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Ready to analyze</p>
            </div>
            <button
              type="button"
              onClick={() => setPendingImage(null)}
              className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              aria-label="Remove attached image"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageFile(file);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isStreaming}
            className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-300 hover:border-sky-500 transition-colors shrink-0 disabled:opacity-50"
            title="Upload photo of handwritten question"
            aria-label="Upload photo of handwritten question"
          >
            <ImagePlus className="w-4 h-4" />
          </button>

          <textarea
            ref={textareaRef}
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onPaste={handlePaste}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submitForm();
              }
            }}
            placeholder={t.tutorPlaceholder}
            className="flex-1 resize-none rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-600/30 focus:border-sky-600"
          />

          <button
            type="submit"
            disabled={isStreaming || (!input.trim() && !pendingImage)}
            className="p-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white transition-colors shrink-0"
            aria-label="Send question to Gemini Tutor"
          >
            {isStreaming ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowUp className="w-4 h-4" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
