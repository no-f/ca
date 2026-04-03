"use client";

import {useCallback, useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import {ArrowLeft, Loader2, Upload} from "lucide-react";
import {Button} from "@/components/ui/button";
import {recognizeReport} from "@/lib/bailian";
import {getAuthSession, Report} from "@/lib/db";
import OcrEditor from "@/components/ocr-editor";
import BottomNav from "@/components/bottom-nav";

export default function UploadPage() {
  const router = useRouter();
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<Partial<Report> & { indicators: any[] } | null>(null);

  useEffect(() => {
    const session = getAuthSession();
    if (!session) {
      router.replace("/login");
    }
  }, [router]);

  const onDrop = useCallback(async (acceptedFiles: FileList | null) => {
    const file = acceptedFiles?.[0];
    if (!file) return;
    setError(null);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setImageBase64(base64);
      setLoading(true);
      try {
        const parsed = await recognizeReport(base64);
        setReport({
          imageUrl: base64,
          hospitalName: parsed.hospitalName,
          patientName: parsed.patientName,
          gender: parsed.gender,
          age: parsed.age,
          testDate: parsed.testDate,
          indicators: parsed.indicators,
        });
      } catch (e: any) {
        setError(e.message || "解析失败");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold text-slate-900">上传报告</h1>
      </header>

      <main className="flex-1 px-4 py-6 max-w-3xl mx-auto w-full">
        {!report ? (
          <div className="space-y-4">
            <div
              onClick={() => document.getElementById("fileInput")?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                onDrop(e.dataTransfer.files);
              }}
              className="border-2 border-dashed border-slate-300 rounded-2xl p-10 text-center bg-white hover:border-indigo-400 transition cursor-pointer"
            >
              <div className="w-14 h-14 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
                <Upload className="w-6 h-6" />
              </div>
              <p className="font-medium text-slate-900">点击或拖拽上传报告</p>
              <p className="text-sm text-slate-500 mt-1">支持 JPG、PNG 格式</p>
            </div>
            <input
              id="fileInput"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onDrop(e.target.files)}
            />

            {loading && (
              <div className="flex flex-col items-center py-8 text-slate-600">
                <Loader2 className="w-8 h-8 animate-spin mb-3" />
                <p>正在识别报告内容，请稍候...</p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
                识别失败：{error}
                <p className="mt-2 text-red-600">请检查 API Key 或网络，也可以手动录入。</p>
              </div>
            )}

            {imageBase64 && !report && !loading && (
              <div className="rounded-xl overflow-hidden border border-slate-200">
                <img src={imageBase64} alt="preview" className="w-full object-contain bg-slate-100" />
              </div>
            )}
          </div>
        ) : (
          <OcrEditor
            initialReport={report as any}
            imageBase64={imageBase64!}
            onSaved={() => router.push("/reports")}
            onCancel={() => {
              setReport(null);
              setImageBase64(null);
              setError(null);
            }}
          />
        )}
      </main>

      <BottomNav />
    </div>
  );
}
