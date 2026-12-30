import { expect, test } from '@playwright/test';

test('博客筛选可通过前进后退恢复状态', async ({ page }) => {
  await page.goto('/blog/');
  const cards = page.locator('#post-grid .blog-card');
  const initialCount = await cards.count();

  await page.locator('#category-filter').getByRole('link', { name: '认知科学', exact: true }).click();
  await expect(page).toHaveURL(/\/blog\?category=/);
  const visibleCards = page.locator('#post-grid .blog-card:visible');
  await expect(visibleCards.first()).toBeVisible();
  expect(await visibleCards.count()).toBeLessThan(initialCount);
  expect(await visibleCards.evaluateAll((items) => items.every((item) => item.getAttribute('data-category') === '认知科学'))).toBe(true);

  await page.goBack();
  await expect(page).toHaveURL(/\/blog\/?$/);
  await expect(page.locator('#post-grid .blog-card:visible')).toHaveCount(initialCount);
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
  expect(await page.locator('script[type="application/ld+json"]').textContent()).toContain('BlogPosting');

  const image = page.locator('article img').first();
  await expect(image).toHaveAttribute('loading', 'lazy');
  await expect(image).toHaveAttribute('width', /\d+/);
  await expect(image).toHaveAttribute('height', /\d+/);
  await expect(page.getByRole('navigation', { name: '文章导航' }).getByRole('link', { name: /较早一篇/ })).toBeVisible();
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
