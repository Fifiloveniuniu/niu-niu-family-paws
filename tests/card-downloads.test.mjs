import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { unzipSync, strFromU8 } from 'fflate';
import { PDFDocument } from 'pdf-lib';
import { printPng, zipCardPair, pdfCardPair } from '../packages/brand/card-downloads.mjs';
test('paired downloads retain two localized images, 300ppi metadata and exact two-page card dimensions', async () => {
  const raw = await sharp({
    create: { width: 1050, height: 600, channels: 3, background: '#fff8ef' },
  })
    .png()
    .toBuffer();
  const png = printPng(raw);
  const metadata = await sharp(png).metadata();
  assert.equal(metadata.width, 1050);
  assert.equal(metadata.height, 600);
  assert.equal(metadata.density, 300);
  assert.deepEqual(await sharp(raw).raw().toBuffer(), await sharp(png).raw().toBuffer());
  for (const [language, sides] of Object.entries({
    en: ['front', 'back'],
    zh: ['正面', '背面'],
    es: ['anverso', 'reverso'],
  })) {
    const zip = unzipSync(await zipCardPair([png, png], language, 'png'));
    assert.deepEqual(
      Object.keys(zip),
      sides.map((side) => side + '.png'),
    );
    const svgs = unzipSync(
      await zipCardPair(['<svg>front</svg>', '<svg>back</svg>'], language, 'svg'),
    );
    assert.deepEqual(
      Object.keys(svgs),
      sides.map((side) => side + '.svg'),
    );
    assert.equal(strFromU8(svgs[sides[1] + '.svg']), '<svg>back</svg>');
    const pdf = await PDFDocument.load(await pdfCardPair([png, png], 'Niu Niu', language));
    assert.equal(pdf.getPageCount(), 2);
    assert.deepEqual(
      pdf.getPages().map((page) => page.getSize()),
      [
        { width: 252, height: 144 },
        { width: 252, height: 144 },
      ],
    );
  }
  await assert.rejects(pdfCardPair([png], 'Niu Niu', 'en'), /both sides/);
  await assert.rejects(zipCardPair([png], 'en', 'png'), /both sides/);
});
