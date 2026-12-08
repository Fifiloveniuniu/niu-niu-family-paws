import QRCode from 'qrcode';
const xml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c],
  );

export function renderBusinessCard(business, { logo, lora, nunito, licenses }) {
  const website = new URL(business.website);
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
  const qrGraphic = `<svg x="700" y="206" width="286" height="286" viewBox="0 0 ${qrSize} ${qrSize}" shape-rendering="crispEdges" aria-label="Website QR code"><rect width="${qrSize}" height="${qrSize}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
  const words = business.name.split(' ');
  const nameFirst = words.slice(0, 2).join(' ');
  const nameSecond = words.slice(2).join(' ');
  const front = `<rect width="1050" height="600" fill="${cream}"/>
    <defs><clipPath id="logo-circle"><circle cx="254" cy="268" r="179"/></clipPath></defs>
    <image x="53" y="65" width="402" height="402" href="${logo}" clip-path="url(#logo-circle)"/>
    <g fill="${forest}">
    ${text(492, 208, 82, nameFirst, 'class="serif"')}
    ${text(495, 266, 42, nameSecond, 'letter-spacing="2"')}
    <path d="M495 302h94" stroke="${blush}" stroke-width="5"/>
    ${text(495, 354, 32, business.card.services.en)}
    ${text(495, 398, 30, business.card.services.zh)}
    ${text(525, 501, 31, business.tagline.en, 'text-anchor="middle"')}
    ${text(525, 546, 28, business.tagline.zh, 'text-anchor="middle"')}
    </g>`;
  const contacts = Object.entries(business.contact).filter(([, value]) => value.trim());
  if (contacts.length > 4) throw Error('Card supports up to four contact fields.');
  const contactText = contacts
    .map(([kind, value], index) => {
      const y = (contacts.length === 1 ? 280 : contacts.length === 2 ? 247 : 220) + index * 65;
      return (
        text(
          68,
          y,
          contacts.length <= 2 ? 28 : 24,
          `${business.contactLabels[kind].en} / ${business.contactLabels[kind].zh}`,
          `fill="${blush}"`,
        ) +
        text(
          68,
          y + 40,
          contacts.length <= 2 ? 38 : 31,
          value,
          value.length > 30 ? 'textLength="600" lengthAdjust="spacingAndGlyphs"' : '',
        )
      );
    })
    .join('');
  const back = `<rect width="1050" height="600" fill="${forest}"/>
    <g fill="${cream}">
    ${text(68, 94, 40, business.name, 'class="serif"')}
    ${text(68, 145, 29, business.tagline.en)}
    <path d="M68 177H982" stroke="${blush}" stroke-opacity=".55"/>
    ${contactText}
    ${qrGraphic}
    ${text(843, 531, 27, business.card.scan.en, 'text-anchor="middle"')}
    ${text(843, 565, 26, business.card.scan.zh, 'text-anchor="middle"')}
    ${text(68, 499, 24, 'Website / 网站', `fill="${blush}"`)}
    ${text(68, 541, 30, website.hostname)}
    </g>`;
  const svg = (body, title, dimensions = 'width="3.5in" height="2in" viewBox="0 0 1050 600"') =>
    `<svg xmlns="http://www.w3.org/2000/svg" ${dimensions} role="img" aria-labelledby="title"><title id="title">${xml(title)}</title>${styles}<metadata>${xml(licenses)}</metadata>${body}</svg>`;
  const preview = svg(
    `<rect width="1210" height="1440" fill="#e9e6df"/><svg x="80" y="80" width="1050" height="600" viewBox="0 0 1050 600">${front}</svg><svg x="80" y="760" width="1050" height="600" viewBox="0 0 1050 600">${back}</svg>`,
    `${business.name}: front and back`,
    'width="1210" height="1440" viewBox="0 0 1210 1440"',
  );
  return {
    'front.svg': svg(front, `${business.name}: front`),
    'back.svg': svg(back, `${business.name}: back`),
    'preview.svg': preview,
  };
}
