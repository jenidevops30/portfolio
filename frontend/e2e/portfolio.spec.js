import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const LOCAL_ORIGIN = 'http://127.0.0.1:4173';

/** Scroll incrementally through the page so lazy-loaded sections mount and settle. */
async function revealAllSections(page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let y = 0;
  for (let step = 0; step < 30; step += 1) {
    const height = await page.evaluate(() => document.body.scrollHeight);
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(150);
    if (y >= height) break;
    y += 500;
  }
  // Ensure contact & footer settle even after the last dynamic chunk expands height
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
}

test.beforeEach(async ({ page }) => {
  // Abort external third-party requests (Google Fonts, Cloudflare beacon) for deterministic CI.
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(LOCAL_ORIGIN) || url.startsWith('data:') || url.startsWith('blob:')) {
      return route.continue();
    }
    return route.abort();
  });
});

test('loads homepage with zero console or page errors and valid local assets', async ({ page }) => {
  const consoleErrors = [];
  const pageErrors = [];
  const failedLocalRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!text.includes('ERR_FAILED') && !text.includes('Failed to load resource')) {
        consoleErrors.push(text);
      }
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('response', (res) => {
    if (res.url().startsWith(LOCAL_ORIGIN) && res.status() >= 400) {
      failedLocalRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Jeni Patel/i);
  await expect(page.locator('main')).toBeVisible();
  expect(pageErrors, `Page errors: ${pageErrors.join(', ')}`).toEqual([]);
  expect(consoleErrors, `Console errors: ${consoleErrors.join(', ')}`).toEqual([]);
  expect(failedLocalRequests, `Failed local requests: ${failedLocalRequests.join(', ')}`).toEqual([]);
});

test('renders primary portfolio sections after scrolling', async ({ page }) => {
  await page.goto('/');
  await revealAllSections(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('#about')).toBeVisible();
  await expect(page.locator('#experience')).toBeVisible();
  await expect(page.locator('#skills')).toBeVisible();
  await expect(page.locator('#projects')).toBeVisible();
  await expect(page.locator('#contact')).toBeVisible();
  await expect(page.locator('footer')).toBeVisible();
});

test('external links with target="_blank" use rel="noopener noreferrer"', async ({ page }) => {
  await page.goto('/');
  await revealAllSections(page);
  const unsafeLinks = await page.locator('a[target="_blank"]').evaluateAll((links) =>
    links
      .filter((a) => {
        const rel = (a.getAttribute('rel') || '').toLowerCase();
        return !rel.includes('noopener') || !rel.includes('noreferrer');
      })
      .map((a) => a.getAttribute('href') || a.textContent?.trim()),
  );
  expect(unsafeLinks, `Unsafe _blank links: ${unsafeLinks.join(', ')}`).toEqual([]);
});

test('contact links use valid mailto, tel, or https destinations', async ({ page }) => {
  await page.goto('/');
  await revealAllSections(page);
  const hrefs = await page.locator('#contact a[href]').evaluateAll((links) =>
    links.map((a) => a.getAttribute('href') || ''),
  );
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) {
    expect(
      href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('https://') ||
        href.startsWith('/'),
      `Invalid contact href: ${href}`,
    ).toBe(true);
  }
});

test('has no horizontal overflow at 320px, 375px, and 1440px', async ({ page }) => {
  for (const width of [320, 375, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow, `Horizontal overflow detected at ${width}px`).toBe(false);
  }
});

test('mobile navigation toggle works at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const toggle = page.locator('button[aria-expanded]').first();
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('keyboard tab moves focus to interactive element', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const activeTag = await page.evaluate(() => document.activeElement?.tagName.toLowerCase());
  expect(['a', 'button']).toContain(activeTag);
});

test('automated Axe scan reports zero critical or serious WCAG violations', async ({ page }) => {
  await page.goto('/');
  await revealAllSections(page);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  const blocking = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  expect(
    blocking,
    `Axe critical/serious violations:\n${blocking
      .map((v) => `- ${v.id} (${v.impact}): ${v.help} [${v.nodes.length} nodes]`)
      .join('\n')}`,
  ).toEqual([]);
});
