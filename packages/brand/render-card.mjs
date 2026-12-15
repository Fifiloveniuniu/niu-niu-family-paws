import QRCode from 'qrcode';
import { cardIcons, cardIconLicense } from './card-icons.mjs';
import { cardDesigns, cardStyles } from './card-designs.mjs';
export { cardStyles } from './card-designs.mjs';
export const cardArtworkAssets = (style) => [
  ...new Set(
    [
      cardDesigns[style]?.illustration,
      ...(cardDesigns[style]?.illustrations ?? []),
      cardDesigns[style]?.backIllustration,
    ]
      .filter(Boolean)
      .map((art) => art.asset),
  ),
];
export const cardArtworkPath = (business, asset) =>
  business.marketingArtwork?.[asset] ?? business.graphics?.[asset];
export const cardArtworkAsset = (style) => cardArtworkAssets(style)[0];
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
  fontSize: [24, 160],
  fontWeight: [100, 900],
  letterSpacing: [-3, 20],
  lineHeight: [24, 120],
  rotation: [-180, 180],
  opacity: [0.1, 1],
  borderWidth: [0, 12],
  textWidth: [0, 800],
  wrapAt: [0, 60],
};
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
  const style = cardStyles.includes(selectedStyle) ? selectedStyle : 'classic';
  const design = cardDesigns[style];
  const palette = design.palette;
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
  Object.assign(items.backName, { x: 76, y: 116, fontSize: 42 });
  Object.assign(items.qr, { x: 678, y: 188, size: 320 });
  if (design.backLayout === 'left') {
    Object.assign(items.qr, { x: 62, y: 186, size: 328 });
    for (const [kind] of contacts) {
      items[kind + 'Label'].x = 428;
      items[kind + 'Value'].x = 514;
    }
  }
  if (design.backLayout === 'center') {
    Object.assign(items.backName, { x: 525, y: 112, align: 'middle' });
    Object.assign(items.qr, { x: 363, y: 157, size: 324 });
    contacts.forEach(([kind], index) => {
      Object.assign(items[kind + 'Label'], { x: 68 + index * 532, y: 551 });
      Object.assign(items[kind + 'Value'], { x: 148 + index * 532, y: 551 });
    });
  }
  if (design.backLayout === 'sideTitle') {
    Object.assign(items.qr, { x: 64, y: 220, size: 300 });
    Object.assign(items.backName, { x: 452, y: 172, wrapAt: 22, lineHeight: 52 });
    contacts.forEach(([kind], index) => {
      Object.assign(items[kind + 'Label'], { x: 448, y: 315 + index * 120 });
      Object.assign(items[kind + 'Value'], { x: 534, y: 315 + index * 120 });
    });
  }
  if (design.backLayout === 'portraitLabel') {
    Object.assign(items.qr, { x: 75, y: 150, size: 300 });
    Object.assign(items.backName, { x: 452, y: 230, wrapAt: 22, lineHeight: 52 });
    contacts.forEach(([kind], index) => {
      Object.assign(items[kind + 'Label'], { x: 68 + index * 532, y: 535 });
      Object.assign(items[kind + 'Value'], { x: 148 + index * 532, y: 535 });
    });
  }
  if (design.backLayout === 'letterhead') {
    Object.assign(items.qr, { x: 702, y: 278, size: 270 });
    contacts.forEach(([kind], index) => {
      Object.assign(items[kind + 'Label'], { x: 76, y: 255 + index * 125 });
      Object.assign(items[kind + 'Value'], { x: 162, y: 255 + index * 125 });
    });
  }
  for (const [id, values] of Object.entries(design.elements)) Object.assign(items[id], values);
  // Contact icons are 64 units high; their center is baseline minus 16.
  // Match the contact group's center to the adjacent QR's center at y=300.
  if (['right', 'left', 'sideTitle', 'letterhead'].includes(design.backLayout)) {
    contacts.forEach(([kind], index) => {
      items[kind + 'Value'].y = 256 + index * 120 + (design.backContactOffsetY ?? 0);
      items[kind + 'Label'].y = 256 + index * 120 + (design.backContactOffsetY ?? 0);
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
  {
    logo,
    lora,
    nunito,
    caveat,
    chinese,
    vietnamese,
    korean,
    licenses,
    embedFonts = true,
    illustrations = {},
  },
  selectedLanguage = 'en',
  selectedStyle = 'classic',
  overrides = {},
) {
  const language = ['en', 'zh', 'es', 'tl', 'vi', 'ko'].includes(selectedLanguage)
    ? selectedLanguage
    : 'en';
  const style = cardStyles.includes(selectedStyle) ? selectedStyle : 'classic';
  const localized = (value) => value[language] ?? value.en;
  const website = new URL(business.website);
  const elements = getCardElements(business, style, overrides);
  if (language === 'zh') {
    Object.assign(elements.frontName, {
      fontFamily: 'CardChinese',
      fontSize: Math.min(elements.frontName.fontSize, 82),
      fontWeight: 400,
      y: elements.frontName.y + 10,
    });
    elements.frontSuffix.visible = false;
  } else if (language === 'vi') {
    Object.assign(elements.frontName, {
      fontFamily: 'CardVietnamese',
      fontSize: 50,
      fontWeight: 600,
      wrapAt: 8,
      lineHeight: 52,
      y: Math.max(elements.frontName.y, 150),
    });
    elements.frontSuffix.visible = false;
    if (style === 'soft') Object.assign(elements.logo, { x: 390, y: 230, size: 270 });
  } else if (language === 'ko') {
    Object.assign(elements.frontName, {
      fontFamily: 'CardKorean',
      fontSize: Math.min(elements.frontName.fontSize, 82),
      fontWeight: 400,
    });
    Object.assign(elements.frontSuffix, { fontFamily: 'CardKorean', fontWeight: 400 });
  } else if (language === 'tl')
    elements.frontName.fontSize = Math.min(elements.frontName.fontSize, 104);
  else if (language === 'es')
    elements.frontName.fontSize = Math.min(elements.frontName.fontSize, 100);
  const styles = !embedFonts
    ? ''
    : `<style>@font-face{font-family:CardSerif;font-weight:400 700;src:url(data:font/ttf;base64,${lora})}@font-face{font-family:CardSans;font-weight:100 900;src:url(data:font/ttf;base64,${nunito})}${caveat ? `@font-face{font-family:CardCute;font-weight:400 700;src:url(data:font/ttf;base64,${caveat})}` : ''}${language === 'zh' && chinese ? `@font-face{font-family:CardChinese;font-weight:400;src:url(data:font/ttf;base64,${chinese})}` : ''}${language === 'vi' && vietnamese ? `@font-face{font-family:CardVietnamese;font-weight:600;src:url(data:font/ttf;base64,${vietnamese})}` : ''}${language === 'ko' && korean ? `@font-face{font-family:CardKorean;font-weight:400;src:url(data:font/ttf;base64,${korean})}` : ''}</style>`;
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
  const text = (id, value, item = elements[id]) => {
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
    ? `<g data-card-element="logo" opacity="${mark.opacity}" ${rotation(mark, cx, cy)}><defs><clipPath id="logo-circle-${style}-${language}"><circle cx="${cx}" cy="${cy}" r="${mark.size * 0.42}"/></clipPath></defs><circle cx="${cx}" cy="${cy}" r="${mark.size * 0.43}" fill="${mark.fill}"/><image x="${mark.x}" y="${mark.y}" width="${mark.size}" height="${mark.size}" href="${logo}" clip-path="url(#logo-circle-${style}-${language})"/><circle cx="${cx}" cy="${cy}" r="${mark.size * 0.43}" fill="none" stroke="${mark.borderColor}" stroke-width="${mark.borderWidth}"/></g>`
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
      // One editable path keeps fifty live QR codes light without changing square modules.
      modules += `M${x + 4} ${y + 4}h1v1h-1z`;
    }
  const eyes = finders
    .map(
      ([x, y]) =>
        `<g transform="translate(${x + 4} ${y + 4})"><rect width="7" height="7" rx="0.8" fill="${code.fill}"/><rect x="1" y="1" width="5" height="5" rx="0.4" fill="${code.background}"/><rect x="2" y="2" width="3" height="3" rx="0.25" fill="${code.fill}"/></g>`,
    )
    .join('');
  const qrGraphic = code.visible
    ? `<g data-card-element="qr" ${rotation(code, code.x + code.size / 2, code.y + code.size / 2)}><svg x="${code.x}" y="${code.y}" width="${code.size}" height="${code.size}" viewBox="0 0 ${qrSize} ${qrSize}"><rect width="${qrSize}" height="${qrSize}" fill="${code.background}"/><path fill="${code.fill}" d="${modules}"/>${eyes}</svg></g>`
    : '';
  const displayName =
    language === 'en' ? business.name : (business.localizedNames?.[language] ?? business.name);
  const words = displayName.split(' ');
  const frontName = ['zh', 'vi'].includes(language)
    ? displayName
    : language === 'vi'
      ? words.slice(0, 4).join(' ')
      : ['es', 'tl', 'ko'].includes(language)
        ? words[0]
        : words.slice(0, 2).join(' ');
  const frontSuffix =
    language === 'vi'
      ? words.slice(4).join(' ')
      : ['es', 'tl', 'ko'].includes(language)
        ? words.slice(1).join(' ')
        : words.slice(2).join(' ');
  const design = cardDesigns[style];
  // Optical offsets use the actual ink bounds of each approved localized title.
  const titleOffset = design.titleOffsetY?.[language] ?? 0;
  elements.frontName.y += titleOffset;
  elements.frontSuffix.y += titleOffset;
  const artwork = (face) =>
    face === 'front' && design.artwork
      ? `<g data-card-artwork="${style}" aria-hidden="true">${design.artwork}</g>`
      : face === 'back'
        ? `<g data-card-back-artwork="${style}" aria-hidden="true">${design.backArtwork ?? ''}</g>`
        : '';
  const drawIllustration = (art, face) => {
    const source =
      art && (!embedFonts ? cardArtworkPath(business, art.asset) : illustrations[art.asset]);
    if (!source) return '';
    const clip = `card-art-${style}-${language}-${face}-${art.asset}`;
    const photo = art.photo || art.asset === 'careComfort';
    const zoom = art.photo?.zoom ?? 1;
    const scale = art.photo ? (art.width * zoom) / art.photo.width : 1;
    const imageX = art.x - (art.photo?.left ?? 0) * scale;
    const imageY = art.y - (art.photo?.top ?? 0) * scale;
    const imageHeight = art.photo ? art.photo.height * scale : art.height;
    return `${photo ? `<defs><clipPath id="${clip}"><rect x="${art.x}" y="${art.y}" width="${art.width}" height="${art.height}" rx="${art.radius ?? 24}"/></clipPath></defs>` : ''}<image data-card-illustration="${xml(art.asset)}" x="${imageX}" y="${imageY}" width="${art.width * zoom}" height="${imageHeight}" href="${xml(source)}" preserveAspectRatio="xMidYMid ${photo ? 'slice' : 'meet'}" ${photo ? `clip-path="url(#${clip})"` : ''}/>`;
  };
  const illustration =
    drawIllustration(design.illustration, 'front') +
    (design.illustrations ?? []).map((art) => drawIllustration(art, 'front')).join('');
  const illustrationCaptions = (design.illustrations ?? [])
    .filter((art) => art.service)
    .map((art) => {
      const service = business.card.serviceIcons.find(({ id }) => id === art.service);
      if (!service) return '';
      return text('service-caption-' + service.id, localized(service.label), {
        ...elements.services,
        visible: true,
        x: art.x + art.width / 2,
        y: art.captionY,
        align: 'middle',
        fontFamily:
          { zh: 'CardChinese', ko: 'CardKorean', vi: 'CardVietnamese' }[language] ?? 'CardSans',
        fill: art.captionInk ?? elements.services.fill,
        fontSize: 27,
        fontWeight: 700,
        lineHeight: 27,
        wrapAt: 16,
      });
    })
    .join('');
  const reverseIllustration = drawIllustration(design.backIllustration, 'back');
  const servicePositions = design.positions;
  const services = business.card.serviceIcons.filter(
    (service) => !design.serviceIds || design.serviceIds.includes(service.id),
  );
  const serviceIcons = services.length
    ? `<g data-card-element="services" fill="none" stroke="${elements.services.fill}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><title>${xml(localized(business.card.services))}</title>${services.map((service, index) => `<g data-card-service="${service.id}" transform="translate(${servicePositions[index][0]} ${servicePositions[index][1]}) scale(2.5)" aria-label="${xml(localized(service.label))}"><title>${xml(localized(service.label))}</title>${cardIcons[service.icon]}</g>`).join('')}</g>`
    : '';
  const front =
    rect('frontBackground') +
    artwork('front') +
    illustration +
    illustrationCaptions +
    logoGraphic +
    text('frontName', frontName) +
    text('frontSuffix', frontSuffix) +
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
    reverseIllustration +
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
      tl: ['Harap', 'Likod', 'Harap at likod'],
      vi: ['Mặt trước', 'Mặt sau', 'Mặt trước và mặt sau'],
      ko: ['앞면', '뒷면', '앞면과 뒷면'],
    }[language];
    const accessibleTitle =
      displayName +
      ': ' +
      faceNames[title.endsWith(': front') ? 0 : title.endsWith(': back') ? 1 : 2];
    return `<svg xmlns="http://www.w3.org/2000/svg" xml:lang="${language}" data-card-style="${style}" ${dimensions} role="img" aria-labelledby="${titleId}"><title id="${titleId}">${xml(accessibleTitle)}</title>${styles}<metadata>${xml(cardIconLicense)}\n${xml(licenses)}</metadata>${body}</svg>`;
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
