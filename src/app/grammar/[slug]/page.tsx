'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { storage } from '@/lib/storage';
import { GrammarTopic } from '@/types';
import {
  ArrowLeft,
  BookOpen,
  FileCheck2,
  AlertCircle,
  Lightbulb,
} from 'lucide-react';

export default function GrammarLearningPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [topic, setTopic] = useState<GrammarTopic | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    const topics = storage.getGrammarTopics();
    const current = topics.find((t) => t.slug === slug) || topics[0];
    setTopic(current);
    setMounted(true);
  }, [slug]);

  if (!mounted || !topic) {
    return <div className="p-8 text-center text-slate-500">Đang tải bài học ngữ pháp...</div>;
  }

  const handleStartGrammarTest = () => {
    const attempt = storage.startNewTest({
      testType: 'GRAMMAR_TEST',
      grammarTopicId: topic.id,
      title: `Kiểm tra: ${topic.topicName}`,
      totalQuestions: 10,
      weekNumber: 27,
    });
    router.push(`/test/${attempt.id}`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/home"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về trang chủ</span>
        </Link>

        <button
          onClick={handleStartGrammarTest}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl shadow-xs transition"
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Làm bài Test (10 câu)</span>
        </button>
      </div>

      {/* Hero Title */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-3">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Destination B1 • Grammar Focus</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{topic.topicName}</h1>
        <p className="text-sm text-slate-500 mt-1">{topic.description}</p>
      </div>

      {/* RENDER CONTENT BASED ON SLUG */}
      {slug === 'so-such-too-enough' ? (
        /* --- UNIT 25: SO, SUCH, TOO, ENOUGH --- */
        <div className="space-y-6">
          {/* Section 1: So vs Such */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-bold">1</span>
              <span>So vs Such (quá... đến nỗi mà)</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-1.5">
                <span className="text-xs font-bold text-indigo-700 block">SO + TÍNH TỪ / TRẠNG TỪ</span>
                <code className="text-xs font-bold text-slate-900 block">so + adj / adv (+ that...)</code>
                <p className="text-xs text-slate-600 mt-1">
                  Ví dụ: The music was <strong>so loud</strong> that we couldn't speak.
                </p>
                <p className="text-xs text-slate-600">
                  He ran <strong>so quickly</strong> that nobody could catch him.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1.5">
                <span className="text-xs font-bold text-purple-700 block">SUCH + CỤM DANH TỪ</span>
                <code className="text-xs font-bold text-slate-900 block">such + (a/an) + (adj) + noun (+ that...)</code>
                <p className="text-xs text-slate-600 mt-1">
                  Ví dụ: It was <strong>such a lovely day</strong> that we had a picnic.
                </p>
                <p className="text-xs text-slate-600">
                  They are <strong>such friendly people</strong>. (danh từ số nhiều không dùng a/an)
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Too vs Enough */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-bold">2</span>
              <span>Too vs Enough (Quá mức vs Đủ)</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100 space-y-1.5">
                <span className="text-xs font-bold text-rose-700 block">TOO (Quá mức không thể làm gì)</span>
                <code className="text-xs font-bold text-slate-900 block">too + adj / adv + (for sb) + to-V</code>
                <p className="text-xs text-slate-600 mt-1">
                  The soup is <strong>too hot to eat</strong>. (Súp quá nóng không ăn được)
                </p>
                <p className="text-xs text-slate-600">
                  The box was <strong>too heavy for him to lift</strong>.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-1.5">
                <span className="text-xs font-bold text-emerald-700 block">ENOUGH (Vừa đủ để làm gì)</span>
                <code className="text-xs font-bold text-slate-900 block">adj / adv + ENOUGH + to-V</code>
                <code className="text-xs font-bold text-slate-900 block">ENOUGH + NOUN</code>
                <p className="text-xs text-slate-600 mt-1">
                  He isn't <strong>old enough to drive</strong>. (Tính từ đứng TRƯỚC enough)
                </p>
                <p className="text-xs text-slate-600">
                  Do we have <strong>enough money</strong>? (Enough đứng TRƯỚC danh từ)
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Common Mistakes */}
          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 shadow-xs space-y-3">
            <h2 className="text-lg font-bold text-amber-900 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <span>Bẫy đề thi Destination B1 Unit 25 cần tránh</span>
            </h2>
            <div className="space-y-2 text-xs sm:text-sm">
              <div className="p-3 bg-white rounded-xl border border-amber-200 flex items-center justify-between">
                <span className="text-rose-600 line-through">❌ She is enough tall to play basketball.</span>
                <span className="text-emerald-700 font-bold">✓ She is tall enough to play basketball.</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-amber-200 flex items-center justify-between">
                <span className="text-rose-600 line-through">❌ It was so wonderful holiday.</span>
                <span className="text-emerald-700 font-bold">✓ It was such a wonderful holiday.</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-amber-200 flex items-center justify-between">
                <span className="text-rose-600 line-through">❌ The shoes were too much expensive.</span>
                <span className="text-emerald-700 font-bold">✓ The shoes were too expensive.</span>
              </div>
            </div>
          </div>
        </div>
      ) : slug === 'comparatives-and-superlatives' ? (
        /* --- UNIT 26: COMPARATIVES & SUPERLATIVES --- */
        <div className="space-y-6">
          {/* Section 1: Formations */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-bold">1</span>
              <span>Cấu trúc So sánh hơn & So sánh nhất</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="font-bold text-indigo-700 block">Tính từ ngắn (1 âm tiết):</span>
                <p>• Hơn: <code>adj + -er + than</code> (faster than, bigger than)</p>
                <p>• Nhất: <code>the + adj + -est</code> (the fastest, the biggest)</p>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="font-bold text-indigo-700 block">Tính từ dài (2 âm tiết trở lên):</span>
                <p>• Hơn: <code>more / less + adj + than</code> (more expensive than)</p>
                <p>• Nhất: <code>the most / the least + adj</code> (the most beautiful)</p>
              </div>
            </div>
          </div>

          {/* Section 2: Irregular Adjectives Table */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-bold">2</span>
              <span>Bảng tính từ Bất quy tắc (Irregulars)</span>
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-semibold">
                    <th className="pb-2">Nguyên thể</th>
                    <th className="pb-2">So sánh hơn</th>
                    <th className="pb-2">So sánh nhất</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  <tr><td className="py-2">good / well</td><td className="text-emerald-700 font-bold">better</td><td className="text-emerald-700 font-bold">the best</td></tr>
                  <tr><td className="py-2">bad / badly</td><td className="text-rose-700 font-bold">worse</td><td className="text-rose-700 font-bold">the worst</td></tr>
                  <tr><td className="py-2">far</td><td className="text-indigo-700 font-bold">farther / further</td><td className="text-indigo-700 font-bold">the farthest / furthest</td></tr>
                  <tr><td className="py-2">little</td><td className="font-bold">less</td><td className="font-bold">the least</td></tr>
                  <tr><td className="py-2">much / many</td><td className="font-bold">more</td><td className="font-bold">the most</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 3: Advanced Patterns */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-bold">3</span>
              <span>Các cấu trúc so sánh mở rộng</span>
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <span className="text-indigo-600 font-bold">•</span>
                <span><strong>So sánh bằng (as... as):</strong> <code>as + adj / adv + as</code> ➔ <em>My new phone is not as heavy as the old one.</em></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-600 font-bold">•</span>
                <span><strong>Ngày càng... (more and more):</strong> <em>The test is getting harder and harder.</em> / <em>She became more and more nervous.</em></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-indigo-600 font-bold">•</span>
                <span><strong>Càng... càng... (The..., the...):</strong> <code>The + comparative..., the + comparative...</code> ➔ <em>The harder you study, the better your grades will be.</em></span>
              </li>
            </ul>
          </div>
        </div>
      ) : (
        /* --- UNIT 5 GRAMMAR TOPICS (PRESENT PERFECT) --- */
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Cấu trúc thì Hiện tại hoàn thành</h2>
          <p className="text-sm text-slate-600">
            Dùng diễn tả hành động trong quá khứ liên quan tới hiện tại hoặc nhấn mạnh trải nghiệm và tính liên tục.
          </p>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <code className="text-sm font-bold text-indigo-700">S + have/has + (been) + V3/V-ing</code>
          </div>
        </div>
      )}

      {/* Bottom Action */}
      <div className="text-center pt-4">
        <button
          onClick={handleStartGrammarTest}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3.5 rounded-2xl shadow-md transition"
        >
          <FileCheck2 className="w-5 h-5" />
          <span>Bắt đầu làm bài Test kiểm tra kiến thức (10 câu)</span>
        </button>
      </div>
    </div>
  );
}
