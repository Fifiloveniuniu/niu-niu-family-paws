import { test, expect, type Page } from '@playwright/test';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import business from '../../packages/brand/business.json' with { type: 'json' };
import en from '../../apps/web/src/locales/en.json' with { type: 'json' };
import zh from '../../apps/web/src/locales/zh.json' with { type: 'json' };
import es from '../../apps/web/src/locales/es.json' with { type: 'json' };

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
  test(`administrator reviews and downloads branding at ${width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await sign(page, identities.admin);
    await expect(page.locator('.branding-card-face > svg')).toHaveCount(2);
    await expect(page.locator('.branding-card-grid img')).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    if (width < 1000) await page.locator('.marketing-menu-toggle').click();
    await expect(page.getByRole('link', { name: 'Branding', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    if (width < 1000) await page.locator('.marketing-menu-toggle').click();
    await expect(page.locator('.branding-card-face > svg').first()).toHaveCSS('width', '336px');
    await expect(page.locator('.branding-card-face > svg').first()).toHaveCSS('height', '192px');
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download back SVG', exact: true }).click();
    expect((await download).suggestedFilename()).toBe('niu-niu-business-card-en-classic-back.svg');
    await page.screenshot({ path: `docs/review/business-card-${width}.png`, fullPage: true });
    await page.getByRole('tab', { name: 'Marketing assets', exact: true }).click();
    await expect(page.locator('.branding-asset')).toHaveCount(3);
    await page.getByRole('button', { name: 'Preview: Brand logo', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Brand logo', exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('dialog', { name: 'Brand logo', exact: true })).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
    await page.getByRole('tab', { name: 'Brand details', exact: true }).click();
    await expect(page.locator('.branding-details')).toContainText(business.contact.wechat);
    await expect(page.locator('.branding-details')).toContainText('408-596-3152');
    if (width === 1440) await page.goto('/app/branding/?lang=en');
    for (const [language, catalog] of Object.entries({ en, zh, es })) {
      if (width === 1440) {
        await page.locator('.language-menu-trigger').click();
        await page
          .getByRole('menuitemradio', {
            name: new RegExp('^' + { en: 'English', zh: '简体中文', es: 'Español' }[language]),
          })
          .click();
      } else await page.goto(`/app/branding/?lang=${language}`);
      await expect(
        page.getByRole('tab', { name: catalog['ui.branding.card'], exact: true }),
      ).toBeVisible();
      await expect(page.locator('.branding-card-face > svg')).toHaveCount(2);
      await expect
        .poll(async () =>
          page
            .locator('.branding-card-face > svg')
            .first()
            .evaluate((svg) => svg.outerHTML),
        )
        .toContain('xml:lang="' + language + '"');
      await page.evaluate(() => document.fonts.ready);
      if (width === 1440)
        expect(await page.locator('.app-header-nav a').last().textContent()).toBe(
          catalog['ui.branding.tab'],
        );
      await page.screenshot({
        path: `docs/review/business-card-${width}-${language}.png`,
        fullPage: true,
      });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    if (width === 1440) {
      await page.locator('.language-menu-trigger').click();
      await page.getByRole('menuitemradio', { name: /^English/ }).click();
      for (const [value, label] of [
        ['classic', 'Signature Seal'],
        ['soft', 'Playful Paws'],
        ['minimal', 'Modern Editorial'],
        ['illustrated', 'Warm Welcome'],
      ]) {
        await page.getByRole('combobox', { name: 'Card style', exact: true }).click();
        await page.getByRole('option', { name: label, exact: true }).click();
        await expect
          .poll(async () =>
            page
              .locator('.branding-card-face > svg')
              .last()
              .evaluate((svg) => svg.outerHTML),
          )
          .toContain('data-card-style="' + value + '"');
        const pending = page.waitForEvent('download');
        await page.getByRole('button', { name: 'Download back SVG', exact: true }).click();
        const file = await pending;
        expect(file.suggestedFilename()).toBe('niu-niu-business-card-en-' + value + '-back.svg');
        const stream = await file.createReadStream();
        const chunks = [];
        for await (const chunk of stream!) chunks.push(chunk);
        expect(Buffer.concat(chunks).toString()).toContain('data-card-style="' + value + '"');
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({
          path: 'docs/review/business-card-style-' + value + '.png',
          fullPage: true,
        });
      }
      for (const style of ['classic', 'soft', 'minimal', 'illustrated']) {
        for (const language of ['en', 'zh', 'es']) {
          await page.goto(`/app/branding/?lang=${language}&cardStyle=${style}`);
          await expect(page.locator('.branding-card-face > svg')).toHaveCount(2);
          await expect(
            page.locator('.branding-card-face > svg').first().locator('[data-card-service]'),
          ).toHaveCount(5);
          await page.evaluate(() => document.fonts.ready);
          const outOfBounds = await page.evaluate(async () => {
            const problems: string[] = [];
            await document.fonts.ready;
            for (const text of document.querySelectorAll<SVGTextElement>(
              '.branding-card-face > svg text',
            )) {
              const box = text.getBBox();
              if (box.x < 35 || box.y < 30 || box.x + box.width > 1015 || box.y + box.height > 570)
                problems.push(text.textContent ?? '');
            }
            return problems;
          });
          expect(
            outOfBounds,
            `${style}/${language} text must stay inside the print margins`,
          ).toEqual([]);
          await page.screenshot({
            path: `docs/review/business-card-${style}-${language}.png`,
            fullPage: true,
          });
        }
      }
      await page.goto('/app/branding/?lang=en&cardStyle=minimal');
      await page.reload();
      await expect(page.getByRole('combobox', { name: 'Card style', exact: true })).toHaveValue(
        'Modern Editorial',
      );
    }
    expect(errors).toEqual([]);
  });
}
test('branding is unavailable to signed-out users, customers, employees and customer-view mode', async ({
  page,
}) => {
  await page.goto('/app/branding/');
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
  await expect(page.locator('.branding-page')).toHaveCount(0);
  for (const role of ['customer', 'employee'] as const) {
    await sign(page, identities[role]);
    await expect(page.locator('.saved-workspace, .portal-card').first()).toBeVisible();
    await expect(page.locator('.branding-page')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Branding', exact: true })).toHaveCount(0);
  }
  await sign(page, identities.admin);
  await expect(page.locator('.branding-page')).toBeVisible();
  await page.goto('/app/branding/?asCustomer=branding-test-scope');
  await expect(page.locator('.workspace-context')).toBeVisible();
  await expect(page.locator('.branding-page')).toHaveCount(0);
  await page.goto('/business-card/');
  await expect(page.locator('.branding-page')).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'Download front / 下载正面', exact: true }),
  ).toHaveCount(0);
});

test('administrator saves ranks, deletes and restores cards across reloads', async ({ page }) => {
  await sign(page, identities.admin);
  await expect(page.locator('.branding-card-face > svg')).toHaveCount(2);
  await page.getByRole('button', { name: 'Rank & manage cards', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('.branding-design-list li')).toHaveCount(4);
  try {
    await dialog.getByRole('button', { name: 'Move up: Playful Paws', exact: true }).click();
    await expect(dialog.locator('.branding-design-list li').first()).toContainText('Playful Paws');
    await page.reload();
    await expect(dialog.locator('.branding-design-list li').first()).toContainText('Playful Paws');
    await dialog.getByRole('button', { name: 'Delete card: Warm Welcome', exact: true }).click();
    await expect(dialog.locator('.branding-design-list li')).toHaveCount(3);
    await page.reload();
    await expect(dialog.locator('.branding-deleted-designs')).toContainText('Warm Welcome');
    await dialog.getByRole('button', { name: 'Restore', exact: true }).click();
    await expect(dialog.locator('.branding-design-list li')).toHaveCount(4);
    await dialog.getByRole('button', { name: 'Move up: Signature Seal', exact: true }).click();
    await expect(dialog.locator('.branding-design-list li').first()).toContainText(
      'Signature Seal',
    );
  } finally {
    await page.evaluate(async () => {
      // @ts-ignore Local authenticated API; emulator identity established above.
      const { apiJson } = await import('/apps/web/src/api-client.ts');
      const current = await apiJson('/settings/brand-cards');
      await apiJson('/settings/brand-cards', {
        body: {
          order: ['classic', 'soft', 'minimal', 'illustrated'],
          deleted: [],
          version: current.version,
          operationId: crypto.randomUUID(),
        },
      });
    });
  }
});
