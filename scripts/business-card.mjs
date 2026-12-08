import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, relative, sep, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import QRCode from 'qrcode';

const root = resolve(import.meta.dirname, '..');
export const businessConfigPath = resolve(root, 'packages/brand/business.json');
const xml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c],
  );

export async function businessCardAssets(config) {
  const business = config ?? JSON.parse(await readFile(businessConfigPath, 'utf8'));
  const website = new URL(business.website);
  if (website.protocol !== 'https:') throw Error('The public website must use HTTPS.');
  for (const color of Object.values(business.colors))
    if (!/^#[0-9a-f]{6}$/i.test(color)) throw Error('Brand colors must be six-digit hex colors.');
  const publicRoot = resolve(root, 'public');
  const logoPath = resolve(publicRoot, '.' + business.logo);
  if (!business.logo.startsWith('/') || relative(publicRoot, logoPath).startsWith('..' + sep))
    throw Error('The logo must be a local public asset.');
  const mime = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
  }[extname(logoPath).toLowerCase()];
  if (!mime) throw Error('Unsupported logo format.');
  const logo = `data:${mime};base64,${(await readFile(logoPath)).toString('base64')}`;
  const [lora, nunito] = await Promise.all(
    ['lora', 'nunito'].map(async (name) =>
      (await readFile(resolve(publicRoot, `fonts/${name}.ttf`))).toString('base64'),
    ),
  );
  const licenses = (
    await Promise.all(
      ['Lora-OFL.txt', 'Nunito-Sans-OFL.txt'].map((name) =>
        readFile(resolve(publicRoot, 'fonts', name), 'utf8'),
      ),
    )
  ).join('\n\n');
  const styles = `<style>@font-face{font-family:CardSerif;src:url(data:font/ttf;base64,${lora})} @font-face{font-family:CardSans;src:url(data:font/ttf;base64,${nunito})} text{font-family:CardSans,'PingFang SC','Microsoft YaHei',sans-serif} .serif{font-family:CardSerif,serif}</style>`;
  const { forest, cream, blush } = business.colors;
  const text = (x, y, size, value, extra = '') =>
    `<text x="${x}" y="${y}" font-size="${size}" ${extra}>${xml(value)}</text>`;
  const qr = QRCode.create(business.website, { errorCorrectionLevel: 'M' });
  let path = '';
  for (let y = 0; y < qr.modules.size; y++)
    for (let x = 0; x < qr.modules.size; x++)
      if (qr.modules.get(y, x)) path += `M${x + 4},${y + 4}h1v1h-1z`;
  const qrSize = qr.modules.size + 8;
  const qrGraphic = `<svg x="708" y="211" width="270" height="270" viewBox="0 0 ${qrSize} ${qrSize}" shape-rendering="crispEdges" aria-label="Website QR code"><rect width="${qrSize}" height="${qrSize}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
  const words = business.name.split(' ');
  const nameFirst = words.slice(0, 2).join(' ');
  const nameSecond = words.slice(2).join(' ');
  const front = `<rect width="1050" height="600" fill="${cream}"/>
    <path d="M0 566Q310 502 570 570T1050 550V600H0Z" fill="${blush}" opacity=".4"/>
    <defs><clipPath id="logo-circle"><circle cx="254" cy="268" r="179"/></clipPath></defs>
    <image x="53" y="65" width="402" height="402" href="${logo}" clip-path="url(#logo-circle)"/>
    <g fill="${forest}">
    ${text(492, 212, 73, nameFirst, 'class="serif"')}
    ${text(495, 267, 40, nameSecond, 'letter-spacing="2"')}
    <path d="M495 302h94" stroke="${blush}" stroke-width="5"/>
    ${text(495, 354, 29, business.card.services.en)}
    ${text(495, 396, 27, business.card.services.zh)}
    ${text(525, 510, 28, business.tagline.en, 'text-anchor="middle"')}
    ${text(525, 551, 25, business.tagline.zh, 'text-anchor="middle"')}
    </g>`;
  const contacts = Object.entries(business.contact).filter(([, value]) => value.trim());
  if (contacts.length > 4) throw Error('Card supports up to four contact fields.');
  const contactText = contacts
    .map(([kind, value], index) => {
      const y = 230 + index * 61;
      return (
        text(
          68,
          y,
          20,
          `${business.contactLabels[kind].en} / ${business.contactLabels[kind].zh}`,
          `fill="${blush}"`,
        ) +
        text(
          68,
          y + 32,
          28,
          value,
          'textLength="' +
            Math.min(600, Math.max(180, value.length * 15)) +
            '" lengthAdjust="spacingAndGlyphs"',
        )
      );
    })
    .join('');
  const back = `<rect width="1050" height="600" fill="${forest}"/>
    <g fill="${cream}">
    ${text(68, 94, 37, business.name, 'class="serif"')}
    ${text(68, 144, 26, `${business.card.services.en} / ${business.card.services.zh}`)}
    <path d="M68 177H982" stroke="${blush}" stroke-opacity=".55"/>
    ${contactText}
    ${qrGraphic}
    ${text(843, 516, 21, business.card.scan.en, 'text-anchor="middle"')}
    ${text(843, 548, 21, business.card.scan.zh, 'text-anchor="middle"')}
    ${text(68, 538, 28, website.hostname)}
    </g>`;
  const svg = (body, title, dimensions = 'width="3.5in" height="2in" viewBox="0 0 1050 600"') =>
    `<svg xmlns="http://www.w3.org/2000/svg" ${dimensions} role="img" aria-labelledby="title"><title id="title">${xml(title)}</title>${styles}<metadata>${xml(licenses)}</metadata>${body}</svg>`;
  const preview = svg(
    `<rect width="1210" height="1440" fill="#e9e6df"/><svg x="80" y="80" width="1050" height="600" viewBox="0 0 1050 600">${front}</svg><svg x="80" y="760" width="1050" height="600" viewBox="0 0 1050 600">${back}</svg>`,
    `${business.name}: front and back`,
    'width="1210" height="1440" viewBox="0 0 1210 1440"',
  );
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${xml(business.name)} · Business card</title><style>body{margin:0;background:${cream};color:${forest};font:16px system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:32px 24px}h1{font-size:28px}nav{display:flex;flex-wrap:wrap;gap:16px;margin:24px 0}a{color:inherit;min-height:44px;display:inline-flex;align-items:center}img{display:block;width:100%;height:auto;margin:0 0 24px}section{display:grid;grid-template-columns:1fr 1fr;gap:24px}@media(max-width:700px){section{grid-template-columns:1fr}}</style><main><h1>${xml(business.name)} · Business card / 名片</h1><p>3.5 × 2 inches · Editable SVG · 可编辑 SVG</p><nav><a href="front.svg" download>Download front / 下载正面</a><a href="back.svg" download>Download back / 下载背面</a><a href="preview.svg" download>Download both / 下载双面预览</a><a href="${xml(business.website)}">Website / 网站 ↗</a></nav><section><div><h2>Front / 正面</h2><img src="front.svg" alt="Business card front"></div><div><h2>Back / 背面</h2><img src="back.svg" alt="Business card back with website QR code"></div></section><p>The QR code opens ${xml(business.website)}. / 扫码即可访问网站。</p></main></html>`;
  return {
    'front.svg': svg(front, `${business.name}: front`),
    'back.svg': svg(back, `${business.name}: back`),
    'preview.svg': preview,
    'index.html': html,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const destination = resolve(root, 'output/business-card');
  await mkdir(destination, { recursive: true });
  for (const [name, content] of Object.entries(await businessCardAssets()))
    await writeFile(resolve(destination, name), content);
  console.log('Generated standalone SVG cards and preview in output/business-card/');
}
