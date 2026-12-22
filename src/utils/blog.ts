import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE } from '../config';

export type BlogPost = CollectionEntry<'blog'>;

/** 获取所有已发布文章（按发布时间倒序） */
export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort(
    (a, b) =>
      Number(Boolean(b.data.pinned)) - Number(Boolean(a.data.pinned)) ||
      b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}

/** 格式化中文日期：2026年12月20日 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/** 格式化短日期：2026-12-20 */
export function formatShortDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 估算中英文阅读时间（分钟） */
export function estimateReadingTime(content: string = ''): number {
  const plain = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[.*?\]\(.*?\)/g, ' ')
    .replace(/\[([^\]]*)\]\(.*?\)/g, '$1')
    .replace(/[#>*_~\-\n]/g, ' ');

  const cjkCount = (plain.match(/[\u4e00-\u9fff]/g) || []).length;
  const wordCount = (plain.replace(/[\u4e00-\u9fff]/g, ' ').match(/[a-zA-Z0-9]+/g) || []).length;
  const minutes = Math.ceil(cjkCount / 380 + wordCount / 200);
  return Math.max(1, minutes);
}

/** 统计所有分类及文章数量 */
export function getCategoryCounts(posts: BlogPost[]): Array<{ name: string; count: number }> {
  const map = new Map<string, number>();
  for (const post of posts) {
    const cat = post.data.category;
    map.set(cat, (map.get(cat) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

/** 统计所有标签及文章数量 */
export function getTagCounts(posts: BlogPost[]): Array<{ name: string; count: number }> {
  const map = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}

/** 解析图片路径：支持本地 public/images/、完整图床 URL 或全局 imageCdnBase */
export function resolveImageUrl(src?: string): string | undefined {
  if (!src) return undefined;
  if (/^https?:\/\//i.test(src)) return src;
  const base = SITE.imageCdnBase.replace(/\/+$/, '');
  if (!base) return src;
  const cleanSrc = src.startsWith('/') ? src : `/${src}`;
  return `${base}${cleanSrc}`;
}

/** 提取纯文本摘要用于搜索索引 */
export function stripMarkdown(markdown: string = ''): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^[\s|:-]+$/gm, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[>*_~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
