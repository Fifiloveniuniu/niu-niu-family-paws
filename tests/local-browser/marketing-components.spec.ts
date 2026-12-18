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
    await expect(page.locator('#marketing-menu')).toHaveCSS(
      'background-color',
      'rgb(255, 255, 255)',
    );
    await expect(toggle).toHaveCSS('color', 'rgb(39, 104, 87)');
    const rows = await page
      .locator('.marketing-header nav > :is(a, .nav-dropdown)')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()));
    for (let index = 1; index < rows.length; index += 1) {
      expect(rows[index].left).toBeCloseTo(rows[0].left, 0);
      expect(rows[index].top).toBeGreaterThanOrEqual(rows[index - 1].bottom);
    }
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

test('phone hero and estimate actions fit above the chapter bar and across the card', async ({
  page,
}) => {
  await page.setViewportSize({ width: 760, height: 680 });
  await page.goto('/home/');
  const chapterBar = page.locator('.cinema-controls');
  await expect(chapterBar).toBeVisible();
  const choices = page.locator('.human-groomer-hero-choices button');
  const bar = (await chapterBar.boundingBox())!;
  for (const choice of await choices.all()) {
    const button = (await choice.boundingBox())!;
    expect(button.y + button.height).toBeLessThan(bar.y);
    await choice.click();
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
  }

  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/home/?lang=tl');
  await expect(choices.first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const lastChoice = (await choices.last().boundingBox())!;
  expect(lastChoice.y + lastChoice.height).toBeLessThan(568);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/pricing/?lang=en');
  const card = page.locator('.estimate-entry');
  const estimate = card.getByRole('button', { name: 'Build estimate' });
  await expect(estimate).toBeVisible();
  expect((await estimate.boundingBox())!.width).toBeCloseTo((await card.boundingBox())!.width, 0);
  await estimate.click();
  await expect(page.locator('.public-estimate-dialog')).toBeVisible();
});

test('phone Academy centers its copy, card rows and video in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const lang of ['en', 'zh']) {
    await page.goto('/academy/?lang=' + lang);
    await expect(page.locator('.academy-page').getByRole('heading', { level: 1 })).toHaveCSS(
      'text-align',
      'center',
    );
    for (const selector of [
      '.academy-intro h2',
      '.academy-online p',
      '.academy-courses h2',
      '.academy-syllabus h3',
      '.academy-certificate h2',
      '.student-stories h2',
    ]) {
      await expect(page.locator(selector).first()).toHaveCSS('text-align', 'center');
    }
    const video = (await page.locator('.academy-video video').boundingBox())!;
    expect(video.x + video.width / 2).toBeCloseTo(195, 0);

    const level = page.locator('.academy-course-grid article').first().locator('summary').last();
    const box = (await level.boundingBox())!;
    expect(box.x + box.width / 2).toBeCloseTo(195, 0);
    await level.press('Enter');
    await expect(level.locator('..')).toHaveAttribute('open', '');
  }
});

test('FAQ rows support keyboard expansion, readable answers and visible focus', async ({
  page,
}) => {
  await page.goto('/faqs/?lang=en');
  const rows = page.locator('main details');
  await expect(rows).toHaveCount(6);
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
  const packageCard = page
    .locator('#boarding-packages :is(.package-offer-card, .package-species-grid article)')
    .first();
  await expect(packageCard).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(packageCard).toHaveCSS('background-image', 'none');
  const cardRadius = await packageCard.evaluate((node) => getComputedStyle(node).borderRadius);
  const packageTop = packageCard.locator('.package-card-top');
  await expect(packageTop.locator('h3')).toBeVisible();
  await expect(packageTop).toHaveCSS('border-bottom-width', '1px');
  await expect(packageTop).toHaveCSS('background-image', 'none');
  expect(await packageTop.evaluate((node) => getComputedStyle(node).backgroundColor)).not.toBe(
    'rgba(0, 0, 0, 0)',
  );
  await expect(packageCard.locator('.package-card-top + .package-card-bottom')).toBeVisible();
  for (const table of await page.locator('.public-price-scroll').all()) {
    await expect(table).toHaveCSS('border-top-width', '1px');
    await expect(table).toHaveCSS('border-top-style', 'solid');
    await expect(table).toHaveCSS('border-radius', cardRadius);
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
  await expect(page.locator('.story-sun')).toBeVisible();
  const illustrations = await page
    .locator('main image, main img')
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('href') ?? node.getAttribute('src')),
    );
  expect(illustrations).toContain('/images/marketing/hero-dog.png');
  await expect(page.locator('.live-number')).toHaveCount(0);
  await expect(page.locator('.home-stories blockquote')).toHaveCount(0);
  for (const section of await page.locator('[data-cinematic-panel]').all()) {
    await section.scrollIntoViewIfNeeded();
    await expect(section).toBeVisible();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('hero pet artwork crossfades and late loads preserve the latest choice', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let releaseCat: () => void = () => {};
  const catReady = new Promise<void>((resolve) => (releaseCat = resolve));
  await page.route('**/hero-cat.png', async (route) => {
    await catReady;
    await route.continue();
  });
  await page.goto('/home/?lang=en');
  const active = page.locator('.hero-pet-scene[data-active]');
  const catImage = page.locator('.hero-scene-frame[src$="-cat.png"]');
  try {
    await page.getByRole('button', { name: 'Cat', exact: true }).click();
    await expect(active.locator('.hero-scene-frame')).toHaveAttribute('src', /-dog\.png$/);
    await page.getByRole('button', { name: 'Rabbit', exact: true }).click();
    await expect(active.locator('.hero-scene-frame')).toHaveAttribute('src', /-rabbit\.png$/);
  } finally {
    releaseCat();
  }
  await expect
    .poll(() => catImage.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await expect(active.locator('.hero-scene-frame')).toHaveAttribute('src', /-rabbit\.png$/);
  await page.getByRole('button', { name: 'Cat', exact: true }).click();
  await expect(active.locator('.hero-scene-frame')).toHaveAttribute('src', /-cat\.png$/);
  await expect(active).toHaveCSS('transition-duration', '0.32s, 0.32s');
  await expect(active).toHaveCSS('opacity', '1');
});

test('hero artwork and orbit remain visible with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/home/?lang=en');
  const artwork = page.locator('.hero-pet-scene[data-active]');
  const scene = artwork.locator('.hero-scene-frame');
  await expect(artwork).toHaveCSS('transition-duration', '0s');
  await expect(scene).toHaveAttribute('src', '/images/marketing/hero-dog.png');
  await expect
    .poll(() => scene.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  for (const [name, pet] of [
    ['Cat', 'cat'],
    ['Rabbit', 'rabbit'],
    ['Dog', 'dog'],
  ]) {
    const button = page.getByRole('button', { name, exact: true });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(scene).toHaveAttribute('src', `/images/marketing/hero-${pet}.png`);
    await expect
      .poll(() => scene.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
  }
  const pawColors = await page
    .locator('.hero-orbit-paw svg')
    .evaluateAll((nodes) =>
      nodes.map((node) => [
        ...new Set([...node.querySelectorAll('[fill]')].map((part) => part.getAttribute('fill'))),
      ]),
    );
  expect(pawColors).toHaveLength(5);
  expect(pawColors.every((colors) => colors.length === 1)).toBe(true);
  expect(new Set(pawColors.map(([color]) => color)).size).toBe(5);
  for (const paw of await page.locator('.hero-orbit-paw').all())
    await expect(paw).toHaveCSS('opacity', '1');
  await expect(page.locator('.hero-paw-orbit circle')).toHaveCSS('stroke-dasharray', 'none');
  await expect(page.locator('.shared-flower, .hero-flower')).toHaveCount(0);
  await expect(page.locator('.hero-equipment-photo, .care-trail, .world-note')).toHaveCount(0);
});

test('chapter autoplay starts on request and stops when paused or manually interrupted', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.clock.install();
  await page.goto('/home/?lang=en');
  const story = page.locator('[data-cinematic-story]');
  const controls = page.locator('.cinema-controls');
  await expect(story).toHaveAttribute('data-active-chapter', '0');
  await expect(controls.locator('[data-cinema-next] svg')).toBeVisible();
  const timer = controls.locator('[data-cinema-countdown]');
  await expect(timer).toBeHidden();
  await controls.getByRole('button', { name: 'Play chapters' }).click();
  await expect(controls.getByRole('button', { name: 'Pause chapters' })).toBeVisible();
  await expect(controls.locator('[data-pause-icon]')).toBeVisible();
  await expect(controls.locator('[data-play-icon]')).toBeHidden();
  await expect(timer).toBeVisible();
  await expect(timer).toHaveText('0:08');
  await page.mouse.move(0, 0);
  await expect(controls).toHaveCSS('opacity', '0.72');
  await controls.locator('[data-cinema-next]').focus();
  await page.keyboard.press('Escape');
  await expect(timer).toBeVisible();
  await page.clock.fastForward(2000);
  await expect(timer).toHaveText('0:06');
  await page.clock.fastForward(6000);
  await page.clock.runFor(900);
  await expect(story).toHaveAttribute('data-active-chapter', '1');
  await expect(timer).toHaveText('0:08');
  await expect(controls.locator('[data-cinema-previous] svg')).toBeVisible();
  await controls.getByRole('button', { name: 'Pause chapters' }).click();
  await expect(timer).toBeHidden();
  await expect(controls.locator('[data-cinema-position]')).toBeVisible();
  await page.clock.fastForward(9000);
  await expect(story).toHaveAttribute('data-active-chapter', '1');
  await controls.getByRole('button', { name: 'Play chapters' }).click();
  await controls.locator('[data-cinema-next]').click();
  await expect(controls.getByRole('button', { name: 'Play chapters' })).toBeVisible();
});

test('mobile leaves 40px between the care button and painted hero circle', async ({ page }) => {
  for (const [width, height] of [
    [320, 568],
    [360, 740],
    [390, 844],
    [430, 932],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/home/');
    if (height >= 680) {
      const controls = page.locator('.cinema-controls');
      await controls.waitFor();
      const bar = (await controls.boundingBox())!;
      const track = (await controls.locator('.cinema-progress').boundingBox())!;
      expect(Math.abs(track.x - bar.x - (bar.x + bar.width - track.x - track.width))).toBeLessThan(
        1,
      );
    }
    await expect
      .poll(() =>
        page.evaluate(() => {
          const circle = document.querySelector('.hero-paw-orbit circle')!;
          const button = document.querySelector('.hero-actions .button')!;
          const stroke = parseFloat(getComputedStyle(circle).strokeWidth);
          return Math.round(
            circle.getBoundingClientRect().top - stroke / 2 - button.getBoundingClientRect().bottom,
          );
        }),
      )
      .toBe(40);
  }
});

test('the hero artwork stays in view before its chapter departs', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/home/?lang=en');
    await expect(page.locator('.story-sun')).toHaveCSS('opacity', '1');
    const initialMessage = await page.locator('.hero-message').boundingBox();
    const initialWorld = await page.locator('.hero-world').boundingBox();
    await page.evaluate(() => scrollTo(0, 280));
    await expect
      .poll(() =>
        page
          .locator('.scroll-hero')
          .evaluate((hero) => hero.style.getPropertyValue('--hero-frame')),
      )
      .toBe('59');
    await expect(page.locator('.hero-scene-frame')).toHaveAttribute(
      'src',
      '/images/marketing/hero-dog.png',
    );
    const completed = await page.locator('.world-dog').boundingBox();
    expect(completed).not.toBeNull();
    expect(completed!.y).toBeGreaterThan(65);
    expect(completed!.y + completed!.height).toBeLessThan(900);
    const completedMessage = await page.locator('.hero-message').boundingBox();
    const completedWorld = await page.locator('.hero-world').boundingBox();
    expect(
      Math.abs(completedMessage!.y - initialMessage!.y - (completedWorld!.y - initialWorld!.y)),
    ).toBeLessThan(16);
    const orbit = page.locator('.hero-orbit-wheel');
    const orbitAtLastFrame = await orbit.evaluate((wheel) => getComputedStyle(wheel).transform);
    await page.evaluate(() => scrollTo(0, 660));
    await expect
      .poll(() =>
        page.locator('.hero-world').evaluate((world) => Number(getComputedStyle(world).opacity)),
      )
      .toBe(1);
    await expect(orbit).not.toHaveCSS('transform', orbitAtLastFrame);
    const departingMessage = await page.locator('.hero-message').boundingBox();
    const departingWorld = await page.locator('.hero-world').boundingBox();
    expect(departingMessage!.y).toBeLessThan(completedMessage!.y);
    expect(departingWorld!.y).toBeLessThan(completedWorld!.y);
    expect(
      Math.abs(departingMessage!.y - completedMessage!.y - (departingWorld!.y - completedWorld!.y)),
    ).toBeLessThan(16);
    await page.evaluate(() => scrollTo(0, 0));
    await expect
      .poll(() =>
        page
          .locator('.scroll-hero')
          .evaluate((hero) => hero.style.getPropertyValue('--hero-frame')),
      )
      .toBe('0');
  }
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
      ['spaces', 'spaces'],
      ['academy', 'academy'],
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
      const repeatedTitleArt = await page.locator('main').evaluate((main) => {
        const assetKey = (source: string) =>
          new URL(source, location.href).pathname
            .split('/')
            .pop()!
            .replace(/-original\.png|\.webp$/g, '')
            .replace(/-/g, '')
            .toLowerCase();
        const title = new Set(
          [...main.querySelectorAll('.public-page-heading image')].map((n) =>
            assetKey(n.getAttribute('href')!),
          ),
        );
        return [...main.querySelectorAll('image, img')]
          .filter((n) => !n.closest('.public-page-heading'))
          .map((n) => n.getAttribute('href') ?? n.getAttribute('src'))
          .filter((source): source is string => !!source)
          .filter((source) => title.has(assetKey(source)));
      });
      expect(repeatedTitleArt).toEqual([]);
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
      await expect(hero.locator('h1')).toHaveCSS('text-align', 'center');
      await expect(hero.locator('.marketing-page-artwork')).toHaveCSS(
        'width',
        width > 560 ? '180px' : '140px',
      );
      const parent = await hero.locator('..').boundingBox();
      const bounds = await hero.boundingBox();
      expect(Math.abs(bounds!.x + bounds!.width / 2 - parent!.x - parent!.width / 2)).toBeLessThan(
        2,
      );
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
    if (
      request.url().includes('/api/') &&
      request.method() !== 'GET' &&
      new URL(request.url()).pathname !== '/api/public/analytics'
    )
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
  await expect(page.locator('.public-source-prices')).not.toContainText('Matches your estimate');
  await expect(page.locator('tr[data-estimate-match]')).toHaveCount(0);
  await expect(calculator.locator('.estimate-holiday-items')).toContainText('20%');
  await expect(
    calculator.locator('.estimate-holiday-items [data-stay-kind=holiday]'),
  ).toContainText('Dec 25, 2026');
  await chooseCalculator(page, 'Weight unit', 'kg');
  await expect(calculator.locator('.estimate-line-total')).toHaveText('$166.40');
  await chooseCalculator(page, 'Weight unit', 'lb');
  await expect(calculator.getByLabel('Weight', { exact: true })).toHaveValue('8');
  await calculator.getByLabel('Weight', { exact: true }).fill('11.5');
  await expect(calculator.locator('.estimate-line-total')).toHaveText('$176.00');
  await calculator.getByLabel('Weight', { exact: true }).fill('15.5');
  await expect(calculator).toContainText('No published price matches');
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
  await expect(calculator).toContainText('No published price matches');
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
        for (const category of await page
          .locator('.public-source-prices > section:not(.public-price-calculator)')
          .all())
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
  const parent = header.locator('.nav-dropdown:has(> #service-menu) > a');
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
  await expect(receipt.locator('.estimate-receipt-pet > dl > div')).toHaveCount(0);
  await receipt.getByRole('button', { name: 'Add to estimate', exact: true }).click();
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
  await receipt.getByRole('button', { name: 'Add to estimate', exact: true }).click();
  await expect(receipt.locator('.estimate-receipt-pet')).toHaveCount(1);
  await expect(receipt.locator('.estimate-receipt-pet > dl > div')).toHaveCount(2);
  await receipt.getByRole('button').last().click();
  await expect(receipt.locator('.estimate-receipt-pet > dl > div')).toHaveCount(1);
  await expect(dialog.locator('.estimate-grand-total output')).toHaveText(cost!);
  await receipt.getByRole('button').first().click();
  await expect(receipt.locator('.estimate-receipt-pet > dl > div')).toHaveCount(0);
  await expect(dialog.locator('.estimate-grand-total output')).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: 'Done', exact: true })).toHaveCount(0);
});

