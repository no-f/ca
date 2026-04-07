import {Indicator} from "./db";
import {checkAbnormal, CODE_TO_REF_RANGE} from "./indicators";

export interface ParsedReport {
  hospitalName: string;
  patientName: string;
  gender: string;
  age: string;
  testDate: string;
  indicators: Indicator[];
}

const API_KEY = process.env.NEXT_PUBLIC_BAILIAN_API_KEY || "";
const ENDPOINT = "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions";

const SYSTEM_PROMPT = `你是一位肿瘤科医生助手，专门处理ca化疗后的血常规检验报告。请仔细识别图片中的血常规指标数据，特别注意数字准确性（尤其是小数点位置）。只返回 JSON，不要任何解释。

JSON 格式：
{
  "hospitalName": "医院名称",
  "patientName": "姓名",
  "gender": "性别",
  "age": "年龄",
  "testDate": "YYYY-MM-DD",
  "indicators": [
    { "code": "WBC", "name": "白细胞计数", "value": 3.94, "unit": "10^9/L", "referenceRange": "3.5-9.5", "isAbnormal": false, "needsCheck": false }
  ]
}

**数字识别要点（避免常见错误）：**
1. 仔细辨认小数点位置：3.94 还是 39.4？
2. 区分相似数字：6 vs 8 vs 0，1 vs 7，5 vs 6
3. 注意参考范围格式：如 "3.5-9.5" 不是 "3.5~9.5"
4. 百分比和绝对值区分：NEUT% 是百分比(40-75%)，NEUT# 是绝对值(1.8-6.3)

**自动验证规则（标记可疑值）：**
对每个指标，根据参考范围反向验证数值合理性：
- 如果数值明显超出参考范围（如 WBC=39.4 而参考范围是 3.5-9.5），可能是小数点识别错误
- 如果数值与参考范围单位不匹配（如百分比指标数值>100），需要标记检查
- 遇到可疑数值时，设置 "needsCheck": true

**化疗后重点关注指标：**
1. **NEUT#** (中性粒细胞绝对值)：最重要！<1.5为II度抑制，<0.5为IV度抑制，需仔细核对
2. **WBC** (白细胞计数)：化疗后常显著下降
3. **PLT** (血小板计数)：出血风险，<50需警惕
4. **HGB** (血红蛋白)：贫血指标

指标 code 映射表：
- WBC: 白细胞计数, NEUT%: 中性粒细胞百分率, LYMPH%: 淋巴细胞百分率
- MONO%: 单核细胞百分率, EOS%: 嗜酸性粒细胞百分率, BASO%: 嗜碱性粒细胞百分率
- NEUT#: 中性粒细胞绝对值, LYMPH#: 淋巴细胞绝对值, MONO#: 单核细胞绝对值
- EOS#: 嗜酸性粒细胞绝对值, BASO#: 嗜碱性粒细胞绝对值
- RBC: 红细胞计数, HGB: 血红蛋白, HCT: 红细胞压积
- MCV: 红细胞平均体积, MCH: 红细胞平均血红蛋白量, MCHC: 红细胞平均血红蛋白浓度
- RDW-CV: 红细胞分布宽度-CV, RDW-SD: 红细胞分布宽度-SD
- PLT: 血小板计数, MPV: 血小板平均体积, PDW: 血小板分布宽度
- PCT: 血小板比积, P-LCR: 大血小板比率

**重要提醒：**
- value 必须是纯数字，不能带单位
- 仔细核对小数点，这是最常见的识别错误
- 如果某行数值看不清，不要猜测，直接跳过该项
- needsCheck=true 表示该数值需要用户人工核对
`;

export async function recognizeReport(imageBase64: string): Promise<ParsedReport> {
  if (!API_KEY) {
    throw new Error("阿里云百炼 API Key 未配置");
  }

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: "qwen-vl-max",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            { type: "image_url", image_url: { url: imageBase64 } },
            { type: "text", text: "请提取血常规报告中的信息并返回指定 JSON 格式。" },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`百炼 API 错误: ${response.status} ${err}`);
  }

  const result = await response.json();
  const content = result.choices?.[0]?.message?.content as string;
  if (!content) {
    throw new Error("百炼 API 返回内容为空");
  }

  // Clean markdown code block if any
  const jsonText = content.replace(/```json\s*/g, "").replace(/```\s*$/g, "").trim();

  try {
    const parsed = JSON.parse(jsonText) as ParsedReport;
    // normalize and auto-fill missing referenceRange / isAbnormal
    parsed.indicators = (parsed.indicators || []).map((ind) => {
      const value = typeof ind.value === "string" ? parseFloat(ind.value) : ind.value;
      const refRange = ind.referenceRange && ind.referenceRange.trim() !== ""
        ? ind.referenceRange
        : CODE_TO_REF_RANGE[ind.code] || "";
      const isAbnormal =
        typeof ind.isAbnormal === "boolean"
          ? ind.isAbnormal
          : checkAbnormal(value, refRange);
      return {
        ...ind,
        value,
        referenceRange: refRange,
        isAbnormal,
      };
    });
    return parsed;
  } catch (e) {
    throw new Error(`解析 JSON 失败: ${jsonText.slice(0, 200)}`);
  }
}
