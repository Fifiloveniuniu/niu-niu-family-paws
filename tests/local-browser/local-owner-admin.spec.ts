import { test, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { localOwnerEmail, localDemoEnvironment } from '../../scripts/local-owner-admin.mjs';

test('the owner can review Branding and local demotion is automatically repaired', async ({
  page,
}) => {
  Object.assign(process.env, localDemoEnvironment);
  const app = initializeApp({ projectId: 'demo-niu-niu' }, 'owner-browser-review');
  const auth = getAuth(app);
  const guard = spawn(process.execPath, ['scripts/local-demo.mjs', 'owner'], {
    stdio: 'ignore',
    env: process.env,
  });
  try {
    await expect
      .poll(
        async () => {
          try {
            return (await auth.getUserByEmail(localOwnerEmail)).customClaims?.admin;
          } catch {
            return false;
          }
        },
        { timeout: 15000 },
      )
      .toBe(true);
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
            name: 'Local owner',
          },
        ]
          .map((v) =>
            btoa(JSON.stringify(v)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', ''),
          )
          .join('.') + '.';
      await signInWithCredential(auth, GoogleAuthProvider.credential(token));
    }, localOwnerEmail);
    await expect(page.locator('.branding-page')).toBeVisible();
    const user = await auth.getUserByEmail(localOwnerEmail);
    await auth.setCustomUserClaims(user.uid, { ...user.customClaims, admin: false });
    await expect
      .poll(async () => (await auth.getUser(user.uid)).customClaims?.admin, { timeout: 15000 })
      .toBe(true);
    const roles = await page.evaluate(async () => {
      // @ts-ignore Local Vite module.
      const { auth } = await import('/apps/web/src/auth-client.ts');
      const token = await auth.currentUser.getIdToken(true);
      return (
        await (
          await fetch('/api/identity', { headers: { Authorization: 'Bearer ' + token } })
        ).json()
      ).roles;
    });
    expect(roles).toContain('admin');
    await page.reload();
    await expect(page.locator('.branding-page')).toBeVisible();
  } finally {
    guard.kill('SIGTERM');
    await deleteApp(app);
  }
});
