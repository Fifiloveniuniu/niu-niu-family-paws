import { test, expect, type Page } from '@playwright/test';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import assets from '../../packages/brand/marketing-assets.json' with { type: 'json' };
import copy from '../../packages/brand/marketing-copy.json' with { type: 'json' };
import inventory from '../../packages/brand/marketing-color-inventory.json' with { type: 'json' };
import tokens from '../../packages/brand/marketing-tokens.json' with { type: 'json' };
import { mkdir } from 'node:fs/promises';
import firebase from '../../firebase.json' with { type: 'json' };
test.use({
  trace: { mode: 'retain-on-failure', screenshots: false, snapshots: false, sources: false },
});
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
const fixture = initializeApp({ projectId: 'demo-niu-niu' }, 'marketing-brand-review');
const auth = getAuth(fixture);
let uid = '';
const email = `marketing-review-${Date.now()}@example.test`;
test.beforeAll(async () => {
  const user = await auth.createUser({ email, emailVerified: true });
  uid = user.uid;
  await auth.setCustomUserClaims(uid, { admin: true });
  await mkdir('docs/review/marketing-system', { recursive: true });
});
test.afterAll(async () => {
  if (uid) await auth.deleteUser(uid);
  await deleteApp(fixture);
});
async function sign(page: Page) {
  await page.goto('/app/branding/guide/?lang=en');
  await page.evaluate(async (email) => {
    // @ts-ignore Vite local-only helper.
    const { auth } = await import('/apps/web/src/auth-client.ts');
    if (auth.app.options.projectId !== 'demo-niu-niu' || auth.emulatorConfig?.port !== 9099)
      throw Error('Demo only');
    // @ts-ignore Vite local-only helper.
    const { GoogleAuthProvider, signInWithCredential } =
      await import('/tests/helpers/browser-auth.ts');
    const token =
      [
        { alg: 'none', typ: 'JWT' },
        {
          iss: 'https://accounts.google.com',
          aud: 'demo-test',
          sub: email,
          email,
          email_verified: true,
          name: '[TEST] Marketing design review',
        },
      ]
        .map((value) =>
          btoa(JSON.stringify(value)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', ''),
        )
        .join('.') + '.';
    await signInWithCredential(auth, GoogleAuthProvider.credential(token));
  }, email);
}
test('complete localized guide and every editable website asset render on desktop and phone', async ({
  page,
}) => {
  test.setTimeout(300_000);
  await sign(page);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const lang of ['en', 'zh', 'es', 'tl', 'vi', 'ko'] as const) {
      await page.goto(`/app/branding/guide/?lang=${lang}`);
      const guide = page.locator('.brand-doc-article');
      await expect(
        guide.getByRole('heading', { name: copy[lang].overview, exact: true }),
      ).toBeVisible();
      for (const topic of [
        'colors',
        'typography',
        'layout',
        'geometry',
        'spacing',
        'components',
        'calculator',
        'pages',
        'imagery',
        'logo',
        'print',
      ]) {
        await page.goto(`/app/branding/guide/${topic}/?lang=${lang}`);
        await expect(page.locator('.brand-doc-sidebar a[aria-current=page]')).toHaveCount(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        if (topic === 'colors') {
          const swatches = page.locator('.marketing-palette').first();
          await expect(swatches.locator('code')).toHaveCount(
            new Set([
              ...Object.values(tokens.colors),
              ...Object.values(tokens.brandPalette),
              ...Object.values(tokens.webPalette),
              ...inventory,
            ]).size,
          );
          await expect(swatches.locator('span').first()).toHaveCSS('width', '80px');
          await expect(swatches.locator('span').first()).toHaveCSS('height', '40px');
        }
        if (topic === 'typography')
          await expect(page.locator('.branding-font-card')).toHaveCount(12);
        if (topic === 'pages')
          await expect(guide.locator('.marketing-guide-table tbody tr')).toHaveCount(10);
        if (lang === 'en' && ['colors', 'components', 'imagery'].includes(topic))
          await page.screenshot({
            path: `docs/review/marketing-system/${topic}-${width}.png`,
            fullPage: true,
          });
      }
    }
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/app/branding/guide/colors/?lang=en');
  const firstGroup = page.locator('.brand-doc-sidebar nav section').first();
  await expect(firstGroup.locator('a')).toHaveCount(8);
  const links = await firstGroup.locator('a').evaluateAll((nodes) =>
    nodes.map((node) => {
      const b = node.getBoundingClientRect();
      return { top: b.top, bottom: b.bottom };
    }),
  );
  expect(links[1].top - links[0].bottom).toBe(6);
  const gap = await page.locator('.brand-documentation').evaluate((root) => {
    const sidebar = root.querySelector('.brand-doc-sidebar')!.getBoundingClientRect();
    const article = root.querySelector('.brand-doc-article')!.getBoundingClientRect();
    return article.left - sidebar.right;
  });
  expect(gap).toBe(24);
  expect(
    await page
      .locator('.brand-doc-article')
      .evaluate((node) => parseFloat(getComputedStyle(node).paddingLeft)),
  ).toBeGreaterThanOrEqual(16);
  await page.goto('/app/branding/assets/?lang=en');
  for (const path of Object.values(assets)) {
    const img = page.locator(`.branding-asset img[src="${path}"]`);
    await expect(img).toHaveCount(1);
    await expect
      .poll(() => img.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0))
      .toBe(true);
    const response = await page.request.get(path);
    expect(response.status()).toBe(200);
    const source = await response.text();
    expect(source).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(source).not.toContain('href="/images/');
  }
  const asset = page
    .locator(`.branding-asset`)
    .filter({ has: page.locator(`img[src="${assets.hero}"]`) });
  await asset.locator('button').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const download = page.waitForEvent('download');
  await page
    .getByRole('dialog')
    .getByRole('link', { name: /Download/ })
    .click();
  expect((await download).suggestedFilename()).toBe('hero.svg');
});

