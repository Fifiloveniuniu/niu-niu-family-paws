import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import jsQR from 'jsqr';
import { businessCardAssets } from '../scripts/business-card.mjs';

const business = JSON.parse(
  await readFile(new URL('../packages/brand/business.json', import.meta.url)),
);

test('standalone SVG QR opens the configured website at print and reduced sizes', async () => {
  const assets = await businessCardAssets();
  for (const width of [1050, 350]) {
    const { data, info } = await sharp(Buffer.from(assets['back.svg']))
      .resize(width)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const decoded = jsQR(new Uint8ClampedArray(data), info.width, info.height);
    assert.equal(decoded?.data, business.website);
  }
  assert.match(assets['front.svg'], /width="3.5in" height="2in"/);
  assert.match(assets['front.svg'], /data:image\/png;base64,/);
  assert.match(assets['front.svg'], /data:font\/ttf;base64,/);
});

test('config changes regenerate contact text and QR destination with safe XML escaping', async () => {
  const changed = structuredClone(business);
  changed.name = 'Happy Paws Studio';
  changed.website = 'https://example.com/pets?lang=zh&source=card';
  changed.contact.email = 'care+test@example.com';
  changed.contact.wechat = 'Example <&> "contact"';
  changed.tagline.en = 'Care & love';
  const assets = await businessCardAssets(changed);
  assert.match(assets['back.svg'], /care\+test@example.com/);
  assert.match(assets['back.svg'], /Example &lt;&amp;&gt; &quot;contact&quot;/);
  assert.match(assets['front.svg'], /Care &amp; love/);
  assert.match(assets['front.svg'], /Happy Paws/);
  assert.doesNotMatch(assets['front.svg'], />Niu Niu</);
  const { data, info } = await sharp(Buffer.from(assets['back.svg']))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  assert.equal(jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data, changed.website);
  const invalid = { ...business, website: 'javascript:alert(1)' };
  await assert.rejects(businessCardAssets(invalid), /HTTPS/);
});

test('card text follows the selected language while preserving the brand and working QR', async () => {
  for (const language of ['en', 'zh', 'es']) {
    const assets = await businessCardAssets(undefined, language);
    assert.ok(
      [...assets['front.svg'].matchAll(/<text[^>]*>(.*?)<\/text>/g)]
        .map((match) => match[1])
        .join(' ')
        .includes(business.card.services[language]),
    );
    assert.ok(assets['front.svg'].includes(business.tagline[language]));
    assert.ok(assets['back.svg'].includes(business.contactLabels.wechat[language]));
    const backText = [...assets['back.svg'].matchAll(/<text[^>]*>(.*?)<\/text>/g)]
      .map((match) => match[1])
      .join(' ');
    assert.ok(backText.includes(business.card.scan[language]));
    if (language !== 'zh')
      assert.doesNotMatch(assets['front.svg'] + assets['back.svg'], /[\u3400-\u9fff]/);
    const { data, info } = await sharp(Buffer.from(assets['back.svg']))
      .resize(350)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(
      jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data,
      business.website,
    );
  }
});

test('both faces are opaque and the logo has a uniform circular brand-colored border', async () => {
  const assets = await businessCardAssets();
  for (const side of ['front', 'back']) {
    const { data, info } = await sharp(Buffer.from(assets[side + '.svg']))
      .resize(1050)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (let i = 3; i < data.length; i += 4) assert.equal(data[i], 255);
    if (side === 'front')
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
        const x = Math.round(254 + 402 * 0.43 * Math.cos(angle)),
          y = Math.round(268 + 402 * 0.43 * Math.sin(angle));
        const offset = (y * info.width + x) * 4;
        for (const [channel, value] of [49, 89, 76].entries())
          assert.ok(Math.abs(data[offset + channel] - value) < 4);
      }
  }
});

test('each card style preserves print dimensions, opaque backgrounds and a scannable QR', async () => {
  const fills = new Set();
  for (const style of ['classic', 'soft', 'minimal']) {
    const assets = await businessCardAssets(undefined, 'en', style);
    assert.match(assets['front.svg'], /width="3.5in" height="2in"/);
    assert.ok(assets['back.svg'].includes(`data-card-style="${style}"`));
    fills.add(assets['back.svg'].match(/<rect[^>]*width="1050" height="600" fill="([^"]+)"/)[1]);
    const { data, info } = await sharp(Buffer.from(assets['back.svg']))
      .resize(350)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(
      jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data,
      business.website,
    );
    for (let i = 3; i < data.length; i += 4) assert.equal(data[i], 255);
  }
  assert.equal(fills.size, 3);
});

test('all design palettes keep print text readable against its background', async () => {
  const { getCardElements, colorContrast } = await import('../packages/brand/render-card.mjs');
  for (const style of ['classic', 'soft', 'minimal']) {
    const items = getCardElements(business, style);
    for (const [id, item] of Object.entries(items)) {
      if (item.type !== 'text') continue;
      assert.ok(item.fontSize >= 34, style + ': ' + id + ' is too small');
      assert.ok(
        colorContrast(item.fill, items[item.face + 'Background'].fill) >= 4.5,
        style + ': ' + id + ' needs more contrast',
      );
    }
    for (const language of ['en', 'zh', 'es']) {
      const assets = await businessCardAssets(undefined, language, style);
      const { data, info } = await sharp(Buffer.from(assets['back.svg']))
        .resize(350)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      assert.equal(
        jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data,
        business.website,
      );
    }
  }
});

test('every design replaces the original logo rim with an even vector circle', async () => {
  const { getCardElements } = await import('../packages/brand/render-card.mjs');
  for (const style of ['classic', 'soft', 'minimal']) {
    const assets = await businessCardAssets(undefined, 'en', style);
    const mark = getCardElements(business, style).logo;
    const { data, info } = await sharp(Buffer.from(assets['front.svg']))
      .resize(1050)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 36) {
      const x = Math.round(mark.x + mark.size * 0.5 + mark.size * 0.43 * Math.cos(angle));
      const y = Math.round(mark.y + mark.size * 0.505 + mark.size * 0.43 * Math.sin(angle));
      const offset = (y * info.width + x) * 4;
      for (const [channel, value] of [49, 89, 76].entries())
        assert.ok(Math.abs(data[offset + channel] - value) < 5, style + ': circular border');
    }
  }
});