test('current service keeps the selected unnamed pet number', async ({ page }) => {
  await page.goto('/pricing/?lang=en');
  await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
  const dialog = page.locator('.public-estimate-dialog');
  await dialog.getByLabel('Weight', { exact: true }).fill('8');
  await dialog.getByLabel('Arrival date', { exact: true }).fill('2030-01-01');
  await dialog.getByLabel('Pickup date', { exact: true }).fill('2030-01-03');
  await dialog.getByRole('button', { name: 'Add to estimate', exact: true }).click();
  const picker = dialog.getByRole('combobox', { name: 'Pet for this service', exact: true });
  await picker.click();
  await page.getByRole('option', { name: 'Pet 1', exact: true }).click();
  await expect(dialog.locator('.estimate-current-cost > p').first()).toHaveText('Pet 1');
  await expect(dialog.locator('.estimate-receipt-pet h4')).toHaveText('Pet 1');
});

test('pricing tables are centered and estimate headings stay outside the scrolling form', async ({
  page,
}) => {
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/pricing/?lang=en');
    const group = page.locator('#service-prices');
    const nextGroup = page.locator('#dog-bath');
    await expect(group.getByRole('columnheader', { name: 'Service / category' })).toBeVisible();
    await expect(nextGroup).toBeVisible();
    const boardingBox = (await group.boundingBox())!;
    const bathBox = (await nextGroup.boundingBox())!;
    expect(bathBox.y - boardingBox.y - boardingBox.height).toBeGreaterThanOrEqual(
      width > 760 ? 110 : 86,
    );
    await expect(group.locator('.pricing-policy-notes h3')).toHaveText('Boarding policies');
    await expect(nextGroup.locator('.boarding-policy-cards')).toHaveCount(0);
    const parent = await page.locator('.public-source-prices').boundingBox();
    const table = await group.locator('.public-price-scroll').boundingBox();
    expect(Math.abs(table!.x + table!.width / 2 - parent!.x - parent!.width / 2)).toBeLessThan(2);
    const entry = page.locator('.estimate-entry');
    const art = await entry.locator('.pricing-calculator-artwork').boundingBox();
    const heading = await entry.locator('h2').boundingBox();
    if (width > 760) expect(art!.x + art!.width).toBeLessThanOrEqual(heading!.x - 10);
    else expect(art!.y + art!.height).toBeLessThanOrEqual(heading!.y);
    await expect(group.getByRole('columnheader', { name: 'per day' })).toBeVisible();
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
    await expect(
      dialog.getByRole('button', { name: 'Add to estimate', exact: true }),
    ).toBeDisabled();
    await expect(dialog.locator('#estimate-add-error')).toBeVisible();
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

test('pricing row artwork stays visible before its labels on desktop and phones', async ({
  page,
}) => {
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/pricing/?lang=en');
    const boarding = page.locator('#service-prices .price-weight-visual').first();
    await expect(boarding).toBeVisible();
    const weightArt = (await boarding.locator('svg').boundingBox())!;
    const weightText = (await boarding.locator('.price-row-label').boundingBox())!;
    expect(weightArt.width).toBeGreaterThanOrEqual(width > 560 ? 149 : width > 360 ? 95 : 79);
    expect(weightText.x).toBeGreaterThanOrEqual(weightArt.x + weightArt.width);
    for (const group of ['#dog-bath', '#dog-grooming', '#cat-bath']) {
      const row = page.locator(`${group} .price-category-cell`).first();
      await expect(row.locator('.price-category-artwork')).toBeVisible();
      const icons = (await row.locator('.price-row-icons').boundingBox())!;
      const label = (await row.locator('.price-row-label').boundingBox())!;
      expect(label.x).toBeGreaterThanOrEqual(icons.x + icons.width);
      expect(icons.width).toBeGreaterThanOrEqual(width > 560 ? 169 : 113);
      const starts = await page
        .locator(`${group} .price-row-label`)
        .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().x));
      expect(Math.max(...starts) - Math.min(...starts)).toBeLessThan(1);
    }
    await expect(page.locator('#dog-bath .price-row-cue').first()).toBeVisible();
    await expect(page.locator('#dog-bath [data-coat-cue="double"]').first()).toBeVisible();
    await expect(page.locator('#dog-grooming [data-coat-cue="doodle"]').first()).toBeVisible();
    await expect(page.locator('#dog-grooming [data-coat-cue="curly"]').first()).toBeVisible();
    const dogShapes = await page
      .locator('#dog-bath .price-category-artwork, #dog-grooming .price-category-artwork')
      .evaluateAll((nodes) =>
        nodes.map((node) => node.innerHTML.replace(/scale\([^)]*\)/g, 'scale(SIZE)')),
      );
    expect(new Set(dogShapes).size).toBe(1);
    const addOns = page.locator('.price-addon-label');
    expect(await addOns.count()).toBeGreaterThan(0);
    await expect(addOns.locator('.price-addon-artwork')).toHaveCount(await addOns.count());
    await expect(addOns.first().locator('.price-addon-artwork')).toBeVisible();
    const addOnAlignment = await addOns.first().evaluate((node) => {
      const icon = node.querySelector('svg')!.getBoundingClientRect();
      const text = document.createRange();
      text.selectNodeContents(node.lastChild!);
      const label = text.getBoundingClientRect();
      const category = node.parentElement!.querySelector('span')!.getBoundingClientRect();
      return {
        centerDifference: Math.abs(icon.y + icon.height / 2 - (label.y + label.height / 2)),
        beneathCategory: icon.y >= category.bottom,
      };
    });
    expect(addOnAlignment.centerDifference).toBeLessThan(2);
    expect(addOnAlignment.beneathCategory).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});

