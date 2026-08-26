import {
  User,
  VocabularyUnit,
  VocabularyItem,
  GrammarTopic,
  Question,
  Week,
  TestAttempt,
  VocabularyMastery,
  GrammarMastery,
  TutorDashboardStats,
  TestResultSummary,
} from '@/types';
import {
  SEED_USERS,
  SEED_VOCAB_UNITS,
  SEED_VOCAB_ITEMS,
  SEED_GRAMMAR_TOPICS,
  SEED_GRAMMAR_QUESTIONS,
  SEED_WEEKS,
  SEED_INITIAL_MASTERY_VOCAB,
  SEED_INITIAL_MASTERY_GRAMMAR,
  SEED_INITIAL_ATTEMPTS,
} from './data/seed-data';
import { generateTestQuestions, TestGenerationOptions } from './engine/test-generator';
import { scoreTestAttempt, updateMasteryFromAttempt } from './engine/scorer';

const STORAGE_KEYS = {
  CURRENT_USER: 'b1_current_user',
  USERS: 'b1_users',
  VOCAB_UNITS: 'b1_vocab_units',
  VOCAB_ITEMS: 'b1_vocab_items',
  GRAMMAR_TOPICS: 'b1_grammar_topics',
  QUESTIONS: 'b1_questions',
  WEEKS: 'b1_weeks',
  ATTEMPTS: 'b1_attempts',
  MASTERY_VOCAB: 'b1_mastery_vocab',
  MASTERY_GRAMMAR: 'b1_mastery_grammar',
  DB_VERSION: 'b1_db_version_3', // Bumped version for Working & Earning + So/Such/Too/Enough + Comparatives
};

class LocalStorageService {
  private isBrowser(): boolean {
    return typeof window !== 'undefined';
  }

  private getItem<T>(key: string, defaultValue: T): T {
    if (!this.isBrowser()) return defaultValue;
    try {
      const item = localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    if (!this.isBrowser()) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
  }

  /**
   * Initialize local database with Seed Data
   */
  public initialize(): void {
    if (!this.isBrowser()) return;

    const CURRENT_DB_VERSION = 'b1_db_v4_kit';
    const storedVersion = localStorage.getItem(STORAGE_KEYS.DB_VERSION);

    if (storedVersion !== CURRENT_DB_VERSION) {
      // Force refresh on version change to populate KIT and Unit 27 exact vocabulary
      this.setItem(STORAGE_KEYS.USERS, SEED_USERS);
      this.setItem(STORAGE_KEYS.VOCAB_UNITS, SEED_VOCAB_UNITS);
      this.setItem(STORAGE_KEYS.VOCAB_ITEMS, SEED_VOCAB_ITEMS);
      this.setItem(STORAGE_KEYS.GRAMMAR_TOPICS, SEED_GRAMMAR_TOPICS);
      this.setItem(STORAGE_KEYS.QUESTIONS, SEED_GRAMMAR_QUESTIONS);
      this.setItem(STORAGE_KEYS.WEEKS, SEED_WEEKS);
      this.setItem(STORAGE_KEYS.MASTERY_VOCAB, SEED_INITIAL_MASTERY_VOCAB);
      this.setItem(STORAGE_KEYS.MASTERY_GRAMMAR, SEED_INITIAL_MASTERY_GRAMMAR);
      this.setItem(STORAGE_KEYS.ATTEMPTS, SEED_INITIAL_ATTEMPTS);
      this.setItem(STORAGE_KEYS.CURRENT_USER, SEED_USERS[0]); // Default to student KIT
      localStorage.setItem(STORAGE_KEYS.DB_VERSION, CURRENT_DB_VERSION);
      return;
    }

    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      this.setItem(STORAGE_KEYS.USERS, SEED_USERS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.VOCAB_UNITS)) {
      this.setItem(STORAGE_KEYS.VOCAB_UNITS, SEED_VOCAB_UNITS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.VOCAB_ITEMS)) {
      this.setItem(STORAGE_KEYS.VOCAB_ITEMS, SEED_VOCAB_ITEMS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.GRAMMAR_TOPICS)) {
      this.setItem(STORAGE_KEYS.GRAMMAR_TOPICS, SEED_GRAMMAR_TOPICS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.QUESTIONS)) {
      this.setItem(STORAGE_KEYS.QUESTIONS, SEED_GRAMMAR_QUESTIONS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.WEEKS)) {
      this.setItem(STORAGE_KEYS.WEEKS, SEED_WEEKS);
    }
  }

