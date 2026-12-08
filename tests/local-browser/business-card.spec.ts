import { test, expect, type Page } from '@playwright/test';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import business from '../../packages/brand/business.json' with { type: 'json' };
import en from '../../apps/web/src/locales/en.json' with { type: 'json' };
import zh from '../../apps/web/src/locales/zh.json' with { type: 'json' };
import es from '../../apps/web/src/locales/es.json' with { type: 'json' };
import tl from '../../apps/web/src/locales/tl.json' with { type: 'json' };
import vi from '../../apps/web/src/locales/vi.json' with { type: 'json' };
import ko from '../../apps/web/src/locales/ko.json' with { type: 'json' };
import siteAssets from '../../packages/brand/marketing-assets.json' with { type: 'json' };
import fonts from '../../packages/brand/fonts.json' with { type: 'json' };
import { cardDesigns } from '../../packages/brand/card-designs.mjs';
import { cardIcons } from '../../packages/brand/card-icons.mjs';
const vectorCount =
  Object.keys(siteAssets).length +
  Object.keys(cardIcons).length +
  Object.values(cardDesigns).reduce((n, d) => n + Number(!!d.artwork) + Number(!!d.backArtwork), 0);
const catalogs = { en, zh, es, tl, vi, ko };

import { cardStyles, getCardElements } from '../../packages/brand/render-card.mjs';
import { unzipSync, strFromU8 } from 'fflate';
import { PDFDocument } from 'pdf-lib';
import sharp from 'sharp';
import jsQR from 'jsqr';
import { readFile, mkdir } from 'node:fs/promises';

test.use({
  trace: { mode: 'retain-on-failure', screenshots: false, snapshots: false, sources: false },
});

