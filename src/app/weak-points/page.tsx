'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { storage } from '@/lib/storage';
import { VocabularyItem, VocabularyMastery, GrammarMastery, GrammarTopic } from '@/types';
import {
  AlertTriangle,
  RotateCcw,
  BookOpen,
  ArrowRight,
  Sparkles,
  TrendingDown,
  CheckCircle2,
} from 'lucide-react';

export default function WeakPointsPage() {
  const router = useRouter();
  const [weakVocabList, setWeakVocabList] = useState<Array<{ item: VocabularyItem; mastery: VocabularyMastery }>>([]);
  const [weakGrammarList, setWeakGrammarList] = useState<Array<{ topic: GrammarTopic; mastery: GrammarMastery }>>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    const allVocab = storage.getVocabItems();
    const vocabMastery = storage.getVocabMastery();
    const vocabMap = new Map(allVocab.map((v) => [v.id, v]));

    const weakV = vocabMastery
      .filter((m) => m.status === 'WEAK')
      .map((m) => ({
        item: vocabMap.get(m.vocabItemId)!,
        mastery: m,
      }))
      .filter((w) => w.item !== undefined);

    const allGrammar = storage.getGrammarTopics();
    const grammarMastery = storage.getGrammarMastery();
    const grammarMap = new Map(allGrammar.map((g) => [g.id, g]));

    const weakG = grammarMastery
      .filter((m) => m.status === 'WEAK' || m.accuracyPercentage < 65)
      .map((m) => ({
        topic: grammarMap.get(m.grammarTopicId)!,
        mastery: m,
      }))
      .filter((g) => g.topic !== undefined);

    setWeakVocabList(weakV);
    setWeakGrammarList(weakG);
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="p-8 text-center text-slate-500">Đang tải điểm yếu...</div>;
  }

  const handlePracticeWeakWords = () => {
    if (weakVocabList.length === 0) {
      alert('Không có từ vựng yếu nào cần luyện tập!');
      return;
    }

    const attempt = storage.startNewTest({
      testType: 'VOCAB_PRACTICE',
      unitId: 'unit_5',
      title: 'Luyện tập Chuyên sâu Từ vựng Yếu (Weak Vocabulary)',
      totalQuestions: Math.min(10, weakVocabList.length * 2),
      weakRatio: 1.0, // 100% weak items
      weekNumber: 5,
    });

    router.push(`/test/${attempt.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-3xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold mb-2">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Chế độ Củng cố Kiến thức</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Điểm yếu cần khắc phục</h1>
            <p className="text-xs sm:text-sm text-amber-100 mt-1">
              Những từ vựng & chủ đề ngữ pháp có độ chính xác dưới 60%.
            </p>
          </div>

          <button
            onClick={handlePracticeWeakWords}
            disabled={weakVocabList.length === 0}
            className="flex items-center justify-center gap-2 bg-white text-amber-800 font-extrabold px-6 py-3.5 rounded-2xl shadow-sm hover:bg-amber-50 active:scale-95 transition text-sm whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Luyện tập từ yếu ngay</span>
          </button>
        </div>
      </div>

      {/* Weak Vocabulary Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-rose-500" />
            <h2 className="font-bold text-slate-900 text-base">Từ vựng chưa thuộc vững ({weakVocabList.length})</h2>
          </div>
          <span className="text-xs text-slate-500">Độ chính xác &lt; 60%</span>
        </div>

        {weakVocabList.length === 0 ? (
          <div className="text-center py-6 text-slate-500 text-sm">
            🎉 Không có từ vựng yếu nào! Em đã làm chủ toàn bộ từ vựng.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {weakVocabList.map(({ item, mastery }) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-2 hover:border-amber-300 transition"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase">{item.partOfSpeech}</span>
                    <span className="text-xs font-extrabold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                      {mastery.accuracyPercentage}% ({mastery.correctCount}/{mastery.attemptsCount})
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{item.word}</h3>
                  <p className="text-xs text-slate-600">{item.meaning}</p>
                </div>
                <p className="text-[11px] text-slate-400 italic">"{item.example}"</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Weak Grammar Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-600" />
            <h2 className="font-bold text-slate-900 text-base">Ngữ pháp cần củng cố ({weakGrammarList.length})</h2>
          </div>
        </div>

        {weakGrammarList.length === 0 ? (
          <div className="text-center py-4 text-slate-500 text-sm">
            Tất cả chủ đề ngữ pháp đều đạt độ chính xác cao.
          </div>
        ) : (
          <div className="space-y-3">
            {weakGrammarList.map(({ topic, mastery }) => (
              <div
                key={topic.id}
                className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200 flex items-center justify-between"
              >
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">{topic.topicName}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Độ chính xác: <strong className="text-purple-700">{mastery.accuracyPercentage}%</strong> ({mastery.correctCount}/{mastery.attemptsCount} câu đúng)
                  </p>
                </div>
                <Link
                  href={`/grammar/${topic.slug}`}
                  className="text-xs font-bold text-purple-700 bg-white border border-purple-200 px-3 py-1.5 rounded-xl hover:bg-purple-100 transition"
                >
                  Xem lý thuyết →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
