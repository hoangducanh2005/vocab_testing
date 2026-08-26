'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { storage } from '@/lib/storage';
import { Week, VocabularyUnit, GrammarTopic, TestAttempt, User } from '@/types';
import {
  BookOpen,
  Sparkles,
  Play,
  FileCheck2,
  BookMarked,
  AlertTriangle,
  History,
  TrendingUp,
  Layers,
  ChevronDown,
} from 'lucide-react';

export default function StudentHomePage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allPublishedWeeks, setAllPublishedWeeks] = useState<Week[]>([]);
  const [selectedWeek, setSelectedWeek] = useState<Week | null>(null);
  const [vocabUnit, setVocabUnit] = useState<VocabularyUnit | null>(null);
  const [grammarTopicA, setGrammarTopicA] = useState<GrammarTopic | null>(null);
  const [grammarTopicB, setGrammarTopicB] = useState<GrammarTopic | null>(null);
  const [weakVocabCount, setWeakVocabCount] = useState<number>(0);
  const [recentAttempts, setRecentAttempts] = useState<TestAttempt[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    const user = storage.getCurrentUser();
    if (!user) {
      router.push('/login');
      return;
    }
    setCurrentUser(user);

    const published = storage.getWeeks().filter((w) => w.isPublished);
    setAllPublishedWeeks(published);

    // Default to the latest published week (e.g. Week 27 or Week 5)
    const initialWeek = published[published.length - 1] || storage.getWeeks()[0];
    if (initialWeek) {
      loadWeekData(initialWeek);
    }

    const mastery = storage.getVocabMastery(user.id);
    setWeakVocabCount(mastery.filter((m) => m.status === 'WEAK').length);

    const attempts = storage.getAttempts().filter((a) => a.status === 'SUBMITTED');
    setRecentAttempts(attempts.slice(0, 4));
    setMounted(true);
  }, [router]);

  const loadWeekData = (week: Week) => {
    setSelectedWeek(week);
    const units = storage.getVocabUnits();
    const unit = units.find((u) => u.id === week.vocabUnitId);
    setVocabUnit(unit || null);

    const topics = storage.getGrammarTopics();
    setGrammarTopicA(topics.find((t) => t.id === week.grammarTopicAId) || null);
    setGrammarTopicB(topics.find((t) => t.id === week.grammarTopicBId) || null);
  };

  const handleSelectWeek = (weekId: string) => {
    const target = allPublishedWeeks.find((w) => w.id === weekId);
    if (target) loadWeekData(target);
  };

  if (!mounted || !selectedWeek) {
    return <div className="p-8 text-center text-slate-500">Đang tải nội dung học...</div>;
  }

  // Action handlers to start tests
  const handleStartVocabTest = () => {
    if (!vocabUnit) return;
    const attempt = storage.startNewTest({
      testType: 'VOCAB_TEST',
      unitId: vocabUnit.id,
      title: `Kiểm tra Từ vựng: Unit ${vocabUnit.unitNumber} (${vocabUnit.title})`,
      totalQuestions: 20,
      weekNumber: selectedWeek.weekNumber,
    });
    router.push(`/test/${attempt.id}`);
  };

  const handleStartGrammarTest = (topic: GrammarTopic) => {
    const attempt = storage.startNewTest({
      testType: 'GRAMMAR_TEST',
      grammarTopicId: topic.id,
      title: `Kiểm tra Ngữ pháp: ${topic.topicName}`,
      totalQuestions: 10,
      weekNumber: selectedWeek.weekNumber,
    });
    router.push(`/test/${attempt.id}`);
  };

  const handleStartWeeklyReview = () => {
    if (!vocabUnit) return;
    const attempt = storage.startNewTest({
      testType: 'WEEKLY_REVIEW',
      unitId: vocabUnit.id,
      title: `Tổng ôn Tuần ${selectedWeek.weekNumber} (${vocabUnit.title})`,
      totalQuestions: 24,
      weakRatio: 0.35,
      weekNumber: selectedWeek.weekNumber,
    });
    router.push(`/test/${attempt.id}`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Week Selector Tab Bar */}
      {allPublishedWeeks.length > 1 && (
        <div className="flex items-center justify-between bg-white p-2 sm:p-3 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-bold text-slate-500 uppercase px-2">Chọn Tuần học:</span>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {allPublishedWeeks.map((w) => (
              <button
                key={w.id}
                onClick={() => handleSelectWeek(w.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  selectedWeek.id === w.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Tuần {w.weekNumber}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Notice if logged in as Admin/Tutor */}
      {currentUser?.role === 'admin' && (
        <div className="bg-purple-50 border border-purple-200 rounded-2xl p-3 sm:p-4 flex items-center justify-between gap-2 text-xs font-semibold text-purple-900">
          <span>🔔 Bạn đang xem giao diện học sinh với vai trò <strong>Gia sư</strong> ({currentUser.fullName}).</span>
          <Link
            href="/admin"
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition shrink-0"
          >
            Đến Dashboard Quản trị
          </Link>
        </div>
      )}

      {/* Hero Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-indigo-100">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-indigo-100 text-xs font-semibold backdrop-blur-xs mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Destination B1 • Tuần {selectedWeek.weekNumber}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Chào {currentUser?.fullName || 'KIT'}! Tuần {selectedWeek.weekNumber}: {vocabUnit?.title} 👋
            </h1>
            <p className="text-indigo-100 text-sm sm:text-base mt-1 max-w-xl">
              Từ vựng Unit {vocabUnit?.unitNumber} & Ngữ pháp: {grammarTopicA?.topicName} và {grammarTopicB?.topicName}.
            </p>
          </div>

          {/* Quick Review CTA inside Hero */}
          <button
            onClick={handleStartWeeklyReview}
            className="flex items-center justify-center gap-2 bg-white text-indigo-700 font-bold px-6 py-3.5 rounded-2xl shadow-md hover:bg-indigo-50 hover:scale-[1.02] active:scale-[0.98] transition text-sm sm:text-base whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-indigo-700" />
            <span>Làm Tổng Ôn Tuần {selectedWeek.weekNumber} (24 câu)</span>
          </button>
        </div>
      </div>

      {/* Weak Points Warning Alert if any */}
      {weakVocabCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Em có <span className="text-amber-700 font-extrabold">{weakVocabCount} từ vựng</span> chưa thuộc vững
              </h3>
              <p className="text-xs text-slate-600">Độ chính xác dưới 60%. Hãy ôn lại để xuất hiện đúng trong bài Review!</p>
            </div>
          </div>
          <Link
            href="/weak-points"
            className="shrink-0 text-xs sm:text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl transition"
          >
            Ôn từ yếu ngay
          </Link>
        </div>
      )}

      {/* Main Learning Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Module 1: Vocabulary */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col justify-between hover:border-indigo-200 transition">
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Từ vựng • Unit {vocabUnit?.unitNumber}</span>
            <h3 className="font-bold text-slate-900 text-lg mt-0.5">{vocabUnit?.title}</h3>
            <p className="text-xs text-slate-500 mt-1">{vocabUnit?.description || '20+ từ vựng, cụm từ & phrasal verbs cốt lõi.'}</p>
          </div>

          <div className="mt-6 flex flex-col gap-2">
            <Link
              href={`/vocabulary/${vocabUnit?.id}/practice`}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold text-center transition"
            >
              📖 Luyện tập Flashcard & Trắc nghiệm
            </Link>
            <button
              onClick={handleStartVocabTest}
              className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold text-center transition flex items-center justify-center gap-1.5"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Làm bài Test Từ vựng (20 câu)</span>
            </button>
          </div>
        </div>

        {/* Module 2: Grammar Topic A */}
        {grammarTopicA && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col justify-between hover:border-indigo-200 transition">
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <BookMarked className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Ngữ pháp A</span>
              <h3 className="font-bold text-slate-900 text-lg mt-0.5">{grammarTopicA.topicName}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{grammarTopicA.description}</p>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <Link
                href={`/grammar/${grammarTopicA.slug}`}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold text-center transition"
              >
                📘 Xem lý thuyết & Lỗi sai thường gặp
              </Link>
              <button
                onClick={() => handleStartGrammarTest(grammarTopicA)}
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold text-center transition flex items-center justify-center gap-1.5"
              >
                <FileCheck2 className="w-4 h-4" />
                <span>Làm Test Ngữ pháp A (10 câu)</span>
              </button>
            </div>
          </div>
        )}

        {/* Module 3: Grammar Topic B */}
        {grammarTopicB && (
          <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col justify-between hover:border-indigo-200 transition">
            <div>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                <BookMarked className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">Ngữ pháp B</span>
              <h3 className="font-bold text-slate-900 text-lg mt-0.5">{grammarTopicB.topicName}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{grammarTopicB.description}</p>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <Link
                href={`/grammar/${grammarTopicB.slug}`}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold text-center transition"
              >
                📘 Xem lý thuyết & Lỗi sai thường gặp
              </Link>
              <button
                onClick={() => handleStartGrammarTest(grammarTopicB)}
                className="w-full py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold text-center transition flex items-center justify-center gap-1.5"
              >
                <FileCheck2 className="w-4 h-4" />
                <span>Làm Test Ngữ pháp B (10 câu)</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Recent Test History */}
      {recentAttempts.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-slate-500" />
              <h3 className="font-bold text-slate-900 text-base">Lịch sử làm bài gần đây</h3>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {recentAttempts.map((attempt) => (
              <div key={attempt.id} className="py-3 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">{attempt.testTitle}</h4>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                    <span>{new Date(attempt.submittedAt || attempt.startedAt).toLocaleDateString('vi-VN')}</span>
                    <span>•</span>
                    <span className="font-medium text-slate-700">Điểm: {attempt.score}/{attempt.totalQuestions} ({attempt.percentage}%)</span>
                    {attempt.improvementPercentage ? (
                      <span className="text-emerald-600 font-semibold flex items-center gap-0.5">
                        <TrendingUp className="w-3 h-3" /> +{attempt.improvementPercentage}%
                      </span>
                    ) : null}
                  </div>
                </div>

                <Link
                  href={`/attempt/${attempt.id}/result`}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg transition"
                >
                  Xem kết quả
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
