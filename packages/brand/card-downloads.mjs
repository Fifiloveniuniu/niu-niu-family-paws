// Pair-only packaging is shared by the administrator UI and the export checks.
const sideNames = {
  en: ['front', 'back'],
  zh: ['正面', '背面'],
  es: ['anverso', 'reverso'],
  tl: ['harap', 'likod'],
  vi: ['mat-truoc', 'mat-sau'],
  ko: ['앞면', '뒷면'],
};
export function pairFileNames(language, extension) {
  return (sideNames[language] ?? sideNames.en).map((side) => `${side}.${extension}`);
}
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
export function printPng(bytes) {
  // A browser canvas encodes 96dpi metadata. Replace it with the actual 300ppi
  // trim-size density, preserving all image data and any unrelated PNG chunks.
  const parts = [bytes.slice(0, 8)];
  const chunk = new Uint8Array(21),
    view = new DataView(chunk.buffer);
  view.setUint32(0, 9);
  chunk.set([112, 72, 89, 115], 4); // pHYs
  view.setUint32(8, 11811);
  view.setUint32(12, 11811);
  chunk[16] = 1;
  view.setUint32(17, crc32(chunk.subarray(4, 17)));
  let cursor = 8;
  while (cursor < bytes.length) {
    const length = new DataView(bytes.buffer, bytes.byteOffset + cursor, 4).getUint32(0);
    const type = String.fromCharCode(...bytes.subarray(cursor + 4, cursor + 8));
    const end = cursor + length + 12;
    if (type !== 'pHYs') parts.push(bytes.slice(cursor, end));
    if (type === 'IHDR') parts.push(chunk);
    cursor = end;
  }
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}
export async function zipCardPair(pair, language, extension) {
  if (pair.length !== 2) throw Error('A card download must contain both sides');
  const { zipSync, strToU8 } = await import('fflate');
  const names = pairFileNames(language, extension);
  return zipSync(
    Object.fromEntries(
      pair.map((value, index) => [
        names[index],
        typeof value === 'string' ? strToU8(value) : value,
      ]),
    ),
    { level: 6 },
  );
}
// One review page per design; each face remains 3.5 x 2 inches at actual size.
// Quarter-inch outer margins and gap keep the two trim areas distinct.
export function cardDesignLabel(index, name) {
  return `${index + 1}. ${name}`;
}
export async function addCardPairPage(pdf, pair, caption) {
  if (pair.length !== 2) throw Error('A card download must contain both sides');
  const { rgb } = await import('pdf-lib');
  const page = pdf.addPage([288, 366]);
  if (caption) {
    const heading = await pdf.embedPng(caption.image);
    page.drawImage(heading, { x: 18, y: 336, width: 252, height: 21.6 });
  }
  for (const [index, png] of pair.entries()) {
    const image = await pdf.embedPng(png);
    const y = index === 0 ? 180 : 18;
    page.drawImage(image, { x: 18, y, width: 252, height: 144 });
    page.drawRectangle({
      x: 17.5,
      y: y - 0.5,
      width: 253,
      height: 145,
      borderWidth: 0.5,
      borderColor: rgb(185 / 255, 161 / 255, 141 / 255),
    });
  }
}
export async function pdfCardPair(pair, title, language, caption) {
  if (pair.length !== 2) throw Error('A card download must contain both sides');
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setLanguage(language);
  if (caption) pdf.setSubject(caption.label);
  await addCardPairPage(pdf, pair, caption);
  return pdf.save();
}