process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
const fixture = initializeApp({ projectId: 'demo-niu-niu' }, 'branding-browser-review');
const auth = getAuth(fixture);
const suffix = Date.now().toString(36);
const identities = {
  admin: `branding-admin-${suffix}@example.test`,
  customer: `branding-customer-${suffix}@example.test`,
  employee: `branding-employee-${suffix}@example.test`,
};
const uids: string[] = [];
test.beforeAll(async () => {
  for (const [role, email] of Object.entries(identities)) {
    const user = await auth.createUser({ email, emailVerified: true });
    uids.push(user.uid);
    if (role !== 'customer') await auth.setCustomUserClaims(user.uid, { [role]: true });
  }
});
test.afterAll(async () => {
  await Promise.all(uids.map((uid) => auth.deleteUser(uid)));
  await deleteApp(fixture);
});
async function sign(page: Page, email: string) {
  await page.goto('/app/branding/?lang=en');
  await page.evaluate(async (email) => {
    // @ts-ignore Local Vite module.
    const { auth } = await import('/apps/web/src/auth-client.ts');
    if (auth.app.options.projectId !== 'demo-niu-niu' || auth.emulatorConfig?.port !== 9099)
      throw Error('Demo only');
    // @ts-ignore Local Vite helper.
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
          name: '[TEST] Branding review',
        },
      ]
        .map((value) =>
          btoa(JSON.stringify(value)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', ''),
        )
        .join('.') + '.';
    await signInWithCredential(auth, GoogleAuthProvider.credential(token));
  }, email);
}
for (const width of [1440, 390, 320]) {
  test(`administrator reviews the complete card gallery at ${width}px`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await sign(page, identities.admin);
    await expect(page.locator('[data-card-design]')).toHaveCount(cardStyles.length);
    await expect(
      page.getByRole('button', { name: 'Rank & manage cards', exact: true }),
    ).toHaveCount(0);
    await expect(page.getByRole('combobox', { name: 'Card style', exact: true })).toHaveCount(0);
    await expect(page.locator('.branding-card-face > svg')).toHaveCount(cardStyles.length * 2);
    await expect(page.locator('.branding-card-grid img')).toHaveCount(0);
    await expect(page.locator('.branding-card-face > svg').first()).toHaveCSS('width', '336px');
    await expect(page.locator('.branding-card-face > svg').first()).toHaveCSS('height', '192px');
    await expect(page.getByRole('button', { name: 'Download front SVG', exact: true })).toHaveCount(
      0,
    );
    await expect(page.getByRole('button', { name: 'Download back SVG', exact: true })).toHaveCount(
      0,
    );
    if (width < 1000) await page.locator('.marketing-menu-toggle').click();
    await expect(page.getByRole('link', { name: 'Branding', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    if (width < 1000) await page.locator('.marketing-menu-toggle').click();
    const trigger = page
      .locator('[data-card-design]')
      .first()
      .getByRole('button', { name: en['ui.branding.downloadBoth'], exact: true });
    await expect(
      page.getByRole('menu', { name: en['ui.branding.downloadFormat'], exact: true }),
    ).toHaveCount(0);
    await trigger.hover();
    await expect(
      page.getByRole('menu', { name: en['ui.branding.downloadFormat'], exact: true }),
    ).toHaveCount(0);
    await trigger.click();
    await expect(
      page.getByRole('menuitem', { name: en['ui.branding.formatpdf'], exact: true }),
    ).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(
      page.getByRole('menuitem', { name: en['ui.branding.formatpng'], exact: true }),
    ).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(
      page.getByRole('menu', { name: en['ui.branding.downloadFormat'], exact: true }),
    ).toHaveCount(0);
    for (const [language, catalog] of Object.entries(catalogs)) {
      await page.goto('/app/branding/?lang=' + language);
      await expect(page.locator('[data-card-design]')).toHaveCount(cardStyles.length);
      await page.evaluate(() => document.fonts.ready);
      const problems = await page.evaluate(
        async (rowIds: string[]) => {
          const issues: string[] = [];
          const ids = [...document.querySelectorAll('.branding-design-gallery [id]')].map(
            (n) => n.id,
          );
          if (new Set(ids).size !== ids.length) issues.push('duplicate SVG identifiers');
          for (const text of document.querySelectorAll<SVGTextElement>(
            '.branding-card-face > svg text',
          )) {
            const b = text.getBBox();
            if (b.x < 35 || b.y < 30 || b.x + b.width > 1015 || b.y + b.height > 570)
              issues.push(
                text.closest('[data-card-design]')?.getAttribute('data-card-design') +
                  ': ' +
                  text.textContent,
              );
          }
          for (const face of document.querySelectorAll<SVGSVGElement>(
            '.branding-card-face > svg',
          )) {
            const logo = face.querySelector<SVGGElement>('[data-card-element="logo"]');
            if (!logo) continue;
            const rim = logo.querySelector<SVGCircleElement>(':scope > circle:last-child')!;
            const bounds = rim.getBBox();
            const id = face.getAttribute('data-card-style');
            const mark = rim.getBoundingClientRect();
            const reference = [
              'feline',
              'bubblebath',
              'brushwork',
              'pocket',
              'gallery',
              'bowtie',
              'wavelet',
            ].includes(id ?? '')
              ? face.querySelector('[data-card-illustration]')
              : id === 'atelier'
                ? face.querySelector('[data-card-artwork] rect')
                : ['halo', 'cloudnine'].includes(id ?? '')
                  ? face
                  : null;
            if (reference) {
              const target = reference.getBoundingClientRect();
              const horizontal = id === 'brushwork' || id === 'bowtie';
              const delta = horizontal
                ? (mark.left + mark.right - target.left - target.right) / 2
                : (mark.top + mark.bottom - target.top - target.bottom) / 2;
              if (Math.abs(delta) > 1)
                issues.push(
                  id +
                    ': logo misses requested ' +
                    (horizontal ? 'horizontal' : 'vertical') +
                    ' center',
                );
            }
            if (
              ['honey', 'folded', 'gingham', 'pebble', 'brushwork', 'scallop'].includes(id ?? '')
            ) {
              const graphic = face
                .querySelector(
                  id === 'folded'
                    ? '[data-card-artwork]'
                    : id === 'scallop'
                      ? '[data-card-artwork] rect'
                      : '[data-card-illustration]',
                )!
                .getBoundingClientRect();
              const icons = face
                .querySelector('[data-card-element="services"]')!
                .getBoundingClientRect();
              if (
                ['honey', 'folded'].includes(id ?? '') &&
                Math.abs((mark.left + mark.right - graphic.left - graphic.right) / 2) > 1
              )
                issues.push(id + ': logo misses graphic horizontal center');
              if (Math.abs((icons.top + icons.bottom - graphic.top - graphic.bottom) / 2) > 1)
                issues.push(id + ': icons miss graphic vertical center');
            }
            if (id === 'halo') {
              const context = document.createElement('canvas').getContext('2d')!;
              const ink = [
                ...face.querySelectorAll<SVGTextElement>(
                  '[data-card-element="frontName"] text, [data-card-element="frontSuffix"] text',
                ),
              ].map((node) => {
                context.font = `${node.getAttribute('font-weight')} ${node.getAttribute('font-size')}px ${node.getAttribute('font-family')}`;
                const metrics = context.measureText(node.textContent ?? '');
                const baseline = Number(node.getAttribute('y'));
                return {
                  top: baseline - metrics.actualBoundingBoxAscent,
                  bottom: baseline + metrics.actualBoundingBoxDescent,
                };
              });
              const center =
                (Math.min(...ink.map((b) => b.top)) + Math.max(...ink.map((b) => b.bottom))) / 2;
              if (Math.abs(center - Number(rim.getAttribute('cy'))) > 1)
                issues.push('halo: title ink misses logo vertical center');
            }
            if (
              bounds.x < 35 ||
              bounds.y < 30 ||
              bounds.x + bounds.width > 1015 ||
              bounds.y + bounds.height > 570
            )
              issues.push(id + ': logo outside print margins');
            for (const element of face.querySelectorAll<SVGGraphicsElement>(
              '[data-card-element="frontName"], [data-card-element="frontSuffix"], [data-card-service]',
            )) {
              const a = rim.getBoundingClientRect();
              const b = element.getBoundingClientRect();
              if (
                Math.min(a.right, b.right) > Math.max(a.left, b.left) &&
                Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top)
              )
                issues.push(
                  id +
                    ': logo overlaps ' +
                    (element.getAttribute('data-card-element') ??
                      element.getAttribute('data-card-service')),
                );
            }
          }
          for (const id of rowIds) {
            const back = document.querySelector(
              `[data-card-design="${id}"] .branding-card-grid > figure:last-child svg`,
            )!;
            const qr = back.querySelector('[data-card-element="qr"]')!.getBoundingClientRect();
            const imageNode = back.querySelector<SVGImageElement>('[data-card-illustration]');
            let left: number, right: number;
            if (imageNode) {
              const image = new Image();
              image.src = imageNode.getAttribute('href')!;
              await image.decode();
              const canvas = document.createElement('canvas');
              canvas.width = image.naturalWidth;
              canvas.height = image.naturalHeight;
              const context = canvas.getContext('2d')!;
              context.drawImage(image, 0, 0);
              const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
              let min = canvas.width,
                max = 0;
              for (let y = 0; y < canvas.height; y++)
                for (let x = 0; x < canvas.width; x++)
                  if (pixels[(y * canvas.width + x) * 4 + 3] > 16) {
                    min = Math.min(min, x);
                    max = Math.max(max, x);
                  }
              const frame = imageNode.getBoundingClientRect();
              const scale = Math.min(frame.width / canvas.width, frame.height / canvas.height);
              left = frame.left + (frame.width - canvas.width * scale) / 2 + min * scale;
              right = left + (max - min + 1) * scale;
            } else {
              const art = back.querySelector('[data-card-back-artwork]')!.getBoundingClientRect();
              left = art.left;
              right = art.right;
            }
            const face = back.getBoundingClientRect();
            const center = (Math.min(left, qr.left) + Math.max(right, qr.right)) / 2;
            if (Math.abs(center - (face.left + face.right) / 2) > 1)
              issues.push(id + ': back QR/art row misses horizontal center');
          }
          for (const id of ['gallery', 'wavelet']) {
            const front = document.querySelector(
              `[data-card-design="${id}"] .branding-card-face > svg`,
            )!;
            const icons = front
              .querySelector('[data-card-element="services"]')!
              .getBoundingClientRect();
            const face = front.getBoundingClientRect();
            if (Math.abs((icons.left + icons.right - face.left - face.right) / 2) > 1)
              issues.push(id + ': icon row misses card horizontal center');
          }
          const foldedBack = document.querySelector(
            '[data-card-design="folded"] .branding-card-grid > figure:last-child .branding-card-face > svg',
          );
          if (foldedBack) {
            const card = foldedBack.getBoundingClientRect();
            const parts = [
              ...foldedBack.querySelectorAll(
                '[data-card-back-artwork], [data-card-element="wechatIcon"], [data-card-element="phoneIcon"], [data-card-element="wechatValue"], [data-card-element="phoneValue"]',
              ),
            ].map((n) => n.getBoundingClientRect());
            if (parts.length !== 5) issues.push('folded: incomplete back contact/envelope group');
            const middle =
              (Math.min(...parts.map((b) => b.top)) + Math.max(...parts.map((b) => b.bottom))) / 2;
            if (Math.abs(middle - (card.top + card.bottom) / 2) > 1)
              issues.push('folded: back contact/envelope group misses vertical center');
          }
          return issues;
        },
        Object.entries(cardDesigns)
          .filter(([, design]) => design.backRowAlignment)
          .map(([id]) => id),
      );
      expect(problems, language + ' print-safe text and unique inline SVG definitions').toEqual([]);
      for (const id of cardStyles) {
        const card = page.locator('[data-card-design="' + id + '"]');
        await expect(
          card.getByRole('heading', {
            name: catalog[('ui.branding.style' + id) as keyof typeof catalog],
            exact: true,
          }),
        ).toBeVisible();
        const faces = card.locator('.branding-card-face > svg');
        await expect(faces.first()).toHaveAttribute('xml:lang', language);
        await expect(faces.first().locator('[data-card-service]')).toHaveCount(5);
        await expect(faces.last()).toContainText('408-596-3152');
        await expect(faces.last()).toContainText('Ilikesunflower2017');
        if (width === 1440 && language === 'en')
          await card.screenshot({
            path: `docs/review/card-gallery-${id}-${language}.png`,
            animations: 'disabled',
          });
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (language === 'en')
        await page.screenshot({
          path: `docs/review/business-card-gallery-${width}.png`,
          fullPage: true,
        });
    }
    await page.goto('/app/branding/?lang=en&cardStyle=modern');
    await expect(page.locator('#card-modern')).toBeInViewport();
    await page.getByRole('tab', { name: en['ui.branding.assets'], exact: true }).click();
    await expect(page.locator('.branding-asset')).toHaveCount(
      Object.keys(business.graphics).length +
        Object.keys(business.marketingArtwork).length +
        vectorCount,
    );
    await expect(page.locator('.branding-asset img[src="' + business.logo + '"]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Preview: Grooming photograph', exact: true }).click();
    await page.reload();
    await expect(
      page.getByRole('dialog', { name: 'Grooming photograph', exact: true }),
    ).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
    expect(errors).toEqual([]);
  });
}
async function downloadBytes(
  page: Page,
  card: ReturnType<Page['locator']>,
  format: 'pdf' | 'png' | 'svg',
  catalog: typeof en = en,
) {
  await card
    .getByRole('button', { name: catalog['ui.branding.downloadBoth'], exact: true })
    .click();
  const pending = page.waitForEvent('download', { timeout: 20_000 });
  await page
    .getByRole('menuitem', {
      name: catalog[('ui.branding.format' + format) as keyof typeof catalog],
      exact: true,
    })
    .click();
  const download = await pending;
  const chunks = [];
  for await (const chunk of (await download.createReadStream())!) chunks.push(chunk);
  return { download, bytes: Buffer.concat(chunks) };
}
test('all formats download both sides with working QR, matching cute type and localized names', async ({
  browser,
}) => {
  test.setTimeout(420_000);
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 3.125,
  });
  const page = await context.newPage();
  await sign(page, identities.admin);
  await expect(page.locator('[data-card-design]')).toHaveCount(cardStyles.length);
  await page.evaluate(() => document.fonts.ready);
  for (const id of cardStyles) {
    const card = page.locator('[data-card-design="' + id + '"]');
    console.log('Paired export review:', id);
    const svgZip = await downloadBytes(page, card, 'svg');
    const svgs = unzipSync(svgZip.bytes);
    expect(Object.keys(svgs)).toEqual(['front.svg', 'back.svg']);
    expect(strFromU8(svgs['front.svg'])).toContain(`data-card-style="${id}"`);
    expect(strFromU8(svgs['front.svg'])).toContain('data:font/ttf;base64,');
    expect(strFromU8(svgs['front.svg'])).toContain('<text');
    const pngZip = await downloadBytes(page, card, 'png');
    const images = unzipSync(pngZip.bytes);
    expect(Object.keys(images)).toEqual(['front.png', 'back.png']);
    for (const png of Object.values(images)) {
      const meta = await sharp(png).metadata();
      expect([meta.width, meta.height, meta.density]).toEqual([1050, 600, 300]);
    }
    const { data, info } = await sharp(images['back.png'])
      .resize(350)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    expect(jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data).toBe(business.website);
    if (id === 'classic') {
      const face = card.locator('.branding-card-face > svg').first();
      const box = await face
        .locator('[data-card-element="frontName"] text')
        .evaluate((node: SVGTextElement) => {
          const b = node.getBBox();
          return { x: b.x, y: b.y, width: b.width, height: b.height };
        });
      const region = {
        left: Math.floor(box.x),
        top: Math.floor(box.y),
        width: Math.ceil(box.width),
        height: Math.ceil(box.height),
      };
      const expected = await sharp(await face.screenshot())
        .extract(region)
        .removeAlpha()
        .raw()
        .toBuffer();
      const actual = await sharp(images['front.png'])
        .resize(1050, 600)
        .extract(region)
        .removeAlpha()
        .raw()
        .toBuffer();
      const ink = String(getCardElements(business, id).frontName.fill)
        .slice(1)
        .match(/../g)!
        .map((n) => parseInt(n, 16));
      const mask = (pixels: Buffer) => {
        const result: boolean[] = [];
        for (let i = 0; i < pixels.length; i += 3)
          result.push(ink.reduce((sum, c, j) => sum + (pixels[i + j] - c) ** 2, 0) < 70 ** 2);
        return result;
      };
      const a = mask(expected),
        b = mask(actual);
      let best = 0;
      // One CSS pixel of fractional gallery positioning is up to four pixels
      // at this print-resolution screenshot; compare glyph shapes after alignment.
      for (let dy = -4; dy <= 4; dy++)
        for (let dx = -4; dx <= 4; dx++) {
          let total = 0,
            match = 0;
          for (let y = 4; y < region.height - 4; y++)
            for (let x = 4; x < region.width - 4; x++) {
              const av = a[y * region.width + x],
                bv = b[(y + dy) * region.width + x + dx];
              total += Number(av) + Number(bv);
              if (av && bv) match += 2;
            }
          best = Math.max(best, match / total);
        }
      await sharp(await face.screenshot())
        .extract(region)
        .png()
        .toFile('test-results-local/card-font-screen.png');
      await sharp(images['front.png'])
        .extract(region)
        .png()
        .toFile('test-results-local/card-font-export.png');
      expect(best, 'PNG exports must preserve the live cute glyph shapes').toBeGreaterThan(0.9);
    }
  }
  await mkdir('output/pdf', { recursive: true });
  for (const [language, catalog, id, sides] of [
    ['en', en, 'classic', ['front', 'back']],
    ['zh', zh, 'minimal', ['正面', '背面']],
    ['es', es, 'soft', ['anverso', 'reverso']],
    ['tl', tl, 'cuddle', ['harap', 'likod']],
    ['vi', vi, 'atelier', ['mat-truoc', 'mat-sau']],
    ['ko', ko, 'honey', ['앞면', '뒷면']],
  ] as const) {
    await page.goto('/app/branding/?lang=' + language);
    const card = page.locator('[data-card-design="' + id + '"]');
    await expect(card.locator('.branding-card-face > svg')).toHaveCount(2);
    const result = await downloadBytes(page, card, 'pdf', catalog);
    expect(result.download.suggestedFilename()).toContain('-' + language + '.pdf');
    const pdf = await PDFDocument.load(result.bytes);
    expect(pdf.getPageCount()).toBe(1);
    expect(pdf.getSubject()).toBe(
      `${cardStyles.indexOf(id) + 1}. ${catalog[('ui.branding.style' + id) as keyof typeof catalog]}`,
    );
    expect(pdf.getPages().map((p) => p.getSize())).toEqual([{ width: 288, height: 366 }]);
    await result.download.saveAs(`output/pdf/niu-niu-${language}-${id}.pdf`);
    const zip = await downloadBytes(page, card, 'png', catalog);
    expect(Object.keys(unzipSync(zip.bytes))).toEqual(sides.map((s) => s + '.png'));
  }
  await context.close();
});
test('branding stays private to current administrators', async ({ page }) => {
  await page.goto('/app/branding/');
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
  await expect(page.locator('.branding-page')).toHaveCount(0);
  for (const role of ['customer', 'employee'] as const) {
    await sign(page, identities[role]);
    await expect(page.locator('.saved-workspace, .portal-card').first()).toBeVisible();
    await expect(page.locator('.branding-page')).toHaveCount(0);
  }
  await sign(page, identities.admin);
  await expect(page.locator('[data-card-design]')).toHaveCount(cardStyles.length);
  await page.goto('/app/branding/?asCustomer=branding-test-scope');
  await expect(page.locator('.workspace-context')).toBeVisible();
  await expect(page.locator('.branding-page')).toHaveCount(0);
});

