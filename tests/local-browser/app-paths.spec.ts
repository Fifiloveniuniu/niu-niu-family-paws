import { test, expect, type Page } from '@playwright/test';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
const fixture = initializeApp({ projectId: 'demo-niu-niu' }, 'app-paths-review');
const auth = getAuth(fixture);
const email = `app-paths-${Date.now()}@example.test`;
let uid: string;
test.beforeAll(async () => {
  const user = await auth.createUser({ email, emailVerified: true });
  uid = user.uid;
  await auth.setCustomUserClaims(uid, { admin: true });
});
test.afterAll(async () => {
  if (uid) await auth.deleteUser(uid);
  await deleteApp(fixture);
});
async function sign(page: Page, path: string) {
  await page.goto(path);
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
          name: '[TEST] App paths',
        },
      ]
        .map((value) =>
          btoa(JSON.stringify(value)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', ''),
        )
        .join('.') + '.';
    await signInWithCredential(auth, GoogleAuthProvider.credential(token));
  }, email);
}

test('Branding Assets omits the retired hero illustration', async ({ page }) => {
  await sign(page, '/app/branding/assets/?lang=en');
  await expect(page.getByText('Design system · arch', { exact: true })).toBeVisible();
  await expect(page.getByText('Design system · hero', { exact: true })).toHaveCount(0);
});

test('app tabs and asset dialogs use paths with reload, history and scroll preserved', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await sign(page, '/app/branding/?brand=guide&lang=en');
  await expect(page.locator('.branding-visual-guide')).toBeVisible();
  await expect(page).toHaveURL(/\/app\/branding\/guide\/\?lang=en$/);
  await page.getByRole('tab', { name: 'Business card', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/branding\/cards\/\?lang=en$/);
  await expect(page.locator('[data-card-design]')).toHaveCount(50);
  await page.goto('/app/branding/?lang=en&cardStyle=halo');
  await expect(page).toHaveURL(/\/app\/branding\/cards\/halo\/\?lang=en$/);
  await expect(page.locator('#card-halo')).toBeInViewport();
  await page.getByRole('tab', { name: 'Assets', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/branding\/assets\/\?lang=en$/);
  const trigger = page.locator('.branding-asset').last().getByRole('button');
  await trigger.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(new URL(page.url()).pathname).toContain('/assets/dialogs/brand-asset/');
  expect(new URL(page.url()).searchParams.has('dialog.brand-asset')).toBe(false);
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(3);
  const detail = page.url();
  await page.goBack();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goForward();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(page.url()).toBe(detail);
  await page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/branding\/assets\/\?lang=en$/);
  await page.screenshot({ path: '/tmp/paws-app-paths-assets.png' });
});

test('Access paths retain the active section and dirty dialog Back protection', async ({
  page,
}) => {
  test.setTimeout(60_000);
  let writes = 0;
  page.on('request', (request) => {
    if (
      new URL(request.url()).pathname.startsWith('/api/access') &&
      !['GET', 'HEAD'].includes(request.method())
    )
      writes++;
  });
  await sign(page, '/app/access/?section=invitations&lang=en');
  await expect(page.getByRole('tab', { name: 'Invitations', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page).toHaveURL(/\/app\/access\/invitations\/\?lang=en$/);
  await page.getByRole('tab', { name: 'Change history', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/access\/history\/\?lang=en$/);
  await page.getByRole('button', { name: 'Invite person', exact: true }).click();
  const modal = page.getByRole('dialog', { name: 'Invite person', exact: true });
  await expect(modal).toBeVisible();
  expect(new URL(page.url()).pathname).toBe('/app/access/history/dialogs/access-invite/true/');
  await modal
    .getByRole('textbox', { name: 'Google account email', exact: true })
    .fill('unsaved-path@example.test');
  const current = page.url();
  const dismiss = page.waitForEvent('dialog').then((dialog) => dialog.dismiss());
  await page.evaluate(() => history.back());
  await dismiss;
  await expect(page).toHaveURL(current);
  await expect(
    modal.getByRole('textbox', { name: 'Google account email', exact: true }),
  ).toHaveValue('unsaved-path@example.test');
  const accept = page.waitForEvent('dialog').then((dialog) => dialog.accept());
  await page.evaluate(() => history.back());
  await accept;
  await expect(modal).toHaveCount(0);
  await expect(page).toHaveURL(/\/app\/access\/history\/\?lang=en$/);
  expect(writes).toBe(0);
});

test('Pricing and Balances tabs use paths and survive refresh and browser history', async ({
  page,
}) => {
  await sign(page, '/app/pricing/?category=service&lang=en');
  const pricing = page.locator('.admin-pricing');
  await expect(pricing.getByRole('tab').nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/\/app\/pricing\/service\/\?lang=en$/);
  await pricing.getByRole('tab').nth(1).click();
  await expect(page).toHaveURL(/\/app\/pricing\/package\/\?lang=en$/);
  await page.reload();
  await expect(pricing.getByRole('tab').nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.goto('/app/balances/?panel=activity&lang=en');
  const balances = page.locator('.saved-balances');
  await expect(balances.getByRole('tab').nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/\/app\/balances\/activity\/\?lang=en$/);
  await balances.getByRole('tab').nth(0).click();
  await expect(page).toHaveURL(/\/app\/balances\/current\/\?lang=en$/);
  await page.reload();
  await expect(balances.getByRole('tab').nth(0)).toHaveAttribute('aria-selected', 'true');
  await page.goBack();
  await expect(page).toHaveURL(/\/app\/pricing\/package\/\?lang=en$/);
  await expect(pricing.getByRole('tab').nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.goForward();
  await expect(page).toHaveURL(/\/app\/balances\/current\/\?lang=en$/);
});

test('the mobile Calendar menu covers the workspace and keeps account links reachable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 568 });
  await sign(page, '/app/calendar/?lang=en');
  const header = page.locator('header[data-app-header]');
  const toggle = header.getByRole('button', { name: 'Menu', exact: true });
  const menu = header.locator('#marketing-menu');
  const calendar = menu.getByRole('link', { name: 'Calendar', exact: true });
  const account = menu.locator('.hc-account-menu');

  await expect(menu).toBeHidden();
  await toggle.click();
  await expect(calendar).toHaveAttribute('aria-current', 'page');
  await expect(menu).toHaveCSS(
    'background-color',
    await header.evaluate((element) => getComputedStyle(element).backgroundColor),
  );
  await account.locator('summary').click();
  const profile = account.getByRole('link', { name: 'My profile' });
  await expect(profile).toBeVisible();
  await expect(account.locator(':scope > div')).toHaveCSS('position', 'static');
  await profile.scrollIntoViewIfNeeded();
  await expect(profile).toBeInViewport({ ratio: 1 });
  await profile.click();
  await expect(page).toHaveURL(/\/app\/account\/profile\//);
  await expect(menu).toBeHidden();
});
