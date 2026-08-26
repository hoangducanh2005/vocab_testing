'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { storage } from '@/lib/storage';
import { User } from '@/types';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    storage.initialize();
    const user = storage.getCurrentUser();
    setCurrentUser(user);
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // 1. Not logged in
  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Yêu cầu đăng nhập</h2>
          <p className="text-xs text-slate-600">Vui lòng đăng nhập với tài khoản Gia sư để truy cập khu vực Quản trị.</p>
          <Link
            href="/login"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>Đến trang Đăng nhập</span>
          </Link>
        </div>
      </div>
    );
  }

  // 2. Logged in as Student (Strict Access Denied)
  if (currentUser.role !== 'admin') {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-4">
        <div className="bg-white rounded-3xl border border-rose-200 p-8 max-w-md w-full shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Không có quyền truy cập</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Tài khoản <strong className="text-slate-900">{currentUser.fullName}</strong> có vai trò là <strong>Học sinh</strong>, không được phép truy cập vào khu vực Quản trị của Gia sư.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link
              href="/home"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại Trang chủ học sinh</span>
            </Link>
            <Link
              href="/login"
              onClick={() => storage.logout()}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition flex items-center justify-center gap-2"
            >
              <span>Đăng xuất & Đăng nhập bằng tài khoản Gia sư</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
