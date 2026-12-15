import { test, expect } from '@playwright/test';

for (const [width, lang] of [
  [1440, 'en'],
  [390, 'zh'],
] as const) {
  test(`table content stays inside rounded corners (${width}, ${lang})`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const fixture = await (await request.get('/__test-fixture')).json();
    await page.goto(`/app/balances/?lang=${lang}`);
    await page.evaluate(async (jwt) => {
      // @ts-ignore Test module.
      const { auth } = await import('/apps/web/src/auth-client.ts');
      // @ts-ignore Test module.
      const { GoogleAuthProvider, signInWithCredential } =
        await import('/tests/helpers/browser-auth.ts');
      await signInWithCredential(auth, GoogleAuthProvider.credential(jwt));
    }, fixture.administrator.jwt);
    const table = page.locator('.workspace-table-scroll:visible').first();
    await expect(table.locator('tbody tr').first()).toBeVisible();
    await expect(table).toHaveCSS('margin-top', '0px');
    // The desktop viewport owns the frame; phones retain the table's own frame.
    const frame = width > 760 ? page.locator('.record-list-scroll:visible').first() : table;
    // Content must not paint or receive pointer hits outside the curved border.
    expect(
      await frame.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return [box.left + 2, box.right - 2].every(
          (x) => !document.elementFromPoint(x, box.top + 2)?.closest('table'),
        );
      }),
    ).toBe(true);
    if (width > 760) {
      const scroll = page.locator('.record-list-scroll:visible').first();
      await scroll.evaluate((element) => {
        element.scrollTop = 200;
      });
      await expect(scroll).toHaveCSS('border-top-left-radius', '8px');
      await expect(scroll).toHaveCSS('border-top-width', '1px');
      for (const position of [0, 0.5, 1]) {
        await scroll.evaluate((element, position) => {
          element.scrollTop = (element.scrollHeight - element.clientHeight) * position;
        }, position);
        await expect(scroll).toHaveCSS('clip-path', 'inset(0px round 8px)');
      }
      await expect
        .poll(async () => {
          const heading = await table.locator('th').first().boundingBox();
          const bounds = await scroll.boundingBox();
          return Math.abs(heading!.y - bounds!.y);
        })
        .toBeLessThan(2);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );

    await page.route(
      (url) => url.pathname === '/api/workspace/pets' && url.searchParams.has('petId'),
      (route) => route.fulfill({ json: { items: [], nextCursor: null } }),
    );
    const petFilter = page.getByRole('combobox', {
      name: lang === 'en' ? 'All pets' : '所有宠物',
    });
    await petFilter.press('ArrowDown');
    await page.getByRole('listbox').getByRole('option').first().click();
    const empty = page.locator('.balance-empty');
    await expect(empty).toHaveText(lang === 'en' ? 'No matching records.' : '没有匹配的记录。');
    await expect(empty).toHaveCSS('text-align', 'center');
    await expect(empty).toHaveCSS('padding-left', '16px');
    await expect(empty).toHaveCSS('padding-right', '16px');
  });
}
