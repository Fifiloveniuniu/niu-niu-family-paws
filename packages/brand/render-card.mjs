import QRCode from 'qrcode';
import { cardIcons } from './card-icons.mjs';
const xml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c],
  );
const fonts = ['CardSerif', 'CardSans', 'CardCute', 'Arial', 'Georgia'];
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
export const cardStyles = ['classic', 'soft', 'minimal', 'illustrated'];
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
  const { cream: brandCream } = business.colors;
  const ink = '#30241f',
    cream = '#fffaf4',
    blush = '#b47d48';
  const style = cardStyles.includes(selectedStyle) ? selectedStyle : 'classic';
  const palette = {
    classic: { front: '#ffffff', back: cream, frontInk: ink, backInk: ink, accent: '#b88952' },
    soft: {
      front: '#ffffff',
      back: '#fff4ed',
      frontInk: '#a65440',
      backInk: '#30241f',
      accent: '#e8b79e',
    },
    minimal: {
      front: ink,
      back: '#f7f1e9',
      frontInk: cream,
      backInk: ink,
      accent: '#b88952',
    },
    illustrated: {
      front: '#ffffff',
      back: '#fffbf6',
      frontInk: '#30241f',
      backInk: '#30241f',
      accent: '#d8a780',
    },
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
      fill: brandCream,
      borderColor: palette.frontInk,
      borderWidth: 4,
      rotation: 0,
      opacity: 1,
      visible: true,
    },
    frontName: text('front', 492, 208, 82, palette.frontInk, {
      fontFamily: 'CardSans',
      fontWeight: 650,
    }),
    frontSuffix: text('front', 495, 270, 48, palette.frontInk, { letterSpacing: 2 }),
    frontAccent: rect('front', 495, 300, 94, 5, palette.accent),
    services: text('front', 495, 352, 42, palette.frontInk, { wrapAt: 19, lineHeight: 48 }),
    frontTagline: text('front', 525, 455, 42, palette.frontInk, {
      align: 'middle',
      visible: false,
    }),
    backBackground: { type: 'background', face: 'back', fill: palette.back },
    backName: text('back', 68, 94, 50, palette.backInk, {
      fontFamily: 'CardSans',
      fontWeight: 650,
    }),
    backTagline: text('back', 68, 147, 38, palette.backInk, { visible: false }),
    divider: rect('back', 68, 155, 914, 1, palette.accent, 0.55),
    qr: {
      type: 'qr',
      face: 'back',
      x: 676,
      y: 170,
      size: 324,
      fill: palette.backInk,
      background: palette.back,
      rotation: 0,
      visible: true,
    },
    qrCaption: text('back', 843, 529, 38, palette.backInk, {
      align: 'middle',
      wrapAt: 16,
      lineHeight: 42,
      visible: false,
    }),
    websiteLabel: text('back', 68, 481, 38, palette.backInk, { fontWeight: 650, visible: false }),
    website: text('back', 156, 550, 42, palette.backInk, { visible: false }),
  };
  const contacts = Object.entries(business.contact).filter(([, value]) => value.trim());
  if (contacts.length > 4) throw Error('Card supports up to four contact fields.');
  contacts.forEach(([kind, value], index) => {
    const y =
      contacts.length === 1 ? 350 : contacts.length === 2 ? 280 + index * 120 : 225 + index * 76;
    items[kind + 'Label'] = text('back', 68, y, 42, palette.backInk, {
      fontWeight: 650,
      visible: false,
    });
    items[kind + 'Value'] = text('back', 156, y, contacts.length <= 2 ? 46 : 42, palette.backInk, {
      textWidth: value.length > 24 ? 480 : 0,
    });
  });
  if (style === 'classic') {
    Object.assign(items.logo, { x: 405, y: 10, size: 240 });
    Object.assign(items.frontName, {
      x: 525,
      y: 330,
      align: 'middle',
      fontFamily: 'CardCute',
      fontSize: 104,
    });
    Object.assign(items.frontSuffix, { x: 525, y: 390, fontSize: 48, align: 'middle' });
    Object.assign(items.frontAccent, { x: 485, y: 449, width: 80, height: 3, fill: ink });
    Object.assign(items.services, { x: 525, y: 520, fontSize: 42, align: 'middle', wrapAt: 0 });
    items.frontAccent.visible = false;
  }
  if (style === 'soft') {
    Object.assign(items.logo, { x: 675, y: 145, size: 320, borderWidth: 4 });
    Object.assign(items.frontName, { x: 74, y: 205, fontSize: 112, fontFamily: 'CardCute' });
    Object.assign(items.frontSuffix, { x: 80, y: 270, fontSize: 50, letterSpacing: 4 });
    Object.assign(items.frontAccent, { x: 80, y: 285, width: 480, height: 6, fill: ink });
    Object.assign(items.services, { x: 80, y: 405, fontSize: 44, wrapAt: 19 });
    Object.assign(items.frontTagline, {
      x: 80,
      y: 340,
      align: 'start',
      fontSize: 42,
      wrapAt: 22,
      lineHeight: 48,
    });
    Object.assign(items.qr, { x: 68, y: 170 });
    Object.assign(items.qrCaption, { x: 211, y: 529 });
    for (const [id, item] of Object.entries(items)) {
      if (
        item.face === 'back' &&
        item.type === 'text' &&
        !['backName', 'backTagline', 'qrCaption', 'website', 'websiteLabel'].includes(id)
      )
        item.x = id.endsWith('Value') ? 510 : 428;
    }
    items.website.fontSize = 42;
    Object.assign(items.frontAccent, {
      visible: false,
      x: 80,
      y: 320,
      width: 90,
      height: 4,
      fill: '#b47d48',
    });
  }
  if (style === 'minimal') {
    for (const id of ['frontName', 'frontSuffix', 'frontTagline']) items[id].fill = cream;
    items.services.fill = cream;
    items.frontAccent.fill = blush;
    Object.assign(items.logo, { x: 675, y: 140, size: 320, borderWidth: 4, borderColor: ink });
    Object.assign(items.frontName, {
      x: 70,
      y: 230,
      fontSize: 116,
      fontFamily: 'CardCute',
      fontWeight: 600,
    });
    Object.assign(items.frontSuffix, {
      x: 76,
      y: 310,
      fontSize: 64,
      letterSpacing: 0,
      fontWeight: 650,
    });
    Object.assign(items.frontAccent, { x: 76, y: 366, width: 430, height: 6, visible: false });
    Object.assign(items.services, { x: 76, y: 460, fontSize: 44, wrapAt: 0 });
    Object.assign(items.frontTagline, { x: 76, y: 540, align: 'start', fontSize: 42 });
    Object.assign(items.backName, { fontFamily: 'CardSans', fontWeight: 650, fontSize: 52 });
    Object.assign(items.divider, { height: 8, opacity: 1 });
    Object.assign(items.qr, { x: 676, y: 170 });
    Object.assign(items.qrCaption, { y: 529 });
  }
  if (style === 'illustrated') {
    Object.assign(items.logo, { x: 640, y: 90, size: 330 });
    Object.assign(items.frontName, { x: 76, y: 240, fontSize: 104, fontFamily: 'CardCute' });
    Object.assign(items.frontSuffix, { x: 80, y: 305, fontSize: 48, letterSpacing: 2 });
    items.frontAccent.visible = false;
    items.services.visible = false;
    Object.assign(items.frontTagline, {
      x: 76,
      y: 375,
      align: 'start',
      wrapAt: 22,
      lineHeight: 50,
    });
    Object.assign(items.backName, { x: 525, y: 90, align: 'middle' });
    items.divider.visible = false;
    Object.assign(items.qr, { x: 363, y: 140 });
    contacts.forEach(([kind], index) => {
      Object.assign(items[kind + 'Label'], { x: 68 + index * 532, y: 535 });
      Object.assign(items[kind + 'Value'], { x: 148 + index * 532, y: 535 });
    });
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
  { logo, lora, nunito, caveat, licenses },
  selectedLanguage = 'en',
  selectedStyle = 'classic',
  overrides = {},
) {
  const language = ['en', 'zh', 'es'].includes(selectedLanguage) ? selectedLanguage : 'en';
  const style = cardStyles.includes(selectedStyle) ? selectedStyle : 'classic';
  const localized = (value) => value[language] ?? value.en;
  const website = new URL(business.website);
  const elements = getCardElements(business, style, overrides);
  const styles = `<style>@font-face{font-family:CardSerif;font-weight:400 700;src:url(data:font/ttf;base64,${lora})}@font-face{font-family:CardSans;font-weight:100 900;src:url(data:font/ttf;base64,${nunito})}${caveat ? `@font-face{font-family:CardCute;font-weight:400 700;src:url(data:font/ttf;base64,${caveat})}` : ''}</style>`;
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
  const qr = QRCode.create(business.website, { errorCorrectionLevel: 'Q' });
  const code = elements.qr,
    moduleCount = qr.modules.size,
    qrSize = moduleCount + 8;
  const finders = [
    [0, 0],
    [moduleCount - 7, 0],
    [0, moduleCount - 7],
  ];
  let modules = '';
  for (let y = 0; y < moduleCount; y++)
    for (let x = 0; x < moduleCount; x++) {
      if (
        !qr.modules.get(y, x) ||
        finders.some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7)
      )
        continue;
      // Preserve full timing/alignment modules; soften only ordinary data modules.
      const radius = qr.modules.reservedBit[y * moduleCount + x] ? 0 : 0.14;
      modules += `<rect x="${x + 4}" y="${y + 4}" width="1" height="1" rx="${radius}"/>`;
    }
  const eyes = finders
    .map(
      ([x, y]) =>
        `<g transform="translate(${x + 4} ${y + 4})"><rect width="7" height="7" rx="0.8" fill="${code.fill}"/><rect x="1" y="1" width="5" height="5" rx="0.4" fill="${code.background}"/><rect x="2" y="2" width="3" height="3" rx="0.25" fill="${code.fill}"/></g>`,
    )
    .join('');
  const qrGraphic = code.visible
    ? `<g data-card-element="qr" ${rotation(code, code.x + code.size / 2, code.y + code.size / 2)}><svg x="${code.x}" y="${code.y}" width="${code.size}" height="${code.size}" viewBox="0 0 ${qrSize} ${qrSize}"><rect width="${qrSize}" height="${qrSize}" fill="${code.background}"/><g fill="${code.fill}">${modules}</g>${eyes}</svg></g>`
    : '';
  const words = business.name.split(' ');
  const artwork = (face) => {
    const accent = '#f6e0d5';
    if (style === 'minimal')
      return face === 'front'
        ? `<path aria-hidden="true" d="M1050 0H938C742 0 622 141 622 300S741 600 938 600H1050Z" fill="${business.colors.cream}"/>`
        : '';
    if (style === 'illustrated')
      return face === 'front'
        ? `<path aria-hidden="true" d="M615 600V245C615 98 690 35 798 35S982 98 982 245V600Z" fill="#f1e7da"/>`
        : '';
    if (style === 'soft') {
      if (face === 'front')
        return `<g aria-hidden="true"><rect x="640" width="410" height="600" fill="${accent}"/><circle cx="835" cy="307" r="152" fill="${business.colors.cream}"/></g>`;
      return '';
    }
    return '';
  };
  const servicePosition = {
    classic: [319, 465],
    soft: [80, 380],
    minimal: [76, 430],
    illustrated: [80, 420],
  }[style];
  const serviceIcons = `<g data-card-element="services" transform="translate(${servicePosition[0]} ${servicePosition[1]})" fill="none" stroke="${elements.services.fill}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><title>${xml(localized(business.card.services))}</title>${business.card.serviceIcons.map((service, index) => `<g data-card-service="${service.id}" transform="translate(${index * 90} 0) scale(2.333)" aria-label="${xml(localized(service.label))}"><title>${xml(localized(service.label))}</title>${cardIcons[service.icon]}</g>`).join('')}</g>`;
  const front =
    rect('frontBackground') +
    artwork('front') +
    logoGraphic +
    text('frontName', words.slice(0, 2).join(' ')) +
    text('frontSuffix', words.slice(2).join(' ')) +
    rect('frontAccent') +
    serviceIcons +
    text('frontTagline', localized(business.tagline));
  const contactIcon = (kind) => {
    const label = elements[kind + 'Label'],
      value = elements[kind + 'Value'];
    const iconLabel =
      kind === 'phone'
        ? localized(business.card.smsLabel)
        : localized(business.contactLabels[kind]);
    if (!['wechat', 'phone'].includes(kind))
      return text(kind + 'Label', localized(business.contactLabels[kind]));
    return `<g data-card-element="${kind}Icon" transform="translate(${label.x} ${value.y - 48}) scale(2.667)" fill="${kind === 'wechat' ? value.fill : 'none'}" stroke="${kind === 'wechat' ? 'none' : value.fill}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-label="${xml(iconLabel)}"><title>${xml(iconLabel)}</title>${cardIcons[kind === 'phone' ? 'sms' : kind]}</g>`;
  };
  const contacts = Object.entries(business.contact)
    .filter(([, value]) => value.trim())
    .map(([kind, value]) => contactIcon(kind) + text(kind + 'Value', value))
    .join('');
  const back =
    rect('backBackground') +
    artwork('back') +
    text('backName', business.name) +
    text('backTagline', localized(business.tagline)) +
    contacts +
    qrGraphic +
    text('qrCaption', localized(business.card.scan)) +
    text('websiteLabel', localized(business.card.website)) +
    text('website', website.hostname);
  const svg = (body, title, dimensions = 'width="3.5in" height="2in" viewBox="0 0 1050 600"') => {
    const titleId =
      'card-title-' +
      style +
      '-' +
      language +
      '-' +
      (title.endsWith(': front') ? 'front' : title.endsWith(': back') ? 'back' : 'preview');
    const faceNames = {
      en: ['Front', 'Back', 'Front and back'],
      zh: ['正面', '背面', '正反面'],
      es: ['Anverso', 'Reverso', 'Anverso y reverso'],
    }[language];
    const accessibleTitle =
      business.name +
      ': ' +
      faceNames[title.endsWith(': front') ? 0 : title.endsWith(': back') ? 1 : 2];
    return `<svg xmlns="http://www.w3.org/2000/svg" xml:lang="${language}" data-card-style="${style}" ${dimensions} role="img" aria-labelledby="${titleId}"><title id="${titleId}">${xml(accessibleTitle)}</title>${styles}<metadata>${xml(licenses)}</metadata>${body}</svg>`;
  };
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
