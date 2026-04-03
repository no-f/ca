"use client";

import {useEffect, useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {FileText, TrendingUp, Upload} from "lucide-react";

export default function Home() {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState(pathname || "/");

  useEffect(() => {
    setActiveTab(pathname || "/");
  }, [pathname]);

  const isActive = (path: string) => activeTab === path;

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-3">
        <h1 className="text-lg font-semibold text-slate-900">血常规报告追踪</h1>
      </header>

      <main className="flex-1 px-4 py-6 max-w-3xl mx-auto w-full">
        <div className="grid gap-6">
          <div className="bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl p-6 text-white shadow-lg">
            <h2 className="text-xl font-semibold mb-2">上传报告</h2>
            <p className="text-indigo-100 mb-4">拍照或上传血常规检查单，自动提取关键指标</p>
            <Link
              href="/upload"
              className="inline-flex items-center justify-center rounded-xl bg-white text-indigo-600 px-4 py-2.5 font-medium shadow-sm hover:bg-indigo-50 transition"
            >
              <Upload className="w-4 h-4 mr-2" />
              立即上传
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Link
              href="/reports"
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow transition"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <div className="font-medium text-slate-900">历史报告</div>
              <div className="text-sm text-slate-500 mt-1">查看已上传的报告</div>
            </Link>

            <Link
              href="/trend"
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow transition"
            >
              <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mb-3">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="font-medium text-slate-900">指标趋势</div>
              <div className="text-sm text-slate-500 mt-1">观察指标变化曲线</div>
            </Link>
          </div>
        </div>
      </main>

      <nav className="sticky bottom-0 bg-white border-t border-slate-200 safe-area-pb">
        <div className="flex items-center justify-around max-w-3xl mx-auto">
          <Link
            href="/"
            className={`flex flex-col items-center py-3 px-4 text-xs ${
              isActive("/") ? "text-indigo-600" : "text-slate-500"
            }`}
          >
            <Upload className="w-5 h-5 mb-1" />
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
        </div>
      </nav>
    </div>
  );
}
