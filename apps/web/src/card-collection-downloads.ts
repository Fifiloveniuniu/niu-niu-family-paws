import { PDFDocument } from 'pdf-lib';
import { raster } from './card-downloads';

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
  for await (const entry of entries) {
    const x = (index % 5) * 420,
      y = Math.floor(index / 5) * 520;
    ctx.fillStyle = '#4b3028';
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`${index + 1}. ${entry.name}`, x + 210, y + 28, 400);
    for (const [side, key] of ['front.svg', 'back.svg'].entries()) {
      const png = await raster(entry.files[key]);
      if (pdf) {
        const image = await pdf.embedPng(png);
        pdf.addPage([252, 144]).drawImage(image, { x: 0, y: 0, width: 252, height: 144 });
      } else {
        const bitmap = await createImageBitmap(
          new Blob([new Uint8Array(png)], { type: 'image/png' }),
        );
        ctx.font = '14px sans-serif';
        ctx.fillText(faces[side], x + 210, y + 54 + side * 230);
        ctx.drawImage(bitmap, x + 42, y + 65 + side * 230, 336, 192);
        bitmap.close();
      }
    }
    index++;
  }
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
