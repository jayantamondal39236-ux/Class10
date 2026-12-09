import { AppLanguage, DifficultyLevel, SubjectFilter } from '../types';

export interface LanguageOption {
  code: AppLanguage;
  nativeName: string;
  englishName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
];

export interface UITranslations {
  brandName: string;
  navMockTests: string;
  navQuestions: string;
  navPyqs: string;
  navFlashcards: string;
  navAskGemini: string;
  searchPlaceholder: string;
  aiTutorBtn: string;
  lightModeLabel: string;
  darkModeLabel: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  jumpMockTests: string;
  jumpQuestions: string;
  jumpPyqs: string;
  jumpFlashcards: string;
  jumpAskGemini: string;
  statMockPdfs: string;
  statKeyQuestions: string;
  statBoardPyqs: string;
  statCoreSubjects: string;
  subjectCategoriesHeading: string;
  subjectCategoriesSubheading: string;
  allSubjectsLabel: string;
  clearFilters: string;
  previewPdf: string;
  downloadPdf: string;
  startQuizBtn: string;
  allDifficulties: string;
  difficultyLabels: Record<DifficultyLevel, string>;
  pdfLanguageLabel: string;
  showModelAnswer: string;
  hideModelAnswer: string;
  askGeminiExplain: string;
  viewPaper: string;
  viewSolutions: string;
  allMarks: string;
  oneMarkMcq: string;
  twoMarkShort: string;
  fiveMarkAnalytical: string;
  allYears: string;
  tutorHeaderTitle: string;
  tutorEmptyTitle: string;
  tutorEmptySubtitle: string;
  tutorPlaceholder: string;
  tutorPromptsHeading: string;
  tutorPromptsSubheading: string;
  flashcardsHeading: string;
  flashcardsSubheading: string;
  flashcardsAllDeck: string;
  flashcardsAllFilter: string;
  flashcardsReviewFilter: string;
  flashcardsShuffle: string;
  flashcardsReset: string;
  flashcardsFlipPrompt: string;
  flashcardsFlipBackPrompt: string;
  flashcardsMastered: string;
  flashcardsStillLearning: string;
  flashcardsMarkMastered: string;
  flashcardsExamTip: string;
  flashcardsPrevious: string;
  flashcardsNext: string;
  flashcardsAskGemini: string;
  flashcardsBrowseDeck: string;
  subjectLabels: Record<SubjectFilter, string>;
}