  // --- Auth Session & Role-Based Access ---
  public getCurrentUser(): User | null {
    return this.getItem<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  }

  public setCurrentUser(user: User | null): void {
    if (user === null) {
      if (this.isBrowser()) localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    } else {
      this.setItem(STORAGE_KEYS.CURRENT_USER, user);
    }
  }

  public login(username: string, password?: string): { success: boolean; user?: User; message?: string } {
    const users = this.getItem<User[]>(STORAGE_KEYS.USERS, SEED_USERS);
    const trimmed = username.trim().toLowerCase();
    const target = users.find(
      (u) => u.username.toLowerCase() === trimmed || (trimmed === 'minh' && u.username === 'kit')
    );

    if (!target) {
      return { success: false, message: 'Tên đăng nhập không tồn tại!' };
    }

    if (password && target.password && target.password !== password) {
      return { success: false, message: 'Mật khẩu không chính xác!' };
    }

    this.setCurrentUser(target);
    return { success: true, user: target };
  }

  public logout(): void {
    this.setCurrentUser(null);
  }

  public switchUserRole(role: 'student' | 'admin'): User {
    const users = this.getItem<User[]>(STORAGE_KEYS.USERS, SEED_USERS);
    const targetUser = users.find((u) => u.role === role) || SEED_USERS[role === 'student' ? 0 : 1];
    this.setCurrentUser(targetUser);
    return targetUser;
  }

  // --- Vocabulary ---
  public getVocabUnits(): VocabularyUnit[] {
    return this.getItem<VocabularyUnit[]>(STORAGE_KEYS.VOCAB_UNITS, SEED_VOCAB_UNITS);
  }

  public getVocabUnitById(unitId: string): VocabularyUnit | undefined {
    return this.getVocabUnits().find((u) => u.id === unitId);
  }

  public getVocabItems(unitId?: string): VocabularyItem[] {
    const all = this.getItem<VocabularyItem[]>(STORAGE_KEYS.VOCAB_ITEMS, SEED_VOCAB_ITEMS);
    return unitId ? all.filter((item) => item.unitId === unitId) : all;
  }

  public addVocabUnit(unitNumber: number, title: string, description?: string): VocabularyUnit {
    const units = this.getVocabUnits();
    const newUnit: VocabularyUnit = {
      id: `unit_${unitNumber}_${Date.now()}`,
      unitNumber,
      title,
      description,
      createdAt: new Date().toISOString(),
    };
    units.push(newUnit);
    this.setItem(STORAGE_KEYS.VOCAB_UNITS, units);
    return newUnit;
  }

  public importVocabItems(
    unitId: string,
    items: Array<{ word: string; meaning: string; partOfSpeech?: string; example?: string }>
  ): number {
    const allItems = this.getVocabItems();
    const newItems: VocabularyItem[] = items.map((i, idx) => ({
      id: `v_${Date.now()}_${idx}`,
      unitId,
      word: i.word.trim(),
      meaning: i.meaning.trim(),
      partOfSpeech: i.partOfSpeech?.trim() || 'noun',
      example: i.example?.trim() || `${i.word} is a Destination B1 key word.`,
      createdAt: new Date().toISOString(),
    }));

    const combined = [...allItems, ...newItems];
    this.setItem(STORAGE_KEYS.VOCAB_ITEMS, combined);
    return newItems.length;
  }

  // --- Grammar ---
  public getGrammarTopics(): GrammarTopic[] {
    return this.getItem<GrammarTopic[]>(STORAGE_KEYS.GRAMMAR_TOPICS, SEED_GRAMMAR_TOPICS);
  }

  public getGrammarQuestions(topicId?: string): Question[] {
    const all = this.getItem<Question[]>(STORAGE_KEYS.QUESTIONS, SEED_GRAMMAR_QUESTIONS);
    return topicId ? all.filter((q) => q.grammarTopicId === topicId) : all;
  }

  public addGrammarQuestion(question: Omit<Question, 'id'>): Question {
    const questions = this.getGrammarQuestions();
    const newQ: Question = {
      ...question,
      id: `gq_${Date.now()}`,
    };
    questions.push(newQ);
    this.setItem(STORAGE_KEYS.QUESTIONS, questions);
    return newQ;
  }

  // --- Weeks ---
  public getWeeks(): Week[] {
    return this.getItem<Week[]>(STORAGE_KEYS.WEEKS, SEED_WEEKS);
  }

  public getWeekByNumber(num: number): Week | undefined {
    return this.getWeeks().find((w) => w.weekNumber === num);
  }

