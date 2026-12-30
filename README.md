# Elric Li 个人主页

基于 [Astro](https://astro.build) + [Tailwind CSS](https://tailwindcss.com) 构建的静态个人站点。

## 页面

- `/` 首页：个人简介、最新博客
- `/about` 关于我：详细介绍、技术栈、经历
- `/blog` 博客：技术文章列表（支持标签筛选）
- `/blog/:slug` 博客文章详情（Markdown）
- `/projects` 项目：作品集展示（导航与页脚入口暂时隐藏；页面保留为 `noindex` 且不进入 sitemap）
- `/contact` 联系：邮箱与社交媒体

## 项目结构

```text
├── src/
│   ├── components/         # 可复用组件
│   ├── content/            # 博客文章（blog/）和项目数据（projects.json）
│   ├── layouts/            # 页面布局
│   ├── pages/              # 路由页面
│   ├── styles/             # 全局样式（global.css 内通过 @import "tailwindcss" 接入 Tailwind v4）
│   └── content.config.ts   # 内容集合配置（glob loader + Zod schema）
├── public/                 # 静态资源
├── astro.config.mjs        # Astro 配置（挂载 @tailwindcss/vite）
└── tsconfig.json
```

## 本地开发

```bash
npm install
npm run dev
```

开发服务器运行在 http://localhost:4321。

## 构建

```bash
npm run build
```

构建产物输出到 `./dist/` 目录。

## 质量检查

```bash
npm run check
npx playwright install chromium
npm test
```

`npm test` 会自动构建并启动本地预览，覆盖筛选状态与无障碍语义、主题持久化、移动菜单、文章目录、社交分享图、项目入口、响应式布局和订阅文件。GitHub Actions 会在推送和 Pull Request 时执行类型检查、构建及交互测试。

站点同时生成 `/sitemap-index.xml`、`/robots.txt` 和 `/rss.xml`。默认社交分享图位于 `public/og-default.jpg`，单页可通过 `Layout` 的 `image` 属性覆盖。

## 部署到 Cloudflare Pages

1. 将代码推送到 GitHub 仓库。
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com) → Pages → 创建项目。
3. 连接 GitHub 仓库，框架预设选择 **Astro**（或手动填写）。
4. 构建设置：
   - Build command: `npm run build`
   - Build output directory: `dist`
5. 保存并部署。
6. 部署成功后，进入项目设置 → 自定义域名，添加 `elricli.com`。
7. Cloudflare 会自动配置 DNS 和 SSL 证书，稍等片刻即可通过 `https://elricli.com` 访问。

## 自定义内容

- **个人资料**：修改 `src/pages/about.astro`、`src/pages/contact.astro` 和 `src/components/Hero.astro`。
- **项目**：编辑 `src/content/projects.json`。
- **博客**：在 `src/content/blog/` 下新建 `.md` 文件。必须包含符合 `src/content.config.ts` 校验的 frontmatter；`slug` 是文章的唯一稳定地址 `/blog/<slug>/`，创建后不要随意修改：
  ```markdown
  ---
  title: '文章标题'
  description: '文章摘要，至少 10 个字符'
  pubDate: 2026-12-29
  slug: 'article-url-slug'
  category: '前端工程'
  tags: ['可选标签']
  draft: false
  ---
  ```

  新分类需先添加到 `src/content/categories.json`。构建会检查必填字段、分类合法性和 slug 是否重复。确需修改已发布文章的 `slug` 时，必须在 `public/_redirects` 中为旧地址配置 301 重定向。

- **公式**：行内公式写 `$...$`，独立公式写 `$$ ... $$`（KaTeX，构建时静态渲染，中文放 `\text{...}` 中）。
- **图表**：使用 ```` ```mermaid ```` 代码块，页面加载后按需懒加载 mermaid 渲染为 SVG，自动跟随亮/暗主题。
- **图片**：放入 `public/media/`，正文用 `![替代文本](/media/文件名.jpg)` 引用；构建时自动补全宽高与懒加载。

## 技术栈

- Astro 7
- Tailwind CSS 4
- TypeScript
- Markdown
