---
title: 用 Astro 与 Cloudflare Pages 搭建极速个人博客
description: 记录这个极简深色博客的目录结构、写作方式，以及为什么选择纯静态架构部署到 Cloudflare Pages。
pubDate: 2026-12-20
category: 技术
tags:
  - Astro
  - Cloudflare
  - 建站
cover: /images/desk-setup.jpg
---

如果你也想拥有一个**打开极快、零服务器维护成本、用 Markdown 安心写作**的个人博客，那么 **Astro + Cloudflare Pages** 是非常省心的组合。

## 为什么选 Astro

传统博客框架往往会在浏览器里加载一大包前端运行时脚本，而 Astro 默认输出纯静态 HTML 与精简 CSS：

- **默认零冗余 JS**：首页、文章页、分类页、关于页几乎不需要前端脚本，手机弱网环境也能秒开。
- **原生 Markdown 内容集合**：文章直接放在 `src/content/blog/` 下，通过 Frontmatter 管理标题、发布日期、分类和标签。
- **免费托管**：打包出来的 `dist/` 是纯静态文件，推送到 GitHub 后连接 Cloudflare Pages 即可自动构建上线，支持全球 CDN 和免费 HTTPS。

## 如何新增一篇文章

只需要在 `src/content/blog/` 目录下新建一个 `.md` 文件（例如 `my-first-post.md`），顶部写好元数据即可：

```markdown
---
title: 我的第一篇日记
description: 简短概括这篇文章的核心内容，会显示在首页卡片和搜索结果里。
pubDate: 2026-12-21
category: 随笔
tags:
  - 日常
  - 记录
cover: /images/desk-setup.jpg
---

正文从这里开始写。
```

> 小提示：如果你还没写完，可以在顶部加上 `draft: true`，文章将暂时不会出现在公开列表和搜索索引里。

## 本地图片引用示例

把图片放到 `public/images/` 目录后，在文章正文或封面里直接写以 `/images/` 开头的路径即可：

![夜间极简书桌](/images/desk-setup.jpg)

后续当文章越来越多、图片体积变大时，也可以平滑迁移到外部图床（例如 Cloudflare R2 或对象存储），具体方法见另一篇示例文章《Markdown 写作与图片迁移到图床指南》。
