import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getBlogPosts, getBlogUrl } from '../utils/blog';

export const GET: APIRoute = async (context) => {
  const posts = await getBlogPosts(false);

  return rss({
    title: 'Elric Li 的博客',
    description: '记录技术思考、认知科学、学习笔记和项目复盘。',
    site: context.site ?? new URL('https://elricli.com'),
    customData: '<language>zh-CN</language>',
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: getBlogUrl(post),
      categories: [post.data.category, ...post.data.tags]
    }))
  });
};
