"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {FileText, Home, TrendingUp, Upload} from "lucide-react";

export default function BottomNav() {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;

  return (
    <nav className="sticky bottom-0 bg-white border-t border-slate-200 safe-area-pb z-20">
      <div className="flex items-center justify-around max-w-3xl mx-auto">
        <Link
          href="/"
          className={`flex flex-col items-center py-3 px-4 text-xs ${
            isActive("/") ? "text-indigo-600" : "text-slate-500"
          }`}
        >
          <Home className="w-5 h-5 mb-1" />
          首页
        </Link>
        <Link
          href="/reports"
          className={`flex flex-col items-center py-3 px-4 text-xs ${
            isActive("/reports") ? "text-indigo-600" : "text-slate-500"
          }`}
        >
          <FileText className="w-5 h-5 mb-1" />
          报告
        </Link>
        <Link
          href="/trend"
          className={`flex flex-col items-center py-3 px-4 text-xs ${
            isActive("/trend") ? "text-indigo-600" : "text-slate-500"
          }`}
        >
          <TrendingUp className="w-5 h-5 mb-1" />
          趋势
        </Link>
        <Link
          href="/upload"
          className={`flex flex-col items-center py-3 px-4 text-xs ${
            isActive("/upload") ? "text-indigo-600" : "text-slate-500"
          }`}
        >
          <Upload className="w-5 h-5 mb-1" />
          上传
        </Link>
      </div>
    </nav>
  );
}
