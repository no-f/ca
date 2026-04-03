"use client";

import {useEffect, useMemo, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {Activity, ArrowDown, ArrowUp, Minus, TrendingUp, Upload,} from "lucide-react";
import {CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,} from "recharts";
import {getAllReports, getAuthSession, getUser, Report, User} from "@/lib/db";
import {
  checkAbnormal,
  CODE_TO_NAME,
  CODE_TO_REF_RANGE,
  CODE_TO_UNIT,
  getMyelosuppressionGrade,
} from "@/lib/indicators";
import BottomNav from "@/components/bottom-nav";
import UserProfile from "@/components/user-profile";

const TREND_CODES = ["NEUT#", "PLT", "HGB"];
const TREND_COLORS: Record<string, string> = {
  "NEUT#": "#ef4444",
  PLT: "#f59e0b",
  HGB: "#3b82f6",
};
const TABLE_CODES = ["NEUT#", "WBC", "PLT", "HGB", "NEUT%"];

export default function Home() {
  const router = useRouter();
  const [latest, setLatest] = useState<Report | null>(null);
  const [previous, setPrevious] = useState<Report | null>(null);
  const [allReports, setAllReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check auth
    const session = getAuthSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    // Load user
    getUser(session.id).then((u) => setUser(u || null));
    // Load reports
    getAllReports().then((reports) => {
      const sorted = reports.sort(
        (a, b) => new Date(a.testDate).getTime() - new Date(b.testDate).getTime()
      );
      setAllReports(sorted);
      if (sorted.length) {
        setLatest(sorted[sorted.length - 1]);
        if (sorted.length > 1) setPrevious(sorted[sorted.length - 2]);
      }
      setLoading(false);
    });
  }, [router]);

  const diffs = useMemo(() => {
    const map: Record<string, number | null> = {};
    if (!latest || !previous) return map;
    for (const code of TABLE_CODES) {
      const cur = latest.indicators.find((i) => i.code === code);
      const prev = previous.indicators.find((i) => i.code === code);
      if (cur && prev) {
        map[code] = cur.value - prev.value;
      } else {
        map[code] = null;
      }
    }
    return map;
  }, [latest, previous]);

  const chartData = useMemo(() => {
    return allReports
      .filter((r) => r.testDate)
      .map((r) => {
        const row: {
          date: string;
          dayLabel: string;
          [key: string]: string | number;
        } = {
          date: r.testDate,
          dayLabel: r.testDate.slice(5), // 2026-03-20 -> 03-20
        };
        for (const ind of r.indicators) {
          row[ind.code] = ind.value;
        }
        return row;
      });
  }, [allReports]);

  const formatDiff = (code: string) => {
    const diff = diffs[code];
    if (diff == null) return <span className="text-slate-300">-</span>;
    const isUp = diff > 0;
    const isDown = diff < 0;
    const color =
      diff > 0 ? "text-emerald-600" : diff < 0 ? "text-rose-600" : "text-slate-400";
    return (
      <span className={`inline-flex items-center gap-1 ${color}`}>
        {isUp && <ArrowUp className="w-3 h-3" />}
        {isDown && <ArrowDown className="w-3 h-3" />}
        {!isUp && !isDown && <Minus className="w-3 h-3" />}
        {Math.abs(diff).toFixed(2)}
      </span>
    );
  };

  // 计算最新报告的骨髓抑制分级
  const myelosuppression = useMemo(() => {
    if (!latest) return null;
    const neut = latest.indicators.find((i) => i.code === "NEUT#")?.value ?? 0;
    const plt = latest.indicators.find((i) => i.code === "PLT")?.value ?? 0;
    const hgb = latest.indicators.find((i) => i.code === "HGB")?.value ?? 0;
    return getMyelosuppressionGrade(neut, plt, hgb);
  }, [latest]);

  if (!user && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* User Info Header */}
      <div className="bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UserProfile user={user} onUpdate={setUser} />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-slate-900">
                {user?.username || "用户"}
              </span>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                {user?.age && <span>{user.age}</span>}
                {user?.gender && <span>{user.gender}</span>}
                {user?.scheme && (
                  <span className="text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                    {user.scheme}
                  </span>
                )}
                {user?.stage && (
                  <span className="text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                    {user.stage}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-3">
        <h1 className="text-lg font-semibold text-slate-900">
          ca化疗血常规追踪
        </h1>
      </header>

      <main className="flex-1 px-4 py-6 max-w-3xl mx-auto w-full space-y-6">
        {!loading && latest ? (
          <>
            {/* 最新指标卡片 */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <div className="flex items-center gap-2 text-slate-900 font-semibold">
                  <Activity className="w-4 h-4 text-indigo-600" />
                  化疗监测血常规指标 (BLOOD COUNT MONITORING)
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-xs text-slate-500">
                    采样时间: {latest.testDate || "-"}
                  </div>
                  {myelosuppression && (
                    <div
                      className={`text-xs px-2 py-0.5 rounded-full ${myelosuppression.color}`}
                    >
                      骨髓抑制 {myelosuppression.label}
                    </div>
                  )}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500">
                      <th className="text-left font-medium px-5 py-3">
                        监测项目
                      </th>
                      <th className="text-right font-medium px-4 py-3">
                        当前结果
                      </th>
                      <th className="text-left font-medium px-4 py-3">单位</th>
                      <th className="text-right font-medium px-4 py-3">
                        较上次
                      </th>
                      <th className="text-right font-medium px-5 py-3">
                        参考范围
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {TABLE_CODES.map((code) => {
                      const ind = latest.indicators.find(
                        (i) => i.code === code
                      );
                      const refRange =
                        ind?.referenceRange ||
                        CODE_TO_REF_RANGE[code] ||
                        "-";
                      const abnormal =
                        typeof ind?.isAbnormal === "boolean"
                          ? ind.isAbnormal
                          : checkAbnormal(
                              ind?.value ?? 0,
                              refRange as string
                            );
                      return (
                        <tr
                          key={code}
                          className="border-t border-slate-100 last:border-b-0"
                        >
                          <td className="px-5 py-3.5 text-slate-700">
                            {CODE_TO_NAME[code] || code} ({code})
                          </td>
                          <td
                            className={`px-4 py-3.5 text-right font-semibold ${
                              abnormal ? "text-rose-600" : "text-slate-900"
                            }`}
                          >
                            {ind ? ind.value.toFixed(2) : "-"}
                          </td>
                          <td className="px-4 py-3.5 text-left text-slate-500">
                            {ind?.unit || CODE_TO_UNIT[code] || ""}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            {formatDiff(code)}
                          </td>
                          <td className="px-5 py-3.5 text-right text-slate-500">
                            {refRange}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 骨髓抑制关联趋势分析 */}
            {allReports.length >= 2 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-semibold">
                    <TrendingUp className="w-4 h-4 text-indigo-600" />
                    骨髓抑制关联趋势分析 (ANC, PLT, HGB)
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    {TREND_CODES.map((code) => (
                      <div key={code} className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: TREND_COLORS[code] }}
                        />
                        <span className="text-slate-600">
                          {code} ({CODE_TO_UNIT[code] || ""})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{ top: 8, right: 16, left: -10, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="dayLabel"
                        tick={{ fontSize: 12, fill: "#64748b" }}
                        stroke="#cbd5e1"
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: "#64748b" }}
                        stroke="#cbd5e1"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255,255,255,0.98)",
                          borderColor: "#e2e8f0",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        labelStyle={{ color: "#0f172a", fontWeight: 600 }}
                        formatter={(value: any, name: any) => [
                          Number(value).toFixed(2),
                          name,
                        ]}
                      />
                      {TREND_CODES.map((code) => (
                        <Line
                          key={code}
                          type="monotone"
                          dataKey={code}
                          name={`${code} ${CODE_TO_UNIT[code] || ""}`}
                          stroke={TREND_COLORS[code]}
                          strokeWidth={3}
                          dot={{ r: 3, fill: TREND_COLORS[code], strokeWidth: 0 }}
                          activeDot={{ r: 5 }}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </>
        ) : !loading ? (
          <div className="bg-gradient-to-br from-indigo-500 to-violet-600 rounded-2xl p-6 text-white shadow-lg">
            <h2 className="text-xl font-semibold mb-2">上传化疗后血常规</h2>
            <p className="text-indigo-100 mb-4">
              拍照上传血常规检查单，自动提取关键指标，追踪化疗后骨髓抑制恢复情况
            </p>
            <Link
              href="/upload"
              className="inline-flex items-center justify-center rounded-xl bg-white text-indigo-600 px-4 py-2.5 font-medium shadow-sm hover:bg-indigo-50 transition"
            >
              <Upload className="w-4 h-4 mr-2" />
              立即上传
            </Link>
          </div>
        ) : null}
      </main>

      <BottomNav />
    </div>
  );
}
