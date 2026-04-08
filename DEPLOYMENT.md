# 部署到 Cloudflare Pages + Supabase 指南

## 架构概览

```
用户浏览器 ←→ Cloudflare Pages (静态前端)
                  ↓
              Supabase (数据库 + 认证)
```

- **数据存在 Supabase 云端**，多设备同步
- **认证由 Supabase Auth 管理**，安全登录
- **前端静态部署到 Cloudflare Pages**，免费

---

## 第一步: 创建 Supabase 项目

1. 访问 https://supabase.com → **Start your project**
2. 用 GitHub 登录
3. 点击 **New project**
4. 填写:
   - **Organization**: 选 Free (免费)
   - **Name**: `ca-tracker`
   - **Database Password**: 设置一个密码 (保存好)
   - **Region**: 选择离你最近的 (推荐 `Southeast Asia (Singapore)`)
5. 点击 **Create new project**

## 第二步: 执行数据库迁移

1. 进入 Supabase Dashboard → 你的项目
2. 左侧菜单点击 **SQL Editor**
3. 点击 **New query**
4. 复制 `supabase/migrations/001_initial_schema.sql` 的内容粘贴进去
5. 点击 **Run** 执行

## 第三步: 获取 API 密钥

1. 进入 **Project Settings** (齿轮图标) → **API**
2. 复制以下两个值:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public**: `eyJhbG...` (很长的字符串)

## 第四步: 配置环境变量

### 本地开发

编辑 `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://你的项目.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon key
NEXT_PUBLIC_BAILIAN_API_KEY=sk-da9f5930bca24ad490063ea7c6a7ca67
```

### GitHub Secrets (部署用)

在 GitHub 仓库 **Settings → Secrets and variables → Actions** 添加:

| Secret | 值 |
|--------|-----|
| `CLOUDFLARE_API_TOKEN` | Cloudflare API Token |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID |
| `NEXT_PUBLIC_BAILIAN_API_KEY` | 百度 API Key |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://你的项目.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |

## 第五步: 部署到 Cloudflare Pages

1. 推送代码到 GitHub
2. 访问 https://dash.cloudflare.com → Workers 和 Pages
3. 创建 Pages → 连接 Git → 选择仓库
4. 配置:
   - **框架预设**: `Next.js`
   - **构建命令**: `npm run build`
   - **输出目录**: `dist`
5. 保存并部署

## 第六步: 配置自定义域名

1. 部署完成后 → 项目设置 → 自定义域
2. 添加 `j8li.com`
3. 按提示添加 DNS 记录

---

## 首次使用

部署完成后:
1. 访问 `j8li.com/login`
2. 点击 **没有账号？去注册**
3. 注册新账号 (密码至少6位)
4. 登录后即可使用，数据自动同步到所有设备