test('all public pages use shared readable typography and responsive composition', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    for (const lang of ['en', 'zh', 'es', 'tl', 'vi', 'ko']) {
      for (const route of [
        'home',
        'services',
        'about',
        'pricing',
        'faqs',
        'spaces',
        'academy',
        'contact',
        '404',
      ]) {
        await page.goto(`/${route}/?lang=${lang}`);
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('main h1')).toHaveCount(1);
        await expect(page.locator('main')).toHaveCSS('font-family', /system|Segoe UI/);
        await expect(page.locator('main h1')).toHaveCSS('font-family', /system|Segoe UI/);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          `${route}/${lang}/${width}`,
        ).toBe(true);
        expect(await page.locator('main').innerText()).not.toMatch(/undefined|ui\.marketing/);
        if (lang === 'en' && width !== 320)
          await page.screenshot({
            path: `docs/review/marketing-system/${route}-${width}.png`,
            fullPage: route !== 'home',
          });
      }
    }
  }
  expect(errors).toEqual([]);
});

test('quote typography is documented in every language without crowding the guide', async ({
  page,
}) => {
  await sign(page);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const lang of ['en', 'zh', 'es', 'tl', 'vi', 'ko']) {
      await page.goto(`/app/branding/guide/typography/?lang=${lang}`);
      const specimens = page.locator('.marketing-guide-type figure');
      await expect(specimens).toHaveCount(4);
      await expect(specimens.last().locator('p')).toHaveCSS('font-family', /Paws Caveat/);
      await expect(specimens.last().locator('figcaption')).not.toContainText('ui.');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
  }
});

