import type { APIRoute } from 'astro';
import { formatShortDate, getPublishedPosts, stripMarkdown } from '../utils/blog';

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();

  const index = posts.map((post) => ({
    id: post.id,
    url: `/blog/${post.id}/`,
    title: post.data.title,
    description: post.data.description,
    category: post.data.category,
    tags: post.data.tags,
    date: formatShortDate(post.data.pubDate),
    content: stripMarkdown(post.body),
  }));

  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
