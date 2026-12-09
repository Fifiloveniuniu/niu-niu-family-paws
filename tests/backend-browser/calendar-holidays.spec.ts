import { test, expect } from '@playwright/test';

test('selected holidays remain visible in the year and month calendar views', async ({
  page,
  request,
}) => {
  const fixture = await (await request.get('/__test-fixture')).json();
  const config = await (await request.get('/api/public/pricing')).json();
  await page.route('**/api/public/pricing', (route) =>
    route.fulfill({
      json: { ...config, holidays: ['2030-01-01', '2030-01-20', '2030-12-25'] },
    }),
  );
  await page.goto('/app/calendar/?lang=en&date=2030-01-15&view=year');
  await page.evaluate(async (jwt) => {
    // @ts-ignore Test-only Vite module.
    const { auth } = await import('/apps/web/src/auth-client.ts');
    // @ts-ignore Test-only Vite dependency.
    const { GoogleAuthProvider, signInWithCredential } =
      await import('/tests/helpers/browser-auth.ts');
    await signInWithCredential(auth, GoogleAuthProvider.credential(jwt));
  }, fixture.administrator.jwt);
  const ticks = page.locator('.saved-calendar-grid .calendar-timeline-tick');
  await expect(ticks).toHaveCount(12);
  await expect(ticks.nth(0)).toHaveAttribute('data-holiday', 'true');
  await expect(ticks.nth(0).locator('.calendar-holiday')).toHaveText('Holiday · 2');
  await expect(ticks.nth(0)).toHaveAttribute('title', /2030-01-01, 2030-01-20/);
  await expect(ticks.nth(1)).toHaveAttribute('data-holiday', 'false');
  await expect(ticks.nth(11).locator('.calendar-holiday')).toHaveText('Holiday · 1');
  await page.screenshot({ path: 'docs/review/calendar-holidays/year-desktop.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'docs/review/calendar-holidays/year-phone.png' });
  await page.goto('/app/calendar/?lang=en&date=2030-01-15&view=month');
  const days = page.locator('.saved-calendar-grid .calendar-timeline-tick');
  await expect(days.nth(0)).toHaveAttribute('data-holiday', 'true');
  await expect(days.nth(19)).toHaveAttribute('data-holiday', 'true');
  await expect(days.nth(1)).toHaveAttribute('data-holiday', 'false');
});
