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

test('live estimate preserves exact band boundaries, units, holiday totals and read-only behavior', async ({
  page,
}) => {
  const { default: rates } = await import('../../packages/pricing/source-rates.json', {
    with: { type: 'json' },
  });
  let reads = 0;
  const writes: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/') && request.method() !== 'GET')
      writes.push(request.method());
  });
  await page.route('**/api/public/pricing', (route) => {
    reads++;
    return route.fulfill({
      json: { rates, holidays: ['2026-12-25'], holidayPercent: 20, version: 0, updatedAt: null },
    });
  });
  await page.goto('/pricing/?lang=en#price-calculator');
  const calculator = page.locator('#price-calculator');
  await calculator.getByLabel('Weight', { exact: true }).fill('8');
  await calculator.getByLabel('Arrival date', { exact: true }).fill('2026-12-24');
  await calculator.getByLabel('Pickup date', { exact: true }).fill('2026-12-26');
  await expect(calculator.locator('output')).toHaveText('$166.40');
  const initialReads = reads; // React development StrictMode can replay the initial read.
  await expect(page.locator('tr[data-estimate-match]')).toHaveCount(1);
  await expect(page.locator('tr[data-estimate-match]')).toContainText('Matches your estimate');
  await expect(calculator.locator('dl')).toContainText('20%');
  await calculator.getByLabel('Weight unit', { exact: true }).selectOption('kg');
  await expect(calculator.locator('output')).toHaveText('$166.40');
  await calculator.getByLabel('Weight unit', { exact: true }).selectOption('lb');
  await expect(calculator.getByLabel('Weight', { exact: true })).toHaveValue('8');
  await calculator.getByLabel('Weight', { exact: true }).fill('11.5');
  await expect(calculator.locator('output')).toHaveText('$176.00');
  await calculator.getByLabel('Weight', { exact: true }).fill('15.5');
  await expect(calculator).toContainText('No published rate matches these details');
  await expect(page.locator('tr[data-estimate-match]')).toHaveCount(0);
  await expect(calculator.locator('output')).toHaveCount(0);
  await calculator.getByLabel('Weight', { exact: true }).fill('0');
  await expect(calculator).toContainText('Enter a positive weight');
  await calculator.getByLabel('Weight', { exact: true }).fill('8');
  await calculator.getByLabel('Pickup date', { exact: true }).fill('2026-12-23');
  await expect(calculator).toContainText('Choose valid dates');
  await calculator.getByLabel('Pickup date', { exact: true }).fill('2028-12-26');
  await expect(calculator).toContainText('within 367 calendar days');
  expect(reads).toBe(initialReads);
  expect(writes).toEqual([]);
  expect(page.url()).not.toMatch(/weight|arrival|pickup/);
});

test('listed service prices require an explicit matching category and unavailable reads never show a stale quote', async ({
  page,
}) => {
  const { default: rates } = await import('../../packages/pricing/source-rates.json', {
    with: { type: 'json' },
  });
  let unavailable = false;
  await page.route('**/api/public/pricing', (route) =>
    unavailable
      ? route.fulfill({ status: 503 })
      : route.fulfill({
          json: {
            rates,
            holidays: ['2026-12-25'],
            holidayPercent: 20,
            version: 0,
            updatedAt: null,
          },
        }),
  );
  await page.goto('/pricing/?lang=en');
  const calculator = page.locator('#price-calculator');
  await calculator.getByLabel('Service', { exact: true }).selectOption('grooming');
  await calculator.getByLabel('Pet type', { exact: true }).selectOption('cat');
  await expect(calculator.locator('output')).toHaveCount(0);
  const catBath = rates.find(
    (rate) => rate.active && rate.kind === 'service' && rate.species === 'cat',
  )!;
  await calculator.getByLabel('Listed service category', { exact: true }).selectOption(catBath.id);
  await expect(calculator.locator('output')).toHaveText('$95.00');
  await calculator.getByLabel('Pet type', { exact: true }).selectOption('rabbit');
  await expect(calculator).toContainText('No published rate matches');
  await expect(calculator.locator('output')).toHaveCount(0);
  unavailable = true;
  await page.reload();
  await expect(calculator).toContainText('Current rates are unavailable');
  await expect(calculator.locator('output')).toHaveCount(0);
});

