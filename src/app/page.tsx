'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { storage } from '@/lib/storage';
import { BookOpen, GraduationCap, ShieldCheck, ArrowRight, Sparkles, LogIn } from 'lucide-react';

export default function RootPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    const user = storage.getCurrentUser();
    if (user) {
      if (user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/home');
      }
    }
    setMounted(true);
  }, [router]);

  if (!mounted) return null;

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4">
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-6 shadow-xs">
        <Sparkles className="w-3.5 h-3.5" />
        <span>Destination B1 Testing & Review Platform</span>
      </div>

      <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight max-w-2xl leading-tight">
        Hệ thống Kiểm tra & Tổng ôn <span className="text-indigo-600">Destination B1</span>
      </h1>

      <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-xl">
        Learn with tutor → Test on web → Find weak points → Review mistakes → Retest
      </p>

      {/* Role Selection to Login */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-md">
        {/* Student Option */}
        <Link
          href="/login?role=student"
          className="group relative flex flex-col items-start p-5 bg-white rounded-2xl border-2 border-indigo-500/20 hover:border-indigo-600 hover:shadow-lg hover:shadow-indigo-50 transition-all text-left"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-lg">Tôi là KIT (Học sinh)</h3>
          <p className="text-xs text-slate-500 mt-1">Luyện từ vựng Unit 27, làm bài test tuần, xem câu sai & ôn điểm yếu.</p>
          <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-indigo-600">
            <span>Đăng nhập học tập</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
          </div>
        </Link>

        {/* Tutor Option */}
        <Link
          href="/login?role=admin"
          className="group relative flex flex-col items-start p-5 bg-white rounded-2xl border-2 border-slate-200 hover:border-indigo-600 hover:shadow-lg hover:shadow-indigo-50 transition-all text-left"
        >
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 text-lg">Tôi là Gia sư / Tutor</h3>
          <p className="text-xs text-slate-500 mt-1">Theo dõi điểm yếu của KIT, import từ vựng CSV, xuất bản đề thi tuần.</p>
          <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-slate-700 group-hover:text-indigo-600">
            <span>Đăng nhập Quản trị</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
          </div>
        </Link>
      </div>
    </div>
  );
}
