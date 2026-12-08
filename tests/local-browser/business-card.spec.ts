import { test, expect } from '@playwright/test';
import business from '../../packages/brand/business.json' with { type: 'json' };

for (const width of [1440, 390]) {
  test(`business card and shared contacts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/business-card/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(business.name);
    await expect(page.getByRole('img')).toHaveCount(2);
    await page.waitForFunction(() =>
      [...document.images].every((image) => image.complete && image.naturalWidth > 0),
    );
    const download = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download back / 下载背面', exact: true }).click();
    expect((await download).suggestedFilename()).toBe('back.svg');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: `docs/review/business-card-${width}.png`, fullPage: true });
    for (const language of ['en', 'zh', 'es']) {
      await page.goto(`/contact/?lang=${language}`);
      await expect(page.locator('.contact-details')).toContainText(business.contact.wechat);
      await expect(page.locator('.brand-logo').first()).toHaveAttribute('src', business.logo);
      await expect(page.locator('.cute-note').last()).toHaveText(
        business.tagline[language as keyof typeof business.tagline],
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    expect(errors).toEqual([]);
  });
}