test('brand guide, business info and font library work across languages and phone sizes', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await sign(page, identities.admin);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [language, catalog] of [
      ['en', en],
      ['zh', zh],
      ['es', es],
      ['tl', tl],
      ['vi', vi],
      ['ko', ko],
    ] as const) {
      await page.goto(`/app/branding/?lang=${language}&brand=details`);
      await expect(
        page.getByRole('tab', { name: catalog['ui.branding.info'], exact: true }),
      ).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByText(business.legalName, { exact: true })).toBeVisible();
      await page.getByRole('tab', { name: catalog['ui.branding.guide'], exact: true }).click();
      await page.goto(`/app/branding/guide/typography/?lang=${language}`);
      await expect(page.locator('.branding-font-card')).toHaveCount(fonts.length);
      await page.goto(`/app/branding/guide/colors/?lang=${language}`);
      await expect(page.locator('.marketing-palette').first()).toContainText('#9c4c36');
      await expect(page.locator('.marketing-palette').first()).toContainText(
        catalog['ui.branding.tangerine'],
      );
      await page.goto(`/app/branding/guide/logo/?lang=${language}`);
      await expect(page.locator('.brand-logo-specimen image')).toHaveAttribute(
        'href',
        business.logo,
      );
      await page.goto(`/app/branding/guide/typography/?lang=${language}`);
      await expect(page.locator('[role=tab]').first()).toHaveText(catalog['ui.branding.info']);
      await page.evaluate(() => document.fonts.ready);
      await expect(
        page
          .locator('.branding-font-card')
          .filter({ has: page.getByRole('heading', { name: 'Noto Sans SC', exact: true }) }),
      ).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (language === 'en')
        await page.screenshot({ path: `docs/review/brand-guide-${width}.png`, fullPage: true });
      await page.getByRole('tab', { name: catalog['ui.branding.assets'], exact: true }).click();
      await expect(page.locator('.branding-asset')).toHaveCount(
        Object.keys(business.graphics).length +
          Object.keys(business.marketingArtwork).length +
          vectorCount,
      );
      await expect(page.locator('.branding-asset img[src="' + business.logo + '"]')).toHaveCount(0);
      await expect
        .poll(() =>
          page
            .locator('.branding-asset img')
            .evaluateAll((images) =>
              images.every(
                (image) =>
                  (image as HTMLImageElement).complete &&
                  (image as HTMLImageElement).naturalWidth > 0,
              ),
            ),
        )
        .toBe(true);
    }
  }
  await page.goto('/app/branding/guide/typography/?lang=en');
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download font: Fredoka', exact: true }).click();
  expect((await download).suggestedFilename()).toBe('fredoka.ttf');
});

