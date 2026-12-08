import { test, expect, type Page, type Locator } from '@playwright/test';

async function chooseCalculator(page: Page, label: string, value: string) {
  const field = page
    .locator('#price-calculator')
    .getByRole('combobox', { name: label, exact: true });
  await field.click();
  // Use the shared control's canonical values, keeping the actual visible interaction.
  const native = page
    .locator('#price-calculator select')
    .filter({ has: page.locator(`option[value="${value}"]`) });
  const text = await native.last().locator(`option[value="${value}"]`).textContent();
  await page.getByRole('option', { name: text!.trim(), exact: true }).click();
}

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
  await expect(rows).toHaveCount(1);
  const first = rows.first();
  const summary = first.locator('summary');
  await summary.hover();
  await expect(summary).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(summary).toHaveCSS('color', 'rgb(39, 104, 87)');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(first).toHaveAttribute('open', '');
  await expect(first.locator('p')).toBeVisible();
  expect(await summary.evaluate((node) => getComputedStyle(node).outlineStyle)).not.toBe('none');
  await page.keyboard.press('Enter');
  await expect(first).not.toHaveAttribute('open');
});

test('approved gallery photos open and close without losing keyboard focus', async ({ page }) => {
  // A browser-only fixture exercises galleries without publishing business photos.
  const photo = {
    approved: true,
    src: '/images/marketing/illustrations/careHands.webp',
    caption: { en: 'Gallery test illustration', zh: '图库测试插画' },
    alt: { en: 'Gallery test illustration', zh: '图库测试插画' },
  };
  await page.route('**/marketing-content.json', (route) =>
    route.fulfill({
      json: {
        version: 1,
        stats: {},
        testimonials: [],
        studentStories: [],
        spacePhotos: [photo],
        studentPhotos: [photo],
      },
    }),
  );
  for (const route of ['spaces', 'academy']) {
    await page.goto('/' + route + '/?lang=en');
    const opener = page.locator('.photo-open').first();
    await opener.click();
    await expect(page.locator('.photo-dialog')).toBeVisible();
    await expect
      .poll(() =>
        page
          .locator('.photo-dialog img')
          .evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0),
      )
      .toBe(true);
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
      ['services', 'services'],
    ]) {
      await page.goto('/' + route + '/?lang=en');
      await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      expect(
        await page
          .locator('html')
          .evaluate((node) => getComputedStyle(node).getPropertyValue('--marketing-white').trim()),
      ).toBe('#ffffff');
      const hero = page.locator('.marketing-illustrated-heading');
      await expect(hero).toBeVisible();
      await expect(hero.locator('.marketing-page-artwork-' + kind)).toBeVisible();
      if (kind === 'services')
        await expect(hero.locator('.services-art-backdrop')).toHaveAttribute('fill', '#d4ecfa');
      if (kind === 'services') {
        const asset = await page.request.get('/images/marketing/vectors/page-services.svg');
        expect(asset.ok()).toBe(true);
        expect(await asset.text()).toContain('#d4ecfa');
        await hero.screenshot({ path: `docs/review/marketing-system/services-intro-${width}.png` });
      }
      const geometry = await hero.evaluate((node) => {
        const art = node.firstElementChild!.getBoundingClientRect();
        const copy = node.lastElementChild!.getBoundingClientRect();
        return { copy: copy.toJSON(), art: art.toJSON() };
      });
      expect(geometry.copy.top).toBeGreaterThanOrEqual(geometry.art.bottom + 15);
      expect(
        Math.abs(
          (geometry.copy.left + geometry.copy.right) / 2 -
            (geometry.art.left + geometry.art.right) / 2,
        ),
      ).toBeLessThan(2);
      const parent = await hero.locator('..').boundingBox();
      expect(
        Math.abs((geometry.copy.left + geometry.copy.right) / 2 - parent!.x - parent!.width / 2),
      ).toBeLessThan(2);
    }
    await page.goto('/services/?lang=en');
    await expect(page.locator('.stay-planning')).toHaveCount(0);
    await expect(page.locator('#prepare .preparation-list > li')).toHaveCount(4);
    await expect(page.locator('#prepare a[href*="cancellation-policy"]')).toHaveCount(1);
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
  await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
  const calculator = page.locator('.public-estimate-dialog');
  await calculator.getByLabel('Weight', { exact: true }).fill('8');
  await calculator.getByLabel('Arrival date', { exact: true }).fill('2026-12-24');
  await calculator.getByLabel('Pickup date', { exact: true }).fill('2026-12-26');
  await expect(calculator.locator('.estimate-line-total')).toHaveText('$166.40');
  const initialReads = reads; // React development StrictMode can replay the initial read.
  await expect(page.locator('tr[data-estimate-match]')).toHaveCount(1);
  await expect(page.locator('tr[data-estimate-match]')).toContainText('Matches your estimate');
  await expect(calculator.locator('.estimate-breakdown')).toContainText('20%');
  await expect(calculator.locator('.price-calculator-holidays')).toContainText('Dec 25, 2026');
  await chooseCalculator(page, 'Weight unit', 'kg');
  await expect(calculator.locator('.estimate-line-total')).toHaveText('$166.40');
  await chooseCalculator(page, 'Weight unit', 'lb');
  await expect(calculator.getByLabel('Weight', { exact: true })).toHaveValue('8');
  await calculator.getByLabel('Weight', { exact: true }).fill('11.5');
  await expect(calculator.locator('.estimate-line-total')).toHaveText('$176.00');
  await calculator.getByLabel('Weight', { exact: true }).fill('15.5');
  await expect(calculator).toContainText('No published rate matches these details');
  await expect(page.locator('tr[data-estimate-match]')).toHaveCount(0);
  await expect(calculator.locator('.estimate-line-total')).toHaveCount(0);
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
  await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
  const calculator = page.locator('.public-estimate-dialog');
  await chooseCalculator(page, 'Service', 'bath');
  await chooseCalculator(page, 'Pet type', 'cat');
  await expect(calculator.locator('.estimate-line-total')).toHaveCount(0);
  const catBath = rates.find(
    (rate) => rate.active && rate.kind === 'service' && rate.species === 'cat',
  )!;
  await chooseCalculator(page, 'Service category', catBath.id);
  await expect(calculator.locator('.estimate-line-total')).toHaveText('$95.00');
  await chooseCalculator(page, 'Pet type', 'rabbit');
  await expect(calculator).toContainText('No published rate matches');
  await expect(calculator.locator('.estimate-line-total')).toHaveCount(0);
  unavailable = true;
  await page.reload();
  await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
  await expect(calculator).toContainText('Current rates are unavailable');
  await expect(calculator.locator('.estimate-line-total')).toHaveCount(0);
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