test('administrator discovery previews, analytics and Paw Party remain usable on desktop and phones', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await sign(page);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/app/branding/discovery/?lang=en');
    await expect(page.getByRole('heading', { name: 'Search & AI', exact: true })).toBeVisible();
    await expect(page.locator('.google-result')).toBeVisible();
    await page.locator('.discovery-selectors').getByRole('combobox').nth(2).click();
    await page.getByRole('option', { name: 'ChatGPT', exact: true }).click();
    await expect(page.locator('.ai-result')).toBeVisible();
    await expect(page.locator('.discovery-admin')).toContainText('does not run a live search');
    await page.getByRole('button', { name: 'Edit settings', exact: true }).click();
    await expect(page.locator('dialog')).toBeVisible();
    await page.getByLabel('Search title', { exact: true }).fill('Draft preview title');
    await expect(page.locator('.ai-result h3')).toHaveText('Draft preview title');
    await page.evaluate(() => window.dispatchEvent(new Event('family-paws:service-unavailable')));
    await expect(page.locator('[data-error-code="500"]')).toBeVisible();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await page.locator('.error-actions button').click();
    await expect(page.locator('[data-error-code="500"]')).toHaveCount(0);
    await expect(page.getByLabel('Search title', { exact: true })).toHaveValue(
      'Draft preview title',
    );

    page.once('dialog', (dialog) => dialog.accept());
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.goto('/app/metrics/?metricsTab=analytics&lang=en');
    await expect(page.locator('.site-analytics-panel')).toBeVisible();
    await expect(page.locator('.site-analytics-panel .business-metric').first()).toBeVisible();
    const analytics = page.locator('.site-analytics-panel');
    const scopes = analytics.getByRole('group', { name: 'Traffic source view' });
    await scopes.getByRole('button', { name: 'Marketing site' }).click();
    await expect(analytics.getByText('Marketing page views', { exact: true })).toBeVisible();
    await expect(analytics.getByText('App page views', { exact: true })).toHaveCount(0);
    const acquisition = analytics.getByRole('table', {
      name: 'Acquisition and interest by source',
    });
    await expect(
      acquisition.getByRole('columnheader', { name: 'Pricing page views' }),
    ).toBeVisible();
    expect(
      await acquisition.evaluate((table) => table.parentElement!.getBoundingClientRect().right),
    ).toBeLessThanOrEqual(width + 1);
    await scopes.getByRole('button', { name: 'App', exact: true }).click();
    await expect(analytics.getByText('App page views', { exact: true })).toBeVisible();
    await expect(analytics.getByText('Marketing page views', { exact: true })).toHaveCount(0);
    await scopes.getByRole('button', { name: 'Combined' }).click();
    await expect(analytics.getByText('Marketing page views', { exact: true })).toBeVisible();
    await expect(analytics.getByText('App page views', { exact: true })).toBeVisible();
    await page.goto('/app/branding/cards/pawparty/?lang=en');
    const card = page.locator('[data-card-design="pawparty"]');
    await expect(card).toBeVisible();
    await expect(card.locator('svg').first().locator('image[data-card-illustration]')).toHaveCount(
      4,
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await card.screenshot({ path: `docs/review/marketing-system/pawparty-${width}.png` });
  }
});