export const TRANSLATIONS: Record<AppLanguage, UITranslations> = {
  en: {
    brandName: 'BoardPrep 10',
    navMockTests: 'Mock Tests',
    navQuestions: 'Questions',
    navPyqs: 'PYQs',
    navFlashcards: 'Flashcards',
    navAskGemini: 'Ask Gemini',
    searchPlaceholder: 'Search papers or topics...',
    aiTutorBtn: 'AI Tutor',
    lightModeLabel: 'Light',
    darkModeLabel: 'Dark',
    heroEyebrow: 'Class 10 Board Preparation Library',
    heroTitle: 'Focused exam practice across all seven Class 10 subjects.',
    heroSubtitle:
      'Download printable mock test PDFs in English, Bengali, or Hindi, practice Easy to Nightmare questions in live timed sprints, revise key terms with flashcards, explore 2018–2026 papers, and learn step-by-step with Gemini AI.',
    jumpMockTests: 'Browse Mock Tests',
    jumpQuestions: 'Important Questions',
    jumpPyqs: '2018–2026 PYQs',
    jumpFlashcards: 'Key Term Flashcards',
    jumpAskGemini: 'Ask Gemini Tutor',
    statMockPdfs: 'Mock PDFs',
    statKeyQuestions: 'Key Questions',
    statBoardPyqs: 'Board PYQs',
    statCoreSubjects: 'Core Subjects',
    subjectCategoriesHeading: 'Subject-Wise Categories',
    subjectCategoriesSubheading: 'Choose any subject to filter mock papers, key questions, and PYQs.',
    allSubjectsLabel: 'All Subjects',
    clearFilters: 'Clear active filters',
    previewPdf: 'Preview PDF',
    downloadPdf: 'Download PDF',
    startQuizBtn: 'Timed Quiz',
    allDifficulties: 'All Levels',
    difficultyLabels: {
      Easy: 'Easy',
      Normal: 'Normal',
      Hard: 'Hard',
      Nightmare: 'Nightmare',
    },
    pdfLanguageLabel: 'PDF Language',
    showModelAnswer: 'Show Model Answer',
    hideModelAnswer: 'Hide Model Answer',
    askGeminiExplain: 'Ask Gemini to Explain',
    viewPaper: 'View Paper',
    viewSolutions: 'View Solutions',
    allMarks: 'All Marks',
    oneMarkMcq: '1-Mark MCQs',
    twoMarkShort: '2-Mark Short',
    fiveMarkAnalytical: '5-Mark Analytical',
    allYears: 'All Years',
    tutorHeaderTitle: 'Gemini Class 10 Tutor',
    tutorEmptyTitle: 'Ask Any Class 10 Question',
    tutorEmptySubtitle:
      'Paste a tricky board question, upload a photo of your handwritten working, or pick a study prompt below for clear step-by-step guidance.',
    tutorPlaceholder: 'Paste a Class 10 question, formula doubt, or paste an image...',
    tutorPromptsHeading: 'Study Prompts by Subject',
    tutorPromptsSubheading: 'Click any board-exam prompt to ask Gemini directly.',
    flashcardsHeading: 'Science & History Key Term Flashcards',
    flashcardsSubheading:
      'Active-recall flashcards for Class 10 Physical Science, Life Science, and History definitions, formulas, and dates.',
    flashcardsAllDeck: 'All Science & History',
    flashcardsAllFilter: 'All Cards',
    flashcardsReviewFilter: 'Needs Review',
    flashcardsShuffle: 'Shuffle',
    flashcardsReset: 'Reset Progress',
    flashcardsFlipPrompt: 'Click card or press Space to reveal definition',
    flashcardsFlipBackPrompt: 'Click card to see key term',
    flashcardsMastered: 'Mastered',
    flashcardsStillLearning: 'Needs Review',
    flashcardsMarkMastered: 'Mark Mastered',
    flashcardsExamTip: 'Board Examiner Tip',
    flashcardsPrevious: 'Previous',
    flashcardsNext: 'Next',
    flashcardsAskGemini: 'Ask Gemini to Explain',
    flashcardsBrowseDeck: 'All Terms in Current Deck',
    subjectLabels: {
      'All Subjects': 'All Subjects',
      Mathematics: 'Mathematics',
      'Physical Science': 'Physical Science',
      'Life Science': 'Life Science',
      History: 'History',
      Geography: 'Geography',
      English: 'English',
      'First Language': 'First Language',
    },
  },
  bn: {
    brandName: 'BoardPrep 10',
    navMockTests: 'মক টেস্ট',
    navQuestions: 'গুরুত্বপূর্ণ প্রশ্ন',
    navPyqs: 'বিগত প্রশ্নপত্র',
    navFlashcards: 'ফ্ল্যাশকার্ড',
    navAskGemini: 'জেমিনি টিউটর',
    searchPlaceholder: 'প্রশ্নপত্র বা অধ্যায় খুঁজুন...',
    aiTutorBtn: 'এআই টিউটর',
    lightModeLabel: 'লাইট',
    darkModeLabel: 'ডার্ক',
    heroEyebrow: 'দশম শ্রেণির বোর্ড পরীক্ষার প্রস্তুতি কেন্দ্র',
    heroTitle: 'দশম শ্রেণির সাতটি বিষয়ের সম্পূর্ণ পরীক্ষার প্রস্তুতি।',
    heroSubtitle:
      'বাংলা, ইংরেজি বা হিন্দিতে মক টেস্ট পিডিএফ ডাউনলোড করুন, ইজি থেকে নাইটমেয়ার স্তরের টাইমড কুইজ দিন, ফ্ল্যাশকার্ডে বিজ্ঞান ও ইতিহাসের মূল তথ্য ঝালিয়ে নিন এবং জেমিনি এআই-এর সাথে সমাধান শিখুন।',
    jumpMockTests: 'মক টেস্ট দেখুন',
    jumpQuestions: 'গুরুত্বপূর্ণ প্রশ্ন',
    jumpPyqs: '২০১৮–২০২৬ প্রশ্নপত্র',
    jumpFlashcards: 'ফ্ল্যাশকার্ড প্র্যাকটিস',
    jumpAskGemini: 'জেমিনিকে জিজ্ঞাসা করুন',
    statMockPdfs: 'মক পিডিএফ',
    statKeyQuestions: 'গুরুত্বপূর্ণ প্রশ্ন',
    statBoardPyqs: 'বোর্ড প্রশ্নপত্র',
    statCoreSubjects: 'মূল বিষয়',
    subjectCategoriesHeading: 'বিষয়ভিত্তিক বিভাগ',
    subjectCategoriesSubheading: 'মক টেস্ট, সাজেশন ও বিগত প্রশ্নপত্র দেখতে একটি বিষয় বেছে নিন।',
    allSubjectsLabel: 'সব বিষয়',
    clearFilters: 'ফিল্টার মুছুন',
    previewPdf: 'পিডিএফ দেখুন',
    downloadPdf: 'ডাউনলোড পিডিএফ',
    startQuizBtn: 'লাইভ কুইজ',
    allDifficulties: 'সব স্তর',
    difficultyLabels: {
      Easy: 'সহজ (Easy)',
      Normal: 'সাধারণ (Normal)',
      Hard: 'কঠিন (Hard)',
      Nightmare: 'নাইটমেয়ার',
    },
    pdfLanguageLabel: 'পিডিএফ ভাষা',
    showModelAnswer: 'মডেল উত্তর দেখুন',
    hideModelAnswer: 'উত্তর লুকান',
    askGeminiExplain: 'জেমিনির ব্যাখ্যা দেখুন',
    viewPaper: 'প্রশ্নপত্র দেখুন',
    viewSolutions: 'সমাধান দেখুন',
    allMarks: 'সব নম্বর',
    oneMarkMcq: '১ নম্বরের MCQ',
    twoMarkShort: '২ নম্বরের সংক্ষিপ্ত',
    fiveMarkAnalytical: '৫ নম্বরের বিশ্লেষণী',
    allYears: 'সব বছর',
    tutorHeaderTitle: 'জেমিনি দশম শ্রেণির টিউটর',
    tutorEmptyTitle: 'যেকোনো প্রশ্ন জিজ্ঞাসা করুন',
    tutorEmptySubtitle:
      'কোনো কঠিন প্রশ্ন পেস্ট করুন, হাতে লেখা সমাধানের ছবি আপলোড করুন বা নিচের যেকোনো প্রম্পট বেছে নিন।',
    tutorPlaceholder: 'প্রশ্ন লিখুন, সূত্র জানতে চান বা ছবি পেস্ট করুন...',
    tutorPromptsHeading: 'বিষয়ভিত্তিক স্টাডি প্রম্পট',
    tutorPromptsSubheading: 'জেমিনিকে সরাসরি প্রশ্ন করতে যেকোনো কার্ডে ক্লিক করুন।',
    flashcardsHeading: 'বিজ্ঞান ও ইতিহাসের মূল ফ্ল্যাশকার্ড',
    flashcardsSubheading:
      'ভৌতবিজ্ঞান, জীবনবিজ্ঞান ও ইতিহাসের গুরুত্বপূর্ণ সংজ্ঞা, সূত্র ও সাল মনে রাখার ইন্টারঅ্যাক্টিভ ডেক।',
    flashcardsAllDeck: 'সব বিজ্ঞান ও ইতিহাস',
    flashcardsAllFilter: 'সব কার্ড',
    flashcardsReviewFilter: 'অনুশীলন বাকি',
    flashcardsShuffle: 'শাফল করুন',
    flashcardsReset: 'অগ্রগতি রিসেট',
    flashcardsFlipPrompt: 'সংজ্ঞা দেখতে কার্ডে ক্লিক করুন বা Space চাপুন',
    flashcardsFlipBackPrompt: 'মূল শব্দটি দেখতে আবার ক্লিক করুন',
    flashcardsMastered: 'আয়ত্ত হয়েছে',
    flashcardsStillLearning: 'অনুশীলন প্রয়োজন',
    flashcardsMarkMastered: 'আয়ত্ত হয়েছে চিহ্নিত করুন',
    flashcardsExamTip: 'বোর্ড পরীক্ষার টিপস',
    flashcardsPrevious: 'পূর্ববর্তী',
    flashcardsNext: 'পরবর্তী',
    flashcardsAskGemini: 'জেমিনির ব্যাখ্যা দেখুন',
    flashcardsBrowseDeck: 'বর্তমান ডেকের সব শব্দ',
    subjectLabels: {
      'All Subjects': 'সব বিষয়',
      Mathematics: 'গণিত',
      'Physical Science': 'ভৌতবিজ্ঞান',
      'Life Science': 'জীবনবিজ্ঞান',
      History: 'ইতিহাস',
      Geography: 'ভূগোল',
      English: 'ইংরেজি',
      'First Language': 'প্রথম ভাষা',
    },
  },
  hi: {
    brandName: 'BoardPrep 10',
    navMockTests: 'मॉक टेस्ट',
    navQuestions: 'महत्वपूर्ण प्रश्न',
    navPyqs: 'पिछले प्रश्नपत्र',
    navFlashcards: 'फ़्लैशकार्ड',
    navAskGemini: 'जेमिनी ट्यूटर',
    searchPlaceholder: 'पेपर या अध्याय खोजें...',
    aiTutorBtn: 'एआई ट्यूटर',
    lightModeLabel: 'लाइट',
    darkModeLabel: 'डार्क',
    heroEyebrow: 'कक्षा 10 बोर्ड परीक्षा तैयारी केंद्र',
    heroTitle: 'कक्षा 10 के सभी सात विषयों की सटीक परीक्षा तैयारी।',
    heroSubtitle:
      'हिन्दी, अंग्रेज़ी या बंगाली में मॉक टेस्ट PDF डाउनलोड करें, Easy से Nightmare स्तर तक टाइम्ड क्विज़ खेलें, फ़्लैशकार्ड से विज्ञान और इतिहास के मुख्य तथ्य दोहराएँ और जेमिनी एआई से समाधान पाएं।',
    jumpMockTests: 'मॉक टेस्ट देखें',
    jumpQuestions: 'महत्वपूर्ण प्रश्न',
    jumpPyqs: '2018–2026 प्रश्नपत्र',
    jumpFlashcards: 'फ़्लैशकार्ड अभ्यास',
    jumpAskGemini: 'जेमिनी से पूछें',
    statMockPdfs: 'मॉक PDF',
    statKeyQuestions: 'मुख्य प्रश्न',
    statBoardPyqs: 'बोर्ड प्रश्नपत्र',
    statCoreSubjects: 'मुख्य विषय',
    subjectCategoriesHeading: 'विषय-वार श्रेणियाँ',
    subjectCategoriesSubheading: 'मॉक टेस्ट, प्रश्न और पुराने पेपर फ़िल्टर करने के लिए विषय चुनें।',
    allSubjectsLabel: 'सभी विषय',
    clearFilters: 'फ़िल्टर हटाएँ',
    previewPdf: 'PDF प्रीव्यू',
    downloadPdf: 'PDF डाउनलोड',
    startQuizBtn: 'लाइव क्विज़',
    allDifficulties: 'सभी स्तर',
    difficultyLabels: {
      Easy: 'आसान (Easy)',
      Normal: 'सामान्य (Normal)',
      Hard: 'कठिन (Hard)',
      Nightmare: 'नाइटमेयर',
    },
    pdfLanguageLabel: 'PDF भाषा',
    showModelAnswer: 'मॉडल उत्तर देखें',
    hideModelAnswer: 'उत्तर छिपाएँ',
    askGeminiExplain: 'जेमिनी से समझें',
    viewPaper: 'पेपर देखें',
    viewSolutions: 'हल देखें',
    allMarks: 'सभी अंक',
    oneMarkMcq: '1-अंक MCQ',
    twoMarkShort: '2-अंक लघु',
    fiveMarkAnalytical: '5-अंक विस्तृत',
    allYears: 'सभी वर्ष',
    tutorHeaderTitle: 'जेमिनी कक्षा 10 ट्यूटर',
    tutorEmptyTitle: 'कक्षा 10 का कोई भी प्रश्न पूछें',
    tutorEmptySubtitle:
      'कोई भी कठिन प्रश्न पेस्ट करें, हस्तलिखित सवाल की फ़ोटो अपलोड करें या नीचे दिए गए त्वरित प्रॉम्पट चुनें।',
    tutorPlaceholder: 'अपना प्रश्न लिखें, सूत्र पूछें या इमेज पेस्ट करें...',
    tutorPromptsHeading: 'विषय-वार अध्ययन प्रॉम्पट',
    tutorPromptsSubheading: 'जेमिनी से सीधे पूछने के लिए किसी भी प्रॉम्पट पर क्लिक करें।',
    flashcardsHeading: 'विज्ञान एवं इतिहास फ़्लैशकार्ड',
    flashcardsSubheading:
      'कक्षा 10 के भौतिक विज्ञान, जीव विज्ञान और इतिहास की मुख्य परिभाषाएँ, सूत्र और तिथियाँ दोहराएँ।',
    flashcardsAllDeck: 'सभी विज्ञान और इतिहास',
    flashcardsAllFilter: 'सभी कार्ड',
    flashcardsReviewFilter: 'अभ्यास शेष',
    flashcardsShuffle: 'शफ़ल करें',
    flashcardsReset: 'प्रगति रीसेट',
    flashcardsFlipPrompt: 'परिभाषा देखने के लिए कार्ड पर क्लिक करें या Space दबाएँ',
    flashcardsFlipBackPrompt: 'मुख्य शब्द देखने के लिए क्लिक करें',
    flashcardsMastered: 'याद हो गया',
    flashcardsStillLearning: 'दोहराना शेष',
    flashcardsMarkMastered: 'याद हो गया चुनें',
    flashcardsExamTip: 'बोर्ड परीक्षा टिप',
    flashcardsPrevious: 'पिछला',
    flashcardsNext: 'अगला',
    flashcardsAskGemini: 'जेमिनी से समझें',
    flashcardsBrowseDeck: 'वर्तमान डेक के सभी शब्द',
    subjectLabels: {
      'All Subjects': 'सभी विषय',
      Mathematics: 'गणित',
      'Physical Science': 'भौतिक विज्ञान',
      'Life Science': 'जीव विज्ञान',
      History: 'इतिहास',
      Geography: 'भूगोल',
      English: 'अंग्रेज़ी',
      'First Language': 'प्रथम भाषा',
    },
  },
};