test('the chapter reveal adds a tint and settles back to the original color', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto('/home/?lang=en');
    const story = page.locator('[data-cinema-enabled]');
    await expect(story).toHaveAttribute('data-active-chapter', '0');
    const sample = (chapter: number) =>
      story.evaluate(async (element, chapter) => {
        const stage = element.querySelector<HTMLElement>('.cinematic-stage')!;
        const layer = stage.querySelector<HTMLElement>('.chapter-window')!;
        const headerHeight = document
          .querySelector('.marketing-header')!
          .getBoundingClientRect().height;
        scrollTo({
          top:
            element.getBoundingClientRect().top +
            scrollY -
            headerHeight +
            ((element.clientHeight - stage.clientHeight) * chapter) / 8,
          behavior: 'instant',
        });
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        );
        return {
          color: layer.style.backgroundColor,
          progress: Number(layer.style.getPropertyValue('--scene-progress')),
        };
      }, chapter);
    const expanding = await sample(7.75);
    expect(expanding.progress).toBeGreaterThan(0);
    expect(expanding.progress).toBeLessThan(1);
    expect(expanding.color).not.toBe('rgb(250, 249, 246)');
    expect(await sample(8)).toEqual({ color: 'rgb(250, 249, 246)', progress: 1 });
  }
});

test('chapter controls stay fully visible on touch screens', async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    await page.goto('/home/?lang=en');
    await expect(page.locator('.cinema-controls')).toBeVisible();
    await expect(page.locator('.cinema-controls')).toHaveCSS('opacity', '1');
  } finally {
    await page.close();
  }
});

test('chapter controls brighten on interaction and service icons articulate with scroll', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/home/?lang=en');
  const controls = page.locator('.cinema-controls');
  await expect(controls).toHaveCSS('opacity', '0.72');
  const bar = (await controls.boundingBox())!;
  expect(bar.width).toBeGreaterThan(800);
  expect(bar.height).toBe(30);
  await expect(controls).toHaveCSS('border-top-width', '0px');
  for (const icon of await controls.locator('svg').all()) {
    await expect(icon).toHaveAttribute('fill', 'currentColor');
    await expect(icon).toHaveCSS('stroke', 'none');
  }
  await expect(controls.locator('.cinema-progress')).toHaveCSS('height', '5px');
  const track = (await controls.locator('.cinema-progress').boundingBox())!;
  expect(Math.abs(track.x + track.width / 2 - (bar.x + bar.width / 2))).toBeLessThan(1);
  await controls.hover();
  await expect(controls).toHaveCSS('opacity', '1');
  await expect(controls).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(controls.locator('.cinema-progress > span')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  );
  await expect(controls.locator('.cinema-progress > span')).toHaveCSS('background-image', 'none');
  await page.mouse.move(0, 0);
  await expect(controls).toHaveCSS('opacity', '0.72');
  await page.keyboard.press('Tab');
  await controls.locator('[data-cinema-next]').focus();
  await expect(controls).toHaveCSS('opacity', '1');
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
  await receipt.getByRole('button', { name: 'Add to estimate', exact: true }).click();
  await expect(receipt.locator('.estimate-receipt-pet')).toContainText('$80.00');
  await chooseCalculator(page, 'Service', 'bath');
  const category = editor.getByRole('combobox', { name: 'Service category', exact: true });
  await category.click();
  await page.getByRole('option').nth(1).click();
  await editor.getByRole('checkbox', { name: 'Double coat', exact: true }).check();
  await expect(receipt.locator('.estimate-line-total')).toHaveText('$85.00');
  await expect(editor.locator('output, .estimate-breakdown')).toHaveCount(0);
});

test('illustrated page backdrops have distinct brand colors', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const fills: string[] = [];
  for (const [route, color] of [
    ['home', '#ffffff'],
    ['services', '#d4ecfa'],
    ['about', '#ffdfd4'],
    ['pricing', '#ead8bc'],
    ['faqs', '#e6d6f6'],
    ['contact', '#bfe2cf'],
  ]) {
    await page.goto(`/${route}/?lang=en`);
    if (route === 'home') {
      await expect(page.locator('.hero-paw-orbit circle')).toHaveCSS('fill', 'rgb(255, 255, 255)');
    } else {
      const backdrop = page
        .locator('.marketing-illustrated-heading .page-artwork-backdrop')
        .first();
      await expect(backdrop).toHaveAttribute('fill', color);
    }
    fills.push(color);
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
    for (const lang of ['en', 'zh', 'es', 'tl', 'vi', 'ko']) {
      await page.goto(`/services/?lang=${lang}`);
      const grid = page.locator('.service-guide-grid');
      const rows = await grid.locator(':scope > article').evaluateAll((nodes) =>
        nodes.map((node) => {
          const b = node.getBoundingClientRect();
          return { x: b.x, y: b.y, right: b.right, bottom: b.bottom };
        }),
      );
      expect(rows).toHaveLength(5);
      await expect(grid.locator('.service-title-mark > span')).toHaveCount(0);
      await expect(grid.locator('.service-title-mark svg')).toHaveCount(5);
      const images = grid.locator('.service-illustration');
      await expect(images).toHaveCount(5);
      expect(
        await images.evaluateAll((nodes) =>
          nodes.every((node) => !node.getAttribute('src')?.includes('undefined')),
        ),
      ).toBe(true);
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

test('family quotes use playful handwriting with balanced responsive spacing', async ({ page }) => {
  // Isolated typography fixture; never publish sample testimonials to business content.
  const quote = {
    en: 'A test quote for checking readable lines, thoughtful spacing and a clear family attribution. '
      .repeat(2)
      .trim(),
    zh: '这段测试引言用于检查字体、行距与署名的清晰度。'.repeat(4),
  };
  await page.route('**/marketing-content.json', (route) =>
    route.fulfill({
      json: {
        version: 1,
        stats: {},
        studentStories: [],
        spacePhotos: [],
        studentPhotos: [],
        testimonials: [1, 2, 3].map((number) => ({
          approved: true,
          quote,
          attribution: { en: `Test family ${number}`, zh: `测试家庭 ${number}` },
        })),
      },
    }),
  );
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const lang of ['en', 'zh']) {
      await page.goto(`/about/?lang=${lang}#family-stories`);
      const stories = page.locator('#family-stories .story-quotes');
      await expect(stories.locator('blockquote')).toHaveCount(3);
      await page.evaluate(() => document.fonts.ready);
      const first = stories.locator('blockquote').first();
      await expect(first).toHaveCSS('font-family', /Paws Caveat/);
      await expect(first).toHaveCSS('font-style', 'normal');
      await expect(first).toHaveCSS('font-weight', '400');
      expect(
        await first.evaluate((node) => parseFloat(getComputedStyle(node).fontSize)),
      ).toBeGreaterThanOrEqual(22);
      await expect(stories.locator('figcaption').first()).toHaveCSS('font-family', /Paws Caveat/);
      await expect(first).toHaveText('“' + quote[lang as 'en' | 'zh'] + '”');
      await expect(stories.locator('.story-quote-mark').first()).toHaveAttribute(
        'aria-hidden',
        'true',
      );
      for (const figure of await stories.locator('figure').all()) {
        await expect(figure.locator('.story-quote-mark')).toHaveText(['“', '”']);
        const alignment = await figure.locator('blockquote').evaluate((node) => {
          const text = [...node.childNodes].find(
            (child) => child.nodeType === Node.TEXT_NODE && child.textContent?.trim(),
          )!;
          const range = document.createRange();
          range.setStart(text, 0);
          range.setEnd(text, 1);
          const firstTop = range.getBoundingClientRect().top;
          const length = text.textContent!.length;
          range.setStart(text, length - 1);
          range.setEnd(text, length);
          const lastTop = range.getBoundingClientRect().top;
          const marks = [...node.querySelectorAll('.story-quote-mark')].map(
            (mark) => mark.getBoundingClientRect().top,
          );
          return { firstTop, lastTop, marks };
        });
        expect(Math.abs(alignment.marks[0] - alignment.firstTop)).toBeLessThan(2);
        expect(Math.abs(alignment.marks[1] - alignment.lastTop)).toBeLessThan(2);
      }
      const boxes = await stories.locator('figure').evaluateAll((nodes) =>
        nodes.map((node) => {
          const b = node.getBoundingClientRect();
          return { left: b.left, right: b.right, top: b.top, bottom: b.bottom };
        }),
      );
      if (width > 760) {
        expect(Math.abs(boxes[0].top - boxes[1].top)).toBeLessThan(2);
        const bounds = (await stories.boundingBox())!;
        expect(
          Math.abs((boxes[2].left + boxes[2].right) / 2 - bounds.x - bounds.width / 2),
        ).toBeLessThan(2);
      } else expect(boxes[1].top).toBeGreaterThan(boxes[0].bottom);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (lang === 'en' && [1440, 390].includes(width))
        await page
          .locator('#family-stories')
          .screenshot({ path: `docs/review/marketing-system/family-quotes-${width}.png` });
    }
  }
});

test('experience portraits stay unboxed on the chapter surface', async ({ page }) => {
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/home/?lang=en#experience');
    const scene = page.locator('.experience-scene');
    await expect(page.locator('[data-cinema-enabled]')).toHaveAttribute('data-active-chapter', '2');
    for (const species of ['dog', 'cat', 'rabbit']) {
      const portrait = scene.locator('.experience-' + species);
      await expect(portrait).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(portrait).toHaveCSS('border-top-width', '0px');
      await expect(portrait.locator('svg > ellipse')).toHaveCSS('display', 'none');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    if (width !== 320)
      await page.screenshot({
        path: `docs/review/marketing-system/experience-backdrops-${width}.png`,
      });
  }
});

test('language menu pairs every language name with its country flag', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/pricing/?lang=en');
    if (width < 760) await page.locator('.marketing-menu-toggle').click();
    const menu = page.locator('.marketing-language-menu');
    await expect(menu.locator('.custom-select-rich-value .language-flag')).toHaveText('🇺🇸');
    const selectedCenters = await menu.locator('.custom-select-rich-value').evaluate((node) => {
      const flag = node.querySelector('.language-flag')!.getBoundingClientRect();
      const label = node
        .querySelector('.language-flag')!
        .nextElementSibling!.getBoundingClientRect();
      return [flag.top + flag.height / 2, label.top + label.height / 2];
    });
    expect(Math.abs(selectedCenters[0] - selectedCenters[1])).toBeLessThan(1);
    await menu.getByRole('combobox').click();
    const choices = [
      ['English', '🇺🇸'],
      ['简体中文', '🇨🇳'],
      ['Español', '🇪🇸'],
      ['Tagalog', '🇵🇭'],
      ['Tiếng Việt', '🇻🇳'],
      ['한국어', '🇰🇷'],
    ];
    for (const [name, flag] of choices) {
      const option = page.getByRole('option', { name, exact: true });
      await expect(option.locator('.language-flag')).toHaveText(flag);
      await expect(option.locator('.language-flag')).toHaveAttribute('aria-hidden', 'true');
      const centers = await option
        .locator('span')
        .first()
        .evaluate((node) => {
          const flag = node.querySelector('.language-flag')!.getBoundingClientRect();
          const label = node
            .querySelector('.language-flag')!
            .nextElementSibling!.getBoundingClientRect();
          return [flag.top + flag.height / 2, label.top + label.height / 2];
        });
      expect(Math.abs(centers[0] - centers[1])).toBeLessThan(1);
    }
    await page.getByRole('option', { name: '简体中文', exact: true }).click();
    await expect(page).toHaveURL(/lang=zh/);
    if (width < 760 && !(await menu.isVisible()))
      await page.locator('.marketing-menu-toggle').click();
    await expect(menu.locator('.custom-select-rich-value .language-flag')).toBeVisible();
    await expect(menu.locator('.custom-select-rich-value .language-flag')).toHaveText('🇨🇳');
    await expect(menu.getByRole('combobox')).toHaveValue('简体中文');
  }
});

