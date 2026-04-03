import {Indicator} from "./db";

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

const SYSTEM_PROMPT = `你是一位医学检验数据提取专家。请从用户上传的血常规检查报告图片中提取结构化信息，只返回 JSON，不要任何解释、markdown 代码块或额外文字。

JSON 格式：
{
  "hospitalName": "医院名称",
  "patientName": "姓名",
  "gender": "性别",
  "age": "年龄",
  "testDate": "YYYY-MM-DD",
  "indicators": [
    { "code": "WBC", "name": "白细胞计数", "value": 3.94, "unit": "10^9/L", "referenceRange": "3.5-9.5", "isAbnormal": false }
  ]
}

指标 code 请尽可能使用以下标准简写（如果报告中有英文简写则直接用，没有则按常识映射）：
- WBC: 白细胞计数
- NEUT%: 中性粒细胞百分率
- LYMPH%: 淋巴细胞百分率
- MONO%: 单核细胞百分率
- EOS%: 嗜酸性粒细胞百分率
- BASO%: 嗜碱性粒细胞百分率
- NEUT#: 中性粒细胞绝对值
- LYMPH#: 淋巴细胞绝对值
- MONO#: 单核细胞绝对值
- EOS#: 嗜酸性粒细胞绝对值
- BASO#: 嗜碱性粒细胞绝对值
- RBC: 红细胞计数
- HGB: 血红蛋白
- HCT: 红细胞压积
- MCV: 红细胞平均体积
- MCH: 红细胞平均血红蛋白量
- MCHC: 红细胞平均血红蛋白浓度
- RDW-CV: 红细胞分布宽度-CV值
- RDW-SD: 红细胞分布宽度-SD值
- PLT: 血小板计数
- MPV: 血小板平均体积
- PDW: 血小板分布宽度
- PCT: 血小板比积
- P-LCR: 大血小板比率

注意：
- value 必须是数字，不要带单位或范围。
- referenceRange 保留字符串形式如 "3.5-9.5"。
- isAbnormal 根据报告上的高低箭头或异常标记判断（↑↓或标注异常则 true，否则 false）。
- 报告日期格式统一为 YYYY-MM-DD。
- 如果某项信息确实无法识别，使用空字符串或合理默认值。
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
    // normalize
    parsed.indicators = (parsed.indicators || []).map((ind) => ({
      ...ind,
      value: typeof ind.value === "string" ? parseFloat(ind.value) : ind.value,
    }));
    return parsed;
  } catch (e) {
    throw new Error(`解析 JSON 失败: ${jsonText.slice(0, 200)}`);
  }
}
