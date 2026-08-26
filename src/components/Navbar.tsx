'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import { User } from '@/types';
import {
  BookOpen,
  GraduationCap,
  ShieldCheck,
  RotateCcw,
  Home,
  AlertTriangle,
  LayoutDashboard,
  LogOut,
  LogIn,
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    setCurrentUser(storage.getCurrentUser());
    setMounted(true);
  }, [pathname]);

  if (!mounted) {
    return (
      <header className="bg-white border-b border-slate-200 h-16 sticky top-0 z-40 flex items-center justify-between px-4 sm:px-6 shadow-sm">
        <div className="flex items-center gap-2 font-bold text-indigo-600">
          <BookOpen className="w-6 h-6" />
          <span>Destination B1 Platform</span>
        </div>
      </header>
    );
  }

  const isStudent = currentUser?.role === 'student';
  const isAdmin = currentUser?.role === 'admin';

  const handleLogout = () => {
    storage.logout();
    setCurrentUser(null);
    router.push('/login');
  };

  const handleResetData = () => {
    if (confirm('Bạn có chắc muốn đặt lại toàn bộ dữ liệu gốc Destination B1 (Unit 5, 25, 26, 27 và học sinh KIT)?')) {
      localStorage.clear();
      storage.initialize();
      alert('Đã khôi phục dữ liệu gốc Destination B1 thành công!');
      window.location.reload();
    }
  };

  // Hide nav during focused test taking
  if (pathname.startsWith('/test/')) {
    return null;
  }

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href={isStudent ? '/home' : isAdmin ? '/admin' : '/login'} className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-sm shadow-indigo-200">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-slate-900 leading-tight flex items-center gap-1.5">
              <span>Destination B1</span>
              <span className="text-[10px] font-semibold tracking-wide bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded-full border border-indigo-200">
                TEST & REVIEW
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">Testing Platform for 1-on-1 Tutoring</p>
          </div>
        </Link>

        {/* Navigation links - STRICT ROLE-BASED SEGREGATION */}
        {currentUser && (
          <nav className="hidden md:flex items-center gap-1">
            {isStudent && (
              <>
                <Link
                  href="/home"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    pathname === '/home'
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span>Trang chủ</span>
                </Link>
                <Link
                  href="/weak-points"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    pathname === '/weak-points'
                      ? 'bg-amber-50 text-amber-800'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>Từ vựng yếu</span>
                </Link>
              </>
            )}

            {isAdmin && (
              <>
                <Link
                  href="/admin"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    pathname === '/admin'
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <Link
                  href="/admin/vocabulary"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    pathname.startsWith('/admin/vocabulary')
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>Từ vựng & CSV</span>
                </Link>
                <Link
                  href="/admin/weeks"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    pathname.startsWith('/admin/weeks')
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>Quản lý Tuần</span>
                </Link>
                <Link
                  href="/admin/questions"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    pathname.startsWith('/admin/questions')
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span>Ngân hàng câu hỏi</span>
                </Link>
              </>
            )}
          </nav>
        )}

        {/* User Identity & Logout - NO UNAUTHORIZED ROLE SWITCHING */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Reset Demo Data Button */}
          <button
            onClick={handleResetData}
            title="Khôi phục toàn bộ dữ liệu gốc Destination B1"
            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {currentUser ? (
            <div className="flex items-center gap-2">
              {/* Authenticated User Badge */}
              <div
                className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${
                  isAdmin
                    ? 'bg-purple-50 text-purple-700 border-purple-200'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}
              >
                {isAdmin ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                ) : (
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                )}
                <span>{currentUser.fullName}</span>
                <span className="text-[10px] opacity-75 font-normal">
                  ({isAdmin ? 'Gia sư' : 'Học sinh'})
                </span>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                title="Đăng xuất khỏi hệ thống"
                className="flex items-center gap-1 px-2.5 py-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition text-xs font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow-xs"
            >
              <LogIn className="w-4 h-4" />
              <span>Đăng nhập</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