test('every navigation dropdown label matches its destination section in all languages', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const lang of ['en', 'zh', 'es', 'tl', 'vi', 'ko']) {
    await page.goto(`/services/?lang=${lang}`);
    const links = page.locator('.marketing-header .nav-submenu a');
    await expect(links).toHaveCount(29);
    const items = await links.evaluateAll((nodes) =>
      nodes.map((node) => ({
        href: (node as HTMLAnchorElement).href,
        label: node.textContent!.replace(/\s+/g, ' ').trim(),
      })),
    );
    const routes = [
      '/home/',
      '/services/',
      '/pricing/',
      '/spaces/',
      '/about/',
      '/faqs/',
      '/contact/',
      '/academy/',
    ];
    for (const route of routes) {
      await page.goto(`${route}?lang=${lang}`);
      await expect(page.locator('.marketing-header .nav-submenu a')).toHaveText(
        items.map((item) => item.label),
      );
      if (['/home/', '/services/', '/pricing/', '/spaces/', '/about/'].includes(route)) {
        // Every page section heading, including individual rate groups, has a menu destination.
        const headings = page.locator('main h2');
        for (const heading of await headings.all()) {
          const sectionId = await heading.evaluate((node) => {
            let parent: Element | null = node;
            while (parent && parent.tagName !== 'MAIN') {
              if (parent.id && !parent.matches('h1,h2,h3')) return parent.id;
              parent = parent.parentElement;
            }
            return null;
          });
          expect(sectionId).toBeTruthy();
          expect(
            items.some((item) => {
              const url = new URL(item.href);
              return url.pathname === route && url.hash === '#' + sectionId;
            }),
          ).toBe(true);
        }
      }
      for (const item of items.filter((entry) => new URL(entry.href).pathname === route)) {
        const url = new URL(item.href);
        expect(url.searchParams.get('lang')).toBe(lang);
        const section = page.locator(url.hash);
        await expect(section).toBeAttached();
        await expect(section.locator('h1,h2').first()).toHaveAccessibleName(item.label);
      }
    }
  }
});

test('gallery introductions and contact details center, and service pricing links stay concise', async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const lang of ['en', 'zh']) {
      for (const route of ['spaces', 'academy']) {
        await page.goto(`/${route}/?lang=${lang}`);
        const gallery = page.locator('.photo-gallery');
        for (const title of await gallery.locator(':scope > .eyebrow, :scope > h2').all()) {
          await expect(title).toHaveCSS('text-align', 'center');
          const a = (await title.boundingBox())!;
          const b = (await gallery.boundingBox())!;
          expect(Math.abs(a.x + a.width / 2 - b.x - b.width / 2)).toBeLessThan(2);
        }
      }
      await page.goto(`/contact/?lang=${lang}`);
      const details = page.locator('.contact-details');
      await expect(details).toHaveCSS('text-align', 'center');
      for (const text of await details.locator('dt,dd').all())
        await expect(text).toHaveCSS('text-align', 'center');
      const list = (await details.boundingBox())!;
      const content = (await page.locator('.contact-page').boundingBox())!;
      expect(Math.abs(list.x + list.width / 2 - content.x - content.width / 2)).toBeLessThan(2);
      await page.goto(`/services/?lang=${lang}`);
      const pricing = (
        await page.locator('.marketing-header nav .nav-dropdown > a[href^="/pricing/"]').innerText()
      ).trim();
      await expect(page.locator('.service-guide-copy a[href^="/pricing/"]')).toHaveText(
        Array(4).fill(pricing),
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
  }
});

test('the animated Home total fits inside its painted area on phones', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/home/?lang=en#numbers');
    const total = page.locator('.number-grid .live-number').first();
    await expect(total).toHaveText('1,280');
    await expect(total).toHaveAttribute('data-scene-ink', '');
    const fits = await total.evaluate(async (element) => {
      await document.fonts.ready;
      const range = document.createRange();
      range.selectNodeContents(element);
      const text = range.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      return text.left >= box.left && text.right <= box.right;
    });
    expect(fits).toBe(true);
  }
});

test('care and metric cards have full borders, unique art and centered policy milestones', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const lang of ['en', 'zh']) {
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 950 });
      await page.goto('/?lang=' + lang);
      expect(
        await page
          .locator('.home-trust')
          .evaluate((node) => getComputedStyle(node, '::before').content),
      ).toBe('none');
      await expect(page.locator('.trust-symbol').first()).toHaveCSS(
        'background-color',
        'rgba(0, 0, 0, 0)',
      );
      for (const selector of ['.trust-principles', '.number-grid']) {
        const geometry = await page.locator(selector).evaluate((node) =>
          [...node.children].map((child) => {
            const rect = child.getBoundingClientRect();
            const style = getComputedStyle(child);
            return {
              x: rect.x,
              y: rect.y,
              width: rect.width,
              left: style.borderLeftWidth,
              top: style.borderTopWidth,
              bottom: style.borderBottomWidth,
            };
          }),
        );
        expect(geometry).toHaveLength(3);
        if (width > 760) {
          expect(new Set(geometry.map((item) => item.y)).size).toBe(1);
          expect(Math.abs(geometry[0].width - geometry[2].width)).toBeLessThan(1);
        } else {
          expect(new Set(geometry.map((item) => item.x)).size).toBe(1);
        }
        for (const item of geometry)
          expect([item.left, item.top, item.bottom]).toEqual(['1px', '1px', '1px']);
      }
      const careImages = await page
        .locator('.trust-symbol image')
        .evaluateAll((images) => images.map((image) => image.getAttribute('href')));
      expect(new Set(careImages).size).toBe(3);
      expect(careImages.every((src) => src?.includes('/care'))).toBe(true);
      await page.goto('/services/?lang=' + lang);
      const preparationImages = await page
        .locator('.preparation-artwork image')
        .evaluateAll((images) => images.map((image) => image.getAttribute('href')));
      expect(new Set(preparationImages).size).toBe(4);
      expect(preparationImages.every((src) => src?.includes('/prepare'))).toBe(true);
      const otherImages = await page
        .locator('.marketing-illustrated-heading image, .service-guide-art img')
        .evaluateAll((images) =>
          images.map((image) => image.getAttribute('href') || image.getAttribute('src')),
        );
      expect(preparationImages.some((src) => otherImages.includes(src))).toBe(false);
      for (const src of [...careImages, ...preparationImages])
        expect((await page.request.get(src!)).ok()).toBe(true);
      await page.goto('/pricing/?lang=' + lang);
      for (const milestone of await page.locator('.policy-milestones article').all()) {
        if (width <= 760) {
          const title = (await milestone.locator('h3').boundingBox())!;
          const timing = (await milestone.locator('.policy-timing').boundingBox())!;
          expect(Math.abs(title.x - timing.x)).toBeLessThan(2);
          continue;
        }
        const centered = await milestone.evaluate((node) => {
          const parent = node.getBoundingClientRect();
          return ['h3', '.policy-timing'].every((selector) => {
            const rect = node.querySelector(selector)!.getBoundingClientRect();
            return Math.abs(rect.x + rect.width / 2 - parent.x - parent.width / 2) < 2;
          });
        });
        expect(centered).toBe(true);
      }
      await page.goto('/spaces/?lang=' + lang);
      for (const art of await page.locator('.space-illustration').all()) {
        await expect(art).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await expect(art).toHaveCSS('border-top-width', '0px');
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    }
  }
});

