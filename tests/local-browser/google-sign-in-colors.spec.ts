import { test, expect } from '@playwright/test';

for (const palette of ['google', 'apple', 'vscode-light', 'vscode-dark']) {
  test(`Google sign-in colors follow ${palette}`, async ({ page }) => {
    await page.addInitScript(
      (palette) =>
        localStorage.setItem('family-paws:appearance', JSON.stringify({ version: 2, palette })),
      palette,
    );
    await page.route('**/api/profile', (route) =>
      route.fulfill({ status: 401, json: { code: 'unauthenticated' } }),
    );
    await page.goto('/app/sign-in/?lang=en&dialog.app-sign-in=true');
    const dialog = page.getByRole('dialog', { name: 'Welcome back', exact: true });
    const button = dialog.getByRole('button', { name: 'Continue with Google', exact: true });
    await expect(button).toBeEnabled();
    const colors = await page.evaluate(() => {
      const probe = document.createElement('span');
      document.documentElement.append(probe);
      const color = (token: string) => {
        probe.style.color = `var(${token})`;
        return getComputedStyle(probe).color;
      };
      const result = {
        primary: color('--md-primary'),
        hover: color('--md-primary-hover'),
        text: color('--md-on-primary'),
        disabled: color('--md-disabled-container'),
        disabledText: color('--md-on-disabled'),
      };
      probe.remove();
      return result;
    });
    await expect(button).toHaveCSS('background-color', colors.primary);
    await expect(button).toHaveCSS('color', colors.text);
    await expect(button).toHaveCSS('border-top-color', colors.primary);
    await button.hover();
    await expect(button).toHaveCSS('background-color', colors.hover);
    await expect(button).toHaveCSS('color', colors.text);
    await button.evaluate((element: HTMLButtonElement) => {
      element.disabled = true;
    });
    await expect(button).toHaveCSS('background-color', colors.disabled);
    await expect(button).toHaveCSS('color', colors.disabledText);
    await expect(button).toHaveCSS('border-top-color', colors.disabled);
  });
}
