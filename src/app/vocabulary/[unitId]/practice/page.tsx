'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { storage } from '@/lib/storage';
import { VocabularyItem, VocabularyUnit } from '@/types';
import { generateDistractors, shuffleArray } from '@/lib/engine/distractor';
import {
  ArrowLeft,
  Volume2,
  CheckCircle2,
  XCircle,
  RotateCw,
  Sparkles,
  Layers,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';

export default function VocabPracticePage() {
  const params = useParams();
  const router = useRouter();
  const unitId = params.unitId as string;

  const [unit, setUnit] = useState<VocabularyUnit | null>(null);
  const [items, setItems] = useState<VocabularyItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [mode, setMode] = useState<'flashcard' | 'quiz'>('quiz');

  // Quiz state
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    const units = storage.getVocabUnits();
    const targetUnit = units.find((u) => u.id === unitId) || units[0];
    setUnit(targetUnit || null);

    const vocabList = storage.getVocabItems(targetUnit?.id);
    setItems(vocabList);
    setMounted(true);
  }, [unitId]);

  // Setup options when index changes in quiz mode
  useEffect(() => {
    if (items.length > 0) {
      const current = items[currentIndex];
      const distractors = generateDistractors(current, items, 3);
      setOptions(shuffleArray([current.meaning, ...distractors]));
      setSelectedOption(null);
      setFeedback(null);
      setIsFlipped(false);
    }
  }, [currentIndex, items]);

  if (!mounted || items.length === 0) {
    return <div className="p-8 text-center text-slate-500">Đang tải danh sách từ vựng...</div>;
  }

  const currentItem = items[currentIndex];

  const handleSelectQuizOption = (opt: string) => {
    if (selectedOption) return; // Prevent changing after selected
    setSelectedOption(opt);
    if (opt === currentItem.meaning) {
      setFeedback('correct');
    } else {
      setFeedback('incorrect');
    }
  };

  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0); // Loop back
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/home"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về trang chủ</span>
        </Link>

        {/* Mode Toggle */}
        <div className="flex items-center bg-slate-200 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setMode('quiz')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg transition ${
              mode === 'quiz' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Trắc nghiệm nhanh</span>
          </button>
          <button
            onClick={() => setMode('flashcard')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg transition ${
              mode === 'flashcard' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Flashcard</span>
          </button>
        </div>
      </div>

      {/* Progress Pill */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>Unit {unit?.unitNumber}: {unit?.title}</span>
        <span>Từ {currentIndex + 1} / {items.length}</span>
      </div>
      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-indigo-600 h-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / items.length) * 100}%` }}
        />
      </div>

      {/* QUIZ MODE */}
      {mode === 'quiz' ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 uppercase">
              {currentItem.partOfSpeech}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {currentItem.word}
            </h2>
            <p className="text-sm text-slate-500">Nghĩa tiếng Việt của từ này là gì?</p>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 gap-3 pt-2">
            {options.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isCorrect = opt === currentItem.meaning;

              let btnStyle = 'border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-800';
              if (selectedOption) {
                if (isCorrect) {
                  btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold';
                } else if (isSelected && !isCorrect) {
                  btnStyle = 'border-rose-500 bg-rose-50 text-rose-800 font-bold';
                } else {
                  btnStyle = 'opacity-50 border-slate-200';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectQuizOption(opt)}
                  disabled={selectedOption !== null}
                  className={`flex items-center justify-between p-4 rounded-2xl border-2 text-left text-base transition ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {selectedOption && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                  {selectedOption && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600" />}
                </button>
              );
            })}
          </div>

          {/* Immediate Feedback Box */}
          {feedback && (
            <div
              className={`p-4 rounded-2xl text-sm ${
                feedback === 'correct' ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-rose-50 border border-rose-200 text-rose-900'
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                {feedback === 'correct' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Chính xác!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-600" />
                    <span>Chưa đúng! Đáp án đúng: {currentItem.meaning}</span>
                  </>
                )}
              </div>
              <p className="mt-1 text-xs opacity-90">
                <strong>Ví dụ trong Destination B1:</strong> "{currentItem.example}"
              </p>
            </div>
          )}

          {/* Action Bar */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 disabled:opacity-30 px-3 py-2"
            >
              ← Từ trước
            </button>
            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-xs transition"
            >
              <span>Từ tiếp theo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* FLASHCARD MODE */
        <div className="space-y-6">
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="cursor-pointer min-h-[300px] bg-white rounded-3xl border-2 border-slate-200 p-8 shadow-sm hover:border-indigo-300 transition flex flex-col items-center justify-center text-center select-none"
          >
            {!isFlipped ? (
              <div className="space-y-3">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 uppercase">
                  {currentItem.partOfSpeech}
                </span>
                <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">{currentItem.word}</h2>
                <p className="text-xs text-slate-400 mt-4 flex items-center justify-center gap-1">
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Bấm vào thẻ để lật xem nghĩa</span>
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 uppercase">
                  Nghĩa tiếng Việt
                </span>
                <h3 className="text-3xl font-bold text-slate-900">{currentItem.meaning}</h3>
                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-left text-xs text-slate-700 max-w-md">
                  <span className="font-bold text-indigo-700 block mb-1">Ví dụ Destination B1:</span>
                  "{currentItem.example}"
                </div>
              </div>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-30 bg-white border border-slate-200 px-4 py-2 rounded-xl transition"
            >
              ← Từ trước
            </button>
            <button
              onClick={() => setIsFlipped(!isFlipped)}
              className="text-xs font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl"
            >
              Lật thẻ (Flip)
            </button>
            <button
              onClick={handleNext}
              className="text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl transition"
            >
              Từ tiếp →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
