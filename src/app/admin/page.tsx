'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { storage } from '@/lib/storage';
import { TutorDashboardStats } from '@/types';
import {
  GraduationCap,
  Sparkles,
  AlertTriangle,
  BookOpen,
  TrendingUp,
  History,
  CheckCircle2,
  FilePlus,
  Calendar,
  Layers,
  ArrowRight,
} from 'lucide-react';

export default function TutorDashboardPage() {
  const [stats, setStats] = useState<TutorDashboardStats | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    setStats(storage.getTutorStats());
    setMounted(true);
  }, []);

  if (!mounted || !stats) {
    return <div className="p-8 text-center text-slate-500">Đang tải số liệu học sinh...</div>;
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-200">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Tiến độ của {stats.studentName}
              </h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                Tuần {stats.currentWeek}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Destination B1 • Theo dõi và định hướng buổi học tới</p>
          </div>
        </div>

        {/* Quick Admin Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/admin/vocabulary"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
          >
            <FilePlus className="w-4 h-4" />
            <span>Import CSV Từ vựng</span>
          </Link>
          <Link
            href="/admin/weeks"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition"
          >
            <Calendar className="w-4 h-4" />
            <span>Quản lý Tuần học</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Overall Mastery */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-lg">
            {stats.overallMasteryPercentage}%
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500">Độ thuộc từ vựng (Mastery)</span>
            <h3 className="text-xl font-extrabold text-slate-900">
              {stats.masteredVocabCount} / {stats.totalVocabCount} từ
            </h3>
          </div>
        </div>

        {/* Card 2: Weak Vocabulary Count */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center font-black text-lg">
            {stats.weakVocabList.length}
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500">Từ vựng đang yếu (&lt;60%)</span>
            <h3 className="text-xl font-extrabold text-rose-600">Cần ôn tập gấp</h3>
          </div>
        </div>

        {/* Card 3: Weak Grammar Count */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-black text-lg">
            {stats.weakGrammarList.length}
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500">Chủ đề ngữ pháp cần củng cố</span>
            <h3 className="text-xl font-extrabold text-slate-900">
              {stats.weakGrammarList.length > 0 ? stats.weakGrammarList[0].topicName : 'Đã nắm tốt'}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Focus: Weak Points for Next Lesson */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Left: Weak Vocabulary Table */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              <h2 className="font-bold text-slate-900 text-base">Từ vựng hay sai cần nhắc ở buổi tới</h2>
            </div>
            <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
              {stats.weakVocabList.length} từ
            </span>
          </div>

          {stats.weakVocabList.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">Không có từ vựng nào bị đánh giá Yếu.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.weakVocabList.map((v) => (
                <div key={v.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{v.word}</h4>
                    <p className="text-xs text-slate-500">{v.meaning}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-rose-600 block">{v.accuracy}% đúng</span>
                    <span className="text-[10px] text-slate-400">Đã làm {v.attemptsCount} lần</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Weak Grammar Topics */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-600" />
              <h2 className="font-bold text-slate-900 text-base">Ngữ pháp học sinh chưa vững</h2>
            </div>
          </div>

          {stats.weakGrammarList.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">Học sinh đã nắm vững các chủ đề ngữ pháp.</p>
          ) : (
            <div className="space-y-3">
              {stats.weakGrammarList.map((g) => (
                <div key={g.id} className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-purple-950 text-sm sm:text-base">{g.topicName}</h4>
                    <span className="text-xs font-extrabold text-purple-700 bg-white px-2.5 py-0.5 rounded-full border border-purple-200">
                      {g.accuracy}% chính xác
                    </span>
                  </div>
                  <p className="text-xs text-purple-800 mt-1">
                    Gợi ý: Dành 15 phút đầu buổi học tới ôn lại cách dùng nhấn mạnh tính liên tục và các stative verbs.
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Test History & Retest Improvement Table */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600" />
            <h2 className="font-bold text-slate-900 text-base">Lịch sử bài làm & Độ tiến bộ sau Retest</h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-semibold">
                <th className="pb-3">Bài kiểm tra</th>
                <th className="pb-3">Thời gian</th>
                <th className="pb-3">Điểm số</th>
                <th className="pb-3">Tỷ lệ đúng</th>
                <th className="pb-3">Tiến bộ (Retest)</th>
                <th className="pb-3 text-right">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.recentAttempts.map((att) => (
                <tr key={att.attemptId} className="hover:bg-slate-50">
                  <td className="py-3.5 font-bold text-slate-900">{att.testTitle}</td>
                  <td className="py-3.5 text-slate-500">
                    {new Date(att.date).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="py-3.5 font-semibold text-slate-700">
                    {att.score} / {att.totalQuestions}
                  </td>
                  <td className="py-3.5">
                    <span
                      className={`font-bold px-2 py-0.5 rounded-md text-xs ${
                        att.percentage >= 80
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {att.percentage}%
                    </span>
                  </td>
                  <td className="py-3.5">
                    {att.improvement ? (
                      <span className="inline-flex items-center gap-0.5 text-emerald-600 font-extrabold text-xs bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        <TrendingUp className="w-3.5 h-3.5" /> +{att.improvement}%
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">— (Lần 1)</span>
                    )}
                  </td>
                  <td className="py-3.5 text-right">
                    <Link
                      href={`/attempt/${att.attemptId}/result`}
                      className="text-indigo-600 hover:text-indigo-800 font-semibold text-xs"
                    >
                      Xem bài làm →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