test('preparation stays on Services and Pricing avoids repeated package sections and dividers', async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/about/?lang=en');
    await expect(page.locator('.about-step-symbol')).toHaveCount(0);
    await expect(page.locator('#care-approach')).toBeVisible();
    for (const route of ['services', 'pricing']) {
      await page.goto('/' + route + '/?lang=en');
      const topics = page.locator('.marketing-topic-links');
      await expect(topics).toHaveCount(0);
      if (route === 'pricing') {
        await expect(page.locator('.price-list')).toHaveCount(0);
        await expect(page.locator('#boarding-packages')).toHaveCount(1);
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

test('pricing reuses keyboard dropdowns and bounded calendars on desktop and phones', async ({
  page,
}) => {
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/pricing/?lang=en#price-calculator');
    await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
    const calculator = page.locator('.public-estimate-dialog');
    const pet = calculator.getByRole('combobox', { name: 'Pet type', exact: true });
    await chooseCalculator(page, 'Pet type', 'dog');
    await pet.focus();
    await pet.press('ArrowDown');
    await expect(page.getByRole('listbox')).toBeVisible();
    await pet.press('Enter');
    await expect(pet).toHaveValue('Cat');
    const arrival = calculator.getByRole('combobox', { name: 'Arrival date', exact: true });
    await arrival.fill('2026-12-24');
    await arrival.press('ArrowDown');
    const calendar = page.getByRole('dialog', { name: 'Arrival date', exact: true });
    await expect(calendar).toBeVisible();
    const box = await calendar.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    await calendar.locator('[data-date="2026-12-25"]').click();
    await expect(arrival).toHaveValue('2026-12-25');
    const pickup = calculator.getByRole('combobox', { name: 'Pickup date', exact: true });
    await pickup.fill('2026-12-26');
    await pickup.press('ArrowDown');
    const pickupCalendar = page.getByRole('dialog', { name: 'Pickup date', exact: true });
    await expect(pickupCalendar.locator('[data-date="2026-12-24"]')).toBeDisabled();
    await pickupCalendar.locator('[data-date="2026-12-27"]').click();
    await expect(pickup).toHaveValue('2026-12-27');
    await expect(page.locator('.custom-date-options')).toHaveCount(0);
    await calculator.getByRole('button', { name: 'Close', exact: true }).click();
  }
});

test('marketing hovers stay still and service rows contain their artwork and arrows', async ({
  page,
}) => {
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: width > 760 ? 1000 : 844 });
    await page.goto('/home/?lang=en');
    const button = page.locator('.hero-message .button').first();
    await expect
      .poll(() =>
        button.evaluate((node) => {
          let count = 0;
          for (let current: Element | null = node; current; current = current.parentElement)
            count += current
              .getAnimations()
              .filter((animation) => animation.playState === 'running').length;
          return count;
        }),
      )
      .toBe(0);
    const before = await button.evaluate((node) => (node as HTMLElement).offsetTop);
    await button.hover();
    await expect(button).toHaveCSS('translate', 'none');
    const after = await button.evaluate((node) => (node as HTMLElement).offsetTop);
    expect(after).toBe(before);
    if (width === 1440) {
      const link = page.locator('.marketing-header nav > a').first();
      await link.hover();
      await expect(link).toHaveCSS('padding-left', '16px');
      await expect(link).toHaveCSS('transition-duration', '0.16s, 0.16s, 0.16s, 0.16s');
      expect(await link.evaluate((node) => getComputedStyle(node).backgroundColor)).toBe(
        'rgba(0, 0, 0, 0)',
      );
    }
    await page.locator('[data-cinema-next]').click();
    await expect(page.locator('[data-cinema-enabled]')).toHaveAttribute('data-active-chapter', '1');
    for (const row of await page.locator('.home-services .service-path').all()) {
      await row.scrollIntoViewIfNeeded();
      const result = await row.evaluate((node) => {
        const outer = node.getBoundingClientRect();
        const boxes = [...node.children].map((child) => child.getBoundingClientRect());
        const art = node.querySelector('.service-illustration')!.getBoundingClientRect();
        return {
          contained: [...boxes, art].every(
            (b) =>
              b.left >= outer.left - 1 &&
              b.right <= outer.right + 1 &&
              b.top >= outer.top - 1 &&
              b.bottom <= outer.bottom + 1,
          ),
          separated:
            getComputedStyle(node).gridTemplateColumns.split(' ').length === 1
              ? boxes[0].bottom <= boxes[1].top && boxes[1].bottom <= boxes[2].top
              : boxes[0].right <= boxes[1].left && boxes[1].right <= boxes[2].left,
        };
      });
      expect(result).toEqual({ contained: true, separated: true });
      await row.hover();
      await expect(row).toHaveCSS('text-decoration-line', 'none');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('language uses the shared dropdown and primary hover stays evergreen', async ({ page }) => {
  await page.goto('/pricing/?lang=en');
  const signIn = page.locator('.marketing-header .sign-in-link');
  await signIn.hover();
  await expect(signIn).toHaveCSS('background-color', 'rgb(32, 86, 71)');
  await expect(signIn).toHaveCSS('color', 'rgb(255, 255, 255)');
  const language = page.locator('.marketing-language-menu [role=combobox]');
  await language.click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.getByRole('option', { name: '简体中文', exact: true }).click();
  await expect(page).toHaveURL(/lang=zh/);
  await expect(language).toHaveValue('简体中文');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 600 });
    await page.goto('/home/?lang=en');
    const panel = page.locator('.home-services');
    if (await page.locator('[data-cinema-enabled]').count()) {
      await page.locator('[data-cinema-next]').click();
      await expect(page.locator('[data-cinema-enabled]')).toHaveAttribute(
        'data-active-chapter',
        '1',
      );
    }
    const last = panel.locator('.service-path').last();
    await last.scrollIntoViewIfNeeded();
    const bounds = await last.boundingBox();
    expect(bounds!.y).toBeGreaterThanOrEqual(0);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(600);
  }
});

