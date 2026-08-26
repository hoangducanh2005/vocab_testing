'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import {
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState<string>('kit');
  const [password, setPassword] = useState<string>('123');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    setMounted(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const result = storage.login(username, password);
    if (!result.success || !result.user) {
      setErrorMessage(result.message || 'Đăng nhập không thành công');
      return;
    }

    if (result.user.role === 'admin') {
      router.push('/admin');
    } else {
      router.push('/home');
    }
  };

  const handleQuickLogin = (role: 'student' | 'admin') => {
    const uName = role === 'student' ? 'kit' : 'tutor';
    const result = storage.login(uName, '123');
    if (result.success && result.user) {
      if (result.user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/home');
      }
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-8">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-200">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Đăng nhập Destination B1
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Phân quyền độc lập: Học sinh KIT và Gia sư Thầy Đức
          </p>
        </div>

        {/* 1-Click Quick Demo Login Capsules */}
        <div className="bg-slate-100/80 p-3.5 rounded-2xl border border-slate-200 space-y-2">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block px-1 text-center">
            ⚡ Đăng nhập nhanh 1-Click
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickLogin('student')}
              className="flex items-center justify-center gap-1.5 p-2.5 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-xl text-xs font-bold text-indigo-900 transition shadow-2xs"
            >
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              <span>Học sinh KIT</span>
            </button>
            <button
              onClick={() => handleQuickLogin('admin')}
              className="flex items-center justify-center gap-1.5 p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-2xs"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Gia sư (Admin)</span>
            </button>
          </div>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleLogin} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-4">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Tên đăng nhập (Username):</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="kit hoặc tutor"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-slate-50 focus:bg-white focus:outline-indigo-600 transition"
                required
              />
            </div>
            <span className="text-[11px] text-slate-400 block mt-1">Gợi ý tài khoản: <code>kit</code> hoặc <code>tutor</code></span>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Mật khẩu:</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mật khẩu: 123"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-slate-50 focus:bg-white focus:outline-indigo-600 transition"
                required
              />
            </div>
            <span className="text-[11px] text-slate-400 block mt-1">Mật khẩu mặc định: <code>123</code></span>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-bold text-sm rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
          >
            <span>Đăng nhập</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
