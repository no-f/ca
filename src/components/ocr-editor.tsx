"use client";

import {useState} from "react";
import {v4 as uuidv4} from "uuid";
import {ArrowLeft, Loader2, Plus, Save, Trash2} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {addReport, Indicator, Report} from "@/lib/db";
import {checkAbnormal, CODE_TO_REF_RANGE, STANDARD_INDICATORS} from "@/lib/indicators";

interface Props {
  initialReport: Partial<Report> & { indicators: Indicator[] };
  imageBase64: string;
  onSaved: () => void;
  onCancel: () => void;
}

export default function OcrEditor({ initialReport, imageBase64, onSaved, onCancel }: Props) {
  const [saving, setSaving] = useState(false);
  const [report, setReport] = useState(initialReport);

  const updateField = (field: keyof Report, value: string) => {
    setReport((prev) => ({ ...prev, [field]: value }));
  };

  const updateIndicator = (index: number, key: keyof Indicator, value: any) => {
    const next = [...(report.indicators || [])];
    next[index] = { ...next[index], [key]: value };
    // auto recalculate isAbnormal when value or referenceRange changes
    if (key === "value" || key === "referenceRange") {
      const val = key === "value" ? (parseFloat(value) || 0) : next[index].value;
      const ref = key === "referenceRange" ? value : next[index].referenceRange;
      next[index].isAbnormal = checkAbnormal(val, ref);
    }
    setReport((prev) => ({ ...prev, indicators: next }));
  };

  const removeIndicator = (index: number) => {
    const next = [...(report.indicators || [])];
    next.splice(index, 1);
    setReport((prev) => ({ ...prev, indicators: next }));
  };

  const addIndicator = () => {
    setReport((prev) => ({
      ...prev,
      indicators: [...(prev.indicators || []), { code: "", name: "", value: 0, unit: "", referenceRange: "" }],
    }));
  };

  const fillFromStandard = (index: number, code: string) => {
    const meta = STANDARD_INDICATORS.find((i) => i.code === code);
    if (!meta) return;
    const next = [...(report.indicators || [])];
    const refRange = next[index].referenceRange || CODE_TO_REF_RANGE[code] || "";
    const value = next[index].value ?? 0;
    next[index] = {
      ...next[index],
      code: meta.code,
      name: meta.name,
      unit: meta.unit,
      referenceRange: refRange,
      isAbnormal: checkAbnormal(value, refRange),
    };
    setReport((prev) => ({ ...prev, indicators: next }));
  };

  const handleSave = async () => {
    setSaving(true);
    const r: Report = {
      id: uuidv4(),
      imageUrl: imageBase64,
      hospitalName: report.hospitalName || "",
      patientName: report.patientName || "",
      gender: report.gender || "",
      age: report.age || "",
      testDate: report.testDate || new Date().toISOString().slice(0, 10),
      indicators: report.indicators || [],
      createdAt: Date.now(),
    };
    await addReport(r);
    setSaving(false);
    onSaved();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
        <h2 className="font-semibold text-slate-900">报告信息</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5 col-span-2">
            <Label>医院名称</Label>
            <Input value={report.hospitalName} onChange={(e) => updateField("hospitalName", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>姓名</Label>
            <Input value={report.patientName} onChange={(e) => updateField("patientName", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>性别</Label>
            <Input value={report.gender} onChange={(e) => updateField("gender", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>年龄</Label>
            <Input value={report.age} onChange={(e) => updateField("age", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>检测日期</Label>
            <Input type="date" value={report.testDate} onChange={(e) => updateField("testDate", e.target.value)} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">指标数据</h2>
          <Button variant="outline" size="sm" onClick={addIndicator}>
            <Plus className="w-4 h-4 mr-1" />
            添加指标
          </Button>
        </div>

        <div className="overflow-x-auto -mx-4 px-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">简写</TableHead>
                <TableHead>名称</TableHead>
                <TableHead className="w-24">数值</TableHead>
                <TableHead className="w-24">单位</TableHead>
                <TableHead className="w-28">参考范围</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.indicators?.map((ind, idx) => (
                <TableRow key={idx}>
                  <TableCell>
                    <select
                      className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-sm bg-white"
                      value={ind.code}
                      onChange={(e) => fillFromStandard(idx, e.target.value)}
                    >
                      <option value="">自定义</option>
                      {STANDARD_INDICATORS.map((si) => (
                        <option key={si.code} value={si.code}>
                          {si.code}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell>
                    <Input value={ind.name} onChange={(e) => updateIndicator(idx, "name", e.target.value)} />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      step="any"
                      value={ind.value}
                      onChange={(e) => updateIndicator(idx, "value", parseFloat(e.target.value) || 0)}
                    />
                  </TableCell>
                  <TableCell>
                    <Input value={ind.unit} onChange={(e) => updateIndicator(idx, "unit", e.target.value)} />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={ind.referenceRange}
                      onChange={(e) => updateIndicator(idx, "referenceRange", e.target.value)}
                    />
                  </TableCell>
                  <TableCell>
                    <button onClick={() => removeIndicator(idx)} className="text-slate-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
              {(!report.indicators || report.indicators.length === 0) && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-slate-500 py-6">
                    暂无指标，点击“添加指标”手动录入
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onCancel} disabled={saving}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          返回
        </Button>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Save className="w-4 h-4 mr-1" />}
          保存报告
        </Button>
      </div>
    </div>
  );
}