test('navbar indicator follows pointer and keyboard, then returns to the current page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/pricing/?lang=en');
  const nav = page.locator('.marketing-header nav');
  const indicator = nav.locator('.nav-indicator');
  const current = nav.locator(':scope > .nav-dropdown > a[aria-current]');
  const contact = nav.locator(':scope > a').last();
  await expect(indicator).toBeVisible();
  await contact.hover();
  await expect
    .poll(async () =>
      Math.abs((await indicator.boundingBox())!.x - (await contact.boundingBox())!.x),
    )
    .toBeLessThan(1);
  await page.locator('h1').hover();
  await expect
    .poll(async () =>
      Math.abs((await indicator.boundingBox())!.x - (await current.boundingBox())!.x),
    )
    .toBeLessThan(1);
  await contact.focus();
  await expect
    .poll(async () =>
      Math.abs((await indicator.boundingBox())!.x - (await contact.boundingBox())!.x),
    )
    .toBeLessThan(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(indicator).toHaveCSS('transition-duration', '0s');
});

test('dropdowns meet the navbar edge and retain their parent indicator', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/spaces/?lang=en');
  const header = page.locator('.marketing-header');
  const parent = header.locator('.nav-dropdown > a').first();
  const menu = header.locator('#service-menu');
  const indicator = header.locator('.nav-indicator');
  await parent.hover();
  await expect(menu).toBeVisible();
  await expect
    .poll(async () =>
      Math.abs(
        (await menu.boundingBox())!.y -
          ((await header.boundingBox())!.y + (await header.boundingBox())!.height),
      ),
    )
    .toBeLessThan(1);
  await menu.locator('a').first().hover();
  await expect(menu).toBeVisible();
  await expect
    .poll(async () =>
      Math.abs((await indicator.boundingBox())!.x - (await parent.boundingBox())!.x),
    )
    .toBeLessThan(1);
  await menu.locator('a').last().focus();
  await expect
    .poll(async () =>
      Math.abs((await indicator.boundingBox())!.x - (await parent.boundingBox())!.x),
    )
    .toBeLessThan(1);
});

