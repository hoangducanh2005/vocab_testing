'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { storage } from '@/lib/storage';
import { TestAttempt, TestResultSummary } from '@/types';
import { scoreTestAttempt } from '@/lib/engine/scorer';
import {
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Home,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Award,
  FileQuestion,
} from 'lucide-react';

export default function TestResultPage() {
  const params = useParams();
  const router = useRouter();
  const attemptId = params.attemptId as string;

  const [attempt, setAttempt] = useState<TestAttempt | null>(null);
  const [result, setResult] = useState<TestResultSummary | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    const existing = storage.getAttemptById(attemptId);
    if (!existing) {
      router.push('/home');
      return;
    }

    setAttempt(existing);

    const allVocabMap = new Map(
      storage.getVocabItems().map((v) => [v.id, { word: v.word, meaning: v.meaning }])
    );
    const allGrammarMap = new Map(
      storage.getGrammarTopics().map((g) => [g.id, g.topicName])
    );

    const res = scoreTestAttempt(existing, allVocabMap, allGrammarMap);
    setResult(res);
    setMounted(true);

    // Fire confetti celebration if score >= 80%
    if (res.percentage >= 80) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [attemptId, router]);

  if (!mounted || !attempt || !result) {
    return <div className="p-8 text-center text-slate-500">Đang tải kết quả bài thi...</div>;
  }

  const isPassed = result.percentage >= 80;
  const mistakeCount = result.mistakes.length;

  const handleRetestMistakes = () => {
    const retestAttempt = storage.createRetestFromAttempt(attempt.id);
    if (retestAttempt) {
      router.push(`/test/${retestAttempt.id}`);
    } else {
      alert('Tuyệt vời! Em không có câu sai nào cần làm lại.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      {/* 1. Score Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
          <BookOpen className="w-3.5 h-3.5" />
          <span>{result.testTitle}</span>
        </div>

        <div className="flex flex-col items-center justify-center my-4">
          <div
            className={`w-32 h-32 rounded-full flex flex-col items-center justify-center border-4 shadow-sm ${
              isPassed
                ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                : 'border-indigo-500 bg-indigo-50 text-indigo-900'
            }`}
          >
            <span className="text-4xl font-black">{result.percentage}%</span>
            <span className="text-xs font-bold opacity-80">
              {result.score} / {result.totalQuestions} câu
            </span>
          </div>

          <h2 className="text-2xl font-extrabold text-slate-900 mt-4">
            {isPassed ? 'Xuất sắc! Đạt mục tiêu B1 🎉' : 'Hoàn thành bài thi! Hãy xem lại lỗi sai 💪'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md">
            {isPassed
              ? 'Em đã nắm rất chắc các từ vựng và chủ đề ngữ pháp trong bài kiểm tra này.'
              : 'Hãy xem lại các câu sai bên dưới để gia sư và em cùng khắc phục ở buổi học tới.'}
          </p>
        </div>

        {/* Improvement Indicator if this was a retest */}
        {attempt.improvementPercentage !== undefined && attempt.improvementPercentage > 0 && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-100/70 border border-emerald-300 text-emerald-900 text-sm font-bold">
            <TrendingUp className="w-4 h-4 text-emerald-700" />
            <span>Tiến bộ vượt bậc: +{attempt.improvementPercentage}% so với lần làm trước! 🚀</span>
          </div>
        )}

        {/* Breakdown Grid */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-left">
            <span className="text-xs font-semibold text-slate-500 block">Từ vựng (Vocabulary)</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-lg font-extrabold text-slate-900">
                {result.breakdown.vocabScore}/{result.breakdown.vocabTotal}
              </span>
              <span className="text-xs text-slate-500">
                ({result.breakdown.vocabTotal > 0 ? Math.round((result.breakdown.vocabScore / result.breakdown.vocabTotal) * 100) : 0}%)
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-left">
            <span className="text-xs font-semibold text-slate-500 block">Ngữ pháp (Grammar)</span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-lg font-extrabold text-slate-900">
                {result.breakdown.grammarScore}/{result.breakdown.grammarTotal}
              </span>
              <span className="text-xs text-slate-500">
                ({result.breakdown.grammarTotal > 0 ? Math.round((result.breakdown.grammarScore / result.breakdown.grammarTotal) * 100) : 0}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Mistakes CTA Box if there are errors */}
      {mistakeCount > 0 ? (
        <div className="bg-gradient-to-r from-rose-50 to-amber-50 rounded-3xl border border-rose-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 font-extrabold text-lg">
              {mistakeCount}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Em có {mistakeCount} câu sai cần xem lại</h3>
              <p className="text-xs text-slate-600">Đọc kỹ giải thích để không lặp lại lỗi sai trong lần tới.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href={`/attempt/${attempt.id}/mistakes`}
              className="flex-1 py-3 px-4 rounded-xl bg-white border border-rose-200 text-rose-700 font-bold text-xs sm:text-sm text-center hover:bg-rose-50 transition flex items-center justify-center gap-1.5"
            >
              <FileQuestion className="w-4 h-4" />
              <span>Xem chi tiết giải thích {mistakeCount} câu sai</span>
            </Link>

            <button
              onClick={handleRetestMistakes}
              className="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm text-center shadow-xs transition flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm lại {mistakeCount} câu sai ngay (Retest)</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50 rounded-3xl border border-emerald-200 p-6 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h3 className="font-bold text-emerald-950 text-lg">Không có lỗi sai nào!</h3>
          <p className="text-xs text-emerald-800">Em đã trả lời chính xác 100% tất cả các câu hỏi.</p>
        </div>
      )}

      {/* 3. Bottom Links */}
      <div className="flex items-center justify-between pt-2">
        <Link
          href="/home"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-4 py-2 rounded-xl transition"
        >
          <Home className="w-4 h-4" />
          <span>Về trang chủ</span>
        </Link>

        <Link
          href="/weak-points"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-xl transition"
        >
          <span>Xem danh sách từ yếu</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
