'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { storage } from '@/lib/storage';
import { TestAttempt, TestResultSummary, MistakeDetail } from '@/types';
import { scoreTestAttempt } from '@/lib/engine/scorer';
import {
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Lightbulb,
  Sparkles,
} from 'lucide-react';

export default function MistakeReviewPage() {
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
  }, [attemptId, router]);

  if (!mounted || !attempt || !result) {
    return <div className="p-8 text-center text-slate-500">Đang tải danh sách câu sai...</div>;
  }

  const mistakes = result.mistakes;

  const handleRetest = () => {
    const retestAttempt = storage.createRetestFromAttempt(attempt.id);
    if (retestAttempt) {
      router.push(`/test/${retestAttempt.id}`);
    } else {
      alert('Không có câu sai nào để làm lại.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Link
          href={`/attempt/${attempt.id}/result`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về trang kết quả</span>
        </Link>

        <span className="text-xs font-bold text-slate-500">{attempt.testTitle}</span>
      </div>

      {/* Retest Banner */}
      <div className="bg-gradient-to-r from-indigo-900 to-indigo-800 text-white rounded-3xl p-6 sm:p-7 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1 text-xs font-bold text-indigo-300 uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Chế độ học tập Retest</span>
          </div>
          <h2 className="text-xl font-black">
            Làm lại {mistakes.length} câu sai vừa rồi
          </h2>
          <p className="text-xs text-indigo-200 mt-0.5">
            Làm lại ngay sau khi đọc giải thích sẽ giúp em ghi nhớ lâu hơn 80%.
          </p>
        </div>

        <button
          onClick={handleRetest}
          disabled={mistakes.length === 0}
          className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-extrabold px-6 py-3.5 rounded-2xl shadow-sm transition text-sm whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Làm lại {mistakes.length} câu sai ngay</span>
        </button>
      </div>

      {/* Mistakes List */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
          Chi tiết {mistakes.length} câu cần khắc phục
        </h3>

        {mistakes.length === 0 ? (
          <div className="p-8 bg-white rounded-3xl border border-slate-200 text-center text-slate-500">
            Không có lỗi sai nào trong bài này!
          </div>
        ) : (
          mistakes.map((m, idx) => (
            <div
              key={m.questionId}
              className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4 hover:border-slate-300 transition"
            >
              {/* Question Header */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
                  Câu sai #{idx + 1} • {m.category === 'VOCAB' ? 'Từ vựng' : 'Ngữ pháp'}
                </span>
                <span className="text-xs font-semibold text-slate-500">{m.topicOrWord}</span>
              </div>

              {/* Question Text */}
              <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                {m.questionText}
              </h4>

              {/* Answer comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-2">
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-[11px] text-rose-700 uppercase">Lựa chọn của em:</span>
                    <span className="font-bold">{m.selectedOption || 'Chưa chọn'}. {m.selectedText}</span>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-[11px] text-emerald-700 uppercase">Đáp án chính xác:</span>
                    <span className="font-bold">{m.correctOption}. {m.correctText}</span>
                  </div>
                </div>
              </div>

              {/* Explanation Box */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>Giải thích & Ghi nhớ:</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-5">
                  {m.explanation}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
