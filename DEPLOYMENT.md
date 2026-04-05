# 部署到 Cloudflare Pages 指南

你的项目已经配置为 `output: 'export'`，可以直接部署到 Cloudflare Pages。

---

## 方法一: Git 自动部署 (推荐)

### 步骤 1: 推送代码到 GitHub

```bash
git add .
git commit -m "add cloudflare deployment config"
git push origin main
```

### 步骤 2: Cloudflare 连接 Git

1. 访问 https://dash.cloudflare.com → **Workers 和 Pages**
2. 点击 **创建应用程序** → **Pages** → **连接到 Git**
3. 选择你的 GitHub 仓库
4. 配置:
   | 设置 | 值 |
   |------|-----|
   | **框架预设** | `Next.js` |
   | **构建命令** | `npm run build` |
   | **输出目录** | `dist` |
5. 点击 **保存并部署**

---

## 方法二: 直接上传 (不用 Git)

1. 先本地构建: `npm run build`
2. 访问 https://dash.cloudflare.com → **Workers 和 Pages** → **创建应用程序**
3. 选择 **Pages** → **直接上传**
4. 把本地的 `dist` 文件夹拖进去
5. 部署完成后设置自定义域名

---

## 配置自定义域名 (j8li.com)

1. 部署完成后，进入项目 **设置** → **自定义域**
2. 点击 **添加自定义域**，输入 `j8li.com`
3. 在你的域名商添加 DNS 记录:
   - 类型: `CNAME`
   - 名称: `j8li.com` (或 `@`)
   - 目标: `ca.pages.dev`

---

## GitHub Secrets (自动部署)

在 GitHub 仓库 **Settings → Secrets and variables → Actions** 添加:

| Secret | 获取方式 |
|--------|----------|
| `CLOUDFLARE_API_TOKEN` | Cloudflare Profile → API Tokens → 创建自定义 Token |
| `CLOUDFLARE_ACCOUNT_ID` | Dashboard 右上角 |
| `NEXT_PUBLIC_BAILIAN_API_KEY` | 你的百度 API Key |

---

✅ 已创建: `.github/workflows/deploy.yml`