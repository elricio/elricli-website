import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export function getBlogUrl(post: BlogPost) {
  return `/blog/${post.data.slug}/`;
}

export async function getBlogPosts(includeDrafts = import.meta.env.DEV) {
  const posts = await getCollection('blog');
  const slugs = new Set<string>();

  for (const post of posts) {
    if (slugs.has(post.data.slug)) {
      throw new Error(`博客 slug 重复：${post.data.slug}。请为每篇文章设置唯一 slug。`);
    }
    slugs.add(post.data.slug);
  }

  return posts
    .filter((post) => includeDrafts || !post.data.draft)
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function formatPostDate(date: Date) {
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  });
}

export function toDateAttribute(date: Date) {
  return date.toISOString().slice(0, 10);
}
