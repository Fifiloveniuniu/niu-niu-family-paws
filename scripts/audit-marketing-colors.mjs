import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
// Read-only audit of running localhost pages, including interactive states and SVG paint.
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const colors = new Set();
const radii = new Set();
const borders = new Set();
async function capture() {
  const found = await page.evaluate(() => {
    const result = new Set();
    const radii = new Set();
    const borders = new Set();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    function add(value) {
      if (
        !value ||
        ['none', 'currentcolor', 'transparent'].includes(value.toLowerCase()) ||
        value.includes('url(')
      )
        return;
      if (!CSS.supports('color', value)) return;
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = value;
      ctx.fillRect(0, 0, 1, 1);
      const rgba = [...ctx.getImageData(0, 0, 1, 1).data];
      if (!rgba[3]) return;
      result.add(
        '#' +
          rgba
            .slice(0, rgba[3] === 255 ? 3 : 4)
            .map((v) => v.toString(16).padStart(2, '0'))
            .join(''),
      );
    }
    for (const node of document.querySelectorAll(
      '.marketing-site *, .marketing-header *, .marketing-footer *, .marketing-sign-in *, .photo-dialog *, .custom-date-options, .custom-date-options *',
    )) {
      if (!node.getClientRects().length) continue;
      for (const pseudo of [null, '::before', '::after']) {
        const s = getComputedStyle(node, pseudo);
        if (s.display === 'none' || s.visibility === 'hidden') continue;
        add(s.color);
        add(s.backgroundColor);
        for (const edge of ['Top', 'Right', 'Bottom', 'Left']) {
          if (
            parseFloat(s['border' + edge + 'Width']) > 0 &&
            s['border' + edge + 'Style'] !== 'none'
          ) {
            add(s['border' + edge + 'Color']);
            borders.add(s['border' + edge + 'Width'] + ' ' + s['border' + edge + 'Style']);
          }
        }
        if (parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== 'none') {
          add(s.outlineColor);
          borders.add(s.outlineWidth + ' ' + s.outlineStyle + ' · focus');
        }
        if (node instanceof SVGElement && !pseudo) {
          add(s.fill);
          add(s.stroke);
          if (node.tagName.toLowerCase() === 'stop') add(s.stopColor);
        }
        if (!pseudo && !(node instanceof SVGElement))
          for (const corner of ['TopLeft', 'TopRight', 'BottomLeft', 'BottomRight'])
            radii.add(s['border' + corner + 'Radius']);
        for (const match of (s.backgroundImage + ' ' + s.boxShadow).matchAll(
          /rgba?\([^)]+\)|#[a-f0-9]{3,8}\b/gi,
        ))
          add(match[0]);
      }
    }
    return { colors: [...result], radii: [...radii], borders: [...borders] };
  });
  found.colors.forEach((color) => colors.add(color));
  found.radii.forEach((radius) => radii.add(radius));
  found.borders.forEach((border) => borders.add(border));
}
try {
  for (const route of [
    'home',
    'services',
    'about',
    'pricing',
    'faqs',
    'spaces',
    'academy',
    'contact',
    '404',
  ]) {
    await page.goto(`http://localhost:4180/${route}/?lang=en`);
    await page.evaluate(() => document.fonts.ready);
    await capture();
    if (route === 'home') {
      for (const chapter of [0, 4, 8]) {
        await page.evaluate(async (index) => {
          const story = document.querySelector('[data-cinema-enabled]');
          if (!story) return;
          const stage = story.querySelector('.cinematic-stage');
          scrollTo({
            top:
              story.getBoundingClientRect().top +
              scrollY -
              64 +
              ((story.clientHeight - stage.clientHeight) * index) / 8,
            behavior: 'instant',
          });
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        }, chapter);
        await capture();
      }
    }
    if (route === 'faqs') {
      await page.locator('main summary').first().click();
      await capture();
    }
    if (route === 'pricing') {
      await page.getByRole('button', { name: 'Build estimate', exact: true }).click();
      const calculator = page.locator('.public-estimate-dialog');
      await calculator.getByLabel('Weight', { exact: true }).fill('8');
      await calculator.getByLabel('Arrival date', { exact: true }).fill('2026-12-24');
      await calculator.getByLabel('Pickup date', { exact: true }).fill('2026-12-26');
      await calculator.locator('.estimate-grand-total output').waitFor();
      await page.locator('tr[data-estimate-match]').waitFor();
      await calculator.getByRole('combobox', { name: 'Pet type', exact: true }).click();
      await capture();
      await page.keyboard.press('Escape');
      await calculator
        .getByRole('combobox', { name: 'Arrival date', exact: true })
        .press('ArrowDown');
      await capture();
      await page.keyboard.press('Escape');
      await calculator.getByRole('button', { name: 'Close', exact: true }).click();
    }
    if (route === 'spaces') {
      await page.locator('.photo-open').first().click();
      await capture();
      await page.keyboard.press('Escape');
    }
    if (route === 'services') {
      await page.locator('.sign-in-link').click();
      await capture();
      await page.keyboard.press('Escape');
    }
    await page.locator('.marketing-header nav a').first().hover();
    await capture();
    await page.locator('.marketing-header .brand').focus();
    await capture();
  }
  await writeFile(
    'packages/brand/marketing-rendered-colors.json',
    JSON.stringify([...colors].sort(), null, 2) + '\n',
  );
  await writeFile(
    'packages/brand/marketing-geometry-inventory.json',
    JSON.stringify({ radii: [...radii].sort(), borders: [...borders].sort() }, null, 2) + '\n',
  );
  console.log(
    `Audited ${colors.size} rendered UI/vector colors across all public pages, SVGs and interactive states.`,
  );
} finally {
  await browser.close();
}
