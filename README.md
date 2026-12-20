# 墨迹随笔（Astro 极简中文个人博客）

基于 Astro 构建的中文深色主题个人博客，纯静态输出，可直接免费部署到 Cloudflare Pages。

## 本地运行

```bash
npm install
npm run dev
```

打开浏览器访问 `http://localhost:4321`。

## 常用目录说明

- `src/config.ts`：修改站点名称、简介、作者名、图床域名 `imageCdnBase`
- `src/content/blog/`：存放 Markdown 文章（支持 `category`、`tags`、`cover`、`draft`）
- `public/images/`：存放本地图片，文章中用 `/images/文件名` 引用
- `src/pages/about.astro`：修改「关于」页面内容

## 打包构建

```bash
npm run build
npm run preview
```

## 部署到 Cloudflare Pages

1. 将项目推送到 GitHub 仓库
2. 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
3. 选择你的仓库，配置构建参数：
   - **Framework preset**：`Astro`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - **Environment variables（可选）**：`NODE_VERSION` = `22`
4. 点击 **Save and Deploy** 即可完成部署。
