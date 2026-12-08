// Fifty large, simple reverse-side treatments; no miniature front copies.
const P = '#f2c8ad',
  L = '#fbe9dd',
  S = '#ead8bc',
  G = '#b6814f',
  C = '#4b3028';
const r = (x, y, w, h, fill, rx = 14) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const c = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const p = (d, fill = 'none', stroke = G, w = 4) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const heart = (x, y, size = 1) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${p('M0 15C-30-15-60 22 0 58C60 22 30-15 0 15Z', P, 'none')}</g>`;
const paw = (x, y, size = 1) =>
  `<g transform="translate(${x} ${y}) scale(${size})" fill="${G}"><ellipse cy="20" rx="23" ry="18"/><ellipse cx="-28" cy="-4" rx="9" ry="13"/><ellipse cx="-11" cy="-24" rx="9" ry="13"/><ellipse cx="11" cy="-24" rx="9" ry="13"/><ellipse cx="28" cy="-4" rx="9" ry="13"/></g>`;
// Rounded original line illustrations live outside contacts and QR quiet space.
const spark = (x, y, size = 24) =>
  p(
    `M${x - size} ${y}Q${x} ${y} ${x} ${y - size}Q${x} ${y} ${x + size} ${y}Q${x} ${y} ${x} ${y + size}Q${x} ${y} ${x - size} ${y}`,
    P,
    'none',
  );
const pet = (kind, x, y, size = 1) => {
  const ears = {
    cat: 'M-40-8Q-48-65-30-48L-9-29M40-8Q48-65 30-48L9-29',
    dog: 'M-32-24Q-76-44-65 12Q-58 40-40 6M32-24Q76-44 65 12Q58 40 40 6',
    rabbit: 'M-28-24Q-57-111-28-90Q-8-70-9-29M28-24Q57-111 28-90Q8-70 9-29',
    mouse: 'M-32-20C-94-10-80-89-38-61Q-18-49-20-28M32-20C94-10 80-89 38-61Q18-49 20-28',
  }[kind];
  return `<g transform="translate(${x} ${y}) scale(${size})">${p(ears, 'none', G, 4)}${p('M-40-8C-49 44 49 44 40-8Q34-36 0-31Q-34-36-40-8Z', L, G, 3)}${c(-16, 0, 3, C)}${c(16, 0, 3, C)}${p('M-5 12Q0 18 5 12M0 18V23', 'none', C, 3)}</g>`;
};
const bow = (x, y) =>
  `<g transform="translate(${x} ${y})">${p('M0 0C-90-80-110 65-10 15L-25 55M0 0C90-80 110 65 10 15L25 55', 'none', G, 5)}${c(0, 6, 12, P)}</g>`;
const brush = (x, y) =>
  `<g transform="translate(${x} ${y}) rotate(-24)">${r(-35, -32, 70, 58, P, 24)}${r(-7, 20, 14, 52, G, 7)}${p('M-20-17V9M0-17V9M20-17V9', 'none', C, 3)}</g>`;
const book = (x, y) =>
  `<g transform="translate(${x} ${y})">${p('M0-23Q-37-45-67-27V35Q-35 18 0 40Q35 18 67 35V-27Q37-45 0-23Z', L, G, 4)}${p('M0-23V40', 'none', G, 3)}</g>`;
export const backArtwork = {
  classic: pet('dog', 310, 492, 0.9) + heart(410, 478, 0.6),
  soft: pet('cat', 710, 501, 0.9) + c(837, 505, 13, P),
  minimal: spark(304, 500, 30),
  illustrated: heart(720, 474, 1.1) + spark(812, 502, 18),
  artist: paw(705, 500, 1.15) + spark(805, 483, 20),
  portrait:
    `<circle cx="712" cy="250" r="92" fill="none" stroke="${G}" stroke-width="3"/>` +
    pet('cat', 712, 263, 1.5),
  pop: pet('dog', 330, 260, 1.65),
  journey: pet('dog', 720, 500, 0.85) + spark(825, 482, 22),
  tangerine: c(310, 497, 28, P) + spark(380, 497, 23),
  mosaic: heart(658, 476, 0.8) + paw(788, 502, 0.8),
  abstract: `<g transform="translate(157 -16.5)">${spark(510, 250, 55) + c(625, 311, 27, P)}</g>`,
  confetti: c(157, 251, 42, G) + r(806, 278, 85, 85, P, 22),
  rosette:
    `<g transform="translate(300 495) scale(0.8)">${p('M0-56C25-76 31-42 50-35C81-36 65-7 68 14C82 42 49 40 36 56C30 85 7 63-13 66C-41 79-40 48-57 36C-85 34-65 9-67-12C-81-40-50-40-36-56C-29-83-7-63 0-56Z', L, G, 2)}</g>` +
    paw(300, 490, 0.85),
  modern: bow(720, 484),
  cuddle: '',
  atelier: brush(715, 485),
  ribbon: bow(310, 485),
  pebble: '',
  pawpath: paw(647, 501, 0.8) + paw(795, 484, 1.05),
  window: p('M254 535V477A56 56 0 0 1 366 477V535Z', L, G, 3) + pet('cat', 310, 510, 0.7),
  sunrise: '',
  scallop: pet('rabbit', 715, 517, 0.65) + c(795, 470, 18, L) + c(835, 511, 12, S),
  postage: r(658, 455, 126, 92, L, 18) + heart(721, 467, 0.95),
  keepsake: heart(168, 240, 1.7) + heart(864, 300, 1.25),
  brushwork: brush(310, 480) + paw(420, 501, 0.7),
  bubblebath: c(656, 510, 43, L) + c(766, 512, 33, S),
  nightlight: `<g transform="translate(0 -85)">${p('M665 344A85 85 0 1 1 585 257A68 68 0 0 0 665 344Z', G, 'none')}</g>`,
  quilt: heart(280, 470, 0.95) + heart(400, 489, 0.65),
  playdate: '',
  halo: spark(310, 492, 38) + c(399, 513, 12, G),
  wavelet: pet('dog', 709, 499, 0.8) + c(817, 507, 12, P),
  monogram: paw(301, 260, 2),
  terrace: book(717, 490),
  bowtie: '',
  pocket: pet('mouse', 715, 510, 0.72),
  gingham: heart(292, 480, 0.8) + spark(390, 504, 25),
  sketchbook:
    paw(310, 497, 0.95) + p('M260 467Q310 441 360 467M254 452Q310 425 366 452', 'none', P, 7),
  sweetheart: heart(710, 194, 1.8),
  oval: '',
  terrazzo: c(671, 502, 25, S) + spark(757, 492, 30) + c(834, 517, 13, P),
  spotlight: spark(714, 500, 35) + spark(809, 482, 17),
  gallery: pet('cat', 310, 499, 0.85) + spark(414, 483, 18),
  honey: pet('rabbit', 310, 513, 0.65) + p('M267 523Q310 552 353 523', 'none', G, 7),
  companion: '',
  groomer: brush(720, 482),
  feline: '',
  comfort: p('M687 470A42 42 0 1 0 720 526A34 34 0 0 1 687 470Z', G, 'none') + heart(779, 477, 0.7),
  carousel: `<g transform="translate(710 267)">${p('M-80-60Q0-145 80-60Z', L, G, 4)}${p('M-65-54V65M65-54V65M-80 68Q0 100 80 68M0-96V-118', 'none', G, 5)}${paw(0, 8, 0.85)}</g>`,
  folded:
    '<g transform="translate(0 -83)">' +
    r(76, 444, 490, 114, L, 24) +
    p('M94 461L296 522Q320 537 344 522L548 461', 'none', G, 3) +
    heart(501, 478, 0.55) +
    '</g>',
  cloudnine: c(680, 499, 35, L) + c(731, 482, 48, L) + c(788, 502, 32, L),
};

export const backIllustrations = {
  cuddle: { asset: 'carePets', x: 455, y: 138, width: 520, height: 250 },
  pebble: { asset: 'sleepySpaniel', x: 212, y: 155, width: 260, height: 210 },
  playdate: { asset: 'playfulFriends', x: 590, y: 158, width: 250, height: 205 },
  sunrise: { asset: 'goldenGreeting', x: 410, y: 135, width: 390, height: 250 },
  bowtie: { asset: 'mouseCare', x: 464, y: 140, width: 490, height: 240 },
  oval: { asset: 'tinyTeam', x: 214, y: 155, width: 255, height: 210 },
  companion: { asset: 'quietFriends', x: 470, y: 140, width: 492, height: 240, radius: 20 },
  feline: { asset: 'threeCats', x: 590, y: 155, width: 250, height: 210 },
};