  public toggleWeekPublish(weekId: string): boolean {
    const weeks = this.getWeeks();
    const target = weeks.find((w) => w.id === weekId);
    if (!target) return false;
    target.isPublished = !target.isPublished;
    this.setItem(STORAGE_KEYS.WEEKS, weeks);
    return target.isPublished;
  }

  // --- Mastery Tracking ---
  public getVocabMastery(userId?: string): VocabularyMastery[] {
    const current = this.getCurrentUser();
    const uid = userId || current?.id || 'user_student_1';
    const all = this.getItem<VocabularyMastery[]>(
      STORAGE_KEYS.MASTERY_VOCAB,
      SEED_INITIAL_MASTERY_VOCAB
    );
    return all.filter((m) => m.userId === uid);
  }

  public getGrammarMastery(userId?: string): GrammarMastery[] {
    const current = this.getCurrentUser();
    const uid = userId || current?.id || 'user_student_1';
    const all = this.getItem<GrammarMastery[]>(
      STORAGE_KEYS.MASTERY_GRAMMAR,
      SEED_INITIAL_MASTERY_GRAMMAR
    );
    return all.filter((m) => m.userId === uid);
  }

  // --- Test Attempts & Engine ---
  public getAttempts(): TestAttempt[] {
    return this.getItem<TestAttempt[]>(STORAGE_KEYS.ATTEMPTS, SEED_INITIAL_ATTEMPTS);
  }

  public getAttemptById(attemptId: string): TestAttempt | undefined {
    return this.getAttempts().find((a) => a.id === attemptId);
  }

  /**
   * Create a new test attempt session
   */
  public startNewTest(options: TestGenerationOptions & { title: string; weekNumber?: number }): TestAttempt {
    const user = this.getCurrentUser() || SEED_USERS[0];
    const vocabItems = this.getVocabItems(options.unitId);
    const grammarQuestions = this.getGrammarQuestions(options.grammarTopicId);
    const vocabMastery = this.getVocabMastery(user.id);
    const grammarMastery = this.getGrammarMastery(user.id);

    const questions = generateTestQuestions(
      options,
      vocabItems,
      grammarQuestions,
      vocabMastery,
      grammarMastery
    );

    const newAttempt: TestAttempt = {
      id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId: user.id,
      testType: options.testType,
      testTitle: options.title,
      weekNumber: options.weekNumber,
      score: 0,
      totalQuestions: questions.length,
      percentage: 0,
      status: 'IN_PROGRESS',
      questions,
      answers: {},
      startedAt: new Date().toISOString(),
    };

    const attempts = this.getAttempts();
    attempts.unshift(newAttempt);
    this.setItem(STORAGE_KEYS.ATTEMPTS, attempts);
    return newAttempt;
  }

  /**
   * Autosave student selected answer
   */
  public saveAnswer(attemptId: string, questionId: string, option: 'A' | 'B' | 'C' | 'D'): void {
    const attempts = this.getAttempts();
    const attempt = attempts.find((a) => a.id === attemptId);
    if (!attempt || attempt.status === 'SUBMITTED') return;

    attempt.answers[questionId] = option;
    this.setItem(STORAGE_KEYS.ATTEMPTS, attempts);
  }

  /**
   * Submit and calculate score & mastery
   */
  public submitAttempt(attemptId: string): TestResultSummary | null {
    const attempts = this.getAttempts();
    const attempt = attempts.find((a) => a.id === attemptId);
    if (!attempt) return null;

    const allVocabMap = new Map(
      this.getVocabItems().map((v) => [v.id, { word: v.word, meaning: v.meaning }])
    );
    const allGrammarMap = new Map(
      this.getGrammarTopics().map((g) => [g.id, g.topicName])
    );

    const result = scoreTestAttempt(attempt, allVocabMap, allGrammarMap);

    attempt.score = result.score;
    attempt.percentage = result.percentage;
    attempt.status = 'SUBMITTED';
    attempt.submittedAt = new Date().toISOString();

    // Check if this was a retest to calculate improvement
    if (attempt.retryFromAttemptId) {
      const prevAttempt = attempts.find((a) => a.id === attempt.retryFromAttemptId);
      if (prevAttempt) {
        attempt.improvementPercentage = Math.max(0, result.percentage - prevAttempt.percentage);
        result.improvementPercentage = attempt.improvementPercentage;
      }
    }

    // Update mastery tables
    const currentVocabMastery = this.getItem<VocabularyMastery[]>(
      STORAGE_KEYS.MASTERY_VOCAB,
      SEED_INITIAL_MASTERY_VOCAB
    );
    const currentGrammarMastery = this.getItem<GrammarMastery[]>(
      STORAGE_KEYS.MASTERY_GRAMMAR,
      SEED_INITIAL_MASTERY_GRAMMAR
    );

    const { updatedVocabMastery, updatedGrammarMastery } = updateMasteryFromAttempt(
      attempt,
      currentVocabMastery,
      currentGrammarMastery
    );

    this.setItem(STORAGE_KEYS.MASTERY_VOCAB, updatedVocabMastery);
    this.setItem(STORAGE_KEYS.MASTERY_GRAMMAR, updatedGrammarMastery);
    this.setItem(STORAGE_KEYS.ATTEMPTS, attempts);

    return result;
  }

