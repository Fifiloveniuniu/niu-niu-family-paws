import { test, expect } from '@playwright/test';
for (const theme of ['google', 'apple', 'vscode-light', 'vscode-dark']) {
  test(`Google sign-in busy and recovery use ${theme} theme`, async ({ page }) => {
    await page.addInitScript(
      (palette) =>
        localStorage.setItem('family-paws:appearance', JSON.stringify({ version: 2, palette })),
      theme,
    );
    await page.goto('/app/sign-in/?lang=en&dialog.app-sign-in=true');
    const dialog = page.getByRole('dialog', { name: 'Welcome back', exact: true });
    await expect(dialog).toBeVisible();
    const button = dialog.getByRole('button', { name: 'Continue with Google', exact: true });
    await expect(button).toBeEnabled();
    const popupPromise = page.waitForEvent('popup');
    await button.click();
    const popup = await popupPromise;
    const busy = dialog.getByRole('button', { name: 'Signing in…', exact: true });
    await expect(busy).toBeDisabled();
    const colors = await busy.evaluate((element) => {
      const actual = getComputedStyle(element),
        root = getComputedStyle(document.documentElement);
      const probe = document.createElement('span');
      document.body.append(probe);
      probe.style.color = root.getPropertyValue('--md-disabled-container');
      const background = getComputedStyle(probe).color;
      probe.style.color = root.getPropertyValue('--md-on-disabled');
      const foreground = getComputedStyle(probe).color;
      probe.remove();
      return {
        background: actual.backgroundColor,
        foreground: actual.color,
        border: actual.borderColor,
        expectedBackground: background,
        expectedForeground: foreground,
      };
    });
    expect(colors.background).toBe(colors.expectedBackground);
    expect(colors.foreground).toBe(colors.expectedForeground);
    expect(colors.border).toBe(colors.expectedBackground);
    if (theme === 'apple')
      await page.screenshot({ path: 'docs/review/apple-sign-in-busy.png', fullPage: true });
    await popup.close();
    await expect(button).toBeEnabled({ timeout: 15000 });
    await expect(dialog.getByRole('alert')).toHaveCount(0);
  });
}
