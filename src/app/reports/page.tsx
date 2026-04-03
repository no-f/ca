"use client";

import {useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import {AlertCircle, ArrowLeft, Building2, Calendar, Download, Loader2, RotateCw, Trash2, Upload} from "lucide-react";
import {Button} from "@/components/ui/button";
import {deleteReport, exportToJSON, getAllReports, getAuthSession, importFromJSON, Report} from "@/lib/db";
import {checkAbnormal, CODE_TO_REF_RANGE} from "@/lib/indicators";
import BottomNav from "@/components/bottom-nav";

export default function ReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [viewImage, setViewImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  const load = async () => {
    const all = await getAllReports();
    setReports(all.reverse());
    setLoading(false);
  };

  useEffect(() => {
    const session = getAuthSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    load();
  }, [router]);

  const onDelete = async (id: string) => {
    if (!confirm("确定删除这份报告吗？")) return;
    await deleteReport(id);
    await load();
  };

  const onExport = async () => {
    const all = await getAllReports();
    const blob = new Blob([exportToJSON(all)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cbc-reports-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    const text = await file.text();
    try {
      await importFromJSON(text);
      alert("导入成功");
      await load();
    } catch (err: any) {
      alert("导入失败：" + err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold text-slate-900">历史报告</h1>
        </div>
        <div className="flex items-center gap-2">
          <input id="importInput" type="file" accept="application/json" className="hidden" onChange={onImport} />
          <Button variant="outline" size="sm" onClick={() => document.getElementById("importInput")?.click()} disabled={importing}>
            <Upload className="w-4 h-4 mr-1" />
            导入
          </Button>
          <Button variant="outline" size="sm" onClick={onExport}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 max-w-3xl mx-auto w-full">
        {loading ? (
          <div className="flex flex-col items-center py-12 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin mb-3" />
            加载中...
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <p>暂无报告</p>
            <Button className="mt-4" onClick={() => router.push("/upload")}>去上传</Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {reports.map((r) => {
              const abnormalCount = r.indicators.filter((i) => {
                if (typeof i.isAbnormal === "boolean") return i.isAbnormal;
                const ref = i.referenceRange || CODE_TO_REF_RANGE[i.code] || "";
                return checkAbnormal(i.value, ref);
              }).length;
              return (
                <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-500 text-sm">
                        <Calendar className="w-4 h-4" />
                        {r.testDate || "未知日期"}
                      </div>
                      <div className="flex items-center gap-2 text-slate-500 text-sm">
                        <Building2 className="w-4 h-4" />
                        {r.hospitalName || "未知医院"}
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-600" onClick={() => onDelete(r.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <div className="text-2xl font-semibold text-slate-900">{r.patientName || "-"}</div>
                    <div className="text-sm text-slate-500">{r.gender} {r.age}</div>
                  </div>

                  <div className="mt-3 flex items-center gap-4 text-sm">
                    <div className="text-slate-600">共 {r.indicators.length} 项指标</div>
                    {abnormalCount > 0 && (
                      <div className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {abnormalCount} 项异常
                      </div>
                    )}
                  </div>

                  {r.imageUrl && (
                    <div className="mt-4 rounded-xl overflow-hidden border border-slate-100">
                      <img 
                        src={r.imageUrl} 
                        alt="report" 
                        className="w-full max-h-40 object-cover bg-slate-100 cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => setViewImage(r.imageUrl!)}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Image Viewer Modal */}
      {viewImage && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => { setViewImage(null); setZoom(1); setRotation(0); }}
        >
          <div 
            className="relative max-w-full max-h-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={viewImage} 
              alt="report full" 
              className="max-w-[90vw] max-h-[80vh] object-contain rounded-lg transition-transform"
              style={{ transform: `scale(${zoom}) rotate(${rotation}deg)` }}
            />
            <div className="flex items-center gap-4 mt-4">
              <button 
                className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center text-slate-700 hover:bg-white"
                onClick={() => setRotation((r) => (r - 90) % 360)}
              >
                <RotateCw className="w-5 h-5" />
              </button>
              <button 
                className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center text-slate-700 hover:bg-white"
                onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
              >
                −
              </button>
              <span className="text-white text-sm min-w-[60px] text-center">{Math.round(zoom * 100)}%</span>
              <button 
                className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center text-slate-700 hover:bg-white"
                onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
              >
                +
              </button>
              <button 
                className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center text-slate-700 hover:bg-white ml-2"
                onClick={() => { setViewImage(null); setZoom(1); setRotation(0); }}
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
