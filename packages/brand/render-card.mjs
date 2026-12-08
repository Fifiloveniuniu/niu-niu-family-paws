import QRCode from 'qrcode';
const xml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c],
  );
const fonts = ['CardSerif', 'CardSans', 'Arial', 'Georgia'];
const numberRanges = {
  x: [0, 1050],
  y: [0, 600],
  size: [100, 450],
  width: [1, 1050],
  height: [1, 600],
  fontSize: [24, 120],
  fontWeight: [100, 900],
  letterSpacing: [-3, 20],
  lineHeight: [24, 120],
  rotation: [-180, 180],
  opacity: [0.1, 1],
  borderWidth: [0, 12],
  textWidth: [0, 800],
  wrapAt: [0, 60],
};
export const cardStyles = ['classic', 'soft', 'minimal'];
export function colorContrast(a, b) {
  const luminance = (color) => {
    const channels = color
      .slice(1)
      .match(/../g)
      .map((value) => parseInt(value, 16) / 255)
      .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const first = luminance(a),
    second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
function defaults(business, selectedStyle) {
  const { forest, cream, blush } = business.colors;
  const style = cardStyles.includes(selectedStyle) ? selectedStyle : 'classic';
  const palette = {
    classic: { front: cream, back: forest, backInk: cream, accent: blush },
    soft: { front: cream, back: blush, backInk: forest, accent: forest },
    minimal: { front: forest, back: '#ffffff', backInk: forest, accent: forest },
  }[style];
  const text = (face, x, y, fontSize, fill, extra = {}) => ({
    type: 'text',
    face,
    x,
    y,
    fontSize,
    fill,
    fontFamily: 'CardSans',
    fontWeight: 500,
    letterSpacing: 0,
    align: 'start',
    lineHeight: 32,
    wrapAt: 0,
    textWidth: 0,
    rotation: 0,
    opacity: 1,
    visible: true,
    ...extra,
  });
  const rect = (face, x, y, width, height, fill, opacity = 1) => ({
    type: 'rect',
    face,
    x,
    y,
    width,
    height,
    fill,
    opacity,
    rotation: 0,
    visible: true,
  });
  const items = {
    frontBackground: { type: 'background', face: 'front', fill: palette.front },
    logo: {
      type: 'logo',
      face: 'front',
      x: 53,
      y: 65,
      size: 402,
      fill: cream,
      borderColor: forest,
      borderWidth: 4,
      rotation: 0,
      opacity: 1,
      visible: true,
    },
    frontName: text('front', 492, 208, 82, forest, { fontFamily: 'CardSerif', fontWeight: 600 }),
    frontSuffix: text('front', 495, 270, 48, forest, { letterSpacing: 2 }),
    frontAccent: rect('front', 495, 300, 94, 5, palette.accent),
    services: text('front', 495, 352, 40, forest, { wrapAt: 19, lineHeight: 48 }),
    frontTagline: text('front', 525, 525, 40, forest, { align: 'middle' }),
    backBackground: { type: 'background', face: 'back', fill: palette.back },
    backName: text('back', 68, 94, 50, palette.backInk, {
      fontFamily: 'CardSerif',
      fontWeight: 600,
    }),
    backTagline: text('back', 68, 147, 38, palette.backInk),
    divider: rect('back', 68, 177, 914, 1, palette.accent, 0.55),
    qr: {
      type: 'qr',
      face: 'back',
      x: 700,
      y: 206,
      size: 286,
      fill: '#000000',
      background: '#ffffff',
      rotation: 0,
      visible: true,
    },
    qrCaption: text('back', 843, 537, 36, palette.backInk, {
      align: 'middle',
      wrapAt: 16,
      lineHeight: 40,
    }),
    websiteLabel: text('back', 68, 481, 36, palette.backInk, { fontWeight: 650 }),
    website: text('back', 68, 531, 38, palette.backInk),
  };
  const contacts = Object.entries(business.contact).filter(([, value]) => value.trim());
  if (contacts.length > 4) throw Error('Card supports up to four contact fields.');
  contacts.forEach(([kind, value], index) => {
    const y = (contacts.length === 1 ? 280 : contacts.length === 2 ? 247 : 220) + index * 65;
    items[kind + 'Label'] = text('back', 68, y, 36, palette.backInk, { fontWeight: 650 });
    items[kind + 'Value'] = text(
      'back',
      68,
      y + 48,
      contacts.length <= 2 ? 46 : 36,
      palette.backInk,
      { textWidth: value.length > 30 ? 600 : 0 },
    );
  });
  if (style === 'soft') {
    Object.assign(items.logo, { x: 660, y: 65, size: 310, borderWidth: 4 });
    Object.assign(items.frontName, { x: 74, y: 180, fontSize: 100 });
    Object.assign(items.frontSuffix, { x: 80, y: 245, fontSize: 50, letterSpacing: 4 });
    Object.assign(items.frontAccent, { x: 80, y: 285, width: 480, height: 6, fill: forest });
    Object.assign(items.services, { x: 80, y: 355, fontSize: 44, wrapAt: 24 });
    Object.assign(items.frontTagline, {
      x: 80,
      y: 510,
      align: 'start',
      fontSize: 42,
      wrapAt: 37,
      lineHeight: 48,
    });
    Object.assign(items.qr, { x: 68, y: 211 });
    Object.assign(items.qrCaption, { x: 211, y: 529 });
    for (const [id, item] of Object.entries(items)) {
      if (
        item.face === 'back' &&
        item.type === 'text' &&
        !['backName', 'backTagline', 'qrCaption'].includes(id)
      )
        item.x = 408;
    }
    items.website.fontSize = 34;
  }
  if (style === 'minimal') {
    for (const id of ['frontName', 'frontSuffix', 'frontTagline']) items[id].fill = cream;
    items.services.fill = cream;
    items.frontAccent.fill = blush;
    Object.assign(items.logo, { x: 740, y: 53, size: 220, borderWidth: 4 });
    Object.assign(items.frontName, {
      x: 70,
      y: 200,
      fontSize: 116,
      fontFamily: 'CardSans',
      fontWeight: 850,
    });
    Object.assign(items.frontSuffix, {
      x: 76,
      y: 280,
      fontSize: 64,
      letterSpacing: 0,
      fontWeight: 750,
    });
    Object.assign(items.frontAccent, { x: 76, y: 328, width: 890, height: 10 });
    Object.assign(items.services, { x: 76, y: 403, fontSize: 44, wrapAt: 0 });
    Object.assign(items.frontTagline, { x: 76, y: 529, align: 'start', fontSize: 40 });
    Object.assign(items.backName, { fontFamily: 'CardSans', fontWeight: 850, fontSize: 52 });
    Object.assign(items.divider, { height: 8, opacity: 1 });
    Object.assign(items.qr, { x: 700, y: 220 });
    Object.assign(items.qrCaption, { y: 529 });
  }
  return items;
}
export function sanitizeCardOverrides(business, style, overrides) {
  const base = defaults(business, style),
    clean = {};
  if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) return clean;
  for (const [id, values] of Object.entries(overrides)) {
    if (!Object.hasOwn(base, id) || !values || typeof values !== 'object' || Array.isArray(values))
      continue;
    const safe = {};
    for (const [key, value] of Object.entries(values)) {
      if (!Object.hasOwn(base[id], key) || ['type', 'face'].includes(key)) continue;
      if (
        ['fill', 'background', 'borderColor'].includes(key) &&
        typeof value === 'string' &&
        /^#[0-9a-f]{6}$/i.test(value)
      )
        safe[key] = value;
      else if (
        Object.hasOwn(numberRanges, key) &&
        typeof value === 'number' &&
        Number.isFinite(value)
      ) {
        const [minimum, maximum] = numberRanges[key];
        safe[key] = Math.min(maximum, Math.max(minimum, value));
      } else if (key === 'fontFamily' && fonts.includes(value)) safe[key] = value;
      else if (key === 'align' && ['start', 'middle', 'end'].includes(value)) safe[key] = value;
      else if (key === 'visible' && typeof value === 'boolean') safe[key] = value;
    }
    if (Object.keys(safe).length) clean[id] = safe;
  }
  // Keep machine-readable modules high contrast and large enough for this URL.
  if (clean.qr) {
    clean.qr.size = Math.max(220, clean.qr.size ?? base.qr.size);
    if (
      colorContrast(clean.qr.fill ?? base.qr.fill, clean.qr.background ?? base.qr.background) < 4.5
    ) {
      delete clean.qr.fill;
      delete clean.qr.background;
    }
  }
  return clean;
}
export function getCardElements(business, style = 'classic', overrides = {}) {
  const items = defaults(business, style);
  for (const [id, values] of Object.entries(sanitizeCardOverrides(business, style, overrides)))
    items[id] = { ...items[id], ...values };
  return items;
}
export function renderBusinessCard(
  business,
  { logo, lora, nunito, licenses },
  selectedLanguage = 'en',
  selectedStyle = 'classic',
  overrides = {},
) {
  const language = ['en', 'zh', 'es'].includes(selectedLanguage) ? selectedLanguage : 'en';
  const style = cardStyles.includes(selectedStyle) ? selectedStyle : 'classic';
  const localized = (value) => value[language] ?? value.en;
  const website = new URL(business.website);
  const elements = getCardElements(business, style, overrides);
  const styles = `<style>@font-face{font-family:CardSerif;font-weight:400 700;src:url(data:font/ttf;base64,${lora})}@font-face{font-family:CardSans;font-weight:100 900;src:url(data:font/ttf;base64,${nunito})}</style>`;
  const wrap = (value, limit) => {
    if (!limit) return [value];
    const lines = [''];
    for (const word of value.split(' ')) {
      const index = lines.length - 1;
      if (lines[index] && (lines[index] + ' ' + word).length > limit) lines.push(word);
      else lines[index] += (lines[index] ? ' ' : '') + word;
    }
    return lines;
  };
  const rotation = (item, x = item.x, y = item.y) =>
    `transform="rotate(${item.rotation ?? 0} ${x} ${y})"`;
  const text = (id, value) => {
    const item = elements[id];
    if (!item.visible) return '';
    const lines = wrap(value, item.wrapAt);
    return `<g data-card-element="${id}" opacity="${item.opacity}" ${rotation(item)}>${lines.map((line, index) => `<text x="${item.x}" y="${item.y + (index - (lines.length - 1) / 2) * item.lineHeight}" font-family="${item.fontFamily}" font-size="${item.fontSize}" font-weight="${item.fontWeight}" letter-spacing="${item.letterSpacing}" text-anchor="${item.align}" fill="${item.fill}" ${item.textWidth ? `textLength="${item.textWidth}" lengthAdjust="spacingAndGlyphs"` : ''}>${xml(line)}</text>`).join('')}</g>`;
  };
  const rect = (id) => {
    const item = elements[id];
    if (item.visible === false) return '';
    return `<rect data-card-element="${id}" x="${item.x ?? 0}" y="${item.y ?? 0}" width="${item.width ?? 1050}" height="${item.height ?? 600}" fill="${item.fill}" opacity="${item.opacity ?? 1}" ${rotation(item, item.x ?? 0, item.y ?? 0)}/>`;
  };
  const mark = elements.logo,
    cx = mark.x + mark.size * 0.5,
    cy = mark.y + mark.size * 0.505;
  // Crop inside the raster logo’s uneven brown rim and baked-in checkerboard.
  // A cream disc and independent SVG circle provide a clean, uniform edge at any size.
  const logoGraphic = mark.visible
    ? `<g data-card-element="logo" opacity="${mark.opacity}" ${rotation(mark, cx, cy)}><defs><clipPath id="logo-circle"><circle cx="${cx}" cy="${cy}" r="${mark.size * 0.42}"/></clipPath></defs><circle cx="${cx}" cy="${cy}" r="${mark.size * 0.43}" fill="${mark.fill}"/><image x="${mark.x}" y="${mark.y}" width="${mark.size}" height="${mark.size}" href="${logo}" clip-path="url(#logo-circle)"/><circle cx="${cx}" cy="${cy}" r="${mark.size * 0.43}" fill="none" stroke="${mark.borderColor}" stroke-width="${mark.borderWidth}"/></g>`
    : '';
  const qr = QRCode.create(business.website, { errorCorrectionLevel: 'M' });
  let path = '';
  for (let y = 0; y < qr.modules.size; y++)
    for (let x = 0; x < qr.modules.size; x++)
      if (qr.modules.get(y, x)) path += `M${x + 4},${y + 4}h1v1h-1z`;
  const code = elements.qr,
    qrSize = qr.modules.size + 8;
  const qrGraphic = code.visible
    ? `<g data-card-element="qr" ${rotation(code, code.x + code.size / 2, code.y + code.size / 2)}><svg x="${code.x}" y="${code.y}" width="${code.size}" height="${code.size}" viewBox="0 0 ${qrSize} ${qrSize}" shape-rendering="crispEdges"><rect width="${qrSize}" height="${qrSize}" fill="${code.background}"/><path d="${path}" fill="${code.fill}"/></svg></g>`
    : '';
  const words = business.name.split(' ');
  const artwork = (face) => {
    const ink = face === 'front' ? elements.frontName.fill : elements.backName.fill;
    const accent = business.colors.blush;
    const leaf = (x, y, scale = 1) =>
      `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 148C12 98 48 58 55 0M19 101C-10 101 -23 81 -19 58C7 59 22 74 19 101ZM34 71C61 73 82 56 84 30C59 30 39 44 34 71ZM48 39C25 35 13 18 18 -4C42 0 52 18 48 39Z"/><path d="M19 101L-9 70M34 71L73 41M48 39L25 7" opacity="0.45"/></g>`;
    const sprig = (x, y, scale = 1) =>
      `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"><path d="M0 100Q36 55 22 0"/><path d="M18 65Q-12 60 -10 36Q17 37 18 65ZM24 42Q52 34 48 12Q23 16 24 42ZM22 18Q-1 11 3 -9Q23 -4 22 18Z"/></g>`;
    if (style === 'minimal')
      return `<g aria-hidden="true" opacity="0.65"><path d="M36 132V36H168M882 564H1014V468" fill="none" stroke="${ink}" stroke-width="2"/><circle cx="1050" cy="600" r="118" fill="${accent}" opacity="0.22"/><g opacity="0.65">${leaf(975, 446, 0.65)}</g></g>`;
    if (style === 'soft')
      return `<g aria-hidden="true"><path d="M0 0H420C365 66 350 99 260 92S97 126 0 180Z" fill="${accent}" opacity="${face === 'front' ? '0.65' : '0.3'}"/><path d="M1050 600H680Q765 557 861 574T1050 489Z" fill="${face === 'front' ? accent : business.colors.cream}" opacity="0.7"/>${face === 'front' ? `<ellipse cx="828" cy="231" rx="192" ry="206" fill="${accent}" opacity="0.5"/><g opacity="0.55">${leaf(940, 341, 0.8)}</g>` : sprig(990, 43, 0.65)}</g>`;
    return `<g aria-hidden="true"><path d="M0 0H28V600H0Z" fill="${accent}"/><path d="M40 36H1014V564H40Z" fill="none" stroke="${ink}" stroke-width="1.5" opacity="0.3"/>${sprig(985, 55, 0.55)}${face === 'front' ? `<g opacity="0.5">${leaf(48, 378, 0.65)}</g>` : ''}<circle cx="960" cy="42" r="5" fill="${accent}"/></g>`;
  };
  const front =
    rect('frontBackground') +
    artwork('front') +
    logoGraphic +
    text('frontName', words.slice(0, 2).join(' ')) +
    text('frontSuffix', words.slice(2).join(' ')) +
    rect('frontAccent') +
    text('services', localized(business.card.services)) +
    text('frontTagline', localized(business.tagline));
  const contacts = Object.entries(business.contact)
    .filter(([, value]) => value.trim())
    .map(
      ([kind, value]) =>
        text(kind + 'Label', localized(business.contactLabels[kind])) + text(kind + 'Value', value),
    )
    .join('');
  const back =
    rect('backBackground') +
    artwork('back') +
    text('backName', business.name) +
    text('backTagline', localized(business.tagline)) +
    rect('divider') +
    contacts +
    qrGraphic +
    text('qrCaption', localized(business.card.scan)) +
    text('websiteLabel', localized(business.card.website)) +
    text('website', website.hostname);
  const svg = (body, title, dimensions = 'width="3.5in" height="2in" viewBox="0 0 1050 600"') =>
    `<svg xmlns="http://www.w3.org/2000/svg" xml:lang="${language}" data-card-style="${style}" ${dimensions} role="img" aria-labelledby="title"><title id="title">${xml(title)}</title>${styles}<metadata>${xml(licenses)}</metadata>${body}</svg>`;
  return {
    'front.svg': svg(front, business.name + ': front'),
    'back.svg': svg(back, business.name + ': back'),
    'preview.svg': svg(
      `<rect width="1210" height="1440" fill="#e9e6df"/><svg x="80" y="80" width="1050" height="600" viewBox="0 0 1050 600">${front}</svg><svg x="80" y="760" width="1050" height="600" viewBox="0 0 1050 600">${back}</svg>`,
      business.name + ': front and back',
      'width="1210" height="1440" viewBox="0 0 1210 1440"',
    ),
  };
}
