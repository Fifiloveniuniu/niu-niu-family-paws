import { test, expect } from '@playwright/test';

test('phone navigation retains language, exposes focused menus and opens page patterns', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const lang of ['en', 'zh']) {
    await page.goto('/home/?lang=' + lang);
    const toggle = page.locator('.marketing-menu-toggle');
    await toggle.click();
    await page.locator('.nav-submenu-toggle[aria-controls=spaces-menu]').click();
    await expect(page.locator('#spaces-menu')).toBeVisible();
    await page.locator('#spaces-menu a').first().click();
    expect(new URL(page.url()).pathname).toBe('/spaces/');
    expect(new URL(page.url()).searchParams.get('lang')).toBe(lang);
    await expect(page.locator('#marketing-menu')).toBeHidden();
    await toggle.click();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(page.locator('#marketing-menu')).toBeHidden();
  }
});

test('FAQ rows support keyboard expansion, readable answers and visible focus', async ({
  page,
}) => {
  await page.goto('/faqs/?lang=en');
  const rows = page.locator('main details');
  await expect(rows).toHaveCount(8);
  const first = rows.first();
  const summary = first.locator('summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(first).toHaveAttribute('open', '');
  await expect(first.locator('p')).toBeVisible();
  expect(await summary.evaluate((node) => getComputedStyle(node).outlineStyle)).not.toBe('none');
  await page.keyboard.press('Enter');
  await expect(first).not.toHaveAttribute('open');
});

test('approved gallery photos open and close without losing keyboard focus', async ({ page }) => {
  for (const route of ['spaces', 'academy']) {
    await page.goto('/' + route + '/?lang=en');
    const opener = page.locator('.photo-open').first();
    await opener.click();
    await expect(page.locator('.photo-dialog')).toBeVisible();
    expect(
      await page
        .locator('.photo-dialog img')
        .evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0),
    ).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator('.photo-dialog')).not.toBeVisible();
    await expect(opener).toBeFocused();
  }
});

test('pricing preserves approved amounts, aligned columns and usable phone scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/pricing/?lang=zh');
  await expect(page.locator('.public-source-prices table').first()).toBeVisible();
  expect(await page.locator('.public-source-prices').innerText()).toContain('$');
  for (const table of await page.locator('.public-price-scroll').all()) {
    const result = await table.evaluate((node) => ({
      width: node.clientWidth,
      scroll: node.scrollWidth,
      overflow: getComputedStyle(node).overflowX,
    }));
    expect(result.overflow).toBe('auto');
    expect(result.width).toBeLessThanOrEqual(320);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('the homepage uses the brand artwork and keeps all chapters readable with reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/home/?lang=en');
  await expect(page.locator('[data-cinematic-panel]')).toHaveCount(9);
  await expect(page.locator('[data-cinema-enabled]')).toHaveCount(0);
  const illustrations = await page
    .locator('main image, main img')
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('href') ?? node.getAttribute('src')),
    );
  expect(illustrations).toContain('/images/marketing/illustrations/goldenGreeting.webp');
  await expect(page.locator('.live-number')).toHaveCount(0);
  await expect(page.locator('.home-stories blockquote')).toHaveCount(0);
  for (const section of await page.locator('[data-cinematic-panel]').all()) {
    await section.scrollIntoViewIfNeeded();
    await expect(section).toBeVisible();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('public sign-in remains a focused dialog with a working close action', async ({ page }) => {
  await page.goto('/services/?lang=en');
  await page.locator('.sign-in-link').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(dialog).not.toBeVisible();
});

test('all editorial pages have matched artwork and details keep deliberate spacing', async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 950 });
    for (const [route, kind] of [
      ['about', 'about'],
      ['pricing', 'pricing'],
      ['faqs', 'faq'],
      ['contact', 'contact'],
    ]) {
      await page.goto('/' + route + '/?lang=en');
      const hero = page.locator('.marketing-illustrated-heading');
      await expect(hero).toBeVisible();
      await expect(hero.locator('.marketing-page-artwork-' + kind)).toBeVisible();
      const geometry = await hero.evaluate((node) => {
        const copy = node.firstElementChild!.getBoundingClientRect();
        const art = node.lastElementChild!.getBoundingClientRect();
        return { copy: copy.toJSON(), art: art.toJSON() };
      });
      if (width > 760)
        expect(
          Math.abs(
            (geometry.copy.top + geometry.copy.bottom) / 2 -
              (geometry.art.top + geometry.art.bottom) / 2,
          ),
        ).toBeLessThan(2);
      else expect(geometry.art.top).toBeGreaterThanOrEqual(geometry.copy.bottom + 15);
    }
    await page.goto('/services/?lang=en');
    const clearance = await page.locator('.stay-planning').evaluate((node) => {
      const eyebrow = node.querySelector('.eyebrow')!.getBoundingClientRect();
      const title = node.querySelector('h2')!.getBoundingClientRect();
      return title.top - eyebrow.bottom;
    });
    expect(clearance).toBeGreaterThanOrEqual(19);
  }
});
