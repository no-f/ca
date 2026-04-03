# 部署到 Cloudflare Pages 指南

你的项目已经配置为 `output: 'export'`，可以直接部署到 Cloudflare Pages。

---

## 步骤 1: 推送代码到 GitHub

确保你的代码已推送到 GitHub 仓库。

## 步骤 2: 在 Cloudflare 创建项目

1. 访问 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. 进入 **Workers 和 Pages** → **创建应用程序**
3. 选择 **Pages** → **连接到 Git**
4. 选择你的 GitHub 仓库
5. 配置:
   - **构建命令**: `npm run build`
   - **输出目录**: `dist`
6. 点击 **保存并部署**

## 步骤 3: 配置自定义域名 (j8li.com)

1. 部署完成后，进入项目 **设置** → **自定义域**
2. 点击 **添加自定义域**
3. 输入 `j8li.com`
4. 添加 DNS 记录:
   - 在你的域名注册商添加 CNAME 记录指向 `ca.pages.dev`

## 步骤 4: 设置 GitHub Secrets (自动部署)

1. 进入 GitHub 仓库 → **Settings** → **Secrets and variables** → **Actions**
2. 添加两个 secrets:
   - `CLOUDFLARE_API_TOKEN`: 你的 Cloudflare API Token
   - `CLOUDFLARE_ACCOUNT_ID`: 你的 Cloudflare Account ID

获取方式:
- **Account ID**: [Cloudflare Dashboard](https://dash.cloudflare.com) 右上角
- **API Token**: [Cloudflare Profile → API Tokens](https://dash.cloudflare.com/profile/api-tokens)
  - 创建自定义 token，权限: `Account:Workers AI:Edit`, `Account:Cloudflare Pages:Edit`

---

## 部署状态

✅ GitHub Actions workflow 已创建: `.github/workflows/deploy.yml`

每次推送到 main 分支会自动部署。