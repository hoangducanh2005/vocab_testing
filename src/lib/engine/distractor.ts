import { VocabularyItem, Question } from '@/types';

/**
 * Fisher-Yates array shuffle helper
 */
export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generate 3 wrong meaning distractors from the same unit vocabulary pool
 */
export function generateDistractors(
  targetItem: VocabularyItem,
  allUnitItems: VocabularyItem[],
  count: number = 3
): string[] {
  // Pool of other meanings
  const otherItems = allUnitItems.filter((item) => item.id !== targetItem.id);
  const shuffledOthers = shuffleArray(otherItems);

  const distractors: string[] = [];
  for (const item of shuffledOthers) {
    if (!distractors.includes(item.meaning) && item.meaning !== targetItem.meaning) {
      distractors.push(item.meaning);
    }
    if (distractors.length >= count) break;
  }

  // Fallback if pool is small
  const fallbackDistractors = ['chuyến đi', 'hành lý', 'điểm đến', 'hành khách', 'vé tàu'];
  for (const fallback of fallbackDistractors) {
    if (distractors.length >= count) break;
    if (!distractors.includes(fallback) && fallback !== targetItem.meaning) {
      distractors.push(fallback);
    }
  }

  return distractors.slice(0, count);
}

/**
 * Generate English word distractors for VI -> EN questions
 */
export function generateEnglishDistractors(
  targetItem: VocabularyItem,
  allUnitItems: VocabularyItem[],
  count: number = 3
): string[] {
  const otherItems = allUnitItems.filter((item) => item.id !== targetItem.id);
  const shuffledOthers = shuffleArray(otherItems);

  const distractors: string[] = [];
  for (const item of shuffledOthers) {
    if (!distractors.includes(item.word) && item.word !== targetItem.word) {
      distractors.push(item.word);
    }
    if (distractors.length >= count) break;
  }

  const fallback = ['destination', 'journey', 'passenger', 'luggage', 'fare'];
  for (const fb of fallback) {
    if (distractors.length >= count) break;
    if (!distractors.includes(fb) && fb !== targetItem.word) {
      distractors.push(fb);
    }
  }

  return distractors.slice(0, count);
}

/**
 * Create a standardized multiple-choice question from a vocabulary item
 */
export function buildVocabQuestion(
  targetItem: VocabularyItem,
  allUnitItems: VocabularyItem[],
  type: 'VOCAB_EN_VI' | 'VOCAB_VI_EN' | 'VOCAB_CONTEXT'
): Question {
  let questionText = '';
  let correctText = '';
  let distractors: string[] = [];

  if (type === 'VOCAB_EN_VI') {
    questionText = `What does "${targetItem.word}" mean?`;
    correctText = targetItem.meaning;
    distractors = generateDistractors(targetItem, allUnitItems, 3);
  } else if (type === 'VOCAB_VI_EN') {
    questionText = `"${targetItem.meaning}" in English is:`;
    correctText = targetItem.word;
    distractors = generateEnglishDistractors(targetItem, allUnitItems, 3);
  } else {
    // Context sentence with blank
    const regex = new RegExp(`\\b${targetItem.word}\\b`, 'i');
    questionText = targetItem.example.replace(regex, '______');
    correctText = targetItem.word;
    distractors = generateEnglishDistractors(targetItem, allUnitItems, 3);
  }

  const optionTexts = shuffleArray([correctText, ...distractors]);
  const correctIndex = optionTexts.indexOf(correctText);
  const optionKeys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

  return {
    id: `dyn_vocab_${targetItem.id}_${type}_${Math.random().toString(36).substring(2, 7)}`,
    category: 'VOCAB',
    questionType: type,
    vocabItemId: targetItem.id,
    questionText,
    optionA: optionTexts[0],
    optionB: optionTexts[1],
    optionC: optionTexts[2],
    optionD: optionTexts[3],
    correctOption: optionKeys[correctIndex],
    explanation: `"${targetItem.word}" (${targetItem.partOfSpeech}) = "${targetItem.meaning}". Ví dụ: ${targetItem.example}`,
    difficulty: 1,
    isActive: true,
  };
}
