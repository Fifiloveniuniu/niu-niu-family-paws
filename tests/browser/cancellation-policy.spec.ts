import { chooseOption } from './dropdown-helpers';
import { test, expect } from '@playwright/test';
test('public cancellation policy has a routable marketing page in both languages', async ({
  page,
}) => {
  await page.goto('/cancellation-policy/');
  await expect(page.getByRole('heading', { name: 'Cancellation policy', level: 1 })).toBeVisible();
  await expect(page.getByText('100% refund.', { exact: true })).toBeVisible();
  await expect(page.getByText('50% refund.', { exact: true })).toBeVisible();
  await expect(page.getByText('No refund.', { exact: true })).toBeVisible();
  await expect(page.locator('.policy-number')).toHaveText(['14+', '7–13', '<7']);
  await expect(page.getByRole('button', { name: 'Edit policy' })).toHaveCount(0);
  await expect(page.getByText(/Please confirm the complete terms/)).toBeVisible();
  await chooseOption(page.getByRole('button', { name: /^Language \/ 语言:/ }), 'zh');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.getByRole('heading', { name: '取消政策', level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({
    path: 'test-results/cancellation-policy-public-mobile-zh.png',
    fullPage: true,
  });
});