test('navbar language immediately updates all fifty live cards and paired artwork exports', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await sign(page, identities.admin);
  await page.goto('/app/branding/?lang=en&cardStyle=cuddle');
  await expect(page.locator('#card-cuddle')).toBeInViewport();
  await expect(page.locator('[data-card-design]')).toHaveCount(50);
  for (const [language, option, catalog] of [
    ['zh', '简体中文', zh],
    ['es', 'Español', es],
    ['tl', 'Tagalog', tl],
    ['vi', 'Tiếng Việt', vi],
    ['ko', '한국어', ko],
    ['en', 'English', en],
  ] as const) {
    await page.evaluate(() => window.scrollTo({ top: 2500, behavior: 'instant' }));
    const before = await page.evaluate(() => window.scrollY);
    const triggerBox = await page
      .locator('.marketing-language-menu > button')
      .first()
      .boundingBox();
    await page.mouse.click(
      triggerBox!.x + triggerBox!.width / 2,
      triggerBox!.y + triggerBox!.height / 2,
    );
    const optionBox = await page
      .getByRole('menuitemradio', { name: option, exact: true })
      .boundingBox();
    await page.mouse.click(
      optionBox!.x + optionBox!.width / 2,
      optionBox!.y + optionBox!.height / 2,
    );
    await expect
      .poll(() =>
        page
          .locator('.branding-card-face > svg')
          .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('xml:lang'))),
      )
      .toEqual(Array(100).fill(language));
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before))
      .toBeLessThanOrEqual(2);
    await expect(page.locator('#card-cuddle h2')).toHaveText(catalog['ui.branding.stylecuddle']);
    const brandWords = await page
      .locator(
        '#card-cuddle [data-card-element="frontName"] text, #card-cuddle [data-card-element="frontSuffix"] text',
      )
      .allTextContents();
    expect(brandWords.join(' ')).toBe(
      language === 'en' ? business.name : business.localizedNames[language],
    );
    for (const service of business.card.serviceIcons)
      await expect(
        page.locator('#card-cuddle [data-card-service="' + service.id + '"]'),
      ).toHaveAttribute('aria-label', service.label[language]);
    const pair = await downloadBytes(page, page.locator('#card-cuddle'), 'svg', catalog);
    expect(pair.download.suggestedFilename()).toContain('-' + language + '-svg.zip');
    const files = unzipSync(pair.bytes);
    expect(strFromU8(Object.values(files)[0])).toContain('data-card-illustration="carePets"');
    expect(strFromU8(Object.values(files)[0])).not.toContain('href="/images/');
    await expect(page.locator('#card-cuddle [data-card-element="backName"]')).toHaveCount(0);
  }
});

