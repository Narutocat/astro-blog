export const SITE = {
  title: '雾月随笔',
  subtitle: '记录 AI 工具、前端工程与游戏开发实验',
  description: '聚焦 AI 工具、前端工程与游戏开发实验的极简技术博客与项目演示橱窗。',
  author: '博主',
  lang: 'zh-CN',
  /**
   * 图床前缀配置（留空则默认使用本地 public/images/ 目录）：
   * - 使用本地图片：保持 ''，文章中写 /images/xxx.jpg
   * - 切换到图床（如 Cloudflare R2 / OSS）：改为 'https://img.yourdomain.com'
   *   文章封面 cover: '/images/xxx.jpg' 会自动拼接为 'https://img.yourdomain.com/images/xxx.jpg'
   * - 也可以直接在文章 Markdown 中写完整图床链接 https://...
   */
  imageCdnBase: '',
} as const;