test('branded error pages keep readable recovery actions in all languages and sizes', async ({
  page,
}) => {
  test.setTimeout(120_000);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    for (const lang of ['en', 'zh', 'es', 'tl', 'vi', 'ko']) {
      for (const code of [404, 500]) {
        await page.goto(`/errors/${code}/?lang=${lang}`);
        const error = page.locator(`[data-error-code="${code}"]`);
        await expect(error).toBeVisible();
        await expect(error.locator('h1')).toBeVisible();
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
          'content',
          'noindex, nofollow',
        );
        await expect(error.locator('a[href*="/home/"]')).toHaveAttribute(
          'href',
          `/home/?lang=${lang}`,
        );
        await expect(error.locator('a[href*="/contact/"]')).toHaveAttribute(
          'href',
          `/contact/?lang=${lang}`,
        );
        const image = await error.locator('image').getAttribute('href');
        expect((await page.request.get(image!)).ok()).toBe(true);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        ).toBe(true);
        const actions = await error.locator('.error-actions').boundingBox();
        expect(actions!.width).toBeLessThanOrEqual(width);
        const primary = await error.locator('.error-actions .button').boundingBox();
        expect(Math.abs(primary!.x + primary!.width / 2 - width / 2)).toBeLessThan(2);
      }
    }
  }
  await page.goto('/unknown-family-paws-page/?lang=zh');
  await expect(page).toHaveURL(/\/errors\/404\/\?lang=zh/);
  await expect(page.locator('[data-error-code="404"]')).toBeVisible();
  await page.locator('.error-actions a').click();
  await expect(page).toHaveURL(/\/home\/\?lang=zh/);
  await page.goto('/errors/500/?lang=en');
  const navigation = page.waitForEvent('load');
  await page.getByRole('button', { name: 'Try again', exact: true }).click();
  await navigation;
  await expect(page.locator('[data-error-code="500"]')).toBeVisible();
});

test('render failure shows the branded 500 fallback and retry recovers the original page', async ({
  page,
}) => {
  let fail = true;
  await page.route('**/apps/web/src/marketing-pages.tsx*', async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    await route.fulfill({
      response,
      body: fail
        ? body.replace(
            'export function ServicesPage() {',
            'export function ServicesPage() { throw new Error("Injected browser-only render failure");',
          )
        : body,
    });
  });
  await page.goto('/services/?lang=zh');
  await expect(page.locator('[data-error-code="500"]')).toBeVisible();
  await expect(page.locator('#error-title')).toContainText('小结');
  await expect(page).toHaveURL(/\/services\/\?lang=zh/);
  fail = false;
  await page.locator('.error-actions button').click();
  await expect(page.locator('[data-error-code]')).toHaveCount(0);
  await expect(page.locator('.service-guide')).toBeVisible();
});

test('backend and auth outages show a centered branded recovery view without exposing the account workspace', async ({
  page,
}) => {
  let down = true;
  await page.route('**/api/profile', (route) =>
    down
      ? route.abort('connectionrefused')
      : route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ code: 'unauthenticated' }),
        }),
  );
  await page.goto('/app/sign-in/?lang=zh');
  await expect(page.locator('[data-error-code="500"]')).toBeVisible();
  await expect(page.locator('#error-title')).toContainText('小结');
  await expect(page.locator('.portal-card')).toHaveCount(0);
  down = false;
  await page.locator('.error-actions button').click();
  await expect(page.locator('[data-error-code="500"]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Google/ }).first()).toBeVisible();
  await page.route('http://127.0.0.1:9099/**', (route) => route.abort('connectionrefused'));
  await page.reload();
  await expect(page.locator('[data-error-code="500"]')).toBeVisible();
});

test('estimate validates live, recovers rates without losing details and confirms added items', async ({
  page,
}) => {
  let fail = true;
  await page.route('**/api/public/pricing', (route) =>
    fail ? route.fulfill({ status: 503, json: { code: 'unavailable' } }) : route.continue(),
  );
  for (const width of [1440, 390]) {
    fail = true;
    await page.setViewportSize({ width, height: 950 });
    await page.goto('/pricing/?lang=en');
    await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
    const dialog = page.locator('.public-estimate-dialog');
    const add = dialog.getByRole('button', { name: 'Add to estimate', exact: true });
    await dialog.getByLabel('Pet name (optional)', { exact: true }).fill('Milo');
    await dialog.getByLabel('Weight', { exact: true }).fill('8');
    await dialog.getByLabel('Arrival date', { exact: true }).fill('2030-01-01');
    await dialog.getByLabel('Pickup date', { exact: true }).fill('2030-01-03');
    await expect(add).toBeDisabled();
    fail = false;
    await dialog.getByRole('button', { name: 'Try again', exact: true }).click();
    await expect(add).toBeEnabled();
    await expect(dialog.getByLabel('Weight', { exact: true })).toHaveValue('8');
    const heading = await dialog.locator('.estimate-current-heading h4').boundingBox();
    const action = await add.boundingBox();
    expect(heading && action).toBeTruthy();
    expect(action!.x).toBeGreaterThan(heading!.x + heading!.width);
    const itemized = await dialog.locator('.estimate-live-receipt h3').boundingBox();
    expect(itemized!.y).toBeGreaterThan(heading!.y + heading!.height);
    expect(
      Math.abs(action!.y + action!.height / 2 - heading!.y - heading!.height / 2),
    ).toBeLessThan(8);
    await expect(dialog.locator('.estimate-grand-total output')).toHaveText('$156.00');
    await expect(dialog.locator('.estimate-grand-total')).toContainText('Subtotal before tax');
    await expect(dialog.locator('.estimate-grand-total')).not.toContainText('—');
    await dialog.getByLabel('Weight', { exact: true }).fill('15.5');
    await expect(add).toBeDisabled();
    await expect(dialog.locator('#estimate-add-error')).toContainText('15.5 lb');
    await dialog.getByLabel('Weight', { exact: true }).fill('8');
    await expect(add).toBeEnabled();
    await expect(dialog.locator('#estimate-add-error')).toHaveCount(0);
    await add.click();
    await expect(dialog.locator('.estimate-add-confirmation')).toContainText('Milo');
    await expect(dialog.locator('.estimate-receipt-pet')).toHaveCount(1);
    await page.screenshot({ path: `docs/review/marketing-system/estimate-live-${width}.png` });
  }
});

test('location rate illustrates tax and total when the owner tax policy is unset', async ({
  page,
}) => {
  await page.route('**/api/public/tax-location', (route) =>
    route.fulfill({
      json: {
        status: 'matched',
        percent: 8.75,
        jurisdiction: 'SACRAMENTO',
        zip: '95814',
        approximate: false,
        source: 'https://services.maps.cdtfa.ca.gov/',
      },
    }),
  );
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (success) =>
      success({
        coords: { latitude: 38.57765, longitude: -121.50252, accuracy: 10 },
        timestamp: Date.now(),
      } as GeolocationPosition);
  });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/pricing/?lang=en');
    await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
    const dialog = page.locator('.public-estimate-dialog');
    await dialog.getByLabel('Weight', { exact: true }).fill('8');
    await dialog.getByLabel('Arrival date', { exact: true }).fill('2030-01-01');
    await dialog.getByLabel('Pickup date', { exact: true }).fill('2030-01-03');
    await expect(dialog.getByLabel('ZIP code', { exact: true })).toHaveValue('95814');
    await expect(dialog.locator('.estimate-grand-total output')).toHaveText('$169.65');
    await expect(dialog.locator('.estimate-grand-total')).not.toContainText(
      'Tax pending confirmation',
    );
    await expect(dialog.locator('.estimate-tax-breakdown')).toContainText('$13.65');
    await expect(dialog.locator('.estimate-grand-total')).not.toContainText('Illustrative tax');
    await expect(dialog.locator('.estimate-tax-breakdown')).not.toContainText('Illustrative tax');
  }
});

test('estimate previews exact holiday dates, surcharge and configured tax before adding', async ({
  page,
}) => {
  const response = await page.request.get('/api/public/pricing');
  const config = await response.json();
  config.holidays = ['2030-01-01'];
  config.estimateTax = {
    percent: 9.375,
    included: false,
    rounding: 'floor',
    taxableRateIds: config.rates
      .filter((rate: { kind: string }) => rate.kind === 'boarding')
      .map((rate: { id: string }) => rate.id),
  };
  await page.route('**/api/public/pricing', (route) => route.fulfill({ json: config }));
  await page.route('**/api/public/holiday-presets?year=2030', (route) =>
    route.fulfill({
      json: {
        year: 2030,
        years: [2030],
        available: true,
        groups: [
          {
            country: 'US',
            complete: true,
            sources: [],
            entries: [{ key: 'newYear', date: '2030-01-01' }],
          },
        ],
      },
    }),
  );
  await page.goto('/pricing/?lang=en');
  await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
  const dialog = page.locator('.public-estimate-dialog');
  await dialog.getByLabel('Weight', { exact: true }).fill('8');
  await dialog.getByLabel('Arrival date', { exact: true }).fill('2030-01-01');
  await dialog.getByLabel('Pickup date', { exact: true }).fill('2030-01-01');
  await expect(dialog.locator('.estimate-grand-total output')).toHaveText('$68.25');
  const holidays = dialog.locator('.estimate-holiday-items');
  await expect(holidays).toContainText('New Year’s Day');
  await expect(holidays.locator('time')).toHaveAttribute('datetime', '2030-01-01');
  await expect(holidays).toContainText('$52.00');
  await expect(holidays).toContainText('20%');
  await expect(holidays).toContainText('$10.40');
  await expect(dialog.locator('.estimate-tax-breakdown')).toContainText('$5.85');
  await dialog.getByRole('button', { name: 'Add to estimate', exact: true }).click();
  await expect(dialog.locator('.estimate-receipt-pet .estimate-holiday-items')).toContainText(
    'New Year’s Day',
  );
  await expect(dialog.locator('.estimate-grand-total output')).toHaveText('$68.25');
  await page.screenshot({ path: 'docs/review/marketing-system/estimate-holiday-tax-1440.png' });
});

