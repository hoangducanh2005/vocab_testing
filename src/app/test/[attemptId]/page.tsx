'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import { TestAttempt, Question } from '@/types';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  ArrowRight,
  Send,
  X,
} from 'lucide-react';

export default function TestTakingPage() {
  const params = useParams();
  const router = useRouter();
  const attemptId = params.attemptId as string;

  const [attempt, setAttempt] = useState<TestAttempt | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    storage.initialize();
    const existing = storage.getAttemptById(attemptId);
    if (!existing) {
      alert('Không tìm thấy phiên làm bài này!');
      router.push('/home');
      return;
    }

    // If already submitted, redirect to result
    if (existing.status === 'SUBMITTED') {
      router.push(`/attempt/${existing.id}/result`);
      return;
    }

    setAttempt(existing);
    setAnswers(existing.answers || {});
    setMounted(true);
  }, [attemptId, router]);

  if (!mounted || !attempt || attempt.questions.length === 0) {
    return <div className="p-8 text-center text-slate-500">Đang khởi tạo đề thi...</div>;
  }

  const currentQuestion = attempt.questions[currentIndex];
  const totalQuestions = attempt.questions.length;
  const answeredCount = Object.keys(answers).filter((k) => answers[k] !== undefined).length;
  const unansweredCount = totalQuestions - answeredCount;

  // Handle option selection with immediate autosave
  const handleSelectOption = (option: 'A' | 'B' | 'C' | 'D') => {
    const updated = { ...answers, [currentQuestion.id]: option };
    setAnswers(updated);
    setIsSaved(false);

    // Save to storage
    storage.saveAnswer(attempt.id, currentQuestion.id, option);

    setTimeout(() => {
      setIsSaved(true);
    }, 200);
  };

  // Submit test
  const handleConfirmSubmit = () => {
    const result = storage.submitAttempt(attempt.id);
    if (result) {
      router.push(`/attempt/${attempt.id}/result`);
    } else {
      alert('Có lỗi xảy ra khi nộp bài!');
    }
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowSubmitModal(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="max-w-2xl mx-auto min-h-screen flex flex-col justify-between pb-8">
      {/* 1. Header (Distraction-Free) */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              if (confirm('Bạn có chắc muốn tạm dừng bài thi và quay về trang chủ?')) {
                router.push('/home');
              }
            }}
            className="p-2 text-slate-400 hover:text-slate-700 bg-white border border-slate-200 rounded-xl transition"
            title="Thoát bài thi"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              {attempt.testTitle}
            </span>
            <span className="text-base font-extrabold text-slate-900">
              Câu {currentIndex + 1} / {totalQuestions}
            </span>
          </div>

          {/* Autosave Indicator */}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{isSaved ? 'Đã lưu' : 'Đang lưu...'}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
          <div
            className="bg-indigo-600 h-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {/* 2. Question Body */}
      <div className="my-6 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 uppercase">
              {currentQuestion.category === 'VOCAB' ? 'Từ vựng' : 'Ngữ pháp'}
            </span>
            <span className="text-xs text-slate-400">Chọn 1 đáp án đúng nhất</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
            {currentQuestion.questionText}
          </h2>
        </div>

        {/* Options Grid (A, B, C, D) */}
        <div className="grid grid-cols-1 gap-3">
          {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
            const optText =
              optKey === 'A'
                ? currentQuestion.optionA
                : optKey === 'B'
                ? currentQuestion.optionB
                : optKey === 'C'
                ? currentQuestion.optionC
                : currentQuestion.optionD;

            const isSelected = answers[currentQuestion.id] === optKey;

            return (
              <button
                key={optKey}
                onClick={() => handleSelectOption(optKey)}
                className={`group flex items-center justify-between p-4 sm:p-5 rounded-2xl border-2 text-left transition ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-bold shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-extrabold transition ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'
                    }`}
                  >
                    {optKey}
                  </span>
                  <span className="text-base sm:text-lg">{optText}</span>
                </div>
                {isSelected && <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Bottom Action Bar */}
      <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200 bg-slate-50 sticky bottom-0 z-10 pb-4">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="px-5 py-3 rounded-2xl bg-white border border-slate-200 text-slate-700 text-sm font-bold disabled:opacity-30 hover:bg-slate-100 transition"
        >
          ← Câu trước
        </button>

        {currentIndex === totalQuestions - 1 ? (
          <button
            onClick={() => setShowSubmitModal(true)}
            className="flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-base font-bold shadow-md shadow-indigo-100 transition"
          >
            <Send className="w-4 h-4" />
            <span>Nộp bài thi</span>
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex items-center gap-1.5 px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition"
          >
            <span>Câu tiếp theo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 4. Confirmation Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <Send className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1.5">
              <h3 className="text-xl font-extrabold text-slate-900">Xác nhận nộp bài</h3>
              <p className="text-sm text-slate-600">
                Em đã trả lời <strong className="text-indigo-600">{answeredCount}/{totalQuestions}</strong> câu hỏi.
              </p>
              {unansweredCount > 0 && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-800 text-xs mt-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>Còn {unansweredCount} câu chưa chọn đáp án!</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="w-full py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition"
              >
                Quay lại làm tiếp
              </button>
              <button
                onClick={handleConfirmSubmit}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition shadow-sm"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