test('one service bundle moves to the receipt, clears the draft and supports per-item deletion', async ({
  page,
}) => {
  await page.goto('/pricing/?lang=en');
  await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
  const dialog = page.locator('.public-estimate-dialog');
  const editor = dialog.locator('.estimate-form-scroll');
  const receipt = dialog.locator('.estimate-live-receipt');
  await editor.getByLabel('Pet name (optional)', { exact: true }).fill('Milo');
  await editor.getByLabel('Weight', { exact: true }).fill('8');
  await editor.getByLabel('Arrival date', { exact: true }).fill('2030-01-01');
  await editor.getByLabel('Pickup date', { exact: true }).fill('2030-01-03');
  const cost = await receipt.locator('.estimate-line-total').textContent();
  await expect(receipt.locator('.estimate-receipt-pet dl > div')).toHaveCount(0);
  await editor.getByRole('button', { name: 'Add to estimate', exact: true }).click();
  await expect(receipt).toContainText('Milo');
  await expect(dialog.locator('.estimate-grand-total output')).toHaveText(cost!);
  await expect(editor.getByLabel('Pet name (optional)', { exact: true })).toHaveValue('');
  await expect(editor.getByLabel('Weight', { exact: true })).toHaveValue('');
  await expect(editor.locator('.estimate-line-total')).toHaveCount(0);
  const picker = editor.getByRole('combobox', { name: 'Pet for this service', exact: true });
  await picker.click();
  await page.getByRole('option', { name: 'Milo', exact: true }).click();
  await expect(editor.getByLabel('Pet name (optional)', { exact: true })).toHaveCount(0);
  await chooseCalculator(page, 'Service', 'bath');
  await expect(editor.getByLabel('Weight', { exact: true })).toHaveCount(0);
  const category = editor.getByRole('combobox', { name: 'Service category', exact: true });
  await category.click();
  await page.getByRole('option').nth(1).click();
  await editor.getByRole('button', { name: 'Add to estimate', exact: true }).click();
  await expect(receipt.locator('.estimate-receipt-pet')).toHaveCount(1);
  await expect(receipt.locator('.estimate-receipt-pet dl > div')).toHaveCount(2);
  await receipt.getByRole('button').last().click();
  await expect(receipt.locator('.estimate-receipt-pet dl > div')).toHaveCount(1);
  await expect(dialog.locator('.estimate-grand-total output')).toHaveText(cost!);
  await receipt.getByRole('button').first().click();
  await expect(receipt.locator('.estimate-receipt-pet dl > div')).toHaveCount(0);
  await expect(dialog.locator('.estimate-grand-total output')).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: 'Done', exact: true })).toHaveCount(0);
});

