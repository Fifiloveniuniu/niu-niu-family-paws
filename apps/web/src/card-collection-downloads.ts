import { PDFDocument } from 'pdf-lib';
import { raster, rasterCardTitle, cardTitleFont } from './card-downloads';
import { addCardPairPage, cardDesignLabel } from '../../../packages/brand/card-downloads.mjs';

type Entry = { name: string; files: Record<string, string> };
export async function downloadCardCollection(
  entries: AsyncIterable<Entry>,
  count: number,
  language: string,
  title: string,
  format: 'pdf' | 'png',
  faces: [string, string],
) {
  const pdf = format === 'pdf' ? await PDFDocument.create() : undefined;
  if (pdf) {
    pdf.setTitle(title);
    pdf.setLanguage(language);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 2100;
  canvas.height = Math.ceil(count / 5) * 520;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Canvas unavailable');
  ctx.fillStyle = '#fff8ef';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let index = 0;
  const labels: string[] = [];
  for await (const entry of entries) {
    const x = (index % 5) * 420,
      y = Math.floor(index / 5) * 520;
    ctx.fillStyle = '#4b3028';
    ctx.textAlign = 'center';
    const label = cardDesignLabel(index, entry.name);
    labels.push(label);
    await document.fonts.load(cardTitleFont(language, 18), label);
    ctx.font = cardTitleFont(language, 18);
    ctx.fillText(label, x + 210, y + 28, 400);
    const pair: Uint8Array[] = [];
    for (const [side, key] of ['front.svg', 'back.svg'].entries()) {
      const png = await raster(entry.files[key]);
      if (pdf) {
        pair.push(png);
      } else {
        const bitmap = await createImageBitmap(
          new Blob([new Uint8Array(png)], { type: 'image/png' }),
        );
        ctx.font = '14px sans-serif';
        ctx.fillText(faces[side], x + 210, y + 54 + side * 230);
        ctx.drawImage(bitmap, x + 42, y + 65 + side * 230, 336, 192);
        ctx.strokeStyle = '#b9a18d';
        ctx.lineWidth = 2;
        // Draw outside the trim area so the artwork and QR quiet space stay intact.
        ctx.strokeRect(x + 41, y + 64 + side * 230, 338, 194);
        bitmap.close();
      }
    }
    if (pdf)
      await addCardPairPage(pdf, pair, { image: await rasterCardTitle(label, language), label });
    index++;
  }
  if (pdf) pdf.setSubject(labels.join('\n'));
  const blob = pdf
    ? new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' })
    : await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (value) => (value ? resolve(value) : reject(Error('Export failed'))),
          'image/png',
        ),
      );
  const url = URL.createObjectURL(blob),
    link = document.createElement('a');
  link.href = url;
  link.download = `${title}-${language}-all.${format}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