test('refined cinematic journey preserves chapter controls, reordered content and readable surfaces', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const chapters = [
    'main',
    'services',
    'experience',
    'spaces',
    'about',
    'numbers',
    'stories',
    'faq',
    'contact',
  ];
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: width > 760 ? 1000 : 844 });
    await page.goto('/home/?lang=en');
    const story = page.locator('[data-cinema-enabled]');
    await expect(story).toBeVisible();
    expect(
      await story
        .locator('[data-chapter-link]')
        .evaluateAll((nodes) =>
          nodes.map((node) => new URL((node as HTMLAnchorElement).href).hash.slice(1)),
        ),
    ).toEqual(chapters);
    const navigation = page.locator('.marketing-header nav');
    expect(
      await navigation
        .locator(':scope > a, :scope > .nav-dropdown > a')
        .evaluateAll((nodes) =>
          nodes.map((node) => new URL((node as HTMLAnchorElement).href).pathname),
        ),
    ).toEqual(['/home/', '/services/', '/pricing/', '/spaces/', '/about/', '/faqs/', '/contact/']);
    await expect(page.locator('#home-title')).toHaveCSS('font-family', /system|Segoe UI/);
    await expect(page.locator('.marketing-header')).toHaveCSS(
      'background-color',
      'rgb(255, 255, 255)',
    );
    for (let index = 0; index < chapters.length; index++) {
      await expect(story).toHaveAttribute('data-active-chapter', String(index));
      await expect(story.locator('[data-cinematic-panel][aria-hidden=false]')).toHaveCount(1);
      await expect
        .poll(() =>
          story
            .locator('[data-cinematic-panel][aria-hidden=false]')
            .evaluate((node) =>
              Math.abs(
                node.getBoundingClientRect().top - node.parentElement!.getBoundingClientRect().top,
              ),
            ),
        )
        .toBeLessThan(1);
      const bounds = await story
        .locator('[data-cinematic-panel][aria-hidden=false]')
        .evaluate((node) => {
          const control = document.querySelector('.cinema-controls')!.getBoundingClientRect();
          const header = document.querySelector('.marketing-header')!.getBoundingClientRect();
          return [...node.querySelectorAll('h1,h2,h3,.home-lead,.button,.contact-status')].map(
            (item) => {
              const box = item.getBoundingClientRect();
              return {
                text: item.textContent,
                top: box.top,
                bottom: box.bottom,
                header: header.bottom,
                controls: control.top,
              };
            },
          );
        });
      for (const bound of bounds) {
        expect(bound.top, `${width}/${chapters[index]}/${bound.text}`).toBeGreaterThanOrEqual(
          bound.header - 1,
        );
        expect(bound.bottom, `${width}/${chapters[index]}/${bound.text}`).toBeLessThanOrEqual(
          bound.controls + 1,
        );
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (width !== 320)
        await page.screenshot({
          path: `docs/review/marketing-system/chapter-${chapters[index]}-${width}.png`,
        });
      if (index < chapters.length - 1) await story.locator('[data-cinema-next]').click();
    }
    await story.locator('[data-cinema-previous]').click();
    await expect(story).toHaveAttribute('data-active-chapter', '7');
    await page.goto('/home/?lang=zh#services');
    await expect(page.locator('[data-cinema-enabled]')).toHaveAttribute('data-active-chapter', '1');
    await expect(page.locator('[data-cinematic-panel][aria-hidden=false] h2')).toBeVisible();
  }
});

test('Contact us keeps a visible label before hover, on hover and with keyboard focus', async ({
  page,
}) => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
      await page.goto('/home/?lang=en#contact');
      const button = page.locator('.home-contact .contact-status');
      await button.scrollIntoViewIfNeeded();
      if (reducedMotion === 'no-preference')
        await expect(page.locator('[data-cinema-enabled]')).toHaveAttribute(
          'data-active-chapter',
          '8',
        );
      await page.mouse.move(0, 0);
      await expect(button).toBeVisible();
      await expect(button).not.toHaveAttribute('data-scene-ink');
      for (const state of ['default', 'hover', 'focus']) {
        if (state === 'hover') await button.hover();
        if (state === 'focus') {
          await page.mouse.move(0, 0);
          await button.focus();
          await expect(button).toBeFocused();
        }
        await expect(button).toHaveCSS('-webkit-text-fill-color', 'rgb(255, 255, 255)');
        await expect(button).toHaveCSS('color', 'rgb(255, 255, 255)');
        await expect(button).toHaveCSS('background-clip', 'border-box');
        await expect(button, state).toHaveCSS(
          'background-color',
          /rgb\((39, 104, 87|32, 86, 71)\)/,
        );
      }
    }
  }
});

test('About icons are centered and Pricing and Services avoid repeated dividers', async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/about/?lang=en');
    for (const icon of await page.locator('.about-step-symbol').all()) {
      await expect(icon).toHaveCSS('background-color', 'rgb(250, 249, 246)');
      const offset = await icon.evaluate((node) => {
        const outer = node.getBoundingClientRect();
        const inner = node.querySelector('svg')!.getBoundingClientRect();
        return {
          x: Math.abs((outer.left + outer.right - inner.left - inner.right) / 2),
          y: Math.abs((outer.top + outer.bottom - inner.top - inner.bottom) / 2),
        };
      });
      expect(offset.x).toBeLessThan(1);
      expect(offset.y).toBeLessThan(1);
    }
    for (const route of ['services', 'pricing']) {
      await page.goto('/' + route + '/?lang=en');
      const topics = page.locator('.marketing-topic-links');
      await expect(topics).toHaveCSS('border-top-width', '0px');
      await expect(topics).toHaveCSS('border-bottom-width', '0px');
      if (route === 'pricing') {
        await expect(page.locator('.price-list')).toHaveCount(0);
        await expect(page.locator('.public-source-prices table').first()).toBeVisible();
        for (const category of await page.locator('.public-source-prices > section').all())
          await expect(category).toHaveCSS('border-top-width', '0px');
        await expect(page.locator('.public-source-prices tbody td').first()).toHaveCSS(
          'border-bottom-width',
          '0px',
        );
      } else
        await expect(page.locator('.service-guide-grid > article').first()).toHaveCSS(
          'border-top-width',
          '0px',
        );
    }
  }
});
