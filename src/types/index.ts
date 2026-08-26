export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  username: string;
  password?: string;
  role: UserRole;
  fullName: string;
}

export interface VocabularyUnit {
  id: string;
  unitNumber: number;
  title: string;
  description?: string;
  createdAt: string;
}

export interface VocabularyItem {
  id: string;
  unitId: string;
  word: string;
  meaning: string;
  partOfSpeech: string;
  example: string;
  createdAt: string;
}

export interface GrammarTopic {
  id: string;
  topicName: string;
  slug: string;
  description: string;
}

export type QuestionCategory = 'VOCAB' | 'GRAMMAR';

export type QuestionType =
  | 'VOCAB_EN_VI'
  | 'VOCAB_VI_EN'
  | 'VOCAB_CONTEXT'
  | 'GRAMMAR_FILL_BLANK'
  | 'GRAMMAR_CORRECT_SENTENCE'
  | 'GRAMMAR_ERROR'
  | 'GRAMMAR_USAGE';

export interface Question {
  id: string;
  category: QuestionCategory;
  questionType: QuestionType;
  vocabItemId?: string;
  grammarTopicId?: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  difficulty?: number;
  isActive?: boolean;
}

export interface Week {
  id: string;
  weekNumber: number;
  title: string;
  vocabUnitId: string;
  grammarTopicAId: string;
  grammarTopicBId: string;
  isPublished: boolean;
  createdAt: string;
}

export type TestType = 'VOCAB_PRACTICE' | 'VOCAB_TEST' | 'GRAMMAR_TEST' | 'WEEKLY_REVIEW' | 'RETEST';

export interface TestConfig {
  id: string;
  weekId: string;
  testType: TestType;
  title: string;
  totalQuestions: number;
  weakQuestionRatio?: number;
  timeLimitMinutes?: number;
}

export interface StudentAnswer {
  questionId: string;
  selectedOption?: 'A' | 'B' | 'C' | 'D';
  correctOption: 'A' | 'B' | 'C' | 'D';
  isCorrect?: boolean;
  answeredAt?: string;
}

export interface TestAttempt {
  id: string;
  userId: string;
  testType: TestType;
  testTitle: string;
  weekNumber?: number;
  score: number;
  totalQuestions: number;
  percentage: number;
  status: 'IN_PROGRESS' | 'SUBMITTED' | 'ABANDONED';
  retryFromAttemptId?: string;
  questions: Question[];
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  startedAt: string;
  submittedAt?: string;
  improvementPercentage?: number;
}

export type MasteryStatus = 'NEW' | 'WEAK' | 'LEARNING' | 'MASTERED';

export interface VocabularyMastery {
  vocabItemId: string;
  userId: string;
  attemptsCount: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercentage: number;
  status: MasteryStatus;
  lastPracticedAt: string;
}

export interface GrammarMastery {
  grammarTopicId: string;
  userId: string;
  attemptsCount: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercentage: number;
  status: MasteryStatus;
  lastPracticedAt: string;
}

export interface MistakeDetail {
  questionId: string;
  category: QuestionCategory;
  topicOrWord: string;
  questionText: string;
  selectedOption?: 'A' | 'B' | 'C' | 'D';
  selectedText: string;
  correctOption: 'A' | 'B' | 'C' | 'D';
  correctText: string;
  explanation: string;
}

export interface TestResultSummary {
  attemptId: string;
  testTitle: string;
  testType: TestType;
  score: number;
  totalQuestions: number;
  percentage: number;
  breakdown: {
    vocabScore: number;
    vocabTotal: number;
    grammarScore: number;
    grammarTotal: number;
  };
  mistakes: MistakeDetail[];
  improvementPercentage?: number;
}

export interface TutorDashboardStats {
  studentName: string;
  currentWeek: number;
  overallMasteryPercentage: number;
  totalVocabCount: number;
  masteredVocabCount: number;
  weakVocabList: Array<{
    id: string;
    word: string;
    meaning: string;
    accuracy: number;
    attemptsCount: number;
    status: MasteryStatus;
  }>;
  weakGrammarList: Array<{
    id: string;
    topicName: string;
    accuracy: number;
    attemptsCount: number;
  }>;
  recentAttempts: Array<{
    attemptId: string;
    testTitle: string;
    testType: TestType;
    score: number;
    totalQuestions: number;
    percentage: number;
    date: string;
    improvement?: number;
  }>;
}
