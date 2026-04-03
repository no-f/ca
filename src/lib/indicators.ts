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
