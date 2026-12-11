import { test, expect } from '@playwright/test';

for (const palette of ['google', 'apple', 'vscode-light', 'vscode-dark']) {
  for (const width of [390, 1440]) {
    test(`header sign-in hover follows ${palette} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(
        (palette) =>
          localStorage.setItem('family-paws:appearance', JSON.stringify({ version: 2, palette })),
        palette,
      );
      await page.route('**/api/profile', (route) =>
        route.fulfill({ status: 401, json: { code: 'unauthenticated' } }),
      );
      await page.goto('/app/sign-in/?lang=en');
      if (width === 390) await page.getByRole('button', { name: 'Menu', exact: true }).click();
      const link = page.locator('header .sign-in-link');
      await expect(link).toBeVisible();
      if (palette === 'vscode-dark') await expect(link).toHaveCSS('color', 'rgb(255, 255, 255)');
      const before = await link.boundingBox();
      await link.hover();
      const expected = await link.evaluate((element) => {
        const probe = document.createElement('span');
        probe.style.backgroundColor =
          'color-mix(in srgb, var(--md-primary) 92%, var(--md-on-primary))';
        probe.style.color = 'var(--md-on-primary)';
        element.append(probe);
        const style = getComputedStyle(probe);
        const colors = { background: style.backgroundColor, color: style.color };
        probe.remove();
        return colors;
      });
      await expect(link).toHaveCSS('background-color', expected.background);
      await expect(link).toHaveCSS('color', expected.color);
      expect(await link.boundingBox()).toEqual(before);
    });
  }
}