test('Paw Party keeps text, artwork and QR fully inside both faces in all six languages', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await sign(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const lang of ['en', 'zh', 'es', 'tl', 'vi', 'ko']) {
    await page.goto('/app/branding/cards/pawparty/?lang=' + lang);
    const card = page.locator('[data-card-design="pawparty"]');
    await expect(card.locator('svg').first()).toBeVisible();
    await expect(card.locator('[data-card-element="frontBackground"]')).toHaveAttribute(
      'fill',
      '#ffffff',
    );
    await expect(card.locator('[data-card-element="backBackground"]')).toHaveAttribute(
      'fill',
      '#ffffff',
    );
    await expect(card.locator('[data-card-element="frontName"] text').first()).toHaveAttribute(
      'fill',
      '#ad426d',
    );
    await expect(card.locator('[data-card-service]')).toHaveCount(0);
    for (const id of ['boarding', 'drop-in', 'walking', 'grooming']) {
      const caption = card.locator(`[data-card-element="service-caption-${id}"]`);
      await expect(caption).toBeVisible();
      await expect(caption).toHaveText(/\S/);
    }
    await expect(card.locator('[data-card-service="academy"]')).toHaveCount(0);
    await expect(card.locator('[data-card-illustration="academyPup"]')).toHaveCount(0);
    for (const asset of ['pet_boarding_09', 'dog1', 'walking_05', 'dog3'])
      await expect(card.locator(`[data-card-illustration="${asset}"]`)).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    const header = await card
      .locator('svg')
      .first()
      .evaluate((svg) => {
        const logo = (
          svg.querySelector('[data-card-element="logo"]') as SVGGraphicsElement
        ).getBBox();
        const titles = [
          ...svg.querySelectorAll(
            '[data-card-element="frontName"], [data-card-element="frontSuffix"]',
          ),
        ].map((node) => (node as SVGGraphicsElement).getBBox());
        const left = Math.min(...titles.map((r) => r.x));
        const top = Math.min(...titles.map((r) => r.y));
        const bottom = Math.max(...titles.map((r) => r.y + r.height));
        return {
          gap: left - logo.x - logo.width,
          centers: Math.abs((top + bottom) / 2 - logo.y - logo.height / 2),
        };
      });
    expect(header.gap, lang + ': compact header gap').toBeGreaterThan(20);
    expect(header.gap, lang + ': compact header gap').toBeLessThan(160);
    expect(header.centers, lang + ': aligned header centers').toBeLessThan(8);
    const bounds = await card.locator('svg').evaluateAll((nodes) =>
      nodes.flatMap((svg) =>
        [...svg.querySelectorAll('text,image')].map((node) => {
          const clipId = node.getAttribute('clip-path')?.match(/^url\(#(.+)\)$/)?.[1];
          const clipRect = clipId && svg.querySelector(`#${CSS.escape(clipId)} > rect`);
          const r = ((clipRect || node) as SVGGraphicsElement).getBBox();
          return {
            text: node.textContent,
            x: r.x,
            y: r.y,
            right: r.x + r.width,
            bottom: r.y + r.height,
          };
        }),
      ),
    );
    for (const item of bounds) {
      expect(item.x, lang + ': ' + item.text).toBeGreaterThanOrEqual(10);
      expect(item.y, lang + ': ' + item.text).toBeGreaterThanOrEqual(10);
      expect(item.right, lang + ': ' + item.text).toBeLessThanOrEqual(1040);
      expect(item.bottom, lang + ': ' + item.text).toBeLessThanOrEqual(590);
    }
    await card.screenshot({
      path: `docs/review/marketing-system/pawparty-${lang}-print-review.png`,
    });
  }
});

test('administrator can configure estimate tax without writing business data during review', async ({
  page,
}) => {
  await sign(page);
  let saved: Record<string, any> | undefined;
  await page.route('**/api/pricing', async (route) => {
    if (route.request().method() !== 'POST' && route.request().method() !== 'PUT')
      return route.continue();
    saved = route.request().postDataJSON();
    await route.fulfill({
      json: { ...saved, version: Number(saved!.version) + 1, updatedAt: new Date().toISOString() },
    });
  });
  await page.goto('/app/pricing/?lang=en');
  await page.getByRole('button', { name: 'Holidays & tax', exact: true }).click();
  const dialog = page.locator('dialog');
  const calendar = dialog.getByRole('combobox', { name: 'Holiday calendar', exact: true });
  await expect(dialog.locator('.holiday-calendar-group')).toHaveCount(1);
  for (const country of ['United States', 'China', 'India', 'South Korea', 'Vietnam', 'Mexico']) {
    await calendar.click();
    await page.getByRole('option', { name: country, exact: true }).click();
    await expect(dialog.getByRole('region', { name: country, exact: true })).toBeVisible();
  }
  await mkdir('docs/review/holiday-calendar-dropdown', { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: 'docs/review/holiday-calendar-dropdown/desktop.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await calendar.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/review/holiday-calendar-dropdown/phone.png' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await dialog
    .getByRole('region', { name: 'Mexico', exact: true })
    .getByRole('checkbox', { name: 'Constitution Day (Mexico) 2026-02-05', exact: true })
    .check();
  await calendar.click();
  await page.getByRole('option', { name: 'United States', exact: true }).click();
  await calendar.click();
  await page.getByRole('option', { name: 'Mexico', exact: true }).click();
  await expect(
    dialog.getByRole('checkbox', { name: 'Constitution Day (Mexico) 2026-02-05', exact: true }),
  ).toBeChecked();
  await dialog.getByRole('checkbox', { name: 'The tax policy is confirmed', exact: true }).check();
  await dialog.getByLabel('Tax rate (%)', { exact: true }).fill('9.375');
  await dialog.locator('.estimate-tax-settings fieldset input[type=checkbox]').first().check();
  await dialog.getByRole('button', { name: 'Save changes', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect(saved!.estimateTax).toMatchObject({ percent: 9.375, included: false, rounding: 'floor' });
  expect(saved!.estimateTax.taxableRateIds).toHaveLength(1);
  expect(saved!.holidays).toContain('2026-02-05');
  expect(saved!.holidays).not.toContain('2026-02-02');
});

test('Jewish calendar shows major Diaspora dates without enabling them automatically', async ({
  page,
}) => {
  await sign(page);
  await page.goto('/app/pricing/?lang=en');
  await page.getByRole('button', { name: 'Holidays & tax', exact: true }).click();
  const dialog = page.locator('dialog');
  const year = dialog.getByRole('combobox', { name: 'Year', exact: true });
  await year.click();
  await page.getByRole('option', { name: '2026', exact: true }).click();
  const calendar = dialog.getByRole('combobox', { name: 'Holiday calendar', exact: true });
  await calendar.click();
  await page.getByRole('option', { name: 'Jewish holidays', exact: true }).click();
  const jewish = dialog.getByRole('region', { name: 'Jewish holidays', exact: true });
  await expect(jewish).toContainText('Diaspora calendar');
  await expect(jewish.getByRole('link', { name: /Hebcal/ })).toHaveAttribute(
    'href',
    'https://www.hebcal.com/',
  );
  const purim = jewish.getByRole('checkbox', { name: 'Purim 2026-03-03', exact: true });
  await expect(purim).not.toBeChecked();
  await page.setViewportSize({ width: 1440, height: 900 });
  await calendar.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/review/jewish-holidays/desktop.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await calendar.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'docs/review/jewish-holidays/phone.png' });
  await purim.check();
  await calendar.click();
  await page.getByRole('option', { name: 'United States', exact: true }).click();
  await calendar.click();
  await page.getByRole('option', { name: 'Jewish holidays', exact: true }).click();
  await expect(purim).toBeChecked();
});

test('shared social copy follows the selected language and channel', async ({ page }) => {
  await sign(page);
  await page.getByRole('tab', { name: 'Social posts', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/branding\/social\//);
  await page.getByRole('textbox', { name: 'Shared caption' }).fill('Book a care visit.');
  const preview = page.getByRole('article', { name: 'Social posts' });
  await expect(preview).toContainText('Book a care visit.');
  await page.getByRole('combobox', { name: 'Preview channel' }).selectOption('tiktok');
  await expect(preview).toContainText('Book a care visit.');
  await expect(preview.getByRole('link')).toHaveAttribute(
    'href',
    '/pricing/?lang=en&utm_source=tiktok',
  );
  await page.getByRole('combobox', { name: 'Post language' }).selectOption('zh');
  await page.getByRole('textbox', { name: 'Shared caption' }).fill('预约宠物照护。');
  await expect(preview).toContainText('预约宠物照护。');
  await expect(preview.getByRole('link')).toHaveAttribute(
    'href',
    '/pricing/?lang=zh&utm_source=tiktok',
  );
  await page.setViewportSize({ width: 390, height: 900 });
  await expect(preview).toBeVisible();
  expect(
    await preview.evaluate((element) => element.getBoundingClientRect().right),
  ).toBeLessThanOrEqual(391);
});

test('plays the same promotional video in multiple channel frames', async ({ page }) => {
  await sign(page);
  await page.goto('/app/branding/social/?lang=en');
  await expect(page.getByLabel('Choose a photo or promotional video')).toBeVisible();
  const hostingPolicy = firebase.hosting.headers
    .flatMap(({ headers }) => headers)
    .find(({ key }) => key === 'Content-Security-Policy')!.value;
  await page.evaluate(
    (policy) => {
      const meta = document.createElement('meta');
      meta.httpEquiv = 'Content-Security-Policy';
      meta.content = policy;
      document.head.append(meta);
    },
    hostingPolicy
      .split('; ')
      .filter((rule) => /^(img-src|media-src) /.test(rule))
      .join('; '),
  );
  const bytes = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 54;
    const context = canvas.getContext('2d')!;
    const stream = canvas.captureStream(20);
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const recording = new Promise<Blob>((resolve) => {
      recorder.ondataavailable = ({ data }) => resolve(data);
    });
    recorder.start();
    for (const color of ['#49766d', '#f9d8b9', '#49766d', '#f9d8b9']) {
      context.fillStyle = color;
      context.fillRect(0, 0, canvas.width, canvas.height);
      await new Promise((resolve) => setTimeout(resolve, 70));
    }
    recorder.stop();
    const data = await recording;
    stream.getTracks().forEach((track) => track.stop());
    return [...new Uint8Array(await data.arrayBuffer())];
  });
  await page.getByLabel('Choose a photo or promotional video').setInputFiles({
    name: 'preview.webm',
    mimeType: 'video/webm',
    buffer: Buffer.from(bytes),
  });
  const video = page.locator('video[aria-label="preview.webm"]');
  await expect(video).toHaveAttribute('controls', '');
  await video.evaluate((element: HTMLVideoElement) => {
    element.muted = true;
    return element.play();
  });
  await expect
    .poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime))
    .toBeGreaterThan(0);
  const source = await video.getAttribute('src');
  await page.getByRole('combobox', { name: 'Preview channel' }).selectOption('tiktok');
  await expect(video).toHaveAttribute('src', source!);
  await expect(page.locator('.social-post-media')).toHaveCSS('aspect-ratio', '9 / 16');
  await page.getByRole('combobox', { name: 'Preview aspect ratio' }).selectOption('1 / 1');
  await expect(page.locator('.social-post-media')).toHaveCSS('aspect-ratio', '1 / 1');
  await page.getByRole('button', { name: 'Remove media' }).click();
  await expect(video).toHaveCount(0);
  await page.getByLabel('Choose a photo or promotional video').setInputFiles({
    name: 'preview.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWZkAAAAASUVORK5CYII=',
      'base64',
    ),
  });
  await expect
    .poll(() =>
      page
        .getByRole('img', { name: 'preview.png' })
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBe(1);
});