test('pricing tables are centered and estimate headings stay outside the scrolling form', async ({
  page,
}) => {
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/pricing/?lang=en');
    const group = page.locator('#service-prices');
    const parent = await page.locator('.public-source-prices').boundingBox();
    const table = await group.locator('table').boundingBox();
    expect(Math.abs(table!.x + table!.width / 2 - parent!.x - parent!.width / 2)).toBeLessThan(2);
    const entry = page.locator('.estimate-entry');
    const art = await entry.locator('.pricing-calculator-artwork').boundingBox();
    const heading = await entry.locator('h2').boundingBox();
    expect(art!.y + art!.height).toBeLessThanOrEqual(heading!.y - 15);
    expect(Math.abs(art!.x + art!.width / 2 - heading!.x - heading!.width / 2)).toBeLessThan(2);
    await entry.screenshot({ path: `docs/review/marketing-system/estimate-entry-${width}.png` });
    await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
    const dialog = page.locator('.public-estimate-dialog');
    const close = dialog.getByRole('button', { name: 'Close', exact: true });
    const initial = await close.boundingBox();
    const form = await dialog.locator('.estimate-form-scroll').boundingBox();
    const receipt = await dialog.locator('.estimate-live-receipt').boundingBox();
    if (width > 760) {
      expect(receipt!.x).toBeGreaterThanOrEqual(form!.x + form!.width - 1);
      expect(Math.abs(receipt!.y - form!.y)).toBeLessThan(2);
      expect((await dialog.boundingBox())!.width).toBeGreaterThan(1000);
    } else {
      expect(receipt!.y).toBeGreaterThanOrEqual(form!.y + form!.height - 1);
      expect(Math.abs(receipt!.x - form!.x)).toBeLessThan(2);
    }
    await dialog.getByRole('button', { name: 'Add to estimate', exact: true }).click();
    await expect(dialog.locator('#estimate-add-error')).toBeVisible();
    await expect(dialog.locator('#estimate-add-error')).toBeFocused();
    await dialog.getByLabel('Weight', { exact: true }).fill('8');
    await dialog.getByLabel('Arrival date', { exact: true }).fill('2030-01-01');
    await dialog.getByLabel('Pickup date', { exact: true }).fill('2030-01-03');
    await dialog.getByRole('button', { name: 'Add to estimate', exact: true }).click();
    await expect(dialog.locator('.estimate-live-receipt')).toContainText('3 days');
    await expect(dialog.locator('.estimate-live-receipt dd > span')).toHaveText(
      await dialog.locator('.estimate-grand-total output').textContent(),
    );
    await dialog.locator('.estimate-dialog-content').evaluate((node) => {
      node.scrollTop = node.scrollHeight;
    });
    await expect(close).toBeVisible();
    const after = await close.boundingBox();
    expect(Math.abs(after!.y - initial!.y)).toBeLessThan(2);
    expect(await dialog.evaluate((node) => node.scrollTop)).toBe(0);
    const bounds = await dialog.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    await close.click();
  }
});

test('chapter controls retain white paint and service icons articulate with scroll', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/home/?lang=en');
  const controls = page.locator('.cinema-controls');
  await expect(controls).toHaveCSS('color', 'rgb(255, 255, 255)');
  expect(await controls.evaluate((node) => getComputedStyle(node).backgroundColor)).toMatch(
    /^rgba\(0, 0, 0, 0\.45/,
  );
  await expect(controls.locator('.cinema-progress > span')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  );
  await expect(controls.locator('.cinema-progress > span')).toHaveCSS('background-image', 'none');
  await controls.locator('[data-cinema-next]').click();
  await expect(controls.locator('a').last()).toHaveCSS('color', 'rgb(255, 255, 255)');
  await page.goto('/services/?lang=en#grooming');
  const blade = page.locator('.service-scissor-upper');
  const before = await blade.evaluate((node) => getComputedStyle(node).transform);
  await page.mouse.wheel(0, 350);
  await expect
    .poll(() => blade.evaluate((node) => getComputedStyle(node).transform))
    .not.toBe(before);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(blade).toHaveCSS('transform', 'none');
});

