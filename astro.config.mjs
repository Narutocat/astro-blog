// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // 部署到 Cloudflare Pages 后，把这里改成你的实际域名（如 https://your-blog.pages.dev）
  site: 'https://example.pages.dev',
  markdown: {
    shikiConfig: {
      theme: 'github-dark-default',
      wrap: true,
    },
  },
});
