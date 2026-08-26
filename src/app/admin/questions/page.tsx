'use client';

import React, { useEffect, useState } from 'react';
import { storage } from '@/lib/storage';
import { Question, GrammarTopic } from '@/types';
import {
  HelpCircle,
  Plus,
  BookOpen,
  CheckCircle2,
  Filter,
} from 'lucide-react';

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [topics, setTopics] = useState<GrammarTopic[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string>('ALL');

  // New Question Form Modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newTopicId, setNewTopicId] = useState<string>('');
  const [newQuestionText, setNewQuestionText] = useState<string>('');
  const [newOptA, setNewOptA] = useState<string>('');
  const [newOptB, setNewOptB] = useState<string>('');
  const [newOptC, setNewOptC] = useState<string>('');
  const [newOptD, setNewOptD] = useState<string>('');
  const [newCorrectOpt, setNewCorrectOpt] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [newExplanation, setNewExplanation] = useState<string>('');

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    loadQuestions();
    setMounted(true);
  }, []);

  const loadQuestions = () => {
    const qList = storage.getGrammarQuestions();
    const tList = storage.getGrammarTopics();
    setQuestions(qList);
    setTopics(tList);
    if (tList.length > 0) setNewTopicId(tList[0].id);
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText || !newOptA || !newOptB || !newOptC || !newOptD) return;

    storage.addGrammarQuestion({
      category: 'GRAMMAR',
      questionType: 'GRAMMAR_FILL_BLANK',
      grammarTopicId: newTopicId,
      questionText: newQuestionText,
      optionA: newOptA,
      optionB: newOptB,
      optionC: newOptC,
      optionD: newOptD,
      correctOption: newCorrectOpt,
      explanation: newExplanation || 'Giải thích ngữ pháp theo chuẩn Destination B1.',
      difficulty: 1,
      isActive: true,
    });

    loadQuestions();
    setShowAddModal(false);
    setNewQuestionText('');
    setNewOptA('');
    setNewOptB('');
    setNewOptC('');
    setNewOptD('');
    setNewExplanation('');
  };

  if (!mounted) return <div className="p-8 text-center text-slate-500">Đang tải...</div>;

  const filteredQuestions =
    selectedTopicId === 'ALL'
      ? questions
      : questions.filter((q) => q.grammarTopicId === selectedTopicId);

  const topicMap = new Map(topics.map((t) => [t.id, t.topicName]));

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Ngân hàng Câu hỏi Ngữ pháp (Question Bank)</h1>
          <p className="text-xs text-slate-500 mt-0.5">Quản lý các câu hỏi trắc nghiệm kèm lời giải thích theo từng chủ đề Destination B1.</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm câu hỏi mới</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setSelectedTopicId('ALL')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
            selectedTopicId === 'ALL'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          Tất cả ({questions.length})
        </button>
        {topics.map((t) => (
          <button
            key={t.id}
            onClick={() => setSelectedTopicId(t.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              selectedTopicId === t.id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.topicName}
          </button>
        ))}
      </div>

      {/* Questions Grid */}
      <div className="space-y-4">
        {filteredQuestions.map((q, idx) => (
          <div key={q.id} className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                Câu #{idx + 1} • {topicMap.get(q.grammarTopicId || '') || 'Grammar Topic'}
              </span>
              <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                Đáp án: {q.correctOption}
              </span>
            </div>

            <h3 className="font-bold text-slate-900 text-base">{q.questionText}</h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className={`p-2.5 rounded-xl border ${q.correctOption === 'A' ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold' : 'border-slate-200 text-slate-700'}`}>
                A. {q.optionA}
              </div>
              <div className={`p-2.5 rounded-xl border ${q.correctOption === 'B' ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold' : 'border-slate-200 text-slate-700'}`}>
                B. {q.optionB}
              </div>
              <div className={`p-2.5 rounded-xl border ${q.correctOption === 'C' ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold' : 'border-slate-200 text-slate-700'}`}>
                C. {q.optionC}
              </div>
              <div className={`p-2.5 rounded-xl border ${q.correctOption === 'D' ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold' : 'border-slate-200 text-slate-700'}`}>
                D. {q.optionD}
              </div>
            </div>

            <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <strong className="text-indigo-700">Giải thích:</strong> {q.explanation}
            </p>
          </div>
        ))}
      </div>

      {/* ADD QUESTION MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreateQuestion} className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900">Thêm câu hỏi mới vào Question Bank</h3>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Chủ đề ngữ pháp:</label>
              <select
                value={newTopicId}
                onChange={(e) => setNewTopicId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>{t.topicName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Nội dung câu hỏi:</label>
              <textarea
                value={newQuestionText}
                onChange={(e) => setNewQuestionText(e.target.value)}
                placeholder="Ví dụ: She ______ to London twice."
                className="w-full p-2.5 rounded-xl border border-slate-200 text-sm"
                rows={2}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Đáp án A:</label>
                <input type="text" value={newOptA} onChange={(e) => setNewOptA(e.target.value)} className="w-full p-2 rounded-xl border border-slate-200 text-xs" required />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Đáp án B:</label>
                <input type="text" value={newOptB} onChange={(e) => setNewOptB(e.target.value)} className="w-full p-2 rounded-xl border border-slate-200 text-xs" required />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Đáp án C:</label>
                <input type="text" value={newOptC} onChange={(e) => setNewOptC(e.target.value)} className="w-full p-2 rounded-xl border border-slate-200 text-xs" required />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Đáp án D:</label>
                <input type="text" value={newOptD} onChange={(e) => setNewOptD(e.target.value)} className="w-full p-2 rounded-xl border border-slate-200 text-xs" required />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Đáp án đúng:</label>
              <select
                value={newCorrectOpt}
                onChange={(e) => setNewCorrectOpt(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-white text-emerald-800"
              >
                <option value="A">Đáp án A</option>
                <option value="B">Đáp án B</option>
                <option value="C">Đáp án C</option>
                <option value="D">Đáp án D</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Giải thích chi tiết (Hiển thị khi học sinh xem câu sai):</label>
              <textarea
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
                placeholder="Giải thích vì sao chọn đáp án này..."
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                rows={2}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
              >
                Lưu câu hỏi
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