test('Contact uses SMS only with distinct WeChat artwork and FAQ follow-up is centered', async ({
  page,
}) => {
  for (const width of [1440, 390])
    for (const lang of ['en', 'zh']) {
      await page.setViewportSize({ width, height: 950 });
      await page.goto('/contact/?lang=' + lang);
      const cards = page.locator('.contact-details > div');
      await expect(cards).toHaveCount(2);
      await expect(page.locator('.contact-details a[href^="sms:"]')).toHaveCount(1);
      await expect(page.locator('.contact-details a[href^="tel:"]')).toHaveCount(0);
      await expect(page.locator('.contact-details')).not.toContainText('Phone');
      const bounds = await cards.evaluateAll((nodes) =>
        nodes.map((node) => ({
          x: node.getBoundingClientRect().x,
          y: node.getBoundingClientRect().y,
        })),
      );
      if (width > 560) expect(Math.abs(bounds[0].y - bounds[1].y)).toBeLessThan(2);
      const art = await cards
        .locator('svg path')
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('d')));
      expect(new Set(art).size).toBe(2);
      await page.screenshot({
        path: `docs/review/marketing-system/contact-sms-${lang}-${width}.png`,
      });
      await page.goto('/faqs/?lang=' + lang);
      const faq = await page.locator('#faq').boundingBox();
      const link = await page.locator('#faq > .marketing-follow-up').boundingBox();
      expect(Math.abs(link!.x + link!.width / 2 - faq!.x - faq!.width / 2)).toBeLessThan(2);
    }
});

test('ZIP tax and holiday dialogs retain chronological boarding ranges and form drafts', async ({
  page,
}) => {
  const config = await (await page.request.get('/api/public/pricing')).json();
  config.holidays = ['2030-01-01', '2030-07-04'];
  config.estimateTax = {
    percent: 0,
    useLocationRate: true,
    included: false,
    rounding: 'floor',
    taxableRateIds: config.rates
      .filter((r: { kind: string }) => r.kind === 'boarding')
      .map((r: { id: string }) => r.id),
  };
  await page.route('**/api/public/pricing', (route) => route.fulfill({ json: config }));
  await page.route('**/api/public/holiday-presets?year=2030', (route) =>
    route.fulfill({
      json: {
        year: 2030,
        available: true,
        years: [2030],
        groups: [
          {
            country: 'US',
            complete: true,
            sources: [],
            entries: [
              { key: 'newYear', date: '2030-01-01' },
              { key: 'independence', date: '2030-07-04' },
            ],
          },
        ],
      },
    }),
  );
  const requests: Record<string, unknown>[] = [];
  await page.route('**/api/public/tax-location', (route) => {
    const body = route.request().postDataJSON();
    requests.push(body);
    return route.fulfill({
      json: {
        status: 'matched',
        percent: 9.375,
        jurisdiction: 'TEST REGION',
        zip: body.zip ?? '95112',
        approximate: !!body.zip,
        source: 'https://services.maps.cdtfa.ca.gov/',
      },
    });
  });
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (success) =>
      success({
        coords: { latitude: 37.3, longitude: -121.9, accuracy: 10 },
        timestamp: Date.now(),
      } as GeolocationPosition);
  });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto('/pricing/?lang=en');
    await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
    const dialog = page.locator('.public-estimate-dialog');
    await dialog.getByLabel('Weight', { exact: true }).fill('8');
    await dialog.getByLabel('Arrival date', { exact: true }).fill('2029-12-30');
    await dialog.getByLabel('Pickup date', { exact: true }).fill('2030-01-03');
    await expect(dialog.getByLabel('ZIP code', { exact: true })).toHaveValue('95112');
    await expect(dialog.locator('.estimate-grand-total output')).toHaveText('$295.75');
    await expect(dialog.locator('.estimate-grand-total')).not.toContainText(
      'Tax pending confirmation',
    );
    await dialog.getByLabel('ZIP code', { exact: true }).fill('');
    await expect(dialog.locator('.estimate-grand-total')).toContainText('Tax pending confirmation');
    await dialog.getByLabel('ZIP code', { exact: true }).fill('95112');
    await expect(dialog.locator('.estimate-grand-total output')).toHaveText('$295.75');
    const rows = dialog.locator('.estimate-holiday-items > li');
    expect(
      await rows.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-stay-kind'))),
    ).toEqual(['normal', 'holiday', 'normal']);
    await expect(rows.nth(0)).toContainText('Dec 30, 2029');
    await expect(rows.nth(0)).toContainText('Dec 31, 2029');
    await expect(rows.nth(1)).toContainText('New Year’s Day');
    await expect(rows.nth(2)).toContainText('Jan 2, 2030');
    await dialog.getByRole('button', { name: 'View holidays', exact: true }).click();
    const list = page.locator('.public-holiday-dialog');
    const holidayCards = list.locator('.public-holiday-dates li');
    await expect(holidayCards).toHaveCount(2);
    await expect(list).toContainText('Independence Day');
    await expect(holidayCards.locator('.pricing-service-icon')).toHaveCount(0);
    const firstCard = (await holidayCards.first().boundingBox())!;
    const secondCard = (await holidayCards.nth(1).boundingBox())!;
    const holidayName = (await holidayCards.first().locator('strong').boundingBox())!;
    expect(holidayName.x - firstCard.x).toBeCloseTo(24, 0);
    expect(secondCard.y - firstCard.y - firstCard.height).toBeGreaterThanOrEqual(18);
    await list.screenshot({ path: `docs/review/view-holidays-layout/${width}.png` });
    await page.keyboard.press('Escape');
    await expect(list).toHaveCount(0);
    await expect(dialog.getByLabel('Weight', { exact: true })).toHaveValue('8');
    await dialog.getByRole('button', { name: 'Use my location', exact: true }).click();
    await expect(dialog.locator('#estimate-location-status')).toContainText('Location rate');
    await page.screenshot({ path: `docs/review/marketing-system/zip-tax-stay-${width}.png` });
  }
  expect(requests.some((r) => r.zip === '95112')).toBe(true);
  expect(requests.some((r) => r.latitude === 37.3)).toBe(true);
});

test('solid pricing visuals align content and care-note text has readable contrast', async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto('/pricing/?lang=en');
    const cards = page.locator('#service-prices .pricing-policy-grid article');
    await expect(cards).toHaveCount(3);
    const contrast = await cards.evaluateAll((nodes) => {
      const lum = (color: string) => {
        const c = (color.match(/[\d.]+/g) ?? [])
          .slice(0, 3)
          .map((v) => Number(v) / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
      };
      return nodes.map((node) => {
        const bg = lum(getComputedStyle(node).backgroundColor),
          fg = lum(getComputedStyle(node.querySelector('p')!).color);
        return (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
      });
    });
    for (const value of contrast) expect(value).toBeGreaterThanOrEqual(4.5);
    await expect(
      page.locator('.public-price-group th .pricing-service-icon:not([data-icon-style=solid])'),
    ).toHaveCount(0);
    const geometry = await page.locator('.pricing-service-icon').evaluateAll((nodes) =>
      nodes.map((node) => {
        const r = (node as SVGGraphicsElement).getBBox();
        return { x: r.x, y: r.y, right: r.x + r.width, bottom: r.y + r.height };
      }),
    );
    for (const box of geometry) {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(24);
      expect(box.bottom).toBeLessThanOrEqual(24);
    }
    await expect(page.locator('.price-weight-visual').first()).toContainText('0–8');
    await page
      .locator('#service-prices')
      .screenshot({ path: `docs/review/marketing-system/pricing-visual-sheet-${width}.png` });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  }
});

test('grooming care inclusions are visible as illustrated cards', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto('/pricing/?lang=en');
    for (const group of ['price2.jpg', 'price3.jpg', 'price4.jpg']) {
      const section = page.locator(`.public-price-group[data-price-group="${group}"]`);
      await expect(section.locator('.price-inclusion-grid article')).toHaveCount(5);
      await expect(section.locator('.care-inclusion-artwork')).toHaveCount(5);
      await expect(section.locator('.price-inclusions h3')).toHaveText('Included');
      await expect(section.locator('.care-inclusion-artwork').first()).toHaveAttribute(
        'viewBox',
        '0 0 160 120',
      );
      await section.screenshot({
        path: `docs/review/pricing-inclusion-artwork/${group}-${width}.png`,
      });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  }
});

test('cancellation policy shows three clear refund bands', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto('/pricing/?lang=en');
    const cards = page.locator('.cancellation-section .policy-milestones article');
    await expect(cards).toHaveCount(3);
    await expect(cards.locator('.policy-number')).toHaveText(['14+', '7–13', '<7']);
    await expect(cards.locator('.refund-artwork')).toHaveCount(3);
    await expect(cards.locator('.refund-artwork').first()).toHaveAttribute(
      'viewBox',
      '0 0 160 120',
    );
    const centers = await cards.locator('.refund-artwork text').evaluateAll((nodes) =>
      nodes.map((node) => {
        const box = (node as SVGTextElement).getBBox();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      }),
    );
    for (const center of centers) {
      expect(Math.abs(center.x - 80)).toBeLessThan(2);
      expect(Math.abs(center.y - 60)).toBeLessThan(3);
    }
    await expect(cards.locator('h3')).toHaveText(['Full refund', 'Half refund', 'No refund']);
    const paints = await cards.evaluateAll((nodes) =>
      nodes.map((node) => ({
        background: getComputedStyle(node).backgroundColor,
        number: getComputedStyle(node.querySelector('.policy-number')!).color,
      })),
    );
    expect(new Set(paints.map((paint) => paint.background)).size).toBe(3);
    expect(new Set(paints.map((paint) => paint.number)).size).toBe(3);
    const columns = await page
      .locator('.policy-milestones')
      .evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(' ').length);
    expect(columns).toBe(width > 760 ? 3 : 1);
    await page.locator('.cancellation-section').screenshot({
      path: `docs/review/cancellation-colors/${width}.png`,
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  }
});

