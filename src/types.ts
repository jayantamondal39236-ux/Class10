export type AppLanguage = 'en' | 'bn' | 'hi';

export type SubjectName =
  | 'Mathematics'
  | 'Physical Science'
  | 'Life Science'
  | 'History'
  | 'Geography'
  | 'English'
  | 'First Language';

export type SubjectFilter = 'All Subjects' | SubjectName;

export type MainCategory =
  | 'mock-tests'
  | 'important-questions'
  | 'pyqs'
  | 'flashcards'
  | 'ask-gemini';

export type FlashcardSubject = 'Physical Science' | 'Life Science' | 'History';

export interface FlashcardItem {
  id: string;
  subject: FlashcardSubject;
  chapter: string;
  term: string;
  definition: string;
  examTip: string;
  formulaOrDate?: string;
}

export type DifficultyLevel = 'Easy' | 'Normal' | 'Hard' | 'Nightmare';

export type DifficultyFilter = 'All' | DifficultyLevel;

export type MarkWeightage = 1 | 2 | 5;

export interface PaperSection {
  sectionTitle: string;
  instructions: string;
  questions: Array<{
    qNo: string;
    prompt: string;
    marks: number;
    options?: string[];
    correctOptionIndex?: number;
    solutionHint?: string;
  }>;
}

export interface MockTestPaper {
  id: string;
  title: string;
  subject: SubjectName | 'Full Syllabus';
  totalMarks: number;
  duration: string;
  difficulty: DifficultyLevel;
  syllabusScope: string;
  updatedAt: string;
  generalInstructions: string[];
  sections: PaperSection[];
}

export interface ImportantQuestion {
  id: string;
  subject: SubjectName;
  chapter: string;
  marks: MarkWeightage;
  questionType: 'MCQ' | 'Short Answer' | 'Analytical';
  question: string;
  options?: string[];
  modelAnswer: string;
  keyPoints: string[];
  examFrequency: string;
}

export interface PYQPaper {
  id: string;
  year: number;
  subject: SubjectName;
  paperCode: string;
  boardExam: string;
  totalMarks: number;
  duration: string;
  topicsCovered: string[];
  generalInstructions: string[];
  sections: PaperSection[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  imagePreviewUrl?: string;
  imagePayload?: {
    mimeType: string;
    data: string;
  };
  error?: boolean;
}
