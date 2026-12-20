---
title: Markdown 写作规范与本地图片切换图床指南
description: 整理日常写作常用的 Markdown 排版语法，以及如何从本地 public/images/ 无缝切换到 Cloudflare R2 等免费图床。
pubDate: 2026-12-18
category: 随笔
tags:
  - Markdown
  - 图床
  - 写作
cover: /images/night-reading.jpg
---

写博客最怕被繁琐的排版和工具链打断思路。保持一套简单的 Markdown 规范和清晰的存图方式，能让你把注意力真正留给内容本身。

## 常用排版元素预览

### 1. 引用与强调

> 好的工具应当退居幕后，让文字本身保持清晰与克制。

在深色主题下，**加粗重点**、行内代码如 `npm run dev` 以及 [普通链接](/about/) 都已经配置了舒适的对比度，长时间在手机上阅读也不刺眼。

### 2. 表格对比：本地存图 vs 图床

| 方案 | 存放位置 | 优点 | 适合阶段 |
| :--- | :--- | :--- | :--- |
| 本地图片 | `public/images/` | 零配置、随 Git 仓库一起备份 | 博客起步期（前几十篇文章） |
| Cloudflare R2 图床 | 独立对象存储 | 10GB 免费、无出口流量费、不撑大仓库 | 图片较多或经常发高清摄影图 |
| 其他云对象存储 / 图床 | 阿里云 OSS / 又拍云等 | 国内直连速度快 | 面向国内高频访问 |

![安静的夜间书房](/images/night-reading.jpg)

## 如何从本地图片切换到图床

这个博客已经提前预留了两种平滑切换方式：

### 方式一：单张图片直接填图床链接（最灵活）

把图片上传到图床拿到外链后，直接写在封面或正文中即可，系统会自动识别 `https://` 开头的外链：

```markdown
cover: https://img.yourdomain.com/2026/night-reading.jpg
```

正文里同样直接写：

```markdown
![图片说明](https://img.yourdomain.com/2026/night-reading.jpg)
```

### 方式二：统一配置图床域名（一键全站迁移）

如果你把整个 `public/images/` 目录同步到了 Cloudflare R2（并绑定了自定义域名如 `https://img.yourdomain.com`），只需要打开 `src/config.ts`，修改一行配置：

```ts
export const SITE = {
  // ...
  imageCdnBase: 'https://img.yourdomain.com',
};
```

保存并重新构建后，所有文章封面中的 `/images/xxx.jpg` 会自动拼接为 `https://img.yourdomain.com/images/xxx.jpg`；正文中的图片只需在编辑器里将 `src/content/blog/` 下的 `](/images/` 批量替换为 `](https://img.yourdomain.com/images/` 即可完成全站迁移，确认无误后便可删除本地 `public/images/` 中的旧图。
