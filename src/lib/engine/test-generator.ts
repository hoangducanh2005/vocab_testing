import { Question, VocabularyItem, VocabularyMastery, GrammarMastery, TestType } from '@/types';
import { buildVocabQuestion, shuffleArray } from './distractor';

export interface TestGenerationOptions {
  testType: TestType;
  unitId?: string;
  grammarTopicId?: string;
  weekId?: string;
  totalQuestions?: number;
  weakRatio?: number; // 0.0 to 1.0 (default 0.35)
}

/**
 * Generate question list for any test type
 */
export function generateTestQuestions(
  options: TestGenerationOptions,
  vocabItems: VocabularyItem[],
  grammarQuestions: Question[],
  vocabMastery: VocabularyMastery[] = [],
  grammarMastery: GrammarMastery[] = []
): Question[] {
  const { testType, unitId, grammarTopicId, totalQuestions = 20, weakRatio = 0.35 } = options;

  // 1. VOCABULARY TEST
  if (testType === 'VOCAB_TEST' || testType === 'VOCAB_PRACTICE') {
    const relevantItems = unitId ? vocabItems.filter((v) => v.unitId === unitId) : vocabItems;
    if (relevantItems.length === 0) return [];

    // Find weak vocab items for adaptive selection
    const weakVocabIds = new Set(
      vocabMastery.filter((m) => m.status === 'WEAK').map((m) => m.vocabItemId)
    );

    const weakPool = relevantItems.filter((item) => weakVocabIds.has(item.id));
    const normalPool = relevantItems.filter((item) => !weakVocabIds.has(item.id));

    const targetWeakCount = Math.min(Math.round(totalQuestions * weakRatio), weakPool.length);
    const targetNormalCount = totalQuestions - targetWeakCount;

    const selectedWeak = shuffleArray(weakPool).slice(0, targetWeakCount);
    const selectedNormal = shuffleArray(normalPool).slice(0, targetNormalCount);
    
    // If not enough normal, fill from weak, or vice versa
    let finalItems = [...selectedWeak, ...selectedNormal];
    if (finalItems.length < totalQuestions) {
      const remainingNeeded = totalQuestions - finalItems.length;
      const leftover = relevantItems.filter((item) => !finalItems.some((f) => f.id === item.id));
      finalItems = [...finalItems, ...shuffleArray(leftover).slice(0, remainingNeeded)];
    }

    // Assign question types (mix of EN->VI, VI->EN, and CONTEXT)
    const types: ('VOCAB_EN_VI' | 'VOCAB_VI_EN' | 'VOCAB_CONTEXT')[] = [
      'VOCAB_EN_VI',
      'VOCAB_EN_VI',
      'VOCAB_VI_EN',
      'VOCAB_CONTEXT',
    ];

    const questions: Question[] = finalItems.map((item, idx) => {
      const qType = types[idx % types.length];
      return buildVocabQuestion(item, relevantItems, qType);
    });

    return shuffleArray(questions).slice(0, totalQuestions);
  }

  // 2. GRAMMAR TEST
  if (testType === 'GRAMMAR_TEST') {
    const topicQuestions = grammarTopicId
      ? grammarQuestions.filter((q) => q.grammarTopicId === grammarTopicId)
      : grammarQuestions;
    return shuffleArray(topicQuestions).slice(0, totalQuestions);
  }

  // 3. WEEKLY REVIEW TEST (Combined Vocab + Grammar A + Grammar B)
  if (testType === 'WEEKLY_REVIEW') {
    const vocabCount = Math.floor(totalQuestions / 3); // e.g. 8
    const grammarCount = totalQuestions - vocabCount; // e.g. 16

    // Vocab subset (8 questions)
    const relevantItems = unitId ? vocabItems.filter((v) => v.unitId === unitId) : vocabItems;
    const vocabQuestions = generateTestQuestions(
      { testType: 'VOCAB_TEST', unitId, totalQuestions: vocabCount, weakRatio: 0.4 },
      relevantItems,
      [],
      vocabMastery,
      []
    );

    // Grammar subset (16 questions)
    const shuffledGrammar = shuffleArray(grammarQuestions).slice(0, grammarCount);

    return shuffleArray([...vocabQuestions, ...shuffledGrammar]);
  }

  return [];
}
