// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeImageAttributes from './src/utils/rehype-images.mjs';
import remarkMermaid from './src/utils/remark-mermaid.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://elricli.com',
  integrations: [
    sitemap({
      filter: (page) => !/^\/(404|projects)\/?$/.test(new URL(page).pathname)
    })
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkMermaid],
      rehypePlugins: [rehypeKatex, rehypeImageAttributes]
    })
  },
  vite: {
    plugins: [tailwindcss()]
  }
});