test('package section presents empty and published offers clearly', async ({ page }) => {
  const config = await (await page.request.get('/api/public/pricing')).json();
  config.rates = config.rates.filter((rate: { kind: string }) => rate.kind !== 'package');
  config.holidays = ['2026-12-25'];
  config.holidayPercent = 20;
  let shown = config;
  await page.route('**/api/public/pricing', (route) => route.fulfill({ json: shown }));
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 950 });
    shown = config;
    await page.goto('/pricing/?lang=en');
    const packages = page.locator('#boarding-packages');
    await expect(packages.locator('.package-empty-state')).toBeVisible();
    await expect(packages.locator('.package-artwork')).toHaveCount(3);
    await expect(packages.locator('.package-species-grid h3')).toHaveText(['Dog', 'Cat', 'Rabbit']);
    const dogTiers = packages.locator('[data-species="dog"] .package-quote-list');
    await expect(dogTiers.locator('dt > span:first-child')).toHaveText([
      '30 days',
      '60 days',
      '90 days',
    ]);
    await expect(dogTiers.locator('.package-discount-badge')).toHaveText([
      '2% off',
      '4% off',
      '8% off',
    ]);
    await expect(dogTiers.locator('dd:not([hidden])')).toHaveCount(0);
    await expect(packages.getByText('Ask for price')).toHaveCount(0);
    await expect(
      packages.locator('[data-species="cat"] .package-quote-list dd:not([hidden])'),
    ).toHaveCount(0);
    const boarding = config.rates.find((rate: { kind: string }) => rate.kind === 'boarding');
    shown = {
      ...config,
      rates: [
        ...config.rates,
        {
          ...boarding,
          id: '969dcd16-e772-43ce-94a4-22bc1f4ec097',
          kind: 'package',
          name: 'Thirty-day dog boarding',
          nameZh: '30 天狗狗寄养',
          minWeightLb: null,
          maxWeightLb: null,
          minCents: 60000,
          maxCents: 60000,
          days: 30,
          comparisonRateId: boarding.id,
          comparisonWeightLb: boarding.minWeightLb,
          active: true,
          source: 'browser-test',
        },
      ],
    };
    await page.reload();
    await expect(packages.locator('.package-offer-card')).toHaveCount(1);
    await expect(packages.locator('.package-day-count')).toHaveText('30 boarding days');
    await expect(packages.locator('.package-offer-price')).toHaveText('$600.00');
    await expect(packages.locator('.package-offer-card .package-discount-badge')).toHaveText(
      '60% off',
    );
    await expect(packages.locator('.package-offer-savings')).toContainText('Save $900.00');
    const sectionBox = (await packages.boundingBox())!;
    const cardBox = (await packages.locator('.package-offer-card').boundingBox())!;
    expect(
      Math.abs(cardBox.x + cardBox.width / 2 - (sectionBox.x + sectionBox.width / 2)),
    ).toBeLessThan(2);
    await expect(packages.locator('.package-purchase-status')).toHaveText(
      'Online purchase is not available yet.',
    );
    await page.getByRole('button', { name: 'Build estimate' }).click();
    const estimate = page.getByRole('dialog');
    await estimate.getByLabel('Weight', { exact: true }).fill('5');
    await estimate.getByLabel('Arrival date', { exact: true }).fill('2026-12-14');
    await estimate.getByLabel('Pickup date', { exact: true }).fill('2027-01-12');
    const receipt = estimate.locator('.estimate-live-receipt');
    const form = estimate.locator('.estimate-form-scroll');
    await expect(form.getByRole('combobox', { name: 'Boarding package' })).toBeVisible();
    await expect(receipt.getByRole('combobox', { name: 'Boarding package' })).toHaveCount(0);
    await expect(form.locator('option[value^="quote-"]')).toHaveCount(0);
    await chooseCalculator(page, 'Boarding package', '969dcd16-e772-43ce-94a4-22bc1f4ec097');
    const result = receipt.locator('.estimate-package-result');
    await expect(receipt.locator('.estimate-package-purchase-savings strong')).toHaveText(
      '$900.00 · 60%',
    );
    await expect(receipt.locator('.estimate-package-cost s')).toHaveText('$1,500.00');
    await expect(result.getByText('Prepaid days credit')).toBeVisible();
    await expect(result.locator('.estimate-package-savings dd')).toHaveText('-$1,500.00');
    await expect(result.locator('div').last()).toContainText('Boarding due$0.00');
    await expect(receipt.locator('.estimate-tax-breakdown')).toContainText(
      'Tax on prepaid days$0.00',
    );
    await expect(estimate.getByText('Tax pending confirmation', { exact: true })).toHaveCount(0);
    await estimate.getByLabel('Pickup date', { exact: true }).fill('2027-01-17');
    await expect(result.locator('div').last()).toContainText('Boarding due$250.00');
    await expect(estimate.locator('.estimate-grand-total output')).toHaveText('$260.00');
    await expect(form.locator('option[value="standard-60"]')).toHaveText(
      '60 boarding days · $2,880.00',
    );
    await chooseCalculator(page, 'Boarding package', 'standard-60');
    await expect(receipt.locator('.estimate-package-purchase-savings strong')).toHaveText(
      '$70.00 · 4%',
    );
    await expect(receipt.locator('.estimate-package-cost strong')).toHaveText('$1,680.00');
    await expect(result.locator('div').last()).toContainText('Boarding due$0.00');
    await expect(estimate.locator('.estimate-grand-total output')).toHaveText('$10.00');
    await expect(estimate.getByLabel('Quoted package price (USD)')).toHaveCount(0);
    await expect(estimate.getByLabel('Days used before expiry')).toHaveCount(0);
    await estimate.getByRole('button', { name: 'Close', exact: true }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await packages.screenshot({ path: `docs/review/package-offers/${width}.png` });
  }
});

test('estimate labels activate custom dropdowns with visual text choices', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto('/pricing/?lang=en');
    await page.getByRole('button', { name: /build.*estimate/i }).click();
    for (const name of ['Pet type', 'Service', 'Weight unit']) {
      const field = page.getByRole('combobox', { name, exact: true });
      await field.locator('xpath=ancestor::label').click({ position: { x: 8, y: 8 } });
      await expect(field).toBeFocused();
      await expect(field).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('listbox')).toBeVisible();
      if (name !== 'Weight unit') {
        const options = page.getByRole('listbox').getByRole('option');
        for (const option of await options.all()) {
          await expect(option.locator('svg')).toHaveCount(1);
          await expect(option).not.toHaveText('');
        }
      }
      await page.keyboard.press('Escape');
      await expect(field).toHaveAttribute('aria-expanded', 'false');
    }
    await page.keyboard.press('Escape');
  }
});

test('navbar tabs use filled icons for active, hover and keyboard focus without shifting', async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 950 });
    for (const route of ['home', 'services', 'pricing', 'spaces', 'about', 'faqs', 'contact']) {
      await page.goto(`/${route}/?lang=en`);
      if (width === 390) await page.locator('.marketing-menu-toggle').click();
      const active = page.locator('.marketing-header nav a[aria-current=page]');
      await expect(active.locator('.nav-icon-filled')).toHaveCSS('opacity', '1');
      await expect(active.locator('.nav-icon-outline')).toHaveCSS('opacity', '0');
      const other = page
        .locator(
          '.marketing-header nav > a:not([aria-current]), .marketing-header nav > .nav-dropdown > a:not([aria-current])',
        )
        .first();
      const icon = other.locator('.nav-icon');
      const before = await icon.boundingBox();
      if (width === 1440) {
        await other.hover();
        await expect(other.locator('.nav-icon-filled')).toHaveCSS('opacity', '1');
        await page.mouse.move(1, 1);
      }
      await other.focus();
      await expect(other.locator('.nav-icon-filled')).toHaveCSS('opacity', '1');
      const after = await icon.boundingBox();
      expect(after!.width).toBe(before!.width);
      expect(after!.height).toBe(before!.height);
      await page.locator('.marketing-header .brand').focus();
      await expect(other.locator('.nav-icon-filled')).toHaveCSS('opacity', '0');
    }
  }
});

test('owner photos appear with matching services and each viewer has its own URL', async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto('/services/?lang=en');
    for (const [id, count] of [
      ['boarding', 9],
      ['grooming', 7],
      ['drop-in', 2],
      ['dog-walking', 7],
    ] as const)
      await expect(page.locator(`#${id} .service-photo-gallery`)).toHaveAttribute(
        'data-photo-count',
        String(count),
      );
    for (const id of ['boarding', 'grooming', 'drop-in', 'dog-walking']) {
      const gallery = page.locator(`#${id} .service-photo-gallery`);
      for (const thumbnail of await gallery.locator('[data-photo-thumbnail]').all()) {
        await thumbnail.click();
        await expect
          .poll(() =>
            gallery
              .locator('.service-photo-current img')
              .evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
          )
          .toBe(true);
      }
      if (await gallery.locator('[data-photo-thumbnail]').count())
        await gallery.locator('[data-photo-thumbnail]').first().click();
    }
    const walking = await page
      .locator('#dog-walking [data-photo-thumbnail] img')
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('src')));
    expect(walking).toEqual([
      '/images/marketing/photos/walking/walking-01.webp',
      '/images/marketing/photos/walking/walking-02.webp',
      '/images/marketing/photos/walking/walking-03.webp',
      '/images/marketing/photos/walking/walking-04.webp',
      '/images/marketing/photos/walking/walking-05.webp',
      '/images/marketing/photos/walking/walking-06.webp',
      '/images/marketing/photos/walking/walking-07.webp',
    ]);
    const grooming = page.locator('#grooming .photo-open');
    await grooming.first().click();
    await expect(page.locator('.photo-dialog')).toHaveCount(1);
    await expect(page.locator('.photo-dialog img')).toHaveAttribute(
      'src',
      '/images/marketing/photos/pet-grooming/pet-grooming-01.webp',
    );
    expect(page.url()).toContain('photo-grooming');
    await page.reload();
    await expect(page.locator('.photo-dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await page.locator('#boarding .photo-open').first().click();
    await expect(page.locator('.photo-dialog')).toHaveCount(1);
    await expect(page.locator('.photo-dialog img')).toHaveAttribute(
      'src',
      '/images/marketing/photos/pet-boarding/pet-boarding-01.webp',
    );
    await page.keyboard.press('Escape');
    await page.goto('/spaces/?lang=zh');
    await expect(page.locator('.photo-gallery .photo-open')).toHaveCount(2);
    await expect(page.locator('.photo-gallery img').first()).toHaveAttribute(
      'src',
      '/images/marketing/photos/premises/premises-01.webp',
    );
    await page.goto('/about/?lang=zh');
    await expect(page.locator('.founder-introduction')).toContainText('Niu Niu');
    await expect(page.locator('.about-care-photo .service-photo-caption')).toContainText('Niu Niu');
    await expect(page.locator('.about-care-photo .service-photo-current img')).toHaveAttribute(
      'src',
      '/images/marketing/photos/groomer/groomer-niu-niu-01.webp',
    );
    await page.locator('.about-care-photo [data-photo-thumbnail="1"]').click();
    await expect(page.locator('.about-care-photo .service-photo-current img')).toHaveAttribute(
      'src',
      '/images/marketing/photos/groomer/groomer-niu-niu-02.webp',
    );
    await page.locator('.about-care-photo .service-photo-current').click();
    await expect(page.locator('.photo-dialog img')).toHaveAttribute(
      'src',
      '/images/marketing/photos/groomer/groomer-niu-niu-02.webp',
    );
    await page.keyboard.press('Escape');
    await page.goto('/academy/?lang=en');
    await expect(page.locator('.photo-open')).toHaveCount(0);
  }
});

