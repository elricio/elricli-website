import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'zod';
import categories from './content/categories.json';

const categoryNames = new Set(categories.map((category) => category.name));

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(10, '摘要至少需要 10 个字符'),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string().trim().min(1)).default([]),
    category: z
      .string()
      .min(1)
      .refine((category) => categoryNames.has(category), {
        message: '分类必须已在 src/content/categories.json 中登记'
      }),
    author: z.string().trim().min(1).default('Elric Li'),
    // 草稿：构建产物中排除，本地 dev 可预览
    draft: z.boolean().default(false),
    // 正式文章必须显式维护稳定 slug，避免中文文件名变化导致 URL 变化
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug 只能包含小写字母、数字和连字符，如 ai-cognitive-offloading')
  })
});

export const collections = { blog };