test('grooming uses weight and coat while all draft costs stay in the receipt', async ({
  page,
}) => {
  await page.goto('/pricing/?lang=en');
  await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
  const dialog = page.locator('.public-estimate-dialog');
  const editor = dialog.locator('.estimate-form-scroll');
  const receipt = dialog.locator('.estimate-live-receipt');
  await chooseCalculator(page, 'Service', 'grooming');
  await expect(editor.getByRole('combobox', { name: 'Service category', exact: true })).toHaveCount(
    0,
  );
  await editor.getByLabel('Weight', { exact: true }).fill('8');
  await chooseCalculator(page, 'Coat type', 'straight');
  await expect(receipt.locator('.estimate-line-total')).toHaveText('$80.00');
  await expect(editor.locator('output, .estimate-breakdown')).toHaveCount(0);
  await editor.getByRole('button', { name: 'Add to estimate', exact: true }).click();
  await expect(receipt.locator('.estimate-receipt-pet')).toContainText('$80.00');
  await chooseCalculator(page, 'Service', 'bath');
  const category = editor.getByRole('combobox', { name: 'Service category', exact: true });
  await category.click();
  await page.getByRole('option').nth(1).click();
  await editor.getByRole('checkbox', { name: 'Double Coat', exact: true }).check();
  await expect(receipt.locator('.estimate-line-total')).toHaveText('$85.00');
  await expect(editor.locator('output, .estimate-breakdown')).toHaveCount(0);
});

test('illustrated page backdrops have distinct brand colors', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const fills: string[] = [];
  for (const [route, color] of [
    ['home', '#fff4d6'],
    ['services', '#d4ecfa'],
    ['about', '#ffdfd4'],
    ['pricing', '#ead8bc'],
    ['faqs', '#e6d6f6'],
    ['contact', '#bfe2cf'],
  ]) {
    await page.goto(`/${route}/?lang=en`);
    const backdrop = page
      .locator(
        route === 'home'
          ? '.garden-arch > path'
          : '.marketing-illustrated-heading .page-artwork-backdrop',
      )
      .first();
    await expect(backdrop).toHaveAttribute('fill', color);
    fills.push((await backdrop.getAttribute('fill'))!);
    if (route === 'home')
      await expect(page.locator('.world-note')).toHaveCSS('color', 'rgb(135, 83, 56)');
    if (['about', 'pricing', 'contact'].includes(route)) {
      await page
        .locator('.marketing-illustrated-heading')
        .screenshot({ path: `docs/review/marketing-system/${route}-unique-backdrop-1440.png` });
    }
  }
  expect(new Set(fills).size).toBe(fills.length);
});

test('Services shows two items per desktop row and one on phones without overflow', async ({
  page,
}) => {
  for (const width of [1440, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const lang of ['en', 'zh']) {
      await page.goto(`/services/?lang=${lang}`);
      const grid = page.locator('.service-guide-grid');
      const rows = await grid.locator(':scope > article').evaluateAll((nodes) =>
        nodes.map((node) => {
          const b = node.getBoundingClientRect();
          return { x: b.x, y: b.y, right: b.right, bottom: b.bottom };
        }),
      );
      expect(rows).toHaveLength(5);
      if (width > 760) {
        expect(Math.abs(rows[0].y - rows[1].y)).toBeLessThan(2);
        expect(rows[1].x - rows[0].right).toBeGreaterThanOrEqual(39);
        expect(rows[2].y).toBeGreaterThan(rows[0].bottom);
        const bounds = (await grid.boundingBox())!;
        const last = rows.at(-1)!;
        expect(Math.abs((last.x + last.right) / 2 - bounds.x - bounds.width / 2)).toBeLessThan(2);
        expect(Math.abs(last.right - last.x - rows[0].right + rows[0].x)).toBeLessThan(2);
      } else {
        expect(rows[1].y).toBeGreaterThan(rows[0].bottom);
        expect(Math.abs(rows[0].x - rows[1].x)).toBeLessThan(2);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (lang === 'en' && [1440, 390].includes(width))
        await grid.screenshot({ path: `docs/review/marketing-system/services-grid-${width}.png` });
    }
  }
});