test('services use borderless single-photo fades and preserve reduced-motion support', async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/services/?lang=en');
    const dividers = await page.locator('.service-guide-grid > article').evaluateAll((nodes) =>
      nodes.map((node) => ({
        before: getComputedStyle(node, '::before').content,
        after: getComputedStyle(node, '::after').content,
        border: getComputedStyle(node).borderTopWidth,
      })),
    );
    expect(
      dividers.every(
        (value) => value.before === 'none' && value.after === 'none' && value.border === '0px',
      ),
    ).toBe(true);
    const gallery = page.locator('#grooming .service-photo-gallery');
    const current = gallery.locator('.service-photo-current');
    await expect(gallery.locator('[data-photo-thumbnail]')).toHaveCount(7);
    await gallery.getByRole('button', { name: 'Next photos', exact: true }).click();
    await expect(current.locator('img')).toHaveAttribute(
      'src',
      '/images/marketing/photos/pet-grooming/pet-grooming-02.webp',
    );
    await expect(current).toHaveCSS('transition-duration', '0.28s, 0s');
    await expect(current).toHaveCSS('opacity', '1');
    await expect(gallery.locator('[data-photo-thumbnail="1"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const indicator = gallery.locator('.photo-preview-indicator');
    await expect(indicator).toHaveCSS('border-top-width', '2px');
    await expect(indicator).toHaveCSS('transition-duration', '0.22s, 0.22s, 0.22s');
    await expect
      .poll(async () => {
        const frame = await indicator.boundingBox();
        const thumbnail = await gallery.locator('[data-photo-thumbnail="1"]').boundingBox();
        return Math.abs(frame!.x + frame!.width / 2 - thumbnail!.x - thumbnail!.width / 2);
      })
      .toBeLessThan(1);
    await expect(current).toHaveCSS('transform', 'none');
    await gallery.getByRole('button', { name: 'Previous photos', exact: true }).click();
    await expect(current.locator('img')).toHaveAttribute(
      'src',
      '/images/marketing/photos/pet-grooming/pet-grooming-01.webp',
    );
    await gallery.locator('[data-photo-thumbnail="4"]').click();
    await expect(current.locator('img')).toHaveAttribute(
      'src',
      '/images/marketing/photos/pet-grooming/pet-grooming-05.webp',
    );
    await expect(current).toHaveCSS('opacity', '1');
    await current.click();
    await expect(page.locator('.photo-dialog img')).toHaveAttribute(
      'src',
      '/images/marketing/photos/pet-grooming/pet-grooming-05.webp',
    );
    await page.reload();
    await expect(page.locator('.photo-dialog img')).toHaveAttribute(
      'src',
      '/images/marketing/photos/pet-grooming/pet-grooming-05.webp',
    );
    await page.keyboard.press('Escape');
    await expect(gallery.locator('[data-photo-thumbnail="4"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await gallery.getByRole('button', { name: 'Next photos', exact: true }).click();
    await expect(current.locator('img')).toHaveAttribute(
      'src',
      '/images/marketing/photos/pet-grooming/pet-grooming-06.webp',
    );
    await expect(current).toHaveCSS('transition-duration', '0s');
    await expect(indicator).toHaveCSS('transition-duration', '0s');
    const image = page.locator('#boarding .service-photo-current img[data-inset]');
    await expect(image).toHaveCSS('object-fit', 'cover');
    await expect(image.locator('..')).toHaveCSS('border-top-width', '0px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  }
});

test('the Services page explains Grooming Academy training and links to the curriculum', async ({
  page,
}) => {
  await page.goto('/services/?lang=en#training');
  const academy = page.locator('#training');
  await expect(academy.getByRole('heading', { name: 'Grooming Academy' })).toBeVisible();
  await expect(academy.locator('.academy-service-highlights li')).toHaveText([
    'Video lessons',
    '300+ hours in person',
    'Hands-on practice',
  ]);
  await expect(academy).toContainText(/customers’ dogs/);
  await academy.getByRole('link', { name: 'Explore the Academy' }).click();
  await expect(page.getByRole('heading', { name: 'Sample curriculum' })).toBeVisible();
  await page.goto('/about/?lang=en#care-approach');
  await expect(page.locator('.care-approach-highlights h3')).toHaveText([
    'Familiar meals',
    'Favorite resting spots',
    'Calm greetings',
  ]);
});

test('academy illustrations reveal their details on desktop and phones', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/academy/?lang=en');
    const card = page.locator('.academy-online .academy-visual').nth(1);
    const control = card.locator('summary');
    await expect(control).toHaveAttribute('aria-label', /300 hours/);
    const before = await card.evaluate((node) => node.getBoundingClientRect().height);
    await control.hover();
    await expect(card.locator('p')).toBeVisible();
    await expect(card.locator('p')).toHaveCSS('width', '260px');
    await expect(card).toHaveCSS('background-color', 'rgb(255, 241, 230)');
    await expect(control).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    expect(await card.evaluate((node) => node.getBoundingClientRect().height)).toBe(before);
    await page.mouse.move(0, 0);
    await expect(card.locator('p')).toBeHidden();
    await control.focus();
    await page.keyboard.press('Enter');
    await expect(card.locator('p')).toBeVisible();
    await expect(card.locator('p')).toContainText('300 hours');
    expect(await card.evaluate((node) => node.getBoundingClientRect().height)).toBe(before);
    await expect(page.locator('.academy-syllabus .academy-visual')).toHaveCount(6);
    const cardSizes = await page
      .locator('.academy-syllabus .academy-visual summary')
      .evaluateAll((nodes) =>
        nodes.map((node) => ({
          width: node.getBoundingClientRect().width,
          height: node.getBoundingClientRect().height,
        })),
      );
    expect(
      cardSizes.every(
        (size) =>
          Math.abs(size.width - cardSizes[0].width) < 1 && size.height === cardSizes[0].height,
      ),
    ).toBe(true);
    await expect(page.locator('.academy-certificate img')).toBeVisible();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(control.locator('svg')).toHaveCSS('animation-name', 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('sample academy certificate follows sign-in and today’s local date', async ({ page }) => {
  await page.goto('/academy/?lang=en');
  const art = page.locator('.academy-certificate-personalization');
  await expect(art.locator('text').first()).toHaveText('You');
  const expectedDate = await page.evaluate(() =>
    new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(
      new Date(),
    ),
  );
  await expect(art.locator('text').nth(1)).toHaveText(expectedDate);
  await expect(art.locator('text').nth(2)).toHaveText(/^[A-Z0-9]{5}$/);
  await page.evaluate(async () => {
    // @ts-ignore Vite test-only modules.
    const { auth } = await import('/apps/web/src/auth-client.ts');
    if (auth.app.options.projectId !== 'demo-niu-niu' || auth.emulatorConfig?.port !== 9099)
      throw Error('Demo only');
    // @ts-ignore Vite test-only modules.
    const { GoogleAuthProvider, signInWithCredential } =
      await import('/tests/helpers/browser-auth.ts');
    const email = `academy-test-${Date.now()}@example.test`;
    const token =
      [
        { alg: 'none', typ: 'JWT' },
        {
          iss: 'https://accounts.google.com',
          aud: 'demo-test',
          sub: email,
          email,
          email_verified: true,
          name: 'Taylor Example',
        },
      ]
        .map((value) =>
          btoa(JSON.stringify(value)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', ''),
        )
        .join('.') + '.';
    await signInWithCredential(auth, GoogleAuthProvider.credential(token));
  });
  await expect(art.locator('text').first()).toHaveText('Taylor Example');
  await page.reload();
  await expect(art.locator('text').first()).toHaveText('Taylor Example');
  await page.evaluate(async () => {
    // @ts-ignore Vite test-only module.
    const { auth } = await import('/apps/web/src/auth-client.ts');
    await auth.currentUser!.delete();
  });
  await expect(art.locator('text').first()).toHaveText('You');
});

test('both Bay Area service locations appear below the Our Spaces gallery', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/spaces/?lang=en#locations');
    const locations = page.locator('#space-gallery + #locations');
    const map = locations.getByRole('figure', { name: 'Illustrated San Francisco Bay Area map' });
    await expect(map.getByRole('link', { name: /Fremont\s*Grooming/ })).toHaveAttribute(
      'href',
      '/services/?lang=en#grooming',
    );
    await expect(map.getByRole('link', { name: /San Jose\s*Boarding/ })).toHaveAttribute(
      'href',
      '/services/?lang=en#boarding',
    );
    const pin = map.getByRole('button', { name: 'Fremont · Grooming & Academy' });
    const dropdown = page.locator('#bay-location-1');
    await expect(dropdown).toBeHidden();
    await pin.hover();
    await expect(pin).toHaveAttribute('aria-expanded', 'true');
    await dropdown.getByRole('link').hover();
    await expect(dropdown).toBeVisible();
    await page.mouse.move(0, 0);
    await expect(dropdown).toBeHidden();
    await pin.focus();
    await pin.press('Enter');
    await expect(dropdown.getByRole('link')).toHaveAttribute('href', '/services/?lang=en#grooming');
    await page.keyboard.press('Tab');
    await expect(dropdown.getByRole('link')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dropdown).toBeHidden();
    await expect(pin).toBeFocused();
  }
});
