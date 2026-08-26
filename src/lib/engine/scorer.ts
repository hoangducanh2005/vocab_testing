import {
  Question,
  TestAttempt,
  MistakeDetail,
  TestResultSummary,
  VocabularyMastery,
  GrammarMastery,
  MasteryStatus,
} from '@/types';

/**
 * Classify mastery status according to PRD rule:
 * NEW: attempts == 0
 * WEAK: accuracy < 60%
 * LEARNING: accuracy 60 - 79%
 * MASTERED: accuracy >= 80% with at least 2 attempts
 */
export function calculateMasteryStatus(attempts: number, correct: number): MasteryStatus {
  if (attempts === 0) return 'NEW';
  const accuracy = (correct / attempts) * 100;
  if (accuracy < 60) return 'WEAK';
  if (accuracy < 80) return 'LEARNING';
  return 'MASTERED';
}

/**
 * Score a completed test attempt and extract mistakes with explanations
 */
export function scoreTestAttempt(
  attempt: TestAttempt,
  allVocabItemsMap: Map<string, { word: string; meaning: string }>,
  allGrammarTopicsMap: Map<string, string>
): TestResultSummary {
  const { questions, answers } = attempt;
  let correctCount = 0;
  let vocabScore = 0;
  let vocabTotal = 0;
  let grammarScore = 0;
  let grammarTotal = 0;

  const mistakes: MistakeDetail[] = [];

  for (const question of questions) {
    const selectedOption = answers[question.id];
    const isCorrect = selectedOption === question.correctOption;

    if (question.category === 'VOCAB') {
      vocabTotal++;
      if (isCorrect) vocabScore++;
    } else {
      grammarTotal++;
      if (isCorrect) grammarScore++;
    }

    if (isCorrect) {
      correctCount++;
    } else {
      // Find Option text
      const getOptionText = (optKey?: 'A' | 'B' | 'C' | 'D') => {
        if (!optKey) return 'Chưa chọn';
        switch (optKey) {
          case 'A':
            return question.optionA;
          case 'B':
            return question.optionB;
          case 'C':
            return question.optionC;
          case 'D':
            return question.optionD;
          default:
            return '';
        }
      };

      let topicOrWord = '';
      if (question.category === 'VOCAB' && question.vocabItemId) {
        topicOrWord = allVocabItemsMap.get(question.vocabItemId)?.word || 'Vocabulary';
      } else if (question.grammarTopicId) {
        topicOrWord = allGrammarTopicsMap.get(question.grammarTopicId) || 'Grammar Topic';
      }

      mistakes.push({
        questionId: question.id,
        category: question.category,
        topicOrWord,
        questionText: question.questionText,
        selectedOption,
        selectedText: getOptionText(selectedOption),
        correctOption: question.correctOption,
        correctText: getOptionText(question.correctOption),
        explanation: question.explanation,
      });
    }
  }

  const totalQuestions = questions.length || 1;
  const percentage = Math.round((correctCount / totalQuestions) * 100);

  return {
    attemptId: attempt.id,
    testTitle: attempt.testTitle,
    testType: attempt.testType,
    score: correctCount,
    totalQuestions,
    percentage,
    breakdown: {
      vocabScore,
      vocabTotal,
      grammarScore,
      grammarTotal,
    },
    mistakes,
    improvementPercentage: attempt.improvementPercentage,
  };
}

/**
 * Update mastery records after a test attempt is submitted
 */
export function updateMasteryFromAttempt(
  attempt: TestAttempt,
  currentVocabMastery: VocabularyMastery[],
  currentGrammarMastery: GrammarMastery[]
): {
  updatedVocabMastery: VocabularyMastery[];
  updatedGrammarMastery: GrammarMastery[];
} {
  const vocabMap = new Map<string, VocabularyMastery>(
    currentVocabMastery.map((m) => [m.vocabItemId, { ...m }])
  );
  const grammarMap = new Map<string, GrammarMastery>(
    currentGrammarMastery.map((m) => [m.grammarTopicId, { ...m }])
  );

  const now = new Date().toISOString();

  for (const q of attempt.questions) {
    const isCorrect = attempt.answers[q.id] === q.correctOption;

    if (q.category === 'VOCAB' && q.vocabItemId) {
      const existing = vocabMap.get(q.vocabItemId) || {
        vocabItemId: q.vocabItemId,
        userId: attempt.userId,
        attemptsCount: 0,
        correctCount: 0,
        incorrectCount: 0,
        accuracyPercentage: 0,
        status: 'NEW',
        lastPracticedAt: now,
      };

      existing.attemptsCount += 1;
      if (isCorrect) {
        existing.correctCount += 1;
      } else {
        existing.incorrectCount += 1;
      }
      existing.accuracyPercentage = Math.round(
        (existing.correctCount / existing.attemptsCount) * 100
      );
      existing.status = calculateMasteryStatus(existing.attemptsCount, existing.correctCount);
      existing.lastPracticedAt = now;

      vocabMap.set(q.vocabItemId, existing);
    } else if (q.category === 'GRAMMAR' && q.grammarTopicId) {
      const existing = grammarMap.get(q.grammarTopicId) || {
        grammarTopicId: q.grammarTopicId,
        userId: attempt.userId,
        attemptsCount: 0,
        correctCount: 0,
        incorrectCount: 0,
        accuracyPercentage: 0,
        status: 'NEW',
        lastPracticedAt: now,
      };

      existing.attemptsCount += 1;
      if (isCorrect) {
        existing.correctCount += 1;
      } else {
        existing.incorrectCount += 1;
      }
      existing.accuracyPercentage = Math.round(
        (existing.correctCount / existing.attemptsCount) * 100
      );
      existing.status = calculateMasteryStatus(existing.attemptsCount, existing.correctCount);
      existing.lastPracticedAt = now;

      grammarMap.set(q.grammarTopicId, existing);
    }
  }

  return {
    updatedVocabMastery: Array.from(vocabMap.values()),
    updatedGrammarMastery: Array.from(grammarMap.values()),
  };
}
