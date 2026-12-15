import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import jsQR from 'jsqr';
import { businessCardAssets } from '../scripts/business-card.mjs';
import { cardStyles } from '../packages/brand/render-card.mjs';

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
  assert.match(assets['front.svg'], /ISC License/);
  assert.match(assets['back.svg'], /Simple Icons/);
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
    assert.ok(assets['front.svg'].includes(business.card.services[language]));
    assert.ok(assets['back.svg'].includes(business.contactLabels.wechat[language]));
    const backText = [...assets['back.svg'].matchAll(/<text[^>]*>(.*?)<\/text>/g)]
      .map((match) => match[1])
      .join(' ');
    assert.ok(!assets['back.svg'].includes('data-qr-background'));
    assert.ok(!backText.includes(business.card.scan[language]));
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

test('both faces have fully opaque backgrounds', async () => {
  const assets = await businessCardAssets();
  for (const side of ['front', 'back']) {
    const { data, info } = await sharp(Buffer.from(assets[side + '.svg']))
      .resize(1050)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (let i = 3; i < data.length; i += 4) assert.equal(data[i], 255);
  }
});

test('each card style preserves print dimensions, opaque backgrounds and a scannable QR', async () => {
  const fills = new Set();
  for (const style of cardStyles) {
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
  assert.ok(fills.size >= 3, 'The collection needs coordinated light and warm contact surfaces');
});

test('all design palettes keep print text readable against its background', async () => {
  const { getCardElements, colorContrast } = await import('../packages/brand/render-card.mjs');
  for (const style of cardStyles) {
    const items = getCardElements(business, style);
    for (const [id, item] of Object.entries(items)) {
      if (item.type !== 'text' || !item.visible) continue;
      assert.ok(item.fontSize >= 42, style + ': ' + id + ' is too small');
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

test('original logo vector borders stay even independently of typography', async () => {
  const { getCardElements } = await import('../packages/brand/render-card.mjs');
  for (const style of cardStyles) {
    const { renderBusinessCard } = await import('../packages/brand/render-card.mjs');
    const logo =
      'data:image/png;base64,' +
      (await readFile(new URL('../public/images/marketing/logo.png', import.meta.url))).toString(
        'base64',
      );
    const assets = renderBusinessCard(
      business,
      { logo, lora: '', nunito: '', licenses: '' },
      'en',
      style,
      // Isolate the vector rim from unrelated system-font fallback text.
      // Real embedded-font text/logo clearance is covered by Chrome in six languages.
      { logo: { visible: true }, frontName: { visible: false }, frontSuffix: { visible: false } },
    );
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
      for (const [channel, value] of mark.borderColor
        .slice(1)
        .match(/../g)
        .map((value) => parseInt(value, 16))
        .entries())
        assert.ok(Math.abs(data[offset + channel] - value) < 5, style + ': circular border');
    }
  }
});

test('clean QR remains readable under reduced size, desaturation and mild blur', async () => {
  const assets = await businessCardAssets();
  assert.ok(!assets['back.svg'].includes('data-qr-background'));
  for (const width of [1050, 525, 350]) {
    const { data, info } = await sharp(Buffer.from(assets['back.svg']))
      .resize(width)
      .modulate({ saturation: 0, brightness: 0.85 })
      .blur(0.3)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(
      jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data,
      business.website,
    );
  }
  const illustrated = await businessCardAssets(undefined, 'en', 'illustrated');
  assert.ok(illustrated['front.svg'].includes('data-card-element="logo"'));
  assert.ok(!illustrated['front.svg'].includes('data-card-element="careIllustration"'));
  assert.ok(!illustrated['back.svg'].includes('data-card-element="qrCaption"'));
  assert.ok(!illustrated['back.svg'].includes('data-card-element="websiteLabel"'));
  assert.ok(!illustrated['back.svg'].includes('data-card-element="website"'));
  assert.ok(illustrated['back.svg'].includes('408-596-3152'));
  const { getCardElements } = await import('../packages/brand/render-card.mjs');
  const elements = getCardElements(business, 'illustrated');
  const { data, info } = await sharp(Buffer.from(illustrated['back.svg']))
    .resize(1050)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const color = elements.qr.background
    .slice(1)
    .match(/../g)
    .map((value) => parseInt(value, 16));
  for (const [x, y] of [
    [elements.qr.x - 3, elements.qr.y + elements.qr.size / 2],
    [elements.qr.x + 2, elements.qr.y + 2],
  ]) {
    const at = (Math.round(y) * info.width + Math.round(x)) * 4;
    color.forEach((channel, i) =>
      assert.ok(
        Math.abs(data[at + i] - channel) < 3,
        'QR quiet zone must match its actual card surface',
      ),
    );
  }
});

test('the fifty-card collection preserves the original fourteen and uses original local campaign artwork', async () => {
  assert.equal(cardStyles.length, 51);
  assert.deepEqual(cardStyles.slice(0, 14), [
    'classic',
    'soft',
    'minimal',
    'illustrated',
    'artist',
    'portrait',
    'pop',
    'journey',
    'tangerine',
    'mosaic',
    'abstract',
    'confetti',
    'rosette',
    'modern',
  ]);
  assert.ok(Object.keys(business.marketingArtwork).length >= 22);
  for (const path of Object.values(business.marketingArtwork)) {
    assert.ok(path.startsWith('/images/branding/') && path.endsWith('-original.png'));
    const bytes = await readFile(new URL('../public' + path, import.meta.url));
    assert.ok(bytes.length > 1000);
  }
  const { cardDesigns } = await import('../packages/brand/card-designs.mjs');
  const pawParty = await businessCardAssets(undefined, 'en', 'pawparty');
  for (const asset of ['pet_boarding_09', 'dog1', 'walking_05', 'dog3'])
    assert.match(
      pawParty['front.svg'],
      new RegExp(`data-card-illustration="${asset}"[^>]*href="data:image/webp;base64,`),
    );
  const signatures = cardStyles.map((id) => JSON.stringify(cardDesigns[id]));
  assert.equal(new Set(signatures).size, 51);
  const rendered = await businessCardAssets(undefined, 'zh', 'cuddle');
  assert.ok(rendered['front.svg'].includes('data-card-illustration="carePets"'));
  assert.ok(!/href="\//.test(rendered['front.svg']), 'Editable export must embed its illustration');
  const nameText = [...rendered['back.svg'].matchAll(/<text[^>]*>(.*?)<\/text>/g)]
    .map((m) => m[1])
    .join(' ');
  assert.ok(!nameText.includes(business.legalName));
  assert.ok(!rendered['back.svg'].includes('data-card-element="backName"'));
});

test('reverse contacts align with QR centers and QR uses the uninterrupted card surface', async () => {
  const { cardDesigns } = await import('../packages/brand/card-designs.mjs');
  const { getCardElements } = await import('../packages/brand/render-card.mjs');
  for (const id of cardStyles) {
    const design = cardDesigns[id],
      elements = getCardElements(business, id);
    assert.equal(elements.qr.background, design.palette.back, id + ' has no special QR field');
    if (['right', 'left', 'sideTitle', 'letterhead'].includes(design.backLayout)) {
      const contactCenter =
        (elements.wechatValue.y + elements.phoneValue.y) / 2 -
        16 -
        (design.backContactOffsetY ?? 0);
      assert.equal(contactCenter, elements.qr.y + elements.qr.size / 2, id + ' vertical balance');
    }
    const rendered = await businessCardAssets(undefined, 'en', id);
    assert.ok(!rendered['back.svg'].includes('data-card-element="backName"'));
    assert.ok(!rendered['back.svg'].includes('data-card-element="divider"'));
  }
});
