import { printPng, zipCardPair, pdfCardPair } from '../../../packages/brand/card-downloads.mjs';
export type CardDownloadFormat = 'pdf' | 'png' | 'svg';
export async function raster(svg: string): Promise<Uint8Array> {
  await document.fonts.ready;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1050;
    canvas.height = 600;
    const context = canvas.getContext('2d');
    if (!context) throw Error('Canvas unavailable');
    context.drawImage(image, 0, 0, 1050, 600);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(Error('Image export failed'))),
        'image/png',
      ),
    );
    return printPng(new Uint8Array(await blob.arrayBuffer()));
  } finally {
    URL.revokeObjectURL(url);
  }
}
export async function downloadCardPair(
  files: Record<string, string>,
  language: string,
  title: string,
  format: CardDownloadFormat,
) {
  const pair = [files['front.svg'], files['back.svg']];
  const data =
    format === 'svg'
      ? await zipCardPair(pair, language, 'svg')
      : await (async () => {
          const images = await Promise.all(pair.map(raster));
          return format === 'pdf'
            ? pdfCardPair(images, title, language)
            : zipCardPair(images, language, 'png');
        })();
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(data)], {
      type: format === 'pdf' ? 'application/pdf' : 'application/zip',
    }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = `${title}-${language}${format === 'pdf' ? '.pdf' : '-' + format + '.zip'}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
