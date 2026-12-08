import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

// Public screenshots only: use the existing localhost server without profile/cookie access.
const destination = 'docs/review/marketing-system';
await mkdir(destination, { recursive: true });
const routes = [
  'home',
  'services',
  'pricing',
  'about',
  'faqs',
  'spaces',
  'academy',
  'contact',
  '404',
];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 1440 ? 1000 : 844 },
    });
    const thumbWidth = width === 1440 ? 400 : 260;
    const thumbHeight = Math.round(((width === 1440 ? 1000 : 844) * thumbWidth) / width);
    const gap = 24;
    const composites = [];
    for (const [index, route] of routes.entries()) {
      await page.goto(`http://localhost:4180/${route}/?lang=en`);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images]
            .filter((image) => image.loading !== 'lazy')
            .map((image) => image.decode().catch(() => {})),
        );
      });
      // Reach the settled opening pose without altering the reversible cinematic behavior.
      if (route === 'home')
        await page.waitForFunction(
          () =>
            parseFloat(
              document
                .querySelector('[data-cinema-enabled]')
                ?.style.getPropertyValue('--intro-progress') || '1',
            ) >= 1,
        );
      const capture = await page.screenshot({
        path: `${destination}/preview-${route}-${width}.png`,
      });
      const image = await sharp(capture).resize(thumbWidth, thumbHeight).png().toBuffer();
      const label = Buffer.from(
        `<svg width="${thumbWidth}" height="32" xmlns="http://www.w3.org/2000/svg"><text x="0" y="22" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#202522">${route === '404' ? 'Not found' : route[0].toUpperCase() + route.slice(1)}</text></svg>`,
      );
      const left = gap + (index % 3) * (thumbWidth + gap);
      const top = gap + Math.floor(index / 3) * (thumbHeight + 32 + gap);
      composites.push({ input: label, left, top }, { input: image, left, top: top + 32 });
    }
    await sharp({
      create: {
        width: thumbWidth * 3 + gap * 4,
        height: (thumbHeight + 32) * 3 + gap * 4,
        channels: 3,
        background: '#ffffff',
      },
    })
      .composite(composites)
      .png()
      .toFile(`${destination}/overview-${width}.png`);
    await page.close();
  }
} finally {
  await browser.close();
}
console.log('Created desktop and phone public-page overview PNGs.');
