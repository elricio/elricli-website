import { expect, test } from '@playwright/test';

test('博客筛选可通过前进后退恢复状态', async ({ page }) => {
  await page.goto('/blog/');
  const cards = page.locator('#post-grid .blog-card');
  const initialCount = await cards.count();
  const categoryLink = page.locator('#category-filter').getByRole('link', { name: '认知科学', exact: true });
  const allCategories = page.locator('#category-filter').getByRole('link', { name: '全部', exact: true });

  await categoryLink.click();
  await expect(page).toHaveURL(/\/blog\?category=/);
  await expect(categoryLink).toHaveAttribute('aria-current', 'true');
  expect(await allCategories.getAttribute('aria-current')).toBeNull();
  await expect(page.locator('#tag-filter')).toBeVisible();
  expect(await page.locator('#tag-filter').evaluate((element) => getComputedStyle(element).display)).toBe('flex');

  const visibleCards = page.locator('#post-grid .blog-card:visible');
  await expect(visibleCards.first()).toBeVisible();
  expect(await visibleCards.count()).toBeLessThan(initialCount);
  expect(await visibleCards.evaluateAll((items) => items.every((item) => item.getAttribute('data-category') === '认知科学'))).toBe(true);

  await page.goBack();
  await expect(page).toHaveURL(/\/blog\/?$/);
  await expect(page.locator('#post-grid .blog-card:visible')).toHaveCount(initialCount);
  await expect(allCategories).toHaveAttribute('aria-current', 'true');
  expect(await categoryLink.getAttribute('aria-current')).toBeNull();
});

test('标签筛选同步选中语义，并能通过后退恢复', async ({ page }) => {
  await page.goto('/blog/');
  await page.locator('#category-filter').getByRole('link', { name: '认知科学', exact: true }).click();
  const tagLink = page.locator('#tag-filter .tag-pill:not([data-tag=""]):visible').first();
  const allTags = page.locator('#tag-filter').getByRole('link', { name: '全部标签', exact: true });
  const selectedTag = await tagLink.getAttribute('data-tag');
  expect(selectedTag).toBeTruthy();

  await tagLink.click();
  await expect(page).toHaveURL(/[?&]tag=/);
  await expect(tagLink).toHaveAttribute('aria-current', 'true');
  expect(await allTags.getAttribute('aria-current')).toBeNull();
  const visibleCards = page.locator('#post-grid .blog-card:visible');
  await expect(visibleCards.first()).toBeVisible();
  expect(await visibleCards.evaluateAll((items, tag) => items.every((item) => (item.getAttribute('data-tags') ?? '').includes(`"${tag}"`)), selectedTag)).toBe(true);

  await page.goBack();
  await expect(tagLink).toHaveAttribute('data-active', 'false');
  expect(await tagLink.getAttribute('aria-current')).toBeNull();
  await expect(allTags).toHaveAttribute('aria-current', 'true');
});

test('文章目录保留原标题且不添加重复编号', async ({ page }) => {
  await page.goto('/blog/windows-config-guide/');
  const firstHeading = page.locator('.article-body h2').first();
  const firstTocItem = page.locator('nav[aria-label="本文目录"] li[data-depth="2"]').first();
  const headingText = (await firstHeading.textContent())?.trim();
  expect(headingText).toBeTruthy();
  await expect(firstTocItem).toHaveText(headingText ?? '');
  await expect(firstTocItem.locator('a > span')).toHaveCount(1);
});

test('项目和联系页面只保留有效入口', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: /项目/ })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'Vue PDF 查看器' })).toHaveCount(0);
  const resume = page.locator('article').filter({ has: page.getByRole('heading', { name: '在线简历' }) });
  await expect(resume.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/elricio/resume');
  await expect(resume.getByRole('link', { name: /在线预览/ })).toHaveCount(0);

  await page.goto('/contact/');
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  await expect(page.getByText('02 CHANNELS', { exact: true })).toBeVisible();
});

test('主题选择会保存，并在刷新后恢复', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: '切换到暗色主题' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.getByRole('button', { name: '切换到亮色主题' })).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.getByRole('button', { name: '切换到亮色主题' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
});

test('移动菜单支持 Escape 关闭并恢复焦点', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const button = page.getByRole('button', { name: '打开菜单' });
  await button.click();
  await expect(page.getByRole('button', { name: '关闭菜单' })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#mobile-menu')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#mobile-menu')).toBeHidden();
  await expect(button).toBeFocused();
});

test('文章包含 SEO 元数据、图片尺寸和翻页导航', async ({ page }) => {
  await page.goto('/blog/path-dependence-lock-in/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /https:\/\/elricli\.com\/blog\/path-dependence-lock-in\/?$/);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://elricli.com/og-default.jpg');
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  const socialImage = await page.request.get('/og-default.jpg');
  expect(socialImage.ok()).toBe(true);
  expect(socialImage.headers()['content-type']).toContain('image/jpeg');
  expect(await page.locator('script[type="application/ld+json"]').textContent()).toContain('BlogPosting');

  const image = page.locator('article img').first();
  await expect(image).toHaveAttribute('loading', 'lazy');
  await expect(image).toHaveAttribute('width', /\d+/);
  await expect(image).toHaveAttribute('height', /\d+/);
  await expect(page.getByRole('navigation', { name: '文章导航' }).getByRole('link', { name: /较早一篇/ })).toBeVisible();
});

test('核心页面在手机和平板宽度下不会出现横向溢出', async ({ page }) => {
  const widths = [320, 390, 768];
  const paths = ['/', '/blog/', '/about/', '/contact/', '/projects/', '/blog/path-dependence-lock-in/'];

  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of paths) {
      await page.goto(path);
      const size = await page.evaluate(() => ({
        content: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth
      }));
      expect(size.content, `${path} 在 ${width}px 下存在横向溢出`).toBeLessThanOrEqual(size.viewport + 1);
    }
  }
});

test('RSS、robots 和 sitemap 可访问且包含文章地址', async ({ request }) => {
  const rss = await request.get('/rss.xml');
  expect(rss.ok()).toBe(true);
  expect(await rss.text()).toContain('/blog/path-dependence-lock-in/');

  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain('https://elricli.com/sitemap-index.xml');

  const sitemap = await request.get('/sitemap-0.xml');
  expect(sitemap.ok()).toBe(true);
  const sitemapText = await sitemap.text();
  expect(sitemapText).toContain('https://elricli.com/blog/path-dependence-lock-in/');
  expect(sitemapText).not.toContain('/404');
});
