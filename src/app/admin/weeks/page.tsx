'use client';

import React, { useEffect, useState } from 'react';
import { storage } from '@/lib/storage';
import { Week, VocabularyUnit, GrammarTopic } from '@/types';
import {
  Calendar,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  BookOpen,
  Sparkles,
} from 'lucide-react';

export default function AdminWeeksPage() {
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [unitsMap, setUnitsMap] = useState<Map<string, VocabularyUnit>>(new Map());
  const [grammarMap, setGrammarMap] = useState<Map<string, GrammarTopic>>(new Map());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    loadWeeks();
    setMounted(true);
  }, []);

  const loadWeeks = () => {
    const wList = storage.getWeeks();
    setWeeks(wList);

    const uMap = new Map(storage.getVocabUnits().map((u) => [u.id, u]));
    const gMap = new Map(storage.getGrammarTopics().map((g) => [g.id, g]));
    setUnitsMap(uMap);
    setGrammarMap(gMap);
  };

  const handleTogglePublish = (weekId: string) => {
    storage.toggleWeekPublish(weekId);
    loadWeeks();
  };

  if (!mounted) return <div className="p-8 text-center text-slate-500">Đang tải...</div>;

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex items-center justify-between bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Quản lý Tuần học & Publish Đề thi</h1>
          <p className="text-xs text-slate-500 mt-0.5">Bật/Tắt trạng thái Publish để học sinh nhìn thấy nội dung tuần mới trên trang chủ.</p>
        </div>
      </div>

      {/* Week Cards */}
      <div className="space-y-4">
        {weeks.map((week) => {
          const vocab = unitsMap.get(week.vocabUnitId);
          const grammarA = grammarMap.get(week.grammarTopicAId);
          const grammarB = grammarMap.get(week.grammarTopicBId);

          return (
            <div
              key={week.id}
              className={`bg-white rounded-3xl border p-6 shadow-xs space-y-4 transition ${
                week.isPublished ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-slate-200 opacity-75'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-black">
                    W{week.weekNumber}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-lg">{week.title}</h3>
                    <span className="text-xs text-slate-500">Tạo ngày: {new Date(week.createdAt).toLocaleDateString('vi-VN')}</span>
                  </div>
                </div>

                {/* Publish Toggle Button */}
                <button
                  onClick={() => handleTogglePublish(week.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
                    week.isPublished
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                      : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                  }`}
                >
                  {week.isPublished ? (
                    <>
                      <Eye className="w-4 h-4" />
                      <span>Đang Hiện (Published)</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-4 h-4" />
                      <span>Đang Ẩn (Draft)</span>
                    </>
                  )}
                </button>
              </div>

              {/* Module Configurations */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-blue-600 block mb-1">📘 Từ vựng</span>
                  <span className="font-bold text-slate-900 block text-sm">
                    {vocab ? `Unit ${vocab.unitNumber}: ${vocab.title}` : 'Chưa gán Unit'}
                  </span>
                  <span className="text-slate-500">Test 20 câu • Trắc nghiệm 4 dạng</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-emerald-600 block mb-1">📗 Ngữ pháp A</span>
                  <span className="font-bold text-slate-900 block text-sm">
                    {grammarA ? grammarA.topicName : 'Chưa gán topic'}
                  </span>
                  <span className="text-slate-500">Test 10 câu • Điền từ / Tìm lỗi sai</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-purple-600 block mb-1">📗 Ngữ pháp B</span>
                  <span className="font-bold text-slate-900 block text-sm">
                    {grammarB ? grammarB.topicName : 'Chưa gán topic'}
                  </span>
                  <span className="text-slate-500">Test 10 câu • Phân biệt liên tục</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