  /**
   * Create a Retest attempt consisting ONLY of incorrect questions from a previous attempt
   */
  public createRetestFromAttempt(fromAttemptId: string): TestAttempt | null {
    const fromAttempt = this.getAttemptById(fromAttemptId);
    if (!fromAttempt) return null;

    // Filter questions where student was wrong
    const wrongQuestions = fromAttempt.questions.filter(
      (q) => fromAttempt.answers[q.id] !== q.correctOption
    );

    if (wrongQuestions.length === 0) return null;

    const newAttempt: TestAttempt = {
      id: `att_retest_${Date.now()}`,
      userId: fromAttempt.userId,
      testType: 'RETEST',
      testTitle: `Làm lại câu sai (${fromAttempt.testTitle})`,
      weekNumber: fromAttempt.weekNumber,
      score: 0,
      totalQuestions: wrongQuestions.length,
      percentage: 0,
      status: 'IN_PROGRESS',
      retryFromAttemptId: fromAttemptId,
      questions: wrongQuestions,
      answers: {},
      startedAt: new Date().toISOString(),
    };

    const attempts = this.getAttempts();
    attempts.unshift(newAttempt);
    this.setItem(STORAGE_KEYS.ATTEMPTS, attempts);
    return newAttempt;
  }

  /**
   * Aggregate statistics for Tutor Dashboard
   */
  public getTutorStats(): TutorDashboardStats {
    const student = SEED_USERS.find((u) => u.role === 'student') || SEED_USERS[0];
    const allVocab = this.getVocabItems();
    const vocabMastery = this.getVocabMastery(student.id);
    const grammarMastery = this.getGrammarMastery(student.id);
    const grammarTopics = this.getGrammarTopics();
    const attempts = this.getAttempts();

    const vocabMap = new Map(allVocab.map((v) => [v.id, v]));

    // Weak Vocab
    const weakVocabList = vocabMastery
      .filter((m) => m.status === 'WEAK')
      .map((m) => {
        const item = vocabMap.get(m.vocabItemId);
        return {
          id: m.vocabItemId,
          word: item?.word || 'Unknown',
          meaning: item?.meaning || '',
          accuracy: m.accuracyPercentage,
          attemptsCount: m.attemptsCount,
          status: m.status,
        };
      });

    // Weak Grammar
    const grammarMap = new Map(grammarTopics.map((g) => [g.id, g.topicName]));
    const weakGrammarList = grammarMastery
      .filter((m) => m.status === 'WEAK' || m.accuracyPercentage < 65)
      .map((m) => ({
        id: m.grammarTopicId,
        topicName: grammarMap.get(m.grammarTopicId) || 'Unknown topic',
        accuracy: m.accuracyPercentage,
        attemptsCount: m.attemptsCount,
      }));

    // Overall mastery calculation
    const masteredCount = vocabMastery.filter((m) => m.status === 'MASTERED').length;
    const totalVocab = allVocab.length || 1;
    const overallMasteryPercentage = Math.round((masteredCount / totalVocab) * 100);

    // Recent attempts summary
    const recentAttempts = attempts
      .filter((a) => a.status === 'SUBMITTED')
      .slice(0, 8)
      .map((a) => ({
        attemptId: a.id,
        testTitle: a.testTitle,
        testType: a.testType,
        score: a.score,
        totalQuestions: a.totalQuestions,
        percentage: a.percentage,
        date: a.submittedAt || a.startedAt,
        improvement: a.improvementPercentage,
      }));

    return {
      studentName: student.fullName,
      currentWeek: 27,
      overallMasteryPercentage,
      totalVocabCount: allVocab.length,
      masteredVocabCount: masteredCount,
      weakVocabList,
      weakGrammarList,
      recentAttempts,
    };
  }
}

export const storage = new LocalStorageService();
