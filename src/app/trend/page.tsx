"use client";

import {useEffect, useMemo, useState} from "react";
import {useRouter} from "next/navigation";
import {AlertCircle, ArrowLeft, ChevronDown, Loader2} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {getAllReports, getAuthSession, Report} from "@/lib/db";
import {STANDARD_INDICATORS} from "@/lib/indicators";
import IndicatorChart from "@/components/indicator-chart";
import BottomNav from "@/components/bottom-nav";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#ec4899"];

export default function TrendPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCodes, setSelectedCodes] = useState<string[]>(["WBC", "NEUT#", "HGB", "PLT"]);

  useEffect(() => {
    const session = getAuthSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    getAllReports().then((all) => {
      setReports(all.reverse());
      setLoading(false);
    });
  }, [router]);

  const chartData = useMemo(() => {
    return reports
      .filter((r) => r.testDate)
      .map((r) => {
        const row: { date: string; [key: string]: string | number } = { date: r.testDate };
        for (const ind of r.indicators) {
          row[ind.code] = ind.value;
        }
        return row;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [reports]);

  const toggleCode = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const selectedIndicators = useMemo(() => {
    return selectedCodes.map((code, idx) => {
      const meta = STANDARD_INDICATORS.find((i) => i.code === code);
      return {
        code,
        name: meta?.name || code,
        color: COLORS[idx % COLORS.length],
      };
    });
  }, [selectedCodes]);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold text-slate-900">指标趋势</h1>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 max-w-3xl mx-auto w-full space-y-6">
        {loading ? (
          <div className="flex flex-col items-center py-12 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin mb-3" />
            加载中...
          </div>
        ) : reports.length < 2 ? (
          <div className="text-center py-12">
            <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <p className="text-slate-600">至少需要两份报告才能查看趋势</p>
            <Button className="mt-4" onClick={() => router.push("/upload")}>去上传</Button>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <Label className="text-sm font-medium text-slate-700 mb-2 block">选择要查看的指标</Label>
              <DropdownMenu>
                <DropdownMenuTrigger className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 hover:bg-slate-50">
                  已选择 {selectedCodes.length} 项指标
                  <ChevronDown className="w-4 h-4 ml-2" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64 max-h-80 overflow-auto">
                  {STANDARD_INDICATORS.map((ind) => (
                    <DropdownMenuCheckboxItem
                      key={ind.code}
                      checked={selectedCodes.includes(ind.code)}
                      onCheckedChange={() => toggleCode(ind.code)}
                    >
                      <span className="font-mono text-xs text-slate-500 w-12">{ind.code}</span>
                      <span className="text-sm">{ind.name}</span>
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <IndicatorChart data={chartData} indicators={selectedIndicators} />

            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <h3 className="font-medium text-slate-900 mb-4">数据明细</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-2 pr-4 text-slate-600 font-medium">日期</th>
                      {selectedIndicators.map((ind) => (
                        <th key={ind.code} className="text-left py-2 pr-4 text-slate-600 font-medium whitespace-nowrap">
                          <span className="inline-flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ind.color }} />
                            {ind.code} ({ind.name})
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {chartData.map((row, idx) => (
                      <tr key={idx} className="border-b border-slate-100 last:border-0">
                        <td className="py-2 pr-4 text-slate-900">{row.date}</td>
                        {selectedIndicators.map((ind) => (
                          <td key={ind.code} className="py-2 pr-4 text-slate-700 font-mono">
                            {row[ind.code] !== undefined ? Number(row[ind.code]).toFixed(2) : "-"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
