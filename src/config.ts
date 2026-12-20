export const SITE = {
  title: '雾月随笔',
  subtitle: '记录技术、阅读与日常思考的极简个人博客',
  description: '一个使用 Astro 构建、部署在 Cloudflare Pages 上的轻量中文个人博客。',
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