test('owner approvals persist, highlight cards and switch the icon to disapprove', async ({
  page,
}) => {
  await sign(page, identities.admin);
  const card = page.locator('#card-cloudnine');
  const action = card.locator('.branding-approval-button');
  await expect(action).toBeEnabled();
  const originallyApproved = (await card.getAttribute('data-approved')) === 'true';
  try {
    await action.click();
    await expect(action).toHaveAttribute('aria-pressed', String(!originallyApproved));
    await page.reload();
    await expect(action).toHaveAttribute('aria-pressed', String(!originallyApproved));
    if (!originallyApproved) {
      await expect(card).toHaveAttribute('data-approved', 'true');
      await expect(action).toHaveAccessibleName('Disapprove card: Cloud Nine');
      await expect(action.locator('svg')).toBeVisible();
      await page.goto('/app/branding/?lang=en&cards=approved');
      await expect(page.locator('#card-cloudnine')).toBeVisible();
    }
  } finally {
    await page.goto('/app/branding/?lang=en');
    await expect(action).toBeEnabled();
    if ((await action.getAttribute('aria-pressed')) !== String(originallyApproved)) {
      await action.click();
      await expect(action).toHaveAttribute('aria-pressed', String(originallyApproved));
    }
  }
});

test('export all creates a single 50-page paired PDF and a bordered PNG contact sheet', async ({
  page,
}) => {
  test.setTimeout(180_000);
  await sign(page, identities.admin);
  await expect(page.locator('[data-card-design]')).toHaveCount(50);
  await expect(page.locator('.branding-qr-note')).toHaveCount(0);
  for (const format of ['pdf', 'png'] as const) {
    await page.getByRole('button', { name: en['ui.branding.exportAll'], exact: true }).click();
    const pending = page.waitForEvent('download', { timeout: 100_000 });
    await page
      .getByRole('menuitem', { name: en['ui.branding.collectionFormat' + format], exact: true })
      .click();
    const download = await pending;
    expect(download.suggestedFilename()).toContain('-en-all.' + format);
    const chunks = [];
    for await (const chunk of (await download.createReadStream())!) chunks.push(chunk);
    const bytes = Buffer.concat(chunks);
    await mkdir('output/pdf', { recursive: true });
    await download.saveAs('output/pdf/all-designs.' + format);
    if (format === 'pdf') {
      const pdf = await PDFDocument.load(bytes);
      expect(pdf.getPageCount()).toBe(50);
      expect(pdf.getSubject()?.split('\n')).toEqual(
        cardStyles.map(
          (id, index) => `${index + 1}. ${en[('ui.branding.style' + id) as keyof typeof en]}`,
        ),
      );
      expect(
        pdf.getPages().every((page) => page.getWidth() === 288 && page.getHeight() === 366),
      ).toBe(true);
    } else {
      const info = await sharp(bytes).metadata();
      expect([info.width, info.height]).toEqual([2100, 5200]);
      const pixels = await sharp(bytes).ensureAlpha().raw().toBuffer();
      for (let index = 0; index < 50; index++) {
        for (let side = 0; side < 2; side++) {
          const x = (index % 5) * 420 + 210;
          const y = Math.floor(index / 5) * 520 + 64 + side * 230;
          const offset = (y * 2100 + x) * 4;
          expect([...pixels.subarray(offset, offset + 4)], `face border ${index}/${side}`).toEqual([
            185, 161, 141, 255,
          ]);
        }
      }
      for (const index of [0, 17, 49]) {
        const { data, info } = await sharp(bytes)
          .extract({
            left: (index % 5) * 420 + 42,
            top: Math.floor(index / 5) * 520 + 295,
            width: 336,
            height: 192,
          })
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });
        expect(jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data).toBe(
          business.website,
        );
      }
    }
  }
});
