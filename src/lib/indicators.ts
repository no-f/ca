export interface IndicatorMeta {
  code: string;
  name: string;
  unit: string;
  group: "wbc" | "rbc" | "plt" | "other";
}

export const STANDARD_INDICATORS: IndicatorMeta[] = [
  { code: "WBC", name: "白细胞计数", unit: "10^9/L", group: "wbc" },
  { code: "NEUT%", name: "中性粒细胞百分率", unit: "%", group: "wbc" },
  { code: "LYMPH%", name: "淋巴细胞百分率", unit: "%", group: "wbc" },
  { code: "MONO%", name: "单核细胞百分率", unit: "%", group: "wbc" },
  { code: "EOS%", name: "嗜酸性粒细胞百分率", unit: "%", group: "wbc" },
  { code: "BASO%", name: "嗜碱性粒细胞百分率", unit: "%", group: "wbc" },
  { code: "NEUT#", name: "中性粒细胞绝对值", unit: "10^9/L", group: "wbc" },
  { code: "LYMPH#", name: "淋巴细胞绝对值", unit: "10^9/L", group: "wbc" },
  { code: "MONO#", name: "单核细胞绝对值", unit: "10^9/L", group: "wbc" },
  { code: "EOS#", name: "嗜酸性粒细胞绝对值", unit: "10^9/L", group: "wbc" },
  { code: "BASO#", name: "嗜碱性粒细胞绝对值", unit: "10^9/L", group: "wbc" },
  { code: "RBC", name: "红细胞计数", unit: "10^12/L", group: "rbc" },
  { code: "HGB", name: "血红蛋白", unit: "g/L", group: "rbc" },
  { code: "HCT", name: "红细胞压积", unit: "%", group: "rbc" },
  { code: "MCV", name: "红细胞平均体积", unit: "fL", group: "rbc" },
  { code: "MCH", name: "红细胞平均血红蛋白量", unit: "pg", group: "rbc" },
  { code: "MCHC", name: "红细胞平均血红蛋白浓度", unit: "g/L", group: "rbc" },
  { code: "RDW-CV", name: "红细胞分布宽度-CV", unit: "%", group: "rbc" },
  { code: "RDW-SD", name: "红细胞分布宽度-SD", unit: "fL", group: "rbc" },
  { code: "PLT", name: "血小板计数", unit: "10^9/L", group: "plt" },
  { code: "MPV", name: "血小板平均体积", unit: "fL", group: "plt" },
  { code: "PDW", name: "血小板分布宽度", unit: "", group: "plt" },
  { code: "PCT", name: "血小板比积", unit: "%", group: "plt" },
  { code: "P-LCR", name: "大血小板比率", unit: "%", group: "plt" },
];

export const CODE_TO_NAME: Record<string, string> = Object.fromEntries(
  STANDARD_INDICATORS.map((i) => [i.code, i.name])
);

export const CODE_TO_UNIT: Record<string, string> = Object.fromEntries(
  STANDARD_INDICATORS.map((i) => [i.code, i.unit])
);

// 成人通用参考范围（作为 OCR 缺失时的 fallback，不同医院略有差异）
export const CODE_TO_REF_RANGE: Record<string, string> = {
  WBC: "3.5-9.5",
  "NEUT%": "40.0-75.0",
  "LYMPH%": "20.0-50.0",
  "MONO%": "3.0-10.0",
  "EOS%": "0.4-8.0",
  "BASO%": "0.0-1.0",
  "NEUT#": "1.8-6.3",
  "LYMPH#": "1.1-3.2",
  "MONO#": "0.1-0.6",
  "EOS#": "0.02-0.52",
  "BASO#": "0.00-0.06",
  RBC: "4.3-5.8",
  HGB: "130-175",
  HCT: "40.0-50.0",
  MCV: "82.0-100.0",
  MCH: "27.0-34.0",
  MCHC: "316-354",
  "RDW-CV": "11.0-16.0",
  "RDW-SD": "34.0-47.0",
  PLT: "125-350",
  MPV: "9.0-13.0",
  PDW: "9.0-17.0",
  PCT: "0.1-0.28",
  "P-LCR": "17.5-42.50",
};

// 自动判断指标是否异常（支持 >= 和 <= 两种形式如 ">=4" 或者 "阴性"）
export function checkAbnormal(value: number, referenceRange: string): boolean {
  if (!referenceRange || referenceRange.trim() === "") return false;
  const r = referenceRange.replace(/\s/g, "");

  // 范围格式: a-b 或 a~b 或 a—b
  const rangeMatch = r.match(/^([0-9.]+)[-~—]+([0-9.]+)$/);
  if (rangeMatch) {
    const lower = parseFloat(rangeMatch[1]);
    const upper = parseFloat(rangeMatch[2]);
    return value < lower || value > upper;
  }

  // <= x
  const lteMatch = r.match(/^<=?([0-9.]+)$/);
  if (lteMatch) {
    return value > parseFloat(lteMatch[1]);
  }

  // >= x
  const gteMatch = r.match(/^>=?([0-9.]+)$/);
  if (gteMatch) {
    return value < parseFloat(gteMatch[1]);
  }

  // < x
  const ltMatch = r.match(/^<([0-9.]+)$/);
  if (ltMatch) {
    return value >= parseFloat(ltMatch[1]);
  }

  // > x
  const gtMatch = r.match(/^>([0-9.]+)$/);
  if (gtMatch) {
    return value <= parseFloat(gtMatch[1]);
  }

  return false;
}

// 骨髓抑制分级 (CTCAE v5.0 简化版)
// 返回 { grade: 0-4, label: "0级/正常" | "I级/轻度" | ... }
export function getMyelosuppressionGrade(
  neutValue: number,
  pltValue: number,
  hgbValue: number
): { grade: number; label: string; color: string } {
  // 中性粒细胞分级
  let neutGrade = 0;
  if (neutValue >= 2.0) neutGrade = 0;
  else if (neutValue >= 1.5) neutGrade = 1;
  else if (neutValue >= 1.0) neutGrade = 2;
  else if (neutValue >= 0.5) neutGrade = 3;
  else neutGrade = 4;

  // 血小板分级
  let pltGrade = 0;
  if (pltValue >= 100) pltGrade = 0;
  else if (pltValue >= 75) pltGrade = 1;
  else if (pltValue >= 50) pltGrade = 2;
  else if (pltValue >= 25) pltGrade = 3;
  else pltGrade = 4;

  // 血红蛋白分级
  let hgbGrade = 0;
  if (hgbValue >= 110) hgbGrade = 0;
  else if (hgbValue >= 95) hgbGrade = 1;
  else if (hgbValue >= 80) hgbGrade = 2;
  else if (hgbValue >= 65) hgbGrade = 3;
  else hgbGrade = 4;

  // 取最严重的
  const grade = Math.max(neutGrade, pltGrade, hgbGrade);

  const labels = ["0级 (正常)", "I级 (轻度)", "II级 (中度)", "III级 (重度)", "IV级 (极重度)"];
  const colors = [
    "text-emerald-600 bg-emerald-50",
    "text-blue-600 bg-blue-50",
    "text-amber-600 bg-amber-50",
    "text-orange-600 bg-orange-50",
    "text-rose-600 bg-rose-50",
  ];

  return { grade, label: labels[grade], color: colors[grade] };
}
