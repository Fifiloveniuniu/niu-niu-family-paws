import { test, expect } from '@playwright/test';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import en from '../../apps/web/src/locales/en.json' with { type: 'json' };
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
const fixture = initializeApp({ projectId: 'demo-niu-niu' }, 'app-access-guard');
const auth = getAuth(fixture);
const email = `app-guard-${Date.now()}@example.test`;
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

test('signed-out app routes never render workspace or prototype data', async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => {
    (window as any).__workspaceLeak = false;
    new MutationObserver(() => {
      if (
        document.querySelector(
          '.saved-workspace, .hc-calendar-workspace, .hc-house, .hc-stay, [data-customer-workspace]',
        )
      )
        (window as any).__workspaceLeak = true;
    }).observe(document, { childList: true, subtree: true });
  });
  const privateReads: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (
      /^\/api\/(workspace|customers|bookings|balances|payments|access|settings\/brand)/.test(path)
    )
      privateReads.push(path);
  });
  for (const path of [
    '/app',
    '/app/',
    '/app/calendar/',
    '/app/customers/',
    '/app/balances/',
    '/app/payments/',
    '/app/pricing/',
    '/app/metrics/',
    '/app/branding/',
    '/app/access/',
    '/app/account/profile/',
    '/app/calendar/bookings/missing/',
  ]) {
    await page.goto(path + (path.includes('?') ? '&' : '?') + 'lang=en');
    await expect(page).toHaveURL(/\/app\/sign-in\/\?/);
    await expect(
      page.getByRole('button', { name: 'Continue with Google', exact: true }),
    ).toBeVisible();
    expect(await page.evaluate(() => (window as any).__workspaceLeak), path).toBe(false);
    await expect(page.locator('.saved-workspace, .hc-calendar-workspace, .hc-stay')).toHaveCount(0);
  }
  for (const language of ['en', 'zh', 'es', 'tl', 'vi', 'ko']) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/app/?lang=' + language);
    await expect(page).toHaveURL(/\/app\/sign-in\/\?/);
    expect(await page.evaluate(() => (window as any).__workspaceLeak)).toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  expect(privateReads).toEqual([]);
  await page.screenshot({ path: '/tmp/paws-signed-out-app.png', fullPage: true });
});

test('sign-in restores the protected destination and sign-out removes the workspace', async ({
  page,
}) => {
  await page.goto('/app/branding/?brand=guide&lang=en');
  await expect(page).toHaveURL(/\/app\/sign-in\/\?/);
  const target = new URL(page.url()).searchParams.get('returnTo');
  expect(target).toContain('/app/branding/');
  await page.evaluate(async (email) => {
    // @ts-ignore Local Vite module.
    const { auth } = await import('/apps/web/src/auth-client.ts');
    if (auth.app.options.projectId !== 'demo-niu-niu' || auth.emulatorConfig?.port !== 9099)
      throw Error('Demo only');
    // @ts-ignore Local test helper.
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
          name: '[TEST] App guard',
        },
      ]
        .map((value) =>
          btoa(JSON.stringify(value)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', ''),
        )
        .join('.') + '.';
    await signInWithCredential(auth, GoogleAuthProvider.credential(token));
  }, email);
  await expect(page.locator('.branding-visual-guide')).toBeVisible();
  await page.locator('.hc-account-menu summary').click();
  await page
    .locator('.hc-account-menu')
    .getByRole('button', { name: en['ui.portal.labels'].logout, exact: true })
    .click();
  await expect(page).toHaveURL(/\/app\/sign-in\//);
  await expect(page.locator('.saved-workspace')).toHaveCount(0);
  await page.goto(target!);
  await expect(page).toHaveURL(/\/app\/sign-in\/\?/);
  await expect(page.locator('.saved-workspace, .hc-calendar-workspace')).toHaveCount(0);
});
