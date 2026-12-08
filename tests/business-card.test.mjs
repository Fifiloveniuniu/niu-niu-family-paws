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
