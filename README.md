# ca 化疗血常规追踪

化疗后血常规指标追踪工具。拍照上传血常规报告，AI 自动提取关键指标，追踪骨髓抑制恢复趋势。

## 核心功能

- **AI 识别报告** — 基于 Qwen-VL-Max 多模态模型，自动识别血常规报告中的 23 项指标，含小数点纠偏与可疑值标记
- **骨髓抑制分级** — 依 CTCAE v5.0 标准，根据 NEUT#、PLT、HGB 自动判定 I-IV 级骨髓抑制
- **趋势可视化** — 跨时间追踪中性粒细胞绝对值、血小板、血红蛋白变化曲线
- **指标异常高亮** — 自动比对参考范围，异常项红色标记
- **人工复核编辑** — AI 识别结果可逐项修改，选择标准指标自动填充名称/单位/参考范围

## 技术栈

| 层 | 技术 |
|---|---|
| 框架 | Next.js (App Router) |
| AI/视觉 | 阿里云百炼 Qwen-VL-Max |
| 数据库 | Supabase PostgreSQL + Auth |
| 图表 | Recharts |
| 部署 | Cloudflare Pages |

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看。

## 环境变量

创建 `.env.local` 文件：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_BAILIAN_API_KEY=your_bailian_api_key
```

## 数据库初始化

Supabase 数据库迁移脚本位于 `supabase/migrations/` 目录，在 Supabase Dashboard 的 SQL Editor 中执行。
