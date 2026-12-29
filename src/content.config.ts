import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    tags: z.array(z.string()).optional(),
    category: z.string().optional(),
    author: z.string().optional(),
    // 草稿：构建产物中排除，本地 dev 可预览
    draft: z.boolean().default(false),
    // 可选自定义 URL slug；缺省时回退到文件名（post.id）
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug 只能包含小写字母、数字和连字符，如 ai-cognitive-offloading')
      .optional()
  })
});

export const collections = { blog